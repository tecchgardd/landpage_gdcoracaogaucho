import { codeFor, nowIso, uid } from './accounts';
import { audit } from './audit';
import { emitDomainEvent } from './domainEvents';
import { eventAvailability } from './catalog';
import { command } from './command';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { emitPaperTickets, emitTickets, numberRanges, parseTicketNumbers, repeat, ticketLabel } from './tickets';
import { hasSignature, signatureProblem } from './termSigning';
import { planQuotaDeadline } from './deadlines';
import { canSeeGroup, derivedTypes, pendencyLabels } from './pendencies';
import { closeTickets } from './course';
import { currentAcceptance, enqueue, grantsOf, profileOf, requireStaff } from './workflow';
import { renderMessage } from './messages';
import { quotaValues } from './whatsappQueue';
import { exceptionScopes, type Audit, type Enrollment, type EnrollmentConditions, type ExceptionScope, type Group, type LocalData, type LocalOrder, type Ticket } from './types';

// Regras do curso num lugar só (TASK 02): combinado de ingressos da turma, condições aceitas na inscrição, entrega
// individual com assinatura, bloqueio por ingressos não recebidos, autorizações excepcionais e as rotinas de auditoria
// (vínculos de ingressos sem prova de entrega e bloqueios antigos por faltas), sempre com prévia antes de gravar.

const zone = 'America/Sao_Paulo';
const now = () => Date.now();
const clean = (value: unknown, max = 500) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
const who = (data: LocalData) => data.staff?.name || data.staff?.role || 'sistema';

// Aula de entrega configurada na turma (padrão: 4ª). Nunca fixa no código.
export const deliveryLesson = (group: Group) => Math.max(1, Math.trunc(group.rules.quotaLesson || 4));
// Aula a partir da qual a falta de recebimento bloqueia: nunca antes da 4ª, nem antes da aula de entrega da turma.
export const firstBlockLesson = 4;
export const receiptBlockLesson = (group: Group) => Math.max(firstBlockLesson, deliveryLesson(group));
// Recebimento comprovado: só a entrega com recibo assinado. Ingressos vinculados sem assinatura (papel, lote, entrega
// automática antiga) não contam; a assinatura do recibo depois (Assinatura › Recibo de entrega) regulariza.
export const ticketsReceived = (enrollment: Enrollment) => (enrollment.ticketReceipts ?? []).some(item => item.codes?.length && hasSignature(item.signature));
export const ticketEvent = (data: LocalData, group: Group) => group.rules.eventId ? data.events.find(item => item.id === group.rules.eventId) : undefined;
export const usesTickets = (data: LocalData, group: Group) => Boolean(group.rules.quotaSize > 0 && ticketEvent(data, group));

// Prazo de acerto: dia do baile da turma, às 17h de Brasília (ou a hora configurada).
export function settlementDeadline(data: LocalData, group: Group, eventId = group.rules.eventId) {
  const event = data.events.find(item => item.id === eventId);
  if (!event || !Number.isFinite(Date.parse(event.date))) return undefined;
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(event.date));
  const hour = Math.min(23, Math.max(0, Math.trunc(group.rules.settlementHour ?? 17)));
  return new Date(`${day}T${String(hour).padStart(2, '0')}:00:00-03:00`).toISOString();
}

// Condições da turma no momento da confirmação. Ficam na inscrição: mudar a turma depois não muda o que foi aceito.
export function conditionsOf(data: LocalData, group: Group, order?: LocalOrder): EnrollmentConditions {
  const event = ticketEvent(data, group);
  const item = order?.items.find(entry => entry.itemType === 'DANCE');
  return {
    at: nowIso(), price: item ? item.unitPrice : group.price, termVersion: data.terms.at(-1)?.version, eventId: event?.id,
    commitment: group.rules.quotaSize, delivery: group.details?.initialTickets ?? 10, ticketPrice: group.details?.ticketPrice ?? event?.price ?? 0,
    deliveryLesson: deliveryLesson(group), courtesyEvery: group.details?.courtesyEvery ?? 10
  };
}
// Na confirmação: condições, compromisso individual e o registro do crachá (o QR é o da inscrição). Nada de ingresso.
export function prepareEnrollment(data: LocalData, group: Group, enrollment: Enrollment, order?: LocalOrder) {
  enrollment.conditions ??= conditionsOf(data, group, order);
  enrollment.commitment ??= enrollment.conditions.commitment;
  enrollment.badge ??= { id: codeFor('CRA'), createdAt: nowIso() };
}

