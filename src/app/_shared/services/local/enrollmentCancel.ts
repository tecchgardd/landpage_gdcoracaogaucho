import { nowIso, text } from './accounts';
import { audit } from './audit';
import { orderStatus } from './catalog';
import { command } from './command';
import { closeTickets } from './course';
import { emitDomainEvent } from './domainEvents';
import { LocalError } from './mode';
import { canSeeGroup } from './pendencies';
import { updateLocal } from './storage';
import { numberRanges } from './tickets';
import { cancelMotives, waitMotives, type CancelMotive, type Situation, type WaitMotive, type Enrollment, type LocalData, type LocalOrder } from './types';
import { requireStaff } from './workflow';

// Cancelamento da inscrição pela equipe: o aluno sai da turma (a vaga volta), mas o cadastro de cliente, o registro de
// aluno e todo o histórico da inscrição (presenças, termo, recibos, auditoria) ficam. Nada é apagado.
// Ingressos: os em aberto voltam (devolvidos, o número fica livre para outra entrega); os pagos ficam com o aluno, salvo escolha
// explícita de devolver (vira estorno no financeiro); os usados na portaria nunca mudam. Baixa em análise segura o
// cancelamento. O dinheiro da inscrição paga não volta sozinho: o estorno é no Financeiro (ou no Asaas).
export const cancelMotiveLabels: Record<CancelMotive, string> = { DESISTENCIA: 'Desistência do aluno', TRANSFERENCIA: 'Transferência para outra turma', TRANCAMENTO: 'Trancamento (pausa para voltar depois)', NAO_FORMADO: 'Não se formou nesta turma', COORDENACAO: 'Decisão da coordenação' };
const motiveSituation: Partial<Record<CancelMotive, Situation>> = { DESISTENCIA: 'DESISTENTE', TRANSFERENCIA: 'TRANSFERIDO', TRANCAMENTO: 'TRANCADO', NAO_FORMADO: 'NAO_FORMADO' };
export const isWaitMotive = (motive: CancelMotive): motive is WaitMotive => (waitMotives as readonly CancelMotive[]).includes(motive);
// waitlist: o aluno vai para a lista de espera (só nos motivos de espera), para voltar depois numa turma.
export type CancelInput = { motive: CancelMotive; reason: string; returnPaid?: boolean; waitlist?: boolean };

const openRequests = (data: LocalData, enrollmentId: string) => data.quotaRequests.filter(item => item.enrollmentId === enrollmentId && ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status));

// Prévia do que acontece (a mesma conta da regra), para a janela de confirmação.
export function cancelPreview(data: LocalData, enrollment: Enrollment) {
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance !== 'CANCELADO');
  const order = data.orders.find(item => item.id === enrollment.orderId);
  return {
    open: tickets.filter(item => item.finance === 'ABERTO' && item.access !== 'UTILIZADO'),
    paid: tickets.filter(item => item.finance === 'PAGO' && item.access !== 'UTILIZADO'),
    used: tickets.filter(item => item.access === 'UTILIZADO'),
    review: tickets.filter(item => item.finance === 'RESERVADO').length + openRequests(data, enrollment.id).length,
    orderPaid: Boolean(order && orderStatus(order) === 'PAGO' && order.total > 0),
    asaas: Boolean(order?.gateway),
    student: data.students?.find(item => item.id === enrollment.studentId)
  };
}

