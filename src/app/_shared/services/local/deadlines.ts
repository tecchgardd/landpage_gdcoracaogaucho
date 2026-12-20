import { nowIso } from './accounts';
import { audit } from './audit';
import { eventAvailability, moneyTotal } from './catalog';
import { command } from './command';
import { renderMessage } from './messages';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import type { DeadlinePlan, Enrollment, Group, LocalData, Notice } from './types';
import { studentTicketsEnabled } from './studentTickets';
import { canReceiveQuota, currentAcceptance, enqueue, expireQuotaRequests, findGroup, requireStaff } from './workflow';
import { isWelcome } from './welcome';
import { quotaValues } from './whatsappQueue';
import { emitPaperTickets, emitTickets, numberRanges, parseTicketNumbers, repeat } from './tickets';

// Entrega de cotas e envio do termo com prazo: a equipe escolhe a turma, os alunos, o prazo, os lembretes (dias
// antes do prazo, às 9h de Brasília) e os alertas (aviso ao aluno no dia seguinte ao prazo; alerta à equipe no painel).
// Lembretes e alertas deixam de valer sozinhos quando o aluno paga todos os ingressos ou assina o termo.
export const reminderOptions = [7, 3, 1, 0] as const;
export type DeadlineInput = { dueDate: string; reminders: number[]; alertStudent: boolean; alertTeam: boolean };
// paper: ingressos do bloco impresso, por inscrição ("011-020"); sem ele, a plataforma gera os ingressos com QR.
export type QuotaDeliveryInput = DeadlineInput & { quantity: number; price: number; paper?: Record<string, string>; expectedNewIds?: string[] };

const zone = 'America/Sao_Paulo';
export const todayBrasilia = () => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date());
const at9 = (day: string, offset: number) => new Date(Date.parse(`${day}T09:00:00-03:00`) - offset * 86_400_000).toISOString();
export const dueDay = (plan: Pick<DeadlinePlan, 'dueAt'>) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(plan.dueAt));
export const dueLabel = (plan: Pick<DeadlinePlan, 'dueAt'>) => new Date(plan.dueAt).toLocaleDateString('pt-BR', { timeZone: zone });
const whenLabel = (days: number) => days === 0 ? 'hoje' : days === 1 ? 'amanhã' : `em ${days} dias`;

export const openQuotaTickets = (data: LocalData, enrollment: Enrollment) => data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO' && item.kind !== 'CORTESIA');
export const quotaOverdue = (data: LocalData, enrollment: Enrollment) => Boolean(enrollment.status === 'ATIVA' && enrollment.quotaPlan && Date.parse(enrollment.quotaPlan.dueAt) < Date.now() && openQuotaTickets(data, enrollment).length);
export const termOverdue = (data: LocalData, enrollment: Enrollment) => Boolean(enrollment.status === 'ATIVA' && enrollment.termPlan && Date.parse(enrollment.termPlan.dueAt) < Date.now() && !currentAcceptance(data, enrollment));

// Aviso de prazo só vale enquanto a pendência existe (ingressos sem baixa ou termo sem aceite).
export function noticeStillDue(data: LocalData, notice: Notice) {
  const [kind, enrollmentId] = notice.key.split(':');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (kind === 'cota-prazo') return Boolean(enrollment && enrollment.status === 'ATIVA' && openQuotaTickets(data, enrollment).length);
  if (kind === 'termo-prazo') return Boolean(enrollment && enrollment.status === 'ATIVA' && !currentAcceptance(data, enrollment));
  return true;
}
// O que o aluno vê: avisos registrados e os agendados cujo horário já chegou.
export const noticeVisible = (data: LocalData, notice: Notice) =>
  !isWelcome(notice) && notice.status !== 'CANCELADA' && (notice.status === 'REGISTRADA' || Date.parse(notice.at) <= Date.now()) && noticeStillDue(data, notice);