// Autorização vigente: sem revogação e dentro da validade. Sem validade, crachá e entrega valem para uma operação só.
const singleUse: ExceptionScope[] = ['CRACHA', 'ENTREGA_INGRESSOS'];
export const activeException = (enrollment: Enrollment, scope: ExceptionScope, at = now()) => (enrollment.exceptions ?? []).find(item =>
  item.scope === scope && !item.revokedAt && (item.until ? Date.parse(item.until) > at : !(singleUse.includes(scope) && item.usedAt)));
export const exceptionLabels: Record<ExceptionScope, string> = {
  CRACHA: 'Impressão do crachá com termo pendente', ENTREGA_INGRESSOS: 'Entrega dos ingressos com termo pendente',
  AREA_ALUNO: 'Área do aluno liberada com termo pendente', ENTREGA_PENDENTE: 'Entrega adiada (falha da equipe ou falta de ingressos)'
};

// O termo pendente segura a entrega (padrão: sim) e a impressão do crachá (padrão: não, porque o crachá serve à chamada
// da 1ª aula, antes de o termo abrir). A autorização excepcional libera a operação sem dar o termo como assinado.
export const termSigned = (data: LocalData, enrollment: Enrollment) => !data.terms.length || Boolean(currentAcceptance(data, enrollment));
export function termGate(data: LocalData, group: Group, enrollment: Enrollment, gate: 'delivery' | 'badge') {
  const on = gate === 'delivery' ? group.rules.termGates?.delivery !== false : group.rules.termGates?.badge === true;
  if (!group.rules.requireTerm || !on || termSigned(data, enrollment)) return undefined;
  return activeException(enrollment, gate === 'delivery' ? 'ENTREGA_INGRESSOS' : 'CRACHA') ?? null;
}
const gateBlocked = (result: ReturnType<typeof termGate>) => result === null;

// Regra única do bloqueio por ingressos não recebidos (telas, comandos, pendências e mensagens usam esta função):
// a aula do bloqueio (4ª ou a de entrega, se for depois) foi encerrada, a inscrição já existia nela, não há recibo
// assinado e não há autorização para adiar. Até a 3ª aula nunca bloqueia. Estar presente não conta como entrega.
export function deliveryPending(data: LocalData, enrollment: Enrollment) {
  if (enrollment.status !== 'ATIVA' || enrollment.quotaCanceled || enrollment.certificate || ticketsReceived(enrollment)) return undefined;
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (!group || !usesTickets(data, group)) return undefined;
  const number = receiptBlockLesson(group);
  const lesson = group.lessons[number - 1];
  if (!lesson || lesson.status !== 'ENCERRADA') return undefined;
  if (enrollment.joinedAt > (lesson.openedAt ?? lesson.closedAt ?? lesson.date)) return undefined;
  if (activeException(enrollment, 'ENTREGA_PENDENTE')) return undefined;
  return { group, lesson, number, present: enrollment.attendance[lesson.id]?.state === 'PRESENTE', unsigned: Boolean(enrollment.quotaIssued), since: lesson.closedAt ?? lesson.date };
}

function staffEnrollment(data: LocalData, id: string) {
  const grants = grantsOf(data);
  const actor = requireStaff(data, grants.includes('alunos') ? 'alunos' : grants.includes('frequencia') ? 'frequencia' : 'financeiro');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  return { actor, enrollment };
}

