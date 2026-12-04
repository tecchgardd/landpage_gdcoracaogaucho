import { codeFor, nowIso, requireAccount, text, uid } from './accounts';
import { eventAvailability, moneyTotal } from './catalog';
import { attendanceCount, currentAcceptance, deliveryCheck, detailsOf, financeOf, mayGraduate, maySign, termStatus } from './journey';
import { render, templateFor } from './messages';
import { LocalError } from './mode';
import { readLocal, updateLocal } from './storage';
import type { Audit, Capability, Enrollment, Graduation, Group, LocalData, Notice, QuotaRequest, Role, Ticket } from './types';

export { attendanceCount, currentAcceptance, mayGraduate, maySign } from './journey';

export const roles: Record<Role, { label: string; grants: Capability[] }> = {
  admin: { label: 'Administração', grants: ['catalogo', 'frequencia', 'entrega', 'acertos', 'financeiro', 'evento', 'alunos', 'formatura', 'termos', 'automacoes', 'auditoria'] },
  // O professor atua somente nas turmas em que é o responsável (requireGroup).
  professor: { label: 'Professor', grants: ['frequencia', 'entrega', 'acertos'] },
  financeiro: { label: 'Financeiro', grants: ['financeiro', 'acertos'] },
  evento: { label: 'Portaria', grants: ['evento'] },
  suporte: { label: 'Suporte', grants: ['alunos'] }
};

export function requireStaff(data: LocalData, capability: Capability) {
  const role = data.staff?.role;
  if (!role || !roles[role].grants.includes(capability)) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  return role;
}

// Autorização por vínculo: o professor só opera turmas atribuídas ao seu e-mail. Os demais perfis com a permissão atuam em todas.
export function requireGroup(data: LocalData, capability: Capability, group: Group) {
  const role = requireStaff(data, capability);
  if (role === 'professor' && (!data.staff?.email || detailsOf(group).professorEmail !== data.staff.email)) {
    throw new LocalError('Você não tem acesso a esta turma.', 403);
  }
  return role;
}
export const staffGroups = (data: LocalData) => data.groups.filter(group => {
  try { requireGroup(data, 'frequencia', group); return true; } catch { return false; }
});
const staffLabel = (data: LocalData) => data.staff?.email ?? data.staff?.role ?? 'sistema';

export function audit(data: LocalData, actor: Audit['actor'], action: string, target: string, changes: Pick<Audit, 'before' | 'after' | 'reason'> = {}) {
  data.audit.unshift({ id: uid(), at: nowIso(), actor, action, target, ...changes });
}

export function enqueue(data: LocalData, item: Omit<Notice, 'status' | 'at'> & { at?: string }) {
  if (!data.notices.some(entry => entry.key === item.key)) data.notices.unshift({ ...item, at: item.at ?? nowIso(), status: 'AGENDADA' });
}

const spDate = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', ...options });
const brl = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export function varsFor(data: LocalData, enrollment: Enrollment, extra: Record<string, string | number> = {}) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const details = group ? detailsOf(group) : undefined;
  const finance = group ? financeOf(data, group, enrollment) : undefined;
  const first = group?.lessons[0]?.date;
  const deadline = group?.lessons.at(-1)?.date;
  return {
    primeiro_nome: enrollment.participant.name.split(/\s+/)[0] ?? '', local: group ? `${group.place}, ${group.city}` : '',
    endereco: details?.address || 'endereço na plataforma', horario: details?.schedule || (first ? spDate(first, { timeStyle: 'short' }) : ''),
    data_inicio: first ? spDate(first, { dateStyle: 'long' }) : '', prazo_final: deadline ? spDate(deadline, { dateStyle: 'long' }) : '',
    aula_entrega: group?.rules.quotaLesson ?? 4, quantidade_pendentes: finance?.pending ?? 0, saldo_devedor: brl(finance?.balance ?? 0),
    quantidade_recebidos: finance?.received ?? 0, valor_total: brl(finance?.total ?? 0), faltas: attendanceCount(enrollment, 'FALTA'), ...extra
  };
}

