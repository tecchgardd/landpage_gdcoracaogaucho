import { codeFor, nowIso, text, uid } from './accounts';
import { personOf, syncStudentFromClient, validatePerson } from './clients';
import { situationOf } from './adminPeople';
import { audit } from './audit';
import { emitDomainEvent } from './domainEvents';
import { eventAvailability } from './catalog';
import { command } from './command';
import { renderMessage } from './messages';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import type { Capability, Certificate, CertificateTemplate, Enrollment, Group, LocalData, Role, Student, Ticket } from './types';
import { attendanceCount, currentAcceptance, detectBenefits, enqueue, findGroup, grantsOf, issueQuota, reconcileQuotas, requireStaff } from './workflow';
import { emitPaperTickets, emitTickets, holdsNumber, numberLegacyTickets, numberRanges, parseTicketNumbers, repeat, ticketLabel, ticketNumberLabel } from './tickets';
import { isValidCpf, onlyDigits } from '../../utils/validators';
import { signatureProblem } from './termSigning';
import { canSeeGroup } from './pendencies';

// Módulo Curso: cadastro do aluno (a partir do cliente), termos em papel, cotas por turma, benefícios, contatos e formatura.
export type StudentInput = { id?: string; clientId: string; partner?: string; sponsorOne?: string; sponsorTwo?: string };
export type SendChannel = 'WHATSAPP' | 'EMAIL';
export type MessageTarget = { enrollmentId?: string; orderId?: number; clientId?: string };
export const orderMessageEmail = (data: LocalData, order: LocalData['orders'][number]) => order.accountId.startsWith('equipe:')
  ? order.participants?.[0]?.email : data.accounts.find(item => item.id === order.accountId)?.profile.email;
export type ContactChannel = NonNullable<Enrollment['contacts']>[number]['channel'];

const imageLimit = 1_500_000;

export const defaultCertificateTemplate: CertificateTemplate = {
  background: '', title: 'Certificado de conclusão',
  studentText: 'Certificamos que {nome} concluiu o curso {curso}, realizado em {cidade}, com {presencas} presenças, em {data}.',
  sponsorText: 'Certificamos que {nomes} apadrinharam {aluno} na formatura do curso {curso}, em {data}.',
  signatureImage: '', signerName: 'Coordenação', signerRole: 'Grupo de Danças Coração Gaúcho', accent: '#005b25'
};
export const certificateTemplateOf = (data: LocalData): CertificateTemplate => ({ ...defaultCertificateTemplate, ...data.certificateTemplate });

function staffWithAny(data: LocalData, capabilities: Capability[]) {
  const grants = grantsOf(data);
  return requireStaff(data, capabilities.find(item => grants.includes(item)) ?? capabilities[0]);
}

// Aluno = cliente + par e padrinhos. Os dados pessoais vêm do cadastro do cliente (módulo Clientes) e o acesso à
// plataforma de cursos é liberado aqui, com o usuário e a senha criados no cliente.
async function saveStudentImpl(input: StudentInput, platformAccess = false) {
  return updateLocal(data => {
    const actor = requireStaff(data, 'alunos');
    data.students ??= [];
    const current = input.id ? data.students.find(item => item.id === input.id) : undefined;
    if (input.id && !current) throw new LocalError('Aluno não encontrado. Atualize a lista e tente de novo.', 404);
    const client = data.accounts.find(item => item.id === text(input.clientId));
    if (!client) throw new LocalError('Escolha o cliente. Se a pessoa ainda não tem cadastro, cadastre em Clientes.', 400);
    if (client.archived) throw new LocalError('Cliente arquivado: reative o cadastro em Clientes antes.', 409);
    try { validatePerson(personOf(client), client.profile.birthDate); }
    catch (caught) { throw new LocalError(`Complete o cadastro do cliente antes: ${(caught as Error).message.toLowerCase()}`, 400); }
    if (data.students.some(item => item.id !== current?.id && (item.clientId === client.id || item.cpf === client.profile.cpf))) throw new LocalError('Este cliente já está cadastrado como aluno.', 409);
    if (platformAccess && !client.password) throw new LocalError('Este cliente ainda não tem usuário e senha. Crie o acesso no cadastro do cliente.', 409);
    const extra = { partner: text(input.partner).slice(0, 100), sponsorOne: text(input.sponsorOne).slice(0, 100), sponsorTwo: text(input.sponsorTwo).slice(0, 100) };
    const at = nowIso();
    const student: Student = current ? Object.assign(current, extra) : { ...personOf(client, extra), id: uid(), clientId: client.id, createdAt: at, updatedAt: at };
    if (!current) data.students.push(student);
    syncStudentFromClient(data, student, client);
    const before = student.accountId;
    if (platformAccess) {
      student.accountId = client.id;
      for (const enrollment of data.enrollments.filter(item => item.studentId === student.id && !item.accountId)) enrollment.accountId = client.id;
    } else if (before) {
      delete student.accountId;
      // Inscrição comprada pelo próprio cliente no site continua na conta dele.
      for (const enrollment of data.enrollments.filter(item => item.studentId === student.id && item.accountId === before)) {
        if (data.orders.find(order => order.id === enrollment.orderId)?.accountId !== before) delete enrollment.accountId;
      }
    }
    if (Boolean(before) !== platformAccess) audit(data, actor, platformAccess ? 'Acesso do aluno liberado' : 'Acesso do aluno retirado', student.id, { after: client.username ?? client.profile.email });
    audit(data, actor, 'Aluno salvo', student.id, { after: student.name });
    return { id: student.id, access: platformAccess ? 'LIBERADO' as const : null };
  });
}
export const saveStudent = command('alunos/salvar', saveStudentImpl);