// Entrega individual: a pessoa assina o recebimento no quadro e só então os ingressos ficam ligados à inscrição.
// Tudo numa gravação só (lock do estado): o mesmo aluno não recebe duas vezes e o mesmo número não sai duas vezes.
// requestId: a mesma tentativa enviada de novo devolve o recibo já gravado (nada é entregue duas vezes).
export type DeliveryInput = { lessonId?: string; quantity?: number; paper?: string; signer?: string; signature: string; markPresent?: boolean; requestId?: string };
export const requestIdOf = (value: unknown) => typeof value === 'string' && /^[\w-]{8,64}$/.test(value) ? value : undefined;
export const deliverTickets = command('ingressos/entregar', (enrollmentId: string, input: DeliveryInput) => updateLocal(data => {
  const { actor, enrollment } = staffEnrollment(data, enrollmentId);
  const requestId = requestIdOf(input?.requestId);
  const repeated = requestId && (enrollment.ticketReceipts ?? []).find(item => item.requestId === requestId);
  if (repeated) return { count: repeated.codes.length, numbers: repeated.numbers ?? '', dueAt: enrollment.quotaPlan?.dueAt, receiptId: repeated.id, repeated: true };
  if (enrollment.status !== 'ATIVA') throw new LocalError('A inscrição não está ativa.');
  if (enrollment.quotaIssued) throw new LocalError('Os ingressos deste aluno já foram entregues.', 409);
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = group && ticketEvent(data, group);
  if (!group || !event) throw new LocalError('A turma ainda não tem o baile dos ingressos (Cadastro de turmas › Combinado de ingressos).');
  const gate = termGate(data, group, enrollment, 'delivery');
  if (gateBlocked(gate)) throw new LocalError('O termo de compromisso está pendente: colete a assinatura ou peça uma autorização excepcional para entregar os ingressos.', 409, 'TERMO_PENDENTE');
  const quantity = Number(input?.quantity ?? enrollment.conditions?.delivery ?? group.details?.initialTickets ?? 10);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) throw new LocalError('Informe de 1 a 50 ingressos.');
  const signature = String(input?.signature ?? '');
  const problem = signatureProblem(signature);
  if (problem) throw new LocalError(problem, 422, 'ASSINATURA_INVALIDA');
  const numbers = clean(input?.paper, 200) ? parseTicketNumbers(String(input.paper)) : [];
  if (numbers.length && numbers.length !== quantity) throw new LocalError(`Informe ${quantity} números do bloco (vieram ${numbers.length}).`);
  const at = nowIso(), by = who(data);
  let lessonRecord: Enrollment['quotaLesson'];
  if (input?.lessonId) {
    const index = group.lessons.findIndex(item => item.id === input.lessonId);
    const lesson = group.lessons[index];
    if (!lesson || lesson.status === 'AGENDADA') throw new LocalError('Escolha uma aula já aberta ou encerrada.');
    lessonRecord = { lessonId: lesson.id, number: index + 1, at, by };
    if (input.markPresent && enrollment.attendance[lesson.id]?.state !== 'PRESENTE') {
      const before = enrollment.attendance[lesson.id]?.state;
      enrollment.attendance[lesson.id] = { state: 'PRESENTE', at, actor, reason: `Presença registrada na entrega dos ingressos (${index + 1}ª aula)` };
      audit(data, actor, 'Frequência registrada', `${enrollment.id}/${lesson.id}`, { before, after: 'PRESENTE', reason: 'Entrega dos ingressos' });
    }
  }
  const price = enrollment.conditions?.ticketPrice ?? group.details?.ticketPrice ?? event.price;
  const draft = { enrollmentId: enrollment.id, price, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' } as const;
  if (!numbers.length && eventAvailability(data, event) < quantity) throw new LocalError(`O baile não tem ${quantity} ingressos livres. Registre uma autorização de entrega adiada e avise a coordenação.`, 409);
  const tickets = numbers.length ? emitPaperTickets(data, event, numbers, draft) : emitTickets(data, event, repeat(quantity, draft), { prefix: 'COTA' });
  enrollment.quotaIssued = true;
  delete enrollment.quotaCanceled;
  if (lessonRecord) enrollment.quotaLesson = lessonRecord;
  const list = tickets.flatMap(item => item.number ? [item.number] : []);
  const signer = clean(input?.signer, 120) || enrollment.participant.name;
  const receipt = { id: uid(), at, by: actor, byName: by, signer, codes: tickets.map(item => item.code), ...(list.length ? { numbers: numberRanges(list) } : {}), signature, ...(requestId ? { requestId } : {}), ...(lessonRecord ? { lessonId: lessonRecord.lessonId } : {}) };
  (enrollment.ticketReceipts ??= []).push(receipt);
  if (gate) gate.usedAt = at;
  const dueAt = settlementDeadline(data, group, event.id);
  const prazo = dueAt ? planQuotaDeadline(data, enrollment, dueAt, quantity, price, by) : '';
  enqueue(data, { key: `cota:${enrollment.id}`, enrollmentId: enrollment.id, ...renderMessage(data, 'cota-entregue', { ...quotaValues(data, enrollment), quantidade: quantity, valor: price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), prazo }) });
  audit(data, actor, 'Ingressos entregues ao aluno', enrollment.id, { after: `${quantity} ingressos${list.length ? ` · nº ${numberRanges(list)}` : ''} · recebido por ${signer}${gate ? ' · com autorização excepcional do termo' : ''}` });
  audit(data, actor, 'Recebimento de ingressos assinado', enrollment.id, { after: `${quantity} ingresso(s) · ${signer}` });
  emitDomainEvent(data, 'ingressos.recebidos', { enrollmentId: enrollment.id }, { anchor: 'entrega' });
  return { count: quantity, numbers: list.length ? numberRanges(list) : '', dueAt, receiptId: receipt.id, repeated: false };
}));