export function notify(data: LocalData, template: string, enrollment: Enrollment, options: { key?: string; at?: string; calendar?: boolean; vars?: Record<string, string | number> } = {}) {
  const model = templateFor(data, template);
  const vars = varsFor(data, enrollment, options.vars);
  enqueue(data, { key: options.key ?? `${template}:${enrollment.id}`, enrollmentId: enrollment.id, template, calendar: options.calendar, at: options.at,
    title: render(model.title, vars), text: render(model.text, vars) });
}

// Agenda a régua de mensagens das aulas (09h de Brasília). A chave inclui a versão do calendário: ao remarcar a turma,
// as mensagens agendadas são canceladas e reagendadas (adminCatalog.saveGroup).
export function scheduleReminders(data: LocalData, enrollment: Enrollment, group: Group) {
  const total = group.lessons.length;
  const plan: Array<[string, number, number, number?]> = [
    ['vespera-aula-1', 1, -1], ['dia-aula-1', 1, 0], ['aula-2', 2, 0], ['aula-3', 3, 0], ['termo-pendente', group.rules.quotaLesson, -2],
    ['aula-4', group.rules.quotaLesson, -1], ['aula-5', 5, 0], ['aula-6', 6, 0], ['aula-7-financeiro', total - 3, 0], ['aula-8-financeiro', total - 2, 0],
    ['aula-9-prazo', total - 1, 0], ['vespera-aula-10-coquetel', total, -1], ['aula-10-celebracao', total, 0], ['aula-10-prazo', total, 0, 12], ['pos-coquetel', total, 1]
  ];
  const event = data.events.find(item => item.id === group.rules.eventId);
  for (const [template, position, offset, hour = 9] of plan) {
    const lesson = group.lessons[position - 1];
    if (!lesson || lesson.status !== 'AGENDADA' || (template.startsWith('aula-') && position > total)) continue;
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(lesson.date));
    const time = Date.parse(`${day}T${String(hour).padStart(2, '0')}:00:00-03:00`) + offset * 86_400_000;
    if (time <= Date.parse(enrollment.joinedAt) || (offset <= 0 && time > Date.parse(lesson.date))) continue;
    notify(data, template, enrollment, { key: `${template}:${enrollment.id}:${group.scheduleVersion}`, at: new Date(time).toISOString(), calendar: true });
  }
  if (event && Date.parse(event.date) > Date.parse(enrollment.joinedAt)) {
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(event.date));
    for (const [template, offset] of [['vespera-formatura', -1], ['dia-formatura', 0]] as const) {
      const time = Date.parse(`${day}T09:00:00-03:00`) + offset * 86_400_000;
      if (time > Date.now()) notify(data, template, enrollment, { key: `${template}:${enrollment.id}:${group.scheduleVersion}`, at: new Date(time).toISOString(), calendar: true });
    }
  }
}

export function findGroup(data: LocalData, id: number) {
  const group = data.groups.find(item => item.id === id);
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  return group;
}

export function ownEnrollment(data: LocalData, id: string) {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.id === id && item.accountId === account.id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada nesta conta.', 404);
  return enrollment;
}

function updateAbsenceNotice(data: LocalData, group: Group, enrollment: Enrollment) {
  if (group.rules.absenceAlert > 0 && attendanceCount(enrollment, 'FALTA') >= group.rules.absenceAlert) {
    notify(data, 'terceira-falta', enrollment, { key: `faltas:${enrollment.id}:${group.rules.absenceAlert}` });
  }
}

const settled = (status: string) => status === 'ENCERRADA' || status === 'CANCELADA';