// Termo assinado no papel, na aula: a equipe registra o aceite da versão vigente.
export const registerPaperTerm = command('termos/assinatura-papel', (enrollmentId: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  const term = data.terms.at(-1);
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  if (!term) throw new LocalError('Publique o termo antes de registrar assinaturas.');
  if (currentAcceptance(data, enrollment)) return false;
  enrollment.terms.push({ ...term, signer: enrollment.participant.name, signedAt: nowIso(), channel: 'PAPEL', registeredBy: data.staff?.name ?? actor });
  audit(data, actor, 'Termo em papel registrado', enrollment.id, { after: `versão ${term.version}` });
  reconcileQuotas(data);
  return true;
}));

// Libera a assinatura online antes do fim da primeira aula, sem prazo (o "Enviar termo com prazo" também libera).
export const openOnlineTerm = command('termos/liberar-online', (enrollmentId: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  if (!data.terms.at(-1)) throw new LocalError('Publique o termo antes de liberar a assinatura.');
  if (currentAcceptance(data, enrollment) || enrollment.termOpenedAt) return false;
  enrollment.termOpenedAt = nowIso();
  audit(data, actor, 'Assinatura online do termo liberada', enrollment.id, { after: `versão ${data.terms.at(-1)!.version}` });
  return true;
}));

// Desfaz um aceite em papel registrado por engano: o aluno volta a assinar online na Minha Conta. Só o papel pode
// ser desfeito (o termo assinado online é definitivo). O motivo fica na auditoria; cotas já entregues continuam valendo.
export const undoPaperTerm = command('termos/desfazer-papel', (enrollmentId: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  const motive = text(reason).replace(/\s+/g, ' ').slice(0, 300);
  if (motive.length < 5) throw new LocalError('Informe o motivo para desfazer o registro em papel.');
  const acceptance = currentAcceptance(data, enrollment);
  if (!acceptance) return false;
  if (acceptance.channel !== 'PAPEL') throw new LocalError('Só o registro em papel pode ser desfeito. O termo assinado online é definitivo.', 409);
  enrollment.terms = enrollment.terms.filter(item => item !== acceptance);
  enrollment.termOpenedAt ??= nowIso();
  audit(data, actor, 'Registro de termo em papel desfeito', enrollment.id, { before: `versão ${acceptance.version} · papel em ${acceptance.signedAt.slice(0, 10)}${acceptance.registeredBy ? ` por ${acceptance.registeredBy}` : ''}`, reason: motive });
  return true;
}));

// Entrega a cota (10 ingressos para o compromisso de 7) a todos os inscritos ativos da turma. Quem ainda não assinou
// o termo fica de fora quando a turma exige o termo.
export const issueGroupQuotas = command('cotas/gerar-turma', (groupId: number) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const group = findGroup(data, groupId);
  const event = data.events.find(item => item.id === group.rules.eventId);
  if (!event) throw new LocalError('Escolha o baile dos ingressos no combinado de ingressos da turma.');
  const count = group.details?.initialTickets ?? 10;
  const pending = data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA' && !item.quotaIssued);
  const skipped: string[] = [];
  let issued = 0;
  for (const enrollment of pending) {
    if (eventAvailability(data, event) < count) throw new LocalError(`O baile não tem ${count} ingressos livres para o próximo aluno. Ingressos entregues a ${issued} aluno(s).`, 409);
    issueQuota(data, group, enrollment, event, actor);
    issued += 1;
  }
  if (issued) audit(data, actor, 'Ingressos da turma entregues', String(groupId), { after: `${issued} aluno(s) · ${count} ingressos cada` });
  return { issued, skipped };
}));

// Ingressos a mais pedidos pelo aluno (na aula ou pelo WhatsApp).
export const addExtraTickets = command('cotas/adicionar', (enrollmentId: string, quantity: number, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  const group = findGroup(data, enrollment.groupId);
  const event = data.events.find(item => item.id === group.rules.eventId);
  if (!event) throw new LocalError('Escolha o baile dos ingressos no combinado de ingressos da turma.');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) throw new LocalError('Informe de 1 a 30 ingressos.');
  if (eventAvailability(data, event) < quantity) throw new LocalError('O baile não tem ingressos livres suficientes.', 409);
  emitTickets(data, event, repeat(quantity, { enrollmentId, price: enrollment.quotaPlan?.price ?? event.price, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'EXTRA' }), { prefix: 'COTA' });
  audit(data, actor, 'Ingressos adicionais entregues', enrollmentId, { after: `${quantity} ingresso(s)`, reason: text(reason) || 'Pedido do aluno' });
  return quantity;
}));

