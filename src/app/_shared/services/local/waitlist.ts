import { nowIso, text } from './accounts';
import { audit } from './audit';
import { orderStatus } from './catalog';
import { command } from './command';
import { enrollByStaffIn, type StaffEnrollmentPayment } from './commerce';
import { LocalError } from './mode';
import { canSeeGroup } from './pendencies';
import { updateLocal } from './storage';
import { waitMotives, type Enrollment, type LocalData, type Situation, type WaitMotive } from './types';
import { requireStaff } from './workflow';

// Lista de espera: o aluno saiu da turma (desistência, transferência, trancamento ou não se formou), mas continua ligado
// ao grupo para voltar depois. Entra pelo "Cancelar inscrição" (com "manter na lista de espera") ou, para cancelamentos
// antigos, por inscricoes/espera-incluir. A volta é uma inscrição nova na turma escolhida, ligada à antiga; a cobrança é
// escolhida pela equipe na hora: aproveitar a inscrição anterior (sem cobrança), link de pagamento ou pagamento recebido.
export const waitMotiveLabels: Record<WaitMotive, string> = { DESISTENCIA: 'Desistência', TRANSFERENCIA: 'Transferência', TRANCAMENTO: 'Trancamento', NAO_FORMADO: 'Não formado' };
const motiveSituation: Record<WaitMotive, Situation> = { DESISTENCIA: 'DESISTENTE', TRANSFERENCIA: 'TRANSFERIDO', TRANCAMENTO: 'TRANCADO', NAO_FORMADO: 'NAO_FORMADO' };
export type WaitState = 'ESPERA' | 'AGUARDANDO_PAGAMENTO' | 'REINTEGRADO' | 'RETIRADO';
export const waitStateLabels: Record<WaitState, string> = { ESPERA: 'Na lista de espera', AGUARDANDO_PAGAMENTO: 'Volta aguardando pagamento', REINTEGRADO: 'Reintegrado', RETIRADO: 'Retirado da lista' };
export type ReintegratePayment = StaffEnrollmentPayment | 'APROVEITAR';

// A volta por link que expirou ou foi cancelada devolve o aluno à lista.
export function waitState(data: LocalData, enrollment: Enrollment): WaitState | null {
  const wait = enrollment.waitlist;
  if (!wait) return null;
  if (wait.closed) return 'RETIRADO';
  if (!wait.resumed) return 'ESPERA';
  const order = data.orders.find(item => item.id === wait.resumed!.orderId);
  const status = order ? orderStatus(order) : 'CANCELADO';
  return status === 'PAGO' ? 'REINTEGRADO' : status === 'PENDENTE' ? 'AGUARDANDO_PAGAMENTO' : 'ESPERA';
}
export const waitlistOf = (data: LocalData) => data.enrollments.filter(item => item.waitlist);
// Inscrição nova da volta (também quando o link foi pago depois e a inscrição nasceu na baixa).
export const resumedEnrollment = (data: LocalData, enrollment: Enrollment) => {
  const resumed = enrollment.waitlist?.resumed;
  return resumed ? data.enrollments.find(item => item.id === resumed.enrollmentId) ?? data.enrollments.find(item => item.orderId === resumed.orderId && item.participant.cpf === enrollment.participant.cpf) : undefined;
};
// Valor pago na inscrição anterior (0 quando foi cortesia, gratuita ou não paga).
export function previousPaid(data: LocalData, enrollment: Enrollment) {
  const order = data.orders.find(item => item.id === enrollment.orderId);
  if (!order || orderStatus(order) !== 'PAGO' || order.total <= 0) return 0;
  return order.total / (order.participants?.length || 1);
}

function waiting(data: LocalData, id: string) {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  return enrollment;
}
const reasonOf = (value: unknown) => {
  const reason = text(value).replace(/\s+/g, ' ').slice(0, 300);
  if (reason.length < 5) throw new LocalError('Descreva o motivo (pelo menos 5 letras).');
  return reason;
};