export function changeLesson(groupId: number, lessonId: string, transition: 'abrir' | 'encerrar' | 'cancelar', reason = '') {
  return updateLocal(data => {
    const group = findGroup(data, groupId);
    const actor = requireGroup(data, 'frequencia', group);
    const index = group.lessons.findIndex(item => item.id === lessonId);
    const lesson = group.lessons[index];
    if (!lesson) throw new LocalError('Aula não encontrada.', 404);
    const before = lesson.status;
    if (transition === 'cancelar') {
      // Aula cancelada não gera falta e não bloqueia o calendário.
      if (before !== 'AGENDADA' || !reason.trim()) throw new LocalError('Só aulas agendadas podem ser canceladas, com justificativa.');
      lesson.status = 'CANCELADA';
      lesson.cancelReason = reason.trim();
    } else if (transition === 'abrir') {
      if (before !== 'AGENDADA' || group.lessons.slice(0, index).some(item => !settled(item.status)) || group.status !== 'PUBLICADO') {
        throw new LocalError('Encerre as aulas anteriores para abrir esta aula.');
      }
      lesson.status = 'ABERTA';
      lesson.openedAt = nowIso();
    } else {
      if (before !== 'ABERTA') throw new LocalError('Abra a aula antes de encerrá-la.');
      lesson.status = 'ENCERRADA';
      lesson.closedAt = nowIso();
      for (const enrollment of data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA' && item.joinedAt <= (lesson.openedAt ?? lesson.closedAt!))) {
        enrollment.attendance[lesson.id] ??= { state: 'FALTA', at: lesson.closedAt, actor, reason: 'Encerramento da aula' };
        updateAbsenceNotice(data, group, enrollment);
        if (index === 0) notify(data, 'pos-aula-1', enrollment);
      }
    }
    audit(data, actor, transition === 'abrir' ? 'Aula aberta' : transition === 'encerrar' ? 'Aula encerrada' : 'Aula cancelada', lesson.id, { before, after: lesson.status, reason: reason.trim() || undefined });
  });
}

export function registerAttendance(groupId: number, lessonId: string, identifier: string, state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA', reason = '') {
  return updateLocal(data => {
    const group = findGroup(data, groupId);
    const actor = requireGroup(data, 'frequencia', group);
    const lesson = group.lessons.find(item => item.id === lessonId);
    const enrollment = data.enrollments.find(item => item.qr === identifier.trim().toUpperCase() || item.id === identifier);
    if (!lesson || !['ABERTA', 'ENCERRADA'].includes(lesson.status) || !enrollment || enrollment.groupId !== groupId || enrollment.status !== 'ATIVA') {
      throw new LocalError('O código não identifica uma matrícula ativa desta turma ou a aula ainda não abriu.');
    }
    const before = enrollment.attendance[lessonId]?.state;
    if (before === state) return false;
    if ((before || lesson.status === 'ENCERRADA' || enrollment.id === identifier || state !== 'PRESENTE') && !reason.trim()) {
      throw new LocalError('Informe um motivo para o registro manual ou a correção.');
    }
    enrollment.attendance[lessonId] = { state, at: nowIso(), actor, reason: reason.trim() || 'Leitura do QR' };
    audit(data, actor, 'Frequência registrada', `${enrollment.id}/${lessonId}`, { before, after: state, reason: reason.trim() });
    if (lesson.status === 'ENCERRADA') updateAbsenceNotice(data, group, enrollment);
    return true;
  });
}

async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

// Somente o participante dono da matrícula assina: o comprador de uma inscrição de terceiro não tem acesso a ela.
export async function signTerm(id: string, version: number) {
  const current = readLocal().terms.find(item => item.version === version);
  const fingerprint = current ? await digest(current.text) : '';
  return updateLocal(data => {
    const enrollment = ownEnrollment(data, id);
    if (!maySign(findGroup(data, enrollment.groupId), enrollment)) throw new LocalError('O termo ainda não foi disponibilizado para esta matrícula. Ele é liberado após a primeira aula.');
    const term = data.terms.at(-1);
    if (!term || term.version !== version || !current || term.text !== current.text) throw new LocalError('A versão do termo mudou. Leia a versão vigente.');
    if (!currentAcceptance(data, enrollment)) {
      enrollment.terms.push({ ...term, signer: enrollment.participant.name, signedAt: nowIso(),
        evidence: { accountId: enrollment.accountId!, userAgent: typeof navigator !== 'undefined' ? String(navigator.userAgent ?? '').slice(0, 200) : '', digest: fingerprint } });
      audit(data, 'aluno', 'Termo aceito', id, { after: String(version) });
    }
  });
}