// Cortesia de ingressos ao aluno (ex.: vendeu os 10, pegou mais e a coordenação dá alguns): ingressos novos grátis
// (pela plataforma ou números do bloco em papel) ou ingressos dele ainda em aberto isentados. Ficam pagos com valor zero,
// válidos na portaria, fora das vendas e do financeiro. Exige Financeiro e a justificativa.
export type TicketCourtesyInput = { quantity?: number; numbers?: string; codes?: string[]; note: string };
export const grantTicketCourtesy = command('cotas/cortesia', (enrollmentId: string, input: TicketCourtesyInput) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  const note = text(input?.note);
  if (note.length < 5) throw new LocalError('Informe o motivo da cortesia (mínimo de 5 caracteres).');
  const at = nowIso(), by = data.staff?.name ?? String(actor);
  const codes = [...new Set(input.codes ?? [])];
  if (codes.length) {
    const list = codes.map(code => data.tickets.find(item => item.code === code && item.enrollmentId === enrollmentId));
    if (list.some(item => !item || item.finance !== 'ABERTO' || item.kind !== 'EXTRA')) throw new LocalError('Escolha só ingressos adicionais do aluno em aberto (sem baixa nem pedido em análise). Para isentar o compromisso de venda, use a cortesia da inscrição.', 409);
    for (const ticket of list as Ticket[]) Object.assign(ticket, { courtesy: { at, by, note, price: ticket.price, kind: 'EXTRA' }, kind: 'CORTESIA', price: 0, finance: 'PAGO', paidAt: at, paidWith: 'Cortesia' });
    audit(data, actor, 'Ingressos de cortesia lançados', enrollmentId, { after: `${list.length} ingresso(s) em aberto isentado(s): ${(list as Ticket[]).map(ticketLabel).join(', ')}`, reason: note });
    return list.length;
  }
  const group = findGroup(data, enrollment.groupId);
  const event = data.events.find(item => item.id === group.rules.eventId);
  if (!event) throw new LocalError('Escolha o baile dos ingressos no combinado de ingressos da turma.');
  const draft = { enrollmentId, price: 0, finance: 'PAGO' as const, access: 'DISPONIVEL' as const, kind: 'CORTESIA' as const, paidAt: at, paidWith: 'Cortesia', courtesy: { at, by, note } };
  let tickets: Ticket[];
  if (text(input.numbers)) tickets = emitPaperTickets(data, event, parseTicketNumbers(String(input.numbers)), draft);
  else {
    const quantity = Number(input.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) throw new LocalError('Informe de 1 a 30 ingressos de cortesia.');
    if (eventAvailability(data, event) < quantity) throw new LocalError('O baile não tem ingressos livres suficientes.', 409);
    tickets = emitTickets(data, event, repeat(quantity, draft), { prefix: 'CORT' });
  }
  audit(data, actor, 'Ingressos de cortesia lançados', enrollmentId, { after: `${tickets.length} ingresso(s) novo(s): ${tickets.map(ticketLabel).join(', ')} · ${event.title}`, reason: note });
  return tickets.length;
}));

// Desfaz a cortesia de ingressos que estavam em aberto: voltam ao valor anterior, em aberto, para baixa. Usado na portaria não volta.
// Ingressos de cortesia novos saem por "Cancelar ingressos" (cotas/devolver).
export const revokeTicketCourtesy = command('cotas/cortesia-desfazer', (enrollmentId: string, codes: string[], reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (text(reason).length < 5) throw new LocalError('Informe o motivo (mínimo de 5 caracteres).');
  const list = [...new Set(codes ?? [])].map(code => data.tickets.find(item => item.code === code && item.enrollmentId === enrollmentId));
  if (!list.length || list.some(item => !item || item.kind !== 'CORTESIA' || item.courtesy?.price === undefined || item.finance !== 'PAGO')) throw new LocalError('Só a cortesia de ingressos isentados pode ser desfeita.', 409);
  if (list.some(item => item!.access === 'UTILIZADO')) throw new LocalError('Ingresso já usado na portaria não volta para em aberto.', 409);
  for (const ticket of list as Ticket[]) { ticket.price = ticket.courtesy!.price!; ticket.kind = ticket.courtesy!.kind ?? 'EXTRA'; ticket.finance = 'ABERTO'; delete ticket.paidAt; delete ticket.paidWith; delete ticket.courtesy; }
  audit(data, actor, 'Cortesia de ingressos desfeita', enrollmentId, { after: (list as Ticket[]).map(ticketLabel).join(', '), reason: text(reason) });
  return list.length;
}));