// Inscrição já cancelada (antes da lista existir, ou sem marcar a opção) entra na lista.
export const addToWaitlist = command('inscricoes/espera-incluir', (id: string, motive: WaitMotive, note: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = waiting(data, id);
  if (!waitMotives.includes(motive)) throw new LocalError('Escolha o motivo da espera.');
  if (enrollment.status === 'ATIVA') throw new LocalError('A inscrição ainda está ativa: use "Cancelar inscrição" com a opção de manter na lista de espera.', 409);
  const state = waitState(data, enrollment);
  if (state === 'ESPERA' || state === 'AGUARDANDO_PAGAMENTO') throw new LocalError('Este aluno já está na lista de espera.', 409);
  const reason = reasonOf(note);
  enrollment.waitlist = { at: nowIso(), by: data.staff?.name || String(actor), motive, reason };
  enrollment.situation = motiveSituation[motive];
  audit(data, actor, 'Aluno incluído na lista de espera', enrollment.id, { after: waitMotiveLabels[motive], reason });
  return { id: enrollment.id };
}));

// O aluno não vai voltar: sai da lista (o histórico fica).
export const removeFromWaitlist = command('inscricoes/espera-retirar', (id: string, note: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = waiting(data, id);
  if (waitState(data, enrollment) !== 'ESPERA') throw new LocalError('Este aluno não está aguardando na lista de espera.', 409);
  const reason = reasonOf(note);
  enrollment.waitlist!.closed = { at: nowIso(), by: data.staff?.name || String(actor), reason };
  audit(data, actor, 'Aluno retirado da lista de espera', enrollment.id, { reason });
  return { id: enrollment.id };
}));

// Volta para uma turma: inscrição nova (mesmo aluno, par e padrinhos), com a cobrança escolhida pela equipe.
// Aproveitar uma inscrição que não foi paga é decisão de dinheiro: exige a permissão Financeiro.
export const reintegrate = command('inscricoes/reintegrar', (id: string, groupId: number, payment: ReintegratePayment, release?: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = waiting(data, id);
  if (waitState(data, enrollment) !== 'ESPERA') throw new LocalError('Este aluno não está aguardando na lista de espera. Atualize a lista.', 409);
  if (!canSeeGroup(data, Number(groupId))) throw new LocalError('A turma escolhida não está sob a sua responsabilidade.', 403);
  if (payment === 'CORTESIA') throw new LocalError('Para não cobrar de novo, use "Aproveitar a inscrição anterior".');
  const paid = previousPaid(data, enrollment);
  const reused = payment === 'APROVEITAR';
  if (reused && !paid) requireStaff(data, 'financeiro');
  const origin = data.groups.find(item => item.id === enrollment.groupId);
  const student = data.students?.find(item => item.id === enrollment.studentId) ?? data.students?.find(item => item.cpf === enrollment.participant.cpf);
  const label = waitMotiveLabels[enrollment.waitlist!.motive];
  const reuse = reused ? { enrollmentId: enrollment.id, groupId: enrollment.groupId, paid: paid > 0, note: `Voltou da lista de espera (${label.toLowerCase()}): inscrição aproveitada de ${origin?.title ?? 'turma anterior'}${paid ? '' : ', que não tinha sido paga'}.` } : undefined;
  const result = enrollByStaffIn(data, actor, Number(groupId), student?.id ?? enrollment.participant, reused ? 'CORTESIA' : payment, release, undefined, { reuse });
  const created = result.enrollmentId ? data.enrollments.find(item => item.id === result.enrollmentId) : undefined;
  if (created) created.resumedFrom = { enrollmentId: enrollment.id, groupId: enrollment.groupId, reused };
  const at = nowIso();
  enrollment.waitlist!.resumed = { at, by: data.staff?.name || String(actor), groupId: Number(groupId), orderId: result.orderId, ...(result.enrollmentId ? { enrollmentId: result.enrollmentId } : {}), reused };
  const target = data.groups.find(item => item.id === Number(groupId));
  audit(data, actor, 'Aluno reintegrado da lista de espera', enrollment.id, { before: origin?.title, after: `${target?.title ?? groupId}${result.enrollmentId ? '' : ' · aguardando pagamento do link'}`, reason: reused ? `Inscrição aproveitada${paid ? '' : ' (anterior não paga)'}` : undefined });
  return result;
}));