export const publishTerm = (value: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (value.trim().length < 20) throw new LocalError('Informe o texto completo do termo.');
  // Versões anteriores permanecem intactas: os aceites guardam o texto que foi assinado.
  const version = (data.terms.at(-1)?.version ?? 0) + 1;
  data.terms.push({ version, text: value.trim(), at: nowIso() });
  audit(data, actor, 'Termo publicado', String(version));
});

// Lote de ingressos impressos para comercialização pelos alunos. Compartilha o estoque do evento com a loja.
export const generateLot = (eventId: number, quantity: number, label: string) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = data.events.find(item => item.id === eventId);
  if (!event) throw new LocalError('Evento não encontrado.', 404);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500 || !text(label)) throw new LocalError('Informe a identificação do lote e uma quantidade entre 1 e 500.');
  if (eventAvailability(data, event) < quantity) throw new LocalError('O estoque do evento não comporta este lote.');
  for (let index = 0; index < quantity; index += 1) {
    data.tickets.push({ code: codeFor('FIS'), eventId, price: event.price, finance: 'ESTOQUE', access: 'DISPONIVEL', kind: 'FISICO', lot: text(label),
      history: [{ at: nowIso(), actor, action: 'Gerado no lote', note: text(label) }] });
  }
  audit(data, actor, 'Lote de ingressos gerado', String(eventId), { after: `${quantity} · ${text(label)}` });
  return quantity;
});

export const stockFor = (data: LocalData, eventId: number) => data.tickets.filter(item => item.eventId === eventId && item.kind === 'FISICO' && item.finance === 'ESTOQUE');

// Entrega física confirmada pelo professor. As regras ficam aqui (não na interface): etapa, termo, vínculo e disponibilidade.
export const deliverTickets = (enrollmentId: string, codes: string[]) => updateLocal(data => {
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Matrícula não encontrada.', 404);
  const group = findGroup(data, enrollment.groupId);
  const actor = requireGroup(data, 'entrega', group);
  const check = deliveryCheck(data, group, enrollment);
  if (!check.allowed) throw new LocalError(`Entrega não autorizada: ${check.reasons.join(' ')}`, 409);
  const unique = [...new Set(codes.map(code => code.trim().toUpperCase()).filter(Boolean))];
  if (!unique.length || unique.length !== codes.filter(code => code.trim()).length) throw new LocalError('Informe códigos de ingresso sem repetição.');
  if (unique.length > check.remaining) throw new LocalError(`Restam ${check.remaining} ingresso(s) a entregar para esta matrícula.`);
  const tickets = unique.map(code => data.tickets.find(item => item.code === code));
  if (tickets.some(ticket => !ticket || ticket.kind !== 'FISICO' || ticket.eventId !== group.rules.eventId || ticket.finance !== 'ESTOQUE')) {
    throw new LocalError('Algum código não pertence ao estoque disponível deste evento ou já foi atribuído.', 409);
  }
  const at = nowIso();
  for (const ticket of tickets as Ticket[]) {
    Object.assign(ticket, { enrollmentId, finance: 'ABERTO', deliveredAt: at, deliveredBy: staffLabel(data) });
    ticket.history = [...(ticket.history ?? []), { at, actor, action: 'Entregue ao aluno', note: enrollment.participant.name }];
  }
  enrollment.quotaIssued = true;
  audit(data, actor, 'Ingressos entregues', enrollmentId, { after: String(unique.length) });
  notify(data, 'entrega-confirmada', enrollment, { key: `entrega-confirmada:${enrollmentId}:${at}` });
  return unique.length;
});