function cancelConfirmed(data: LocalData, enrollment: Enrollment, input: CancelInput) {
  const actor = requireStaff(data, 'alunos');
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  if (enrollment.status !== 'ATIVA') throw new LocalError('Esta inscrição já está cancelada.', 409);
  const preview = cancelPreview(data, enrollment);
  if (preview.review) throw new LocalError('Há baixa de ingressos em análise para este aluno. Conclua ou recuse a solicitação antes de cancelar a inscrição.', 409, 'BAIXA_EM_ANALISE');
  const reason = text(input.reason).replace(/\s+/g, ' ').slice(0, 300);
  if (input.returnPaid && preview.paid.length) requireStaff(data, 'financeiro');
  const note = `Inscrição cancelada: ${reason}`;
  const returned = [...preview.open, ...(input.returnPaid ? preview.paid : [])];
  if (returned.length) closeTickets(data, actor, enrollment.id, returned, 'DEVOLVIDO', note);
  const at = nowIso(), by = data.staff?.name || String(actor);
  const keptPaid = input.returnPaid ? [] : preview.paid;
  const label = (list: typeof returned) => numberRanges(list.flatMap(item => item.number ? [item.number] : [])) || `${list.length}`;
  enrollment.status = 'CANCELADA';
  const situation = motiveSituation[input.motive];
  if (situation) enrollment.situation = situation;
  enrollment.canceled = { at, by, actor, motive: input.motive, reason, returned: returned.map(item => item.code), keptPaid: keptPaid.map(item => item.code) };
  if (input.waitlist && isWaitMotive(input.motive)) enrollment.waitlist = { at, by, motive: input.motive, reason };
  delete enrollment.claim;
  for (const notice of data.notices) if (notice.enrollmentId === enrollment.id && notice.status === 'AGENDADA') notice.status = 'CANCELADA';
  emitDomainEvent(data, 'inscricao.cancelada', { enrollmentId: enrollment.id });
  audit(data, actor, 'Inscrição cancelada', enrollment.id, { before: 'ATIVA', after: `CANCELADA · ${cancelMotiveLabels[input.motive]}${enrollment.waitlist && !enrollment.waitlist.closed ? ' · lista de espera' : ''}${returned.length ? ` · ${returned.length} ingresso(s) devolvido(s) (nº ${label(returned)})` : ''}${keptPaid.length ? ` · ${keptPaid.length} pago(s) mantido(s) com o aluno` : ''}`, reason });
  return { enrollmentId: enrollment.id, returned: returned.length, keptPaid: keptPaid.length, orderPaid: preview.orderPaid, waitlist: Boolean(enrollment.waitlist) };
}

// Reserva ainda sem pagamento (sem inscrição criada): cancela o pedido, se for só desta pessoa.
function cancelPending(data: LocalData, order: LocalOrder, input: CancelInput) {
  const actor = requireStaff(data, 'alunos');
  const group = data.groups.find(item => item.id === order.items[0]?.eventId);
  if (group && !canSeeGroup(data, group.id)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Esta reserva não está mais aguardando pagamento. Atualize a lista.', 409);
  if ((order.participants?.length ?? 0) > 1) throw new LocalError('Esta reserva inclui outras pessoas no mesmo pedido. Cancele o pedido inteiro no Financeiro.', 409);
  const reason = text(input.reason).replace(/\s+/g, ' ').slice(0, 300);
  order.status = 'CANCELADO';
  for (const notice of data.notices) if (notice.orderId === order.id && notice.status === 'AGENDADA') notice.status = 'CANCELADA';
  audit(data, actor, 'Reserva de inscrição cancelada', String(order.id), { before: 'PENDENTE', after: `CANCELADO · ${cancelMotiveLabels[input.motive]}`, reason });
  return { orderId: order.id, returned: 0, keptPaid: 0, orderPaid: false, waitlist: false };
}

export const cancelEnrollment = command('inscricoes/cancelar', (target: { enrollmentId?: string; orderId?: number }, input: CancelInput) => updateLocal(data => {
  if (!cancelMotives.includes(input?.motive)) throw new LocalError('Escolha o motivo do cancelamento.');
  if (text(input?.reason).length < 5) throw new LocalError('Descreva o motivo do cancelamento (pelo menos 5 letras).');
  if (target?.enrollmentId) {
    const enrollment = data.enrollments.find(item => item.id === target.enrollmentId);
    if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
    return cancelConfirmed(data, enrollment, input);
  }
  const order = data.orders.find(item => item.id === Number(target?.orderId) && item.items[0]?.itemType === 'DANCE');
  if (!order) throw new LocalError('Inscrição não encontrada.', 404);
  const enrollment = data.enrollments.find(item => item.orderId === order.id && item.status === 'ATIVA');
  return enrollment ? cancelConfirmed(data, enrollment, input) : cancelPending(data, order, input);
}));