// Ingressos em papel entregues ao aluno (bloco impresso): entram na cota como os da plataforma, com os números do papel.
// A primeira entrega é a cota; as seguintes, adicionais. O termo não é exigido para entregar.
export const registerPaperQuota = command('cotas/registrar-papel', (enrollmentId: string, numbers: string, price?: number) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  const group = findGroup(data, enrollment.groupId);
  const event = data.events.find(item => item.id === group.rules.eventId);
  if (!event) throw new LocalError('Escolha o baile dos ingressos no combinado de ingressos da turma.');
  const value = price === undefined || price === null || Number.isNaN(Number(price)) ? enrollment.quotaPlan?.price ?? event.price : Number(price);
  if (value < 0 || value > 10000) throw new LocalError('Valor do ingresso inválido.');
  const list = parseTicketNumbers(numbers);
  emitPaperTickets(data, event, list, { enrollmentId, price: value, finance: 'ABERTO', access: 'DISPONIVEL', kind: enrollment.quotaIssued ? 'EXTRA' : 'COTA' });
  enrollment.quotaIssued = true;
  delete enrollment.quotaCanceled;
  audit(data, actor, 'Ingressos em papel registrados', enrollmentId, { after: `${list.length} ingresso(s) · nº ${numberRanges(list)} · ${event.title}` });
  return list.length;
}));

// Devolução ou cancelamento de ingressos da cota (em aberto ou pagos; pago exige motivo e entra como estorno no financeiro).
// Usado na portaria e baixa em análise não saem. O ingresso sai do saldo do aluno e libera a vaga e o número no baile
// (a próxima entrega pode usar o mesmo número para outra pessoa).
export const closeQuotaTickets = command('cotas/devolver', (enrollmentId: string, codes: string[], outcome: 'DEVOLVIDO' | 'CANCELADO', reason = '') => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (outcome !== 'DEVOLVIDO' && outcome !== 'CANCELADO') throw new LocalError('Escolha devolver ou cancelar.');
  const note = text(reason).slice(0, 300);
  if (outcome === 'CANCELADO' && note.length < 3) throw new LocalError('Informe o motivo do cancelamento.');
  const wanted = [...new Set(Array.isArray(codes) ? codes.map(String) : [])];
  if (!wanted.length) throw new LocalError('Selecione os ingressos.');
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollmentId && wanted.includes(item.code));
  if (tickets.length !== wanted.length) throw new LocalError('Ingresso não encontrado nesta inscrição.', 404);
  return closeTickets(data, actor, enrollmentId, tickets, outcome, note);
}));

export const ticketClosable = (ticket: Ticket) => ticket.access === 'DISPONIVEL' && (ticket.finance === 'ABERTO' || ticket.finance === 'PAGO');

// Fecha ingressos da cota. Pago também sai (erro de entrega ou teste), com motivo: o financeiro registra o estorno na data do cancelamento.
// Usado na portaria e com baixa em análise não saem; o número fica livre para outra entrega (tickets.ts, holdsNumber).
export function closeTickets(data: LocalData, actor: Role, enrollmentId: string, tickets: Ticket[], outcome: 'DEVOLVIDO' | 'CANCELADO', note: string) {
  const verb = outcome === 'DEVOLVIDO' ? 'devolvidos' : 'cancelados';
  const used = tickets.filter(item => item.access === 'UTILIZADO');
  if (used.length) throw new LocalError(`Ingresso já usado na portaria não pode ser ${outcome === 'DEVOLVIDO' ? 'devolvido' : 'cancelado'}: ${used.map(ticketLabel).join(', ')}.`, 409);
  const review = tickets.filter(item => item.finance === 'RESERVADO');
  if (review.length) throw new LocalError(`Conclua ou recuse antes a solicitação de baixa em análise: ${review.map(ticketLabel).join(', ')}.`, 409);
  const blocked = tickets.filter(item => !ticketClosable(item));
  if (blocked.length) throw new LocalError(`Já estão fora do saldo: ${blocked.map(ticketLabel).join(', ')}.`, 409);
  const paid = tickets.filter(item => item.finance === 'PAGO');
  if (paid.length && note.length < 3) throw new LocalError(`Informe o motivo: ${paid.length} ingresso(s) já pago(s) serão ${verb} e entram como estorno no financeiro.`);
  const at = nowIso();
  const requests = new Map(data.quotaRequests.filter(item => item.status === 'PAGA').flatMap(item => item.codes.map(code => [code, item.paidAt] as const)));
  const manual = new Map(data.audit.filter(entry => entry.action === 'Baixa manual').map(entry => [entry.target, entry.at]));
  for (const ticket of tickets) {
    const paidAt = ticket.finance === 'PAGO' ? ticket.paidAt ?? requests.get(ticket.code) ?? manual.get(ticket.code) : undefined;
    Object.assign(ticket, { finance: 'CANCELADO', access: 'INVALIDO', closed: { as: outcome, at, by: actor, ...(note ? { reason: note } : {}), ...(ticket.finance === 'PAGO' ? { previous: 'PAGO', ...(paidAt ? { paidAt } : {}) } : {}) } });
  }
  const numbers = tickets.flatMap(item => item.number ? [item.number] : []);
  audit(data, actor, outcome === 'DEVOLVIDO' ? 'Ingressos devolvidos' : 'Ingressos cancelados', enrollmentId, { after: `${tickets.length} ingresso(s)${paid.length ? ` (${paid.length} pago(s), estornados)` : ''}${numbers.length ? ` · nº ${numberRanges(numbers)}` : ''}`, reason: note || undefined });
  return tickets.length;
}