export const requestExpiry = (request: QuotaRequest) => !['PAGA', 'REJEITADA', 'EXPIRADA'].includes(request.status) && Date.parse(request.expiresAt) <= Date.now();
function expireQuotaRequests(data: LocalData) {
  for (const request of data.quotaRequests.filter(requestExpiry)) {
    request.status = 'EXPIRADA';
    for (const ticket of data.tickets.filter(item => request.codes.includes(item.code) && item.finance === 'RESERVADO')) ticket.finance = 'ABERTO';
  }
}

function quotaSelection(data: LocalData, enrollmentId: string, codes: string[]) {
  const unique = [...new Set(codes)];
  const tickets = unique.map(code => data.tickets.find(item => item.enrollmentId === enrollmentId && item.code === code));
  if (!tickets.length || tickets.some(ticket => ticket?.finance !== 'ABERTO')) throw new LocalError('Selecione apenas ingressos em aberto. Atualize a lista se houve outra solicitação.');
  return tickets as Ticket[];
}

function createRequest(data: LocalData, enrollment: Enrollment, codes: string[]) {
  if (enrollment.status !== 'ATIVA' || !enrollment.quotaIssued) throw new LocalError('Ainda não há ingressos entregues para esta matrícula.');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, enrollment.id, codes);
  const request: QuotaRequest = {
    id: uid(), enrollmentId: enrollment.id, codes: tickets.map(ticket => ticket.code), total: moneyTotal(tickets.reduce((sum, ticket) => sum + ticket.price, 0)),
    createdAt: nowIso(), expiresAt: new Date(Date.now() + 3 * 86_400_000).toISOString(), status: 'NOVA'
  };
  for (const ticket of tickets) ticket.finance = 'RESERVADO';
  data.quotaRequests.push(request);
  audit(data, 'aluno', 'Quitação solicitada', request.id, { after: request.status });
  notify(data, 'quitacao-solicitada', enrollment, { key: `quitacao-solicitada:${request.id}`, vars: { valor_solicitacao: brl(request.total) } });
  return request;
}

export const requestQuota = (id: string, codes: string[]) => updateLocal(data => { createRequest(data, ownEnrollment(data, id), codes); });

// Quitação integral: reserva todos os ingressos em aberto numa única solicitação, impedindo pedidos simultâneos.
export const requestSettlement = (id: string) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  expireQuotaRequests(data);
  if (data.quotaRequests.some(item => item.enrollmentId === id && ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status))) {
    throw new LocalError('Já existe uma solicitação de quitação em andamento.', 409);
  }
  const open = data.tickets.filter(item => item.enrollmentId === id && item.finance === 'ABERTO').map(item => item.code);
  if (!open.length) throw new LocalError('Não há saldo em aberto para quitar.');
  return createRequest(data, enrollment, open).total;
});

function requestScope(data: LocalData, enrollmentId: string) {
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Matrícula não encontrada.', 404);
  return { enrollment, actor: requireGroup(data, 'acertos', findGroup(data, enrollment.groupId)) };
}