// Autorização excepcional (administração): escopo, justificativa e validade. Não muda o termo nem resolve pendências.
function requireAdmin(data: LocalData) {
  const actor = requireStaff(data, 'alunos');
  if (profileOf(data)?.id !== 'admin' && !grantsOf(data).includes('configuracoes')) throw new LocalError('Só a administração autoriza exceções.', 403);
  return actor;
}
export const grantException = command('excecoes/autorizar', (enrollmentId: string, scope: ExceptionScope, reason: string, until?: string) => updateLocal(data => {
  const actor = requireAdmin(data);
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  if (!exceptionScopes.includes(scope)) throw new LocalError('Escolha o escopo da autorização.');
  const note = clean(reason);
  if (note.length < 10) throw new LocalError('Escreva a justificativa da autorização (pelo menos 10 letras).');
  let limit: string | undefined;
  if (until) {
    const time = Date.parse(String(until));
    if (!Number.isFinite(time) || time <= now() || time - now() > 120 * 86_400_000) throw new LocalError('A validade vai de hoje até 120 dias.');
    limit = new Date(time).toISOString();
  }
  if (activeException(enrollment, scope)) throw new LocalError('Já existe uma autorização vigente com este escopo.', 409);
  const grant = { id: uid(), scope, reason: note, by: who(data), at: nowIso(), ...(limit ? { until: limit } : {}) };
  (enrollment.exceptions ??= []).push(grant);
  emitDomainEvent(data, 'excecao.concedida', { enrollmentId: enrollment.id }, { anchor: grant.id });
  audit(data, actor, 'Autorização excepcional concedida', enrollment.id, { after: exceptionLabels[scope], reason: `${note}${limit ? ` · até ${new Date(limit).toLocaleDateString('pt-BR', { timeZone: zone })}` : ' · uma operação'}` });
  return grant.id;
}));
export const revokeException = command('excecoes/revogar', (enrollmentId: string, id: string, reason: string) => updateLocal(data => {
  const actor = requireAdmin(data);
  const grant = data.enrollments.find(item => item.id === enrollmentId)?.exceptions?.find(item => item.id === id && !item.revokedAt);
  if (!grant) throw new LocalError('Autorização não encontrada ou já revogada.', 404);
  const note = clean(reason);
  if (note.length < 5) throw new LocalError('Escreva o motivo da revogação.');
  Object.assign(grant, { revokedAt: nowIso(), revokedBy: who(data) });
  audit(data, actor, 'Autorização excepcional revogada', enrollmentId, { after: exceptionLabels[grant.scope], reason: note });
}));