export const receiptSignature = (data: LocalData, code: string) => data.enrollments.flatMap(item => item.ticketReceipts ?? []).find(item => item.codes.includes(code));
// Recibo da entrega: o aluno (ou quem retira por ele) assina no quadro os ingressos que recebeu agora.
// Vale para ingressos ainda válidos e sem recibo; a assinatura fica na inscrição, como prova da entrega.
// requestId: repetir a mesma tentativa devolve o recibo já gravado, sem erro e sem duplicar.
// Mesmas permissões da entrega (Financeiro, Alunos ou Frequência): quem entrega na aula também regulariza o recibo.
export const signTicketReceipt = command('cotas/assinar-recebimento', (enrollmentId: string, codes: string[], signature: string, signer: string = '', requestId: string = '') => updateLocal(data => {
  const grants = grantsOf(data);
  const actor = requireStaff(data, grants.includes('financeiro') ? 'financeiro' : grants.includes('alunos') ? 'alunos' : 'frequencia');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  const attempt = typeof requestId === 'string' && /^[\w-]{8,64}$/.test(requestId) ? requestId : undefined;
  const repeated = attempt && (enrollment.ticketReceipts ?? []).find(item => item.requestId === attempt);
  if (repeated) return repeated.id;
  const wanted = [...new Set(Array.isArray(codes) ? codes.map(String) : [])];
  if (!wanted.length) throw new LocalError('Selecione os ingressos entregues.');
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollmentId && wanted.includes(item.code));
  if (tickets.length !== wanted.length) throw new LocalError('Ingresso não encontrado nesta inscrição.', 404);
  if (tickets.some(item => item.finance === 'CANCELADO')) throw new LocalError('Ingresso devolvido ou cancelado não entra no recibo.', 409);
  const signed = tickets.filter(item => (enrollment.ticketReceipts ?? []).some(receipt => receipt.codes.includes(item.code)));
  if (signed.length) throw new LocalError(`Já têm recibo assinado: ${signed.map(ticketLabel).join(', ')}.`, 409);
  const problem = signatureProblem(signature);
  if (problem) throw new LocalError(problem, 422, 'ASSINATURA_INVALIDA');
  const name = text(signer).slice(0, 120) || enrollment.participant.name;
  const list = tickets.flatMap(item => item.number ? [item.number] : []);
  const receipt = { id: uid(), at: nowIso(), by: actor, byName: data.staff?.name || actor, signer: name, codes: tickets.map(item => item.code), ...(list.length ? { numbers: numberRanges(list) } : {}), signature, ...(attempt ? { requestId: attempt } : {}) };
  (enrollment.ticketReceipts ??= []).push(receipt);
  audit(data, actor, 'Recebimento de ingressos assinado', enrollmentId, { after: `${tickets.length} ingresso(s)${list.length ? ` · nº ${numberRanges(list)}` : ''} · ${name}` });
  return receipt.id;
}));

// Desfaz a entrega da cota (erro ou teste): fecha todos os ingressos ainda válidos do aluno e volta a cota para "não entregue".
// A entrega automática não refaz sozinha; só uma nova entrega da equipe (Entregar cotas, papel ou gerar da turma).
export const cancelQuotaDelivery = command('cotas/cancelar-entrega', (enrollmentId: string, outcome: 'DEVOLVIDO' | 'CANCELADO', reason: string = '') => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (outcome !== 'DEVOLVIDO' && outcome !== 'CANCELADO') throw new LocalError('Escolha devolver ou cancelar.');
  const note = text(reason).slice(0, 300);
  if (note.length < 3) throw new LocalError('Informe o motivo.');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!enrollment.quotaIssued) throw new LocalError('Os ingressos deste aluno não estão entregues.', 409);
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollmentId && item.finance !== 'CANCELADO');
  const total = tickets.length ? closeTickets(data, actor, enrollmentId, tickets, outcome, note) : 0;
  enrollment.quotaIssued = false;
  enrollment.quotaCanceled = { at: nowIso(), by: actor, reason: note };
  delete enrollment.quotaPlan;
  for (const notice of data.notices) if (notice.status === 'AGENDADA' && notice.key.startsWith(`cota-prazo:${enrollment.id}:`)) notice.status = 'CANCELADA';
  audit(data, actor, 'Entrega dos ingressos desfeita', enrollmentId, { after: `${total} ingresso(s) ${outcome === 'DEVOLVIDO' ? 'devolvido(s)' : 'cancelado(s)'}`, reason: note });
  return total;
}));