export const updateQuotaRequest = (id: string, status: 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA', evidence = '') => updateLocal(data => {
  const request = data.quotaRequests.find(item => item.id === id);
  if (!request) throw new LocalError('Solicitação não encontrada.', 404);
  const { enrollment, actor } = requestScope(data, request.enrollmentId);
  expireQuotaRequests(data);
  if (request.status === status) return;
  const before = request.status;
  const allowed = before === 'NOVA' ? ['EM_ANALISE', 'LINK_ENVIADO', 'REJEITADA']
    : before === 'EM_ANALISE' ? ['LINK_ENVIADO', 'REJEITADA'] : before === 'LINK_ENVIADO' ? ['PAGA', 'REJEITADA'] : [];
  if (!allowed.includes(status)) throw new LocalError('A solicitação já mudou de estado.');
  const tickets = data.tickets.filter(item => item.enrollmentId === request.enrollmentId && request.codes.includes(item.code));
  if (tickets.length !== request.codes.length || tickets.some(ticket => ticket.finance !== 'RESERVADO')) throw new LocalError('A reserva dos ingressos não está mais disponível.');
  if (status === 'PAGA' && !evidence.trim()) throw new LocalError('Registre a referência da confirmação simulada.');
  request.status = status;
  request.operator = actor;
  const vars = { valor_solicitacao: brl(request.total) };
  if (status === 'LINK_ENVIADO') notify(data, 'quitacao-aprovada', enrollment, { key: `link:${id}`, vars });
  if (status === 'REJEITADA') for (const ticket of tickets) ticket.finance = 'ABERTO';
  if (status === 'PAGA') {
    request.paidAt = nowIso();
    request.evidence = evidence.trim();
    for (const ticket of tickets) {
      ticket.finance = 'PAGO';
      ticket.settledAt = request.paidAt;
      ticket.history = [...(ticket.history ?? []), { at: request.paidAt, actor, action: 'Baixa automática pela cobrança', note: request.id }];
    }
    notify(data, 'quitacao-confirmada', enrollment, { key: `cota-paga:${id}`, vars });
  }
  audit(data, actor, 'Solicitação de quitação atualizada', id, { before, after: status, reason: evidence.trim() });
});

export const settleQuotaManually = (id: string, codes: string[], evidence: string) => updateLocal(data => {
  const { actor } = requestScope(data, id);
  if (!evidence.trim()) throw new LocalError('Informe a forma de pagamento e a referência do comprovante.');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, id, codes);
  const at = nowIso();
  for (const ticket of tickets) {
    ticket.finance = 'PAGO';
    ticket.settledAt = at;
    ticket.history = [...(ticket.history ?? []), { at, actor, action: 'Baixa manual', note: evidence.trim() }];
    audit(data, actor, 'Baixa manual', ticket.code, { before: 'ABERTO', after: 'PAGO', reason: evidence.trim() });
  }
});

export const checkIn = (eventId: number, code: string) => updateLocal(data => {
  const actor = requireStaff(data, 'evento');
  const ticket = data.tickets.find(item => item.code === code.trim().toUpperCase() && item.eventId === eventId);
  if (!ticket || ticket.finance !== 'PAGO' || ticket.access === 'INVALIDO') throw new LocalError('Ingresso inválido ou sem pagamento para este evento.');
  if (ticket.access === 'UTILIZADO') throw new LocalError('Este ingresso já foi utilizado.', 409);
  ticket.access = 'UTILIZADO';
  ticket.usedAt = nowIso();
  audit(data, actor, 'Entrada registrada', ticket.code, { before: 'DISPONIVEL', after: 'UTILIZADO' });
});

export const saveGraduation = (id: string, values: Graduation) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (enrollment.certificate || !mayGraduate(findGroup(data, enrollment.groupId), enrollment)) throw new LocalError('Os dados da formatura não estão abertos para edição.');
  if (text(values.certificateName).split(/\s+/).length < 2) throw new LocalError('Informe o nome completo para o certificado.');
  enrollment.graduation = { certificateName: text(values.certificateName), partner: text(values.partner), sponsorOne: text(values.sponsorOne), sponsorTwo: text(values.sponsorTwo) };
});

export const issueCertificate = (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'formatura');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Matrícula não encontrada.', 404);
  if (enrollment.certificate) return;
  const group = findGroup(data, enrollment.groupId);
  if (!enrollment.graduation || !mayGraduate(group, enrollment) || attendanceCount(enrollment, 'PRESENTE') < group.rules.minimumCertificateAttendances) {
    throw new LocalError('A matrícula ainda não cumpre os critérios configurados para a emissão.');
  }
  enrollment.certificate = { ...enrollment.graduation, code: codeFor('CERT'), issuedAt: nowIso(), operator: actor, course: group.title, ceremony: group.rules.ceremony };
  audit(data, actor, 'Certificado emitido', id, { after: enrollment.certificate.code });
});