// Auditoria dos vínculos: ingressos da cota ligados ao aluno sem prova de entrega (entrega automática ou em lote).
// Só a leitura; nada muda até a equipe escolher e confirmar em ingressos/desvincular.
export type LinkAuditRow = {
  enrollmentId: string; name: string; group: string; tickets: number; open: number; paid: number; reserved: number; used: number;
  evidence: string; finance: string; usage: string; recommendation: string; unlinkable: boolean;
};
export function ticketLinkAudit(data: LocalData, groupId?: number): LinkAuditRow[] {
  const rows: LinkAuditRow[] = [];
  for (const enrollment of data.enrollments) {
    if (groupId && enrollment.groupId !== groupId) continue;
    const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind === 'COTA' && item.finance !== 'CANCELADO');
    if (!tickets.length) continue;
    const receipted = new Set((enrollment.ticketReceipts ?? []).flatMap(item => item.codes));
    const signed = tickets.filter(item => receipted.has(item.code)).length;
    const paid = tickets.filter(item => item.finance === 'PAGO').length, reserved = tickets.filter(item => item.finance === 'RESERVADO').length;
    const used = tickets.filter(item => item.access === 'UTILIZADO').length, open = tickets.filter(item => item.finance === 'ABERTO').length;
    const automatic = data.audit.some(item => item.target === enrollment.id && item.action === 'Ingressos entregues ao aluno' && item.actor === 'sistema');
    const paper = tickets.some(item => item.origin === 'PAPEL');
    const evidence = signed === tickets.length ? 'Recebimento assinado' : signed ? `Recebimento assinado de ${signed} de ${tickets.length}` : enrollment.quotaLesson ? `Entrega registrada na ${enrollment.quotaLesson.number}ª aula, sem assinatura` : paper ? 'Bloco em papel registrado, sem assinatura' : automatic ? 'Entrega automática do sistema, sem confirmação' : 'Entrega em lote pela equipe, sem confirmação individual';
    const locked = paid + reserved + used > 0;
    const recommendation = locked ? 'Manter: há pagamento, baixa em análise ou uso. Confirme com o aluno e colha a assinatura do recebimento.'
      : signed === tickets.length ? 'Manter: recebimento assinado.'
      : enrollment.quotaLesson || paper || signed ? 'Confirmar com o professor se houve entrega; se houve, colha a assinatura; se não, desvincule.'
      : 'Sem prova de entrega: confirme com o aluno; se não recebeu, desvincule e faça a entrega com assinatura.';
    rows.push({ enrollmentId: enrollment.id, name: enrollment.participant.name, group: data.groups.find(item => item.id === enrollment.groupId)?.title ?? '', tickets: tickets.length, open, paid, reserved, used,
      evidence, finance: paid ? `${paid} pago(s)${reserved ? `, ${reserved} em análise` : ''}` : reserved ? `${reserved} em análise` : 'Sem baixa', usage: used ? `${used} utilizado(s)` : 'Nenhum utilizado', recommendation,
      unlinkable: !locked && signed < tickets.length });
  }
  return rows.sort((a, b) => Number(b.unlinkable) - Number(a.unlinkable) || a.group.localeCompare(b.group, 'pt-BR') || a.name.localeCompare(b.name, 'pt-BR'));
}
// Desvincula só os escolhidos que continuam elegíveis (nenhum pago, em análise, utilizado ou com recibo). Os códigos e
// números ficam registrados como cancelados; a inscrição volta a aguardar a entrega com assinatura.
export const unlinkTickets = command('ingressos/desvincular', (enrollmentIds: string[], justification: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const note = clean(justification);
  if (note.length < 10) throw new LocalError('Escreva a justificativa da desvinculação (pelo menos 10 letras).');
  const ids = [...new Set(Array.isArray(enrollmentIds) ? enrollmentIds.filter(item => typeof item === 'string') : [])];
  if (!ids.length) throw new LocalError('Selecione ao menos um aluno.');
  if (ids.length > 300) throw new LocalError('Desvincule até 300 alunos por vez.');
  const audited = new Map(ticketLinkAudit(data).map(row => [row.enrollmentId, row]));
  const refused = ids.filter(id => !audited.get(id)?.unlinkable);
  if (refused.length) throw new LocalError(`Não podem ser desvinculados (pagamento, análise, uso ou recibo): ${refused.map(id => audited.get(id)?.name ?? id).slice(0, 5).join(', ')}.`, 409);
  let total = 0;
  for (const id of ids) {
    const enrollment = data.enrollments.find(item => item.id === id)!;
    const tickets = data.tickets.filter(item => item.enrollmentId === id && item.kind === 'COTA' && item.finance === 'ABERTO');
    total += closeTickets(data, actor, id, tickets, 'CANCELADO', `Vínculo sem entrega confirmada: ${note}`);
    enrollment.quotaIssued = false;
    delete enrollment.quotaPlan;
    for (const notice of data.notices) if (notice.status === 'AGENDADA' && notice.key.startsWith(`cota-prazo:${id}:`)) notice.status = 'CANCELADA';
    audit(data, actor, 'Ingressos desvinculados na auditoria', id, { after: `${tickets.length} ingresso(s)`, reason: note });
  }
  return { students: ids.length, tickets: total };
}));