// Correção de um ingresso da cota: valor (enquanto em aberto), número do papel (único no baile e na capacidade) e portador.
export const editQuotaTicket = command('cotas/editar-ingresso', (enrollmentId: string, code: string, input: { price?: number; number?: number; holder?: string; holderCpf?: string }) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const ticket = data.tickets.find(item => item.enrollmentId === enrollmentId && item.code === code);
  if (!ticket) throw new LocalError('Ingresso não encontrado nesta inscrição.', 404);
  if (ticket.finance === 'CANCELADO') throw new LocalError('Ingresso cancelado ou devolvido não pode ser editado.', 409);
  const event = data.events.find(item => item.id === ticket.eventId);
  const before = `${ticketLabel(ticket)} · ${ticket.price} · ${ticket.holder ?? '—'}`;
  if (input?.price !== undefined && Number(input.price) !== ticket.price) {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price < 0 || price > 10_000) throw new LocalError('Valor do ingresso inválido.');
    if (ticket.finance !== 'ABERTO') throw new LocalError('O valor só muda enquanto o ingresso está em aberto.', 409);
    ticket.price = Math.round(price * 100) / 100;
  }
  if (input?.number !== undefined && Number(input.number) !== ticket.number) {
    const number = Number(input.number);
    if (ticket.origin !== 'PAPEL') throw new LocalError('Só o número do ingresso em papel pode ser corrigido; o da plataforma é fixo.', 409);
    if (ticket.access === 'UTILIZADO') throw new LocalError('Ingresso já usado na portaria.', 409);
    if (!Number.isInteger(number) || number < 1) throw new LocalError('Número inválido.');
    if (event && number > event.capacity) throw new LocalError(`A capacidade do baile vai até o nº ${ticketNumberLabel(event.capacity)}.`);
    if (data.tickets.some(item => item !== ticket && item.eventId === ticket.eventId && item.number === number && holdsNumber(item))) throw new LocalError(`O nº ${ticketNumberLabel(number)} já está registrado neste baile.`, 409, 'NUMERO_OCUPADO');
    ticket.number = number;
  }
  if (input?.holder !== undefined || input?.holderCpf !== undefined) {
    const holder = text(input.holder ?? ticket.holder ?? '').slice(0, 120), cpf = onlyDigits(input.holderCpf ?? ticket.holderCpf ?? '');
    if (cpf && !isValidCpf(cpf)) throw new LocalError('CPF do portador inválido.');
    if (holder) ticket.holder = holder; else delete ticket.holder;
    if (cpf) ticket.holderCpf = cpf; else delete ticket.holderCpf;
  }
  audit(data, actor, 'Ingresso editado', enrollmentId, { before, after: `${ticketLabel(ticket)} · ${ticket.price} · ${ticket.holder ?? '—'}` });
  return true;
}));

// Ingressos em papel vendidos fora da plataforma (avulsos, já pagos): nome de quem comprou; valem na portaria pelo número.
export const registerPaperSale = command('ingressos/registrar-papel', (eventId: number, numbers: string, input: { holder: string; holderCpf?: string; price: number }) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const event = data.events.find(item => item.id === Number(eventId));
  if (!event) throw new LocalError('Evento não encontrado.', 404);
  const holder = text(input?.holder).replace(/\s+/g, ' ').slice(0, 120), cpf = text(input?.holderCpf).replace(/\D/g, '');
  if (holder.split(' ').length < 2) throw new LocalError('Informe o nome completo de quem ficou com os ingressos.');
  if (cpf && !isValidCpf(cpf)) throw new LocalError('CPF inválido.');
  const price = Number(input?.price);
  if (!Number.isFinite(price) || price < 0 || price > 10000) throw new LocalError('Valor do ingresso inválido.');
  const list = parseTicketNumbers(numbers);
  emitPaperTickets(data, event, list, { holder, holderCpf: cpf || undefined, price, finance: 'PAGO', access: 'DISPONIVEL', paidAt: nowIso() });
  audit(data, actor, 'Ingressos em papel registrados', String(event.id), { after: `${list.length} ingresso(s) · nº ${numberRanges(list)} · ${holder} · pago` });
  return list.length;
}));

// Numera os ingressos emitidos antes da numeração (menores números livres, na ordem de emissão), sem trocar o código.
export const numberOldTickets = command('ingressos/numerar-antigos', (eventId: number) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const numbers = numberLegacyTickets(data, Number(eventId));
  if (numbers.length) audit(data, actor, 'Ingressos antigos numerados', String(eventId), { after: `${numbers.length} ingresso(s) · nº ${numberRanges(numbers)}` });
  return numbers.length;
}));