function validDeadline(input: DeadlineInput) {
  const day = String(input?.dueDate ?? '');
  const date = new Date(`${day}T12:00:00-03:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) throw new LocalError('Informe uma data limite válida.');
  if (day < todayBrasilia()) throw new LocalError('A data limite não pode ficar no passado.');
  if (date.getTime() - Date.now() > 366 * 86_400_000) throw new LocalError('A data limite pode ser de até um ano.');
  const reminders = [...new Set(Array.isArray(input.reminders) ? input.reminders : [])];
  if (!reminders.every(item => (reminderOptions as readonly number[]).includes(item))) throw new LocalError('Lembretes válidos: 7, 3 e 1 dia antes ou no dia.');
  return { day, reminders: reminders.sort((a, b) => b - a), alertStudent: input.alertStudent === true, alertTeam: input.alertTeam === true };
}

function pickEnrollments(data: LocalData, groupId: number, ids: string[]) {
  const group = findGroup(data, groupId);
  if (!Array.isArray(ids) || !ids.length) throw new LocalError('Selecione pelo menos um aluno.');
  const enrollments = [...new Set(ids)].map(id => data.enrollments.find(item => item.id === id && item.groupId === groupId && item.status === 'ATIVA'));
  if (enrollments.some(item => !item)) throw new LocalError('Há alunos que não estão ativos nesta turma.', 404);
  return { group, enrollments: enrollments as Enrollment[] };
}

// Agenda os lembretes e o aviso de prazo vencido. Um novo prazo cancela os avisos do prazo anterior.
function schedule(data: LocalData, kind: 'cota-prazo' | 'termo-prazo', enrollment: Enrollment, plan: ReturnType<typeof validDeadline>, values: Record<string, string>) {
  const previous = new Map(data.notices.filter(item => item.key.startsWith(`${kind}:${enrollment.id}:`)).map(item => [item.key, item]));
  const keep = (notice: Omit<Notice, 'status'>) => {
    const existing = previous.get(notice.key);
    previous.delete(notice.key);
    if (!existing) enqueue(data, notice);
    else if (existing.status === 'CANCELADA' && !existing.whatsapp) Object.assign(existing, notice, { status: 'AGENDADA' });
  };
  const prazo = new Date(`${plan.day}T12:00:00-03:00`).toLocaleDateString('pt-BR', { timeZone: zone });
  const now = Date.now();
  for (const days of plan.reminders) {
    const at = at9(plan.day, days);
    if (Date.parse(at) <= now && days !== 0) continue;
    keep({ key: `${kind}:${enrollment.id}:${plan.day}:${days}`, enrollmentId: enrollment.id, at: Date.parse(at) > now ? at : nowIso(),
      ...renderMessage(data, kind === 'cota-prazo' ? 'cota-lembrete' : 'termo-lembrete', { ...values, prazo, quando: whenLabel(days) }) });
  }
  if (plan.alertStudent) keep({ key: `${kind}:${enrollment.id}:${plan.day}:vencido`, enrollmentId: enrollment.id, at: at9(plan.day, -1),
    ...renderMessage(data, kind === 'cota-prazo' ? 'cota-prazo-vencido' : 'termo-prazo-vencido', { ...values, prazo }) });
  for (const notice of previous.values()) if (notice.status === 'AGENDADA' && notice.whatsapp?.status !== 'ENVIADA') notice.status = 'CANCELADA';
  return prazo;
}

const planOf = (data: LocalData, actor: string, plan: ReturnType<typeof validDeadline>): DeadlinePlan =>
  ({ dueAt: new Date(`${plan.day}T23:59:59-03:00`).toISOString(), reminders: plan.reminders, alertStudent: plan.alertStudent, alertTeam: plan.alertTeam, at: nowIso(), by: data.staff?.name || actor });

type ValidDeadline = ReturnType<typeof validDeadline>;
export const defaultQuotaReminders = [3, 1, 0];
// Dia (Brasília) da última aula da turma, pela data marcada.
export function lastLessonDay(group: Group) {
  const times = group.lessons.map(lesson => Date.parse(lesson.date)).filter(Number.isFinite);
  return times.length ? new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(Math.max(...times))) : undefined;
}
// Prazo padrão de uma entrega nova sem prazo escolhido: a data da última aula. Sem aulas ou com a data já passada, não há prazo.
export function defaultQuotaDeadline(group: Group): ValidDeadline | undefined {
  const day = lastLessonDay(group);
  return day && day >= todayBrasilia() ? { day, reminders: [...defaultQuotaReminders], alertStudent: true, alertTeam: true } : undefined;
}

// Prazo de uma entrega NOVA (automática, ficha, turma, papel ou modal). O prazo escolhido prevalece sobre o padrão.
// Grava `quotaPlan` e agenda os lembretes. Devolve a data do prazo (dd/mm/aaaa) ou '' quando a entrega fica sem prazo.
export function applyQuotaPlan(data: LocalData, enrollment: Enrollment, actor: string, quantity: number, price: number, chosen?: ValidDeadline) {
  const plan = chosen ?? defaultQuotaDeadline(findGroup(data, enrollment.groupId));
  if (!plan) return '';
  const stamp = planOf(data, actor, plan);
  enrollment.quotaPlan = { ...stamp, by: actor === 'sistema' ? 'sistema' : stamp.by, quantity, price: moneyTotal(price) };
  return schedule(data, 'cota-prazo', enrollment, plan, quotaValues(data, enrollment));
}

// Aviso da entrega. A primeira entrega usa `cota:<inscrição>`; uma nova entrega depois de desfeita ganha `cota:<inscrição>:<n>`,
// para o aluno ser avisado de novo sem duplicar o aviso da mesma entrega.
export function quotaNoticeKey(data: LocalData, enrollmentId: string) {
  const base = `cota:${enrollmentId}`;
  const used = data.notices.filter(item => item.key === base || item.key.startsWith(`${base}:`)).length;
  return used ? `${base}:${used + 1}` : base;
}
export const quotaNotices = (data: LocalData, enrollmentId: string) =>
  data.notices.filter(item => item.key === `cota:${enrollmentId}` || item.key.startsWith(`cota:${enrollmentId}:`));

export function queueQuotaDelivered(data: LocalData, group: Group, enrollment: Enrollment, quantity: number, price: number, prazo: string) {
  const message = enrollment.quotaPlan && prazo
    ? renderMessage(data, 'cota-entregue', { ...quotaValues(data, enrollment), quantidade: quantity, valor: moneyTotal(price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), prazo })
    : renderMessage(data, studentTicketsEnabled(group) ? 'cota-disponivel' : 'cota-disponivel-aula', { turma: group.title, quantidade: quantity });
  enqueue(data, { key: quotaNoticeKey(data, enrollment.id), enrollmentId: enrollment.id, ...message });
}

// Entrega a cota aos alunos escolhidos (quantidade e valor por ingresso) com prazo de pagamento. Quem já recebeu a cota
// tem só o prazo e os lembretes atualizados. O termo pendente não impede a entrega pela equipe.
export const deliverQuotas = command('cotas/entregar', (groupId: number, enrollmentIds: string[], input: QuotaDeliveryInput) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const plan = validDeadline(input);
  const { quantity, price } = input;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) throw new LocalError('Informe de 1 a 50 ingressos por aluno.');
  if (!Number.isFinite(price) || price < 0 || price > 10_000) throw new LocalError('Informe o valor do ingresso.');
  const { group, enrollments } = pickEnrollments(data, groupId, enrollmentIds);
  expireQuotaRequests(data);
  const event = data.events.find(item => item.id === group.rules.eventId);
  if (!event) throw new LocalError('Escolha o baile dos ingressos no combinado de ingressos da turma.');
  const fresh = enrollments.filter(item => !item.quotaIssued);
  if (input.expectedNewIds !== undefined) {
    if (!Array.isArray(input.expectedNewIds)) throw new LocalError('Informe a lista de alunos que receberão os ingressos.');
    const expected = new Set(input.expectedNewIds);
    if (expected.size !== fresh.length || fresh.some(item => !expected.has(item.id))) throw new LocalError('A entrega dos alunos mudou. Atualize a lista e confira quem vai receber os ingressos.', 409);
  }
  if (fresh.some(item => !canReceiveQuota(item))) throw new LocalError('Aluno desistente ou transferido não pode receber ingressos.', 409);
  if (enrollments.some(item => item.quotaIssued && !openQuotaTickets(data, item).length)) throw new LocalError('Só é possível atualizar o prazo de quem tem ingressos em aberto. Revise a seleção.', 409);
  if (fresh.length && eventAvailability(data, event) < fresh.length * quantity) throw new LocalError(`O baile não tem ${fresh.length * quantity} ingressos livres para estes alunos.`, 409);
  const paper = input?.paper && typeof input.paper === 'object' ? input.paper : null;
  const paperNumbers = new Map(paper ? fresh.map(item => {
    const list = parseTicketNumbers(String(paper[item.id] ?? ''));
    if (list.length !== quantity) throw new LocalError(`${item.participant.name}: informe ${quantity} números do bloco (vieram ${list.length}).`);
    return [item.id, list] as const;
  }) : []);
  const all = [...paperNumbers.values()].flat();
  const twice = all.filter((value, index) => all.indexOf(value) !== index);
  if (twice.length) throw new LocalError(`Número em mais de um aluno: ${numberRanges(twice)}.`);
  const stamp = planOf(data, actor, plan);
  let delivered = 0, updated = 0;
  for (const enrollment of enrollments) {
    const isNew = !enrollment.quotaIssued;
    if (isNew) {
      const draft = { enrollmentId: enrollment.id, price: moneyTotal(price), finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' } as const;
      const numbers = paperNumbers.get(enrollment.id);
      if (numbers) emitPaperTickets(data, event, numbers, draft);
      else emitTickets(data, event, repeat(quantity, draft), { prefix: 'COTA' });
      enrollment.quotaIssued = true;
      delete enrollment.quotaCanceled;
    }
    const original = isNew ? [] : data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind === 'COTA' && item.finance !== 'CANCELADO');
    enrollment.quotaPlan = { ...stamp, quantity: isNew ? quantity : enrollment.quotaPlan?.quantity ?? original.length, price: isNew ? moneyTotal(price) : enrollment.quotaPlan?.price ?? original[0]?.price ?? event.price };
    const values = quotaValues(data, enrollment);
    const prazo = schedule(data, 'cota-prazo', enrollment, plan, values);
    if (isNew) { queueQuotaDelivered(data, group, enrollment, quantity, price, prazo); delivered += 1; }
    else updated += 1;
  }
  const issued = delivered ? ` · ${quantity} ingressos de ${moneyTotal(price)}` : '';
  audit(data, actor, 'Ingressos entregues com prazo', String(groupId), { after: `${delivered} entregue(s) · ${updated} prazo(s) atualizado(s)${issued} · prazo ${plan.day}${all.length ? ` · em papel nº ${numberRanges(all)}` : ''}` });
  return { delivered, updated, skipped: [] as string[] };
}));

// Envia o termo vigente aos alunos escolhidos, com prazo para o aceite. O termo fica liberado na Área do Aluno na hora.
export const sendTerms = command('termos/enviar', (groupId: number, enrollmentIds: string[], input: DeadlineInput) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const plan = validDeadline(input);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('Publique o texto do termo antes de enviar.');
  const { group, enrollments } = pickEnrollments(data, groupId, enrollmentIds);
  const signed = enrollments.filter(item => currentAcceptance(data, item));
  const stamp = planOf(data, actor, plan);
  let sent = 0;
  for (const enrollment of enrollments.filter(item => !signed.includes(item))) {
    enrollment.termPlan = { ...stamp, version: term.version };
    const prazo = schedule(data, 'termo-prazo', enrollment, plan, { turma: group.title });
    enqueue(data, { key: `termo:${enrollment.id}:v${term.version}:${plan.day}`, enrollmentId: enrollment.id, ...renderMessage(data, 'termo-enviado', { turma: group.title, prazo }) });
    sent += 1;
  }
  if (sent) audit(data, actor, 'Termo enviado com prazo', String(groupId), { after: `${sent} aluno(s) · versão ${term.version} · prazo ${plan.day}` });
  return { sent, skipped: signed.map(item => item.participant.name) };
}));