// Bloqueios antigos por faltas seguidas (regra eliminada): prévia e reavaliação só dos escolhidos. Os demais bloqueios
// (administrativo, financeiro, documental, ingressos) continuam como estão.
export function legacyAbsenceBlocks(data: LocalData) {
  return data.enrollments.flatMap(enrollment => (enrollment.pendencies ?? []).filter(item => item.type === 'FALTAS_CONSECUTIVAS' && (item.status === 'ABERTA' || item.status === 'EM_REGULARIZACAO')).map(item => ({
    enrollmentId: enrollment.id, pendencyId: item.id, name: enrollment.participant.name, group: data.groups.find(group => group.id === enrollment.groupId)?.title ?? '',
    description: item.description, openedAt: item.openedAt,
    others: (enrollment.pendencies ?? []).filter(other => other.id !== item.id && other.level === 'SUSPENSAO' && (other.status === 'ABERTA' || other.status === 'EM_REGULARIZACAO') && !derivedTypes.includes(other.type)).map(other => pendencyLabels[other.type])
  })));
}
export const reviewAbsenceBlocks = command('pendencias/reavaliar-faltas', (pendencyIds: string[], justification: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const note = clean(justification);
  if (note.length < 10) throw new LocalError('Escreva a justificativa da reavaliação (pelo menos 10 letras).');
  const ids = new Set(Array.isArray(pendencyIds) ? pendencyIds.filter(item => typeof item === 'string') : []);
  const found = legacyAbsenceBlocks(data).filter(item => ids.has(item.pendencyId));
  if (!found.length || found.length !== ids.size) throw new LocalError('Selecione bloqueios por faltas ainda abertos. Atualize a lista.', 409);
  const at = nowIso(), by = who(data);
  for (const item of found) {
    const pendency = data.enrollments.find(entry => entry.id === item.enrollmentId)!.pendencies!.find(entry => entry.id === item.pendencyId)!;
    Object.assign(pendency, { status: 'RESOLVIDA', resolvedAt: at, resolvedBy: by, justification: note });
    pendency.history.push({ at, by, action: 'Bloqueio por faltas reavaliado (regra eliminada)', note });
    audit(data, actor, 'Bloqueio por faltas reavaliado', item.enrollmentId, { after: 'Resolvido', reason: note });
  }
  return found.length;
}));