// Benefício por vendas: cortesia vira um ingresso pago de valor zero; mesa fica registrada para a reserva no baile.
export const decideBenefit = command('cotas/beneficio', (id: string, decision: 'CORTESIA' | 'MESA' | 'RECUSADO', note = '') => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const benefit = data.benefits?.find(item => item.id === id);
  if (!benefit) throw new LocalError('Benefício não encontrado.', 404);
  if (benefit.status !== 'PENDENTE') throw new LocalError('Este benefício já foi decidido.', 409);
  if (!['CORTESIA', 'MESA', 'RECUSADO'].includes(decision)) throw new LocalError('Escolha cortesia, mesa ou recusar.');
  if (decision === 'RECUSADO' && text(note).length < 3) throw new LocalError('Informe o motivo da recusa.');
  if (decision === 'CORTESIA') {
    const group = findGroup(data, benefit.groupId);
    const event = data.events.find(item => item.id === group.rules.eventId);
    if (!event) throw new LocalError('A turma não tem baile vinculado para a cortesia.');
    const [ticket] = emitTickets(data, event, [{ enrollmentId: benefit.enrollmentId, price: 0, finance: 'PAGO', access: 'DISPONIVEL', kind: 'CORTESIA', paidAt: nowIso() }], { prefix: 'CORT' });
    benefit.ticketCode = ticket.code;
  }
  Object.assign(benefit, { status: decision, decidedAt: nowIso(), decidedBy: data.staff?.name ?? actor, note: text(note) });
  enqueue(data, { key: `beneficio:${id}`, enrollmentId: benefit.enrollmentId, ...renderMessage(data, decision === 'CORTESIA' ? 'beneficio-cortesia' : decision === 'MESA' ? 'beneficio-mesa' : 'beneficio-recusado', { vendidos: benefit.milestone }) });
  if (decision !== 'RECUSADO') emitDomainEvent(data, 'beneficio.concedido', { enrollmentId: benefit.enrollmentId }, { anchor: id });
  audit(data, actor, 'Benefício decidido', benefit.enrollmentId, { after: decision, reason: text(note) });
  detectBenefits(data);
  return benefit.ticketCode ?? true;
}));

// Contato feito com o aluno (faltas, ingressos sem baixa, outros).
export const registerContact = command('inscricoes/contato', (enrollmentId: string, channel: ContactChannel, reason: string, note = '') => updateLocal(data => {
  const actor = staffWithAny(data, ['alunos', 'termos', 'financeiro']);
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!['WHATSAPP', 'EMAIL', 'TELEFONE', 'PRESENCIAL'].includes(channel)) throw new LocalError('Escolha o canal do contato.');
  if (text(reason).length < 3) throw new LocalError('Informe o motivo do contato.');
  (enrollment.contacts ??= []).unshift({ id: uid(), at: nowIso(), channel, reason: text(reason), note: text(note), by: data.staff?.name ?? actor });
  audit(data, actor, 'Contato registrado', enrollment.id, { after: channel, reason: text(reason) });
  return true;
}));

// Envio pelo WhatsApp (wa.me) ou e-mail (mailto) feito no aparelho da equipe: fica registrado na fila de mensagens e no histórico do aluno.
export const logMessage = command('mensagens/registrar-envio', (target: MessageTarget, channel: SendChannel, title: string, body: string) => updateLocal(data => {
  const actor = staffWithAny(data, target?.clientId ? ['clientes', 'alunos'] : ['alunos', 'financeiro', 'termos', 'formatura']);
  if (channel !== 'WHATSAPP' && channel !== 'EMAIL') throw new LocalError('Canal inválido.');
  const enrollment = target?.enrollmentId ? data.enrollments.find(item => item.id === target.enrollmentId) : undefined;
  const order = target?.orderId ? data.orders.find(item => item.id === target.orderId) : undefined;
  const client = target?.clientId ? data.accounts.find(item => item.id === target.clientId) : undefined;
  if (!enrollment && !order && !client) throw new LocalError('Informe o cliente, a inscrição ou o pedido da mensagem.', 404);
  if (text(title).length < 2 || text(body).length < 2) throw new LocalError('A mensagem está vazia.');
  data.notices.unshift({ key: `envio:${uid()}`, enrollmentId: enrollment?.id, orderId: order?.id, title: text(title).slice(0, 140), text: text(body).slice(0, 2000), at: nowIso(), status: 'REGISTRADA' });
  if (enrollment) (enrollment.contacts ??= []).unshift({ id: uid(), at: nowIso(), channel, reason: text(title).slice(0, 140), note: 'Mensagem enviada pelo painel', by: data.staff?.name ?? actor });
  audit(data, actor, 'Mensagem enviada', enrollment?.id ?? client?.id ?? String(order?.id), { after: channel === 'WHATSAPP' ? 'WhatsApp' : 'E-mail', reason: text(title).slice(0, 140) });
  return true;
}));

const sponsorsOf = (enrollment: Enrollment) => [enrollment.graduation?.sponsorOne ?? enrollment.participant.sponsorOne, enrollment.graduation?.sponsorTwo ?? enrollment.participant.sponsorTwo].map(item => text(item)).filter(Boolean);
export const graduates = (data: LocalData, group: Group) => data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA' && !['DESISTENTE', 'TRANSFERIDO', 'TRANCADO', 'NAO_FORMADO'].includes(situationOf(item, group)));