export const issueClaim = (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = data.enrollments.find(item => item.id === id && !item.accountId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Esta matrícula já está vinculada ou indisponível.');
  enrollment.claim = { code: codeFor('VINC'), until: new Date(Date.now() + 86_400_000).toISOString() };
  audit(data, actor, 'Convite de vínculo gerado', id);
  return enrollment.claim.code;
});

export const claimEnrollment = (token: string) => updateLocal(data => {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.claim?.code === token.trim().toUpperCase());
  if (!enrollment?.claim || Date.parse(enrollment.claim.until) <= Date.now() || enrollment.accountId || enrollment.status !== 'ATIVA' || enrollment.participant.cpf !== account.profile.cpf) {
    throw new LocalError('Convite inválido, expirado ou incompatível com seu CPF.');
  }
  enrollment.accountId = account.id;
  delete enrollment.claim;
  audit(data, 'aluno', 'Matrícula vinculada', enrollment.id);
  return enrollment.id;
});

// Antes de "enviar", consulta a situação atual: não cobra quem quitou, não pede termo já assinado e não avisa matrícula cancelada.
function skipReason(data: LocalData, notice: Notice) {
  const enrollment = data.enrollments.find(item => item.id === notice.enrollmentId);
  if (!enrollment || !notice.template) return '';
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (enrollment.status !== 'ATIVA') return 'Matrícula cancelada.';
  if (!group) return '';
  const kind = templateFor(data, notice.template).kind;
  if (kind === 'financeiro' && financeOf(data, group, enrollment).balance <= 0) return 'Sem saldo em aberto.';
  if (notice.template === 'termo-pendente' && termStatus(data, group, enrollment) === 'ASSINADO') return 'Termo já assinado.';
  return '';
}

export const processNotices = () => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  const due = data.notices.filter(item => item.status === 'AGENDADA' && Date.parse(item.at) <= Date.now());
  let sent = 0;
  for (const item of due) {
    const reason = skipReason(data, item);
    if (reason) { item.status = 'CANCELADA'; item.skipReason = reason; continue; }
    const enrollment = data.enrollments.find(entry => entry.id === item.enrollmentId);
    if (enrollment && item.template && !item.key.startsWith('quitacao') && !item.key.startsWith('link:') && !item.key.startsWith('cota-paga')) {
      const model = templateFor(data, item.template);
      const vars = varsFor(data, enrollment);
      item.title = render(model.title, vars);
      item.text = render(model.text, vars);
    }
    item.status = 'REGISTRADA';
    sent += 1;
  }
  if (due.length) audit(data, actor, 'Fila de mensagens processada', `${sent} registradas · ${due.length - sent} suspensas`);
  return sent;
});

export const saveTemplate = (key: string, title: string, value: string) => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  templateFor(data, key);
  if (!text(title) || text(value).length < 10) throw new LocalError('Informe o título e o texto da mensagem.');
  data.templates = { ...data.templates, [key]: { title: text(title), text: value.trim() } };
  audit(data, actor, 'Modelo de mensagem atualizado', key);
});

export const fileIncident = (id: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (!data.enrollments.some(item => item.id === id) || !reason.trim()) throw new LocalError('Informe a matrícula e descreva a ocorrência.');
  const issue = { id: uid(), enrollmentId: id, reason: reason.trim(), createdAt: nowIso() };
  data.incidents.push(issue);
  audit(data, actor, 'Ocorrência aberta', issue.id);
});

export const resolveIncident = (id: string, decision: 'ARQUIVADA' | 'ENCAMINHADA', resolution: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const issue = data.incidents.find(item => item.id === id && !item.decision);
  if (!issue || !resolution.trim()) throw new LocalError('Informe a justificativa da decisão.');
  issue.decision = decision;
  issue.resolution = resolution.trim();
  audit(data, actor, 'Ocorrência revisada', issue.id, { after: decision, reason: issue.resolution });
});