export const conditionText = (conditions?: EnrollmentConditions) => conditions ? `${conditions.delivery} ingressos entregues, compromisso de ${conditions.commitment}, R$ ${conditions.ticketPrice.toFixed(2).replace('.', ',')} cada, entrega na ${conditions.deliveryLesson}ª aula` : '';

// Combinado de ingressos de uma inscrição (TASK 02.01): fonte única para Inscrições, Alunos, Ingressos e Termos.
// Recebido = ingresso com recibo assinado; vínculo ou reserva sem recibo não conta. Entrega, acerto financeiro e uso
// ficam separados. O percentual usa o compromisso mínimo; ingressos sem baixa não se confundem com o saldo obrigatório.
export type DeliveryState = 'SEM_COTA' | 'AGUARDANDO_AULA' | 'LIBERADA' | 'BLOQUEADA' | 'NAO_RECEBIDOS' | 'SEM_RECIBO' | 'ENTREGUE';
export const deliveryLabels: Record<DeliveryState, string> = {
  SEM_COTA: 'Turma sem ingressos', AGUARDANDO_AULA: 'Aguardando a aula da entrega', LIBERADA: 'Pode receber os ingressos', BLOQUEADA: 'Entrega aguarda o termo',
  NAO_RECEBIDOS: 'Ingressos não recebidos', SEM_RECIBO: 'Vinculados sem recebimento assinado', ENTREGUE: 'Ingressos recebidos'
};
export type SettlementState = 'SEM_COMPROMISSO' | 'NAO_INICIADO' | 'PENDENTE' | 'PARCIAL' | 'VENCIDO' | 'CONCLUIDO';
export const settlementLabels: Record<SettlementState, string> = {
  SEM_COMPROMISSO: 'Sem compromisso', NAO_INICIADO: 'Aguardando a entrega', PENDENTE: 'Acerto pendente', PARCIAL: 'Acerto parcial', VENCIDO: 'Prazo vencido', CONCLUIDO: 'Compromisso concluído'
};
export type DealTicket = { code: string; label: string; price: number; finance: Ticket['finance']; access: Ticket['access']; received: boolean; paidAt?: string; paidRef?: string; usedAt?: string; paper: boolean; closed?: string };
export type DealSummary = {
  enrollment: Enrollment; group?: Group; event?: LocalData['events'][number]; conditions?: EnrollmentConditions;
  delivery: DeliveryState; settlement: SettlementState;
  expected: number; linked: number; received: number; commitment: number; settled: number; pendingCommitment: number; open: number; reserved: number; used: number;
  unitPrice: number; commitmentValue: number; settledValue: number; balance: number; openValue: number; percent: number;
  deliveredAt?: string; deliveredBy?: string; signer?: string; signature?: string; lesson?: number; dueAt?: string; overdue: boolean;
  tickets: DealTicket[]; history: Audit[];
};
const historyActions = /ingress|cota|baixa|recebimento|benefício|autorização excepcional|compromisso/i;
export function dealSummary(data: LocalData, enrollment: Enrollment): DealSummary {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = group ? data.events.find(item => item.id === (enrollment.conditions?.eventId ?? group.rules.eventId)) : undefined;
  const conditions = enrollment.conditions ?? (group ? conditionsOf(data, group) : undefined);
  const all = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind === 'COTA');
  const active = all.filter(item => item.finance !== 'CANCELADO');
  const receipts = enrollment.ticketReceipts ?? [];
  const receipted = new Set(receipts.flatMap(item => item.codes));
  const received = active.filter(item => receipted.has(item.code)).length;
  const commitment = enrollment.commitment ?? conditions?.commitment ?? group?.rules.quotaSize ?? 0;
  const paid = active.filter(item => item.finance === 'PAGO');
  const settled = paid.length, pendingCommitment = Math.max(0, commitment - settled);
  const open = active.filter(item => item.finance === 'ABERTO'), reserved = active.filter(item => item.finance === 'RESERVADO').length;
  const unitPrice = conditions?.ticketPrice ?? event?.price ?? 0;
  const dueAt = enrollment.quotaPlan?.dueAt ?? (group && event ? settlementDeadline(data, group, event.id) : undefined);
  const overdue = Boolean(dueAt && Date.parse(dueAt) < now() && pendingCommitment > 0 && active.length > 0);
  const delivery: DeliveryState = !group || !usesTickets(data, group) ? 'SEM_COTA'
    : enrollment.quotaIssued && active.length ? (received === active.length ? 'ENTREGUE' : 'SEM_RECIBO')
    : deliveryPending(data, enrollment) ? 'NAO_RECEBIDOS'
    : (group.lessons[deliveryLesson(group) - 1]?.status ?? 'AGENDADA') === 'AGENDADA' ? 'AGUARDANDO_AULA'
    : termGate(data, group, enrollment, 'delivery') === null ? 'BLOQUEADA' : 'LIBERADA';
  const settlement: SettlementState = !commitment ? 'SEM_COMPROMISSO' : settled >= commitment ? 'CONCLUIDO' : !active.length ? 'NAO_INICIADO' : overdue ? 'VENCIDO' : settled ? 'PARCIAL' : 'PENDENTE';
  const first = receipts[0];
  // A baixa é auditada no código do ingresso (manual) ou na solicitação do aluno: entra no histórico e na linha do ingresso.
  const codes = new Set(data.tickets.filter(item => item.enrollmentId === enrollment.id).map(item => item.code));
  const requests = (data.quotaRequests ?? []).filter(item => item.enrollmentId === enrollment.id);
  const requestIds = new Set(requests.map(item => item.id));
  const settledBy = new Map<string, string>();
  for (const item of data.audit) if (item.action === 'Baixa manual' && codes.has(item.target)) settledBy.set(item.target, [item.by ?? item.actor, item.reason].filter(Boolean).join(' · '));
  for (const request of requests) if (request.status === 'PAGA') for (const code of request.codes) settledBy.set(code, ['Pedido do aluno', request.evidence].filter(Boolean).join(' · '));
  return {
    enrollment, group, event, conditions, delivery, settlement,
    expected: conditions?.delivery ?? group?.details?.initialTickets ?? 0, linked: active.length, received, commitment, settled, pendingCommitment,
    open: open.length, reserved, used: active.filter(item => item.access === 'UTILIZADO').length,
    unitPrice, commitmentValue: commitment * unitPrice, settledValue: paid.reduce((sum, item) => sum + item.price, 0), balance: pendingCommitment * unitPrice,
    openValue: open.reduce((sum, item) => sum + item.price, 0), percent: commitment ? Math.min(100, Math.round(settled / commitment * 100)) : 100,
    deliveredAt: first?.at, deliveredBy: first ? data.audit.find(item => item.target === enrollment.id && item.action === 'Recebimento de ingressos assinado' && Math.abs(Date.parse(item.at) - Date.parse(first.at)) < 60_000)?.by ?? first.by : undefined,
    signer: first?.signer, signature: first?.signature, lesson: enrollment.quotaLesson?.number, dueAt, overdue,
    tickets: all.map(item => ({ code: item.code, label: ticketLabel(item), price: item.price, finance: item.finance, access: item.access, received: receipted.has(item.code), paidAt: item.paidAt, paidRef: settledBy.get(item.code), usedAt: item.usedAt, paper: item.origin === 'PAPEL', closed: item.closed ? `${item.closed.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado'}${item.closed.reason ? `: ${item.closed.reason}` : ''}` : undefined }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { numeric: true })),
    history: data.audit.filter(item => (item.target === enrollment.id || item.target.startsWith(`${enrollment.id}/`) || codes.has(item.target) || requestIds.has(item.target)) && historyActions.test(item.action)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 50)
  };
}