// Formatura da turma: um certificado por aluno e um por casal de padrinhos. Quem não cumpre as presenças mínimas fica de fora.
export const issueGroupCertificates = command('formatura/emitir-turma', (groupId: number) => updateLocal(data => {
  const actor = requireStaff(data, 'formatura');
  const group = findGroup(data, groupId);
  data.certificates ??= [];
  const issuedAt = nowIso();
  const result = { students: 0, sponsors: 0, skipped: [] as string[] };
  for (const enrollment of graduates(data, group)) {
    if (attendanceCount(enrollment, 'PRESENTE') < group.rules.minimumCertificateAttendances) { result.skipped.push(enrollment.participant.name); continue; }
    const name = text(enrollment.graduation?.certificateName) || enrollment.participant.name;
    const mine = data.certificates.filter(item => item.enrollmentId === enrollment.id);
    const base = { groupId, enrollmentId: enrollment.id, course: group.title, issuedAt, operator: data.staff?.name ?? actor };
    if (!mine.some(item => item.kind === 'ALUNO')) {
      const certificate: Certificate = { ...base, id: uid(), code: codeFor('CERT'), kind: 'ALUNO', names: [name] };
      data.certificates.push(certificate);
      enrollment.certificate ??= { certificateName: name, partner: text(enrollment.graduation?.partner ?? enrollment.participant.partner), sponsorOne: sponsorsOf(enrollment)[0] ?? '', sponsorTwo: sponsorsOf(enrollment)[1] ?? '', code: certificate.code, issuedAt, operator: actor, course: group.title, ceremony: group.rules.ceremony };
      result.students += 1;
    }
    const sponsors = sponsorsOf(enrollment);
    if (sponsors.length && !mine.some(item => item.kind === 'PADRINHOS')) {
      data.certificates.push({ ...base, id: uid(), code: codeFor('CERT'), kind: 'PADRINHOS', names: sponsors });
      result.sponsors += 1;
    }
  }
  if (result.students || result.sponsors) audit(data, actor, 'Certificados da turma emitidos', String(groupId), { after: `${result.students} aluno(s) · ${result.sponsors} casal(is) de padrinhos` });
  return result;
}));

export const saveCertificateTemplate = command('configuracoes/certificado', (input: Partial<CertificateTemplate>) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const value: CertificateTemplate = {
    background: String(input.background ?? ''), title: text(input.title), studentText: text(input.studentText), sponsorText: text(input.sponsorText),
    signatureImage: String(input.signatureImage ?? ''), signerName: text(input.signerName), signerRole: text(input.signerRole), accent: text(input.accent) || defaultCertificateTemplate.accent
  };
  if (value.title.length < 3) throw new LocalError('Informe o título do certificado.');
  if (!value.studentText.includes('{nome}')) throw new LocalError('O texto do aluno precisa ter o campo {nome}.');
  if (value.sponsorText && !value.sponsorText.includes('{nomes}')) throw new LocalError('O texto dos padrinhos precisa ter o campo {nomes}.');
  if (!value.signerName) throw new LocalError('Informe quem assina o certificado.');
  if (!/^#[0-9a-f]{6}$/i.test(value.accent)) throw new LocalError('Escolha uma cor válida.');
  for (const image of [value.background, value.signatureImage]) {
    if (image && (!/^data:image\/(png|jpeg|webp);base64,/.test(image) && !/^https:\/\//.test(image))) throw new LocalError('Use imagens PNG, JPG ou WebP.');
    if (image.length > imageLimit) throw new LocalError('A imagem passa de 1 MB. Use uma versão menor.');
  }
  data.certificateTemplate = value;
  audit(data, actor, 'Modelo de certificado salvo', 'certificado');
  return true;
}));

// Texto final do certificado com os campos trocados.
export function certificateText(data: LocalData, certificate: Certificate) {
  const template = certificateTemplateOf(data);
  const enrollment = data.enrollments.find(item => item.id === certificate.enrollmentId);
  const group = data.groups.find(item => item.id === certificate.groupId);
  const date = new Date(certificate.issuedAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });
  const names = certificate.names.join(' e ');
  const fields: Record<string, string> = {
    nome: names, nomes: names, curso: certificate.course, data: date, cidade: group?.city ?? '', aluno: enrollment?.graduation?.certificateName || enrollment?.participant.name || '',
    presencas: String(enrollment ? attendanceCount(enrollment, 'PRESENTE') : 0), padrinhos: enrollment ? sponsorsOf(enrollment).join(' e ') : ''
  };
  return (certificate.kind === 'ALUNO' ? template.studentText : template.sponsorText || defaultCertificateTemplate.sponsorText).replace(/\{(\w+)\}/g, (match, key: string) => fields[key] ?? match);
}
