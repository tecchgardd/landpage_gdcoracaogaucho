import type { TicketHolder } from '../store/types';
import { isValidCpf, onlyDigits } from '../../utils/validators';
import { nowIso, requireAccount } from './accounts';
import { audit } from './audit';
import { orderStatus } from './catalog';
import { applyHolders, confirmOrderPaid, ownOrder, refundOrder } from './commerce';
import { LocalError } from './mode';
import type { LocalData, LocalOrder } from './types';
import { cancelQuotaCharge, confirmQuotaCharge, grantsOf, reconcileQuotas, requireStaff } from './workflow';
import { confirmTableCharge, findTableReservation } from './eventTables';
import type { OrderGateway } from './types';

// Pagamento online pelo Asaas (modo servidor). Uma cobrança por pedido, com billingType UNDEFINED: o cliente escolhe
// Pix ou cartão na fatura do Asaas. O pedido só vira PAGO pelo aviso do webhook, nunca pela volta do navegador.
export const asaasReference = (orderId: number) => `pedido-${orderId}`;
const orderIdOf = (reference: unknown) => typeof reference === 'string' ? Number(/^pedido-(\d+)$/.exec(reference)?.[1] ?? NaN) : NaN;
// Pix: a reserva fica de pé por 2 horas depois que a cobrança é criada.
export const chargeReservationMs = 2 * 3_600_000;
const brDay = (at: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(at));

// Quem paga: a conta do pedido (com CPF válido) ou, no pedido aberto pela equipe sem conta, o primeiro participante.
function payerOf(data: LocalData, order: LocalOrder) {
  const account = data.accounts.find(item => item.id === order.accountId);
  const candidates = [account && { ...account.profile, reference: account.id }, ...(order.participants ?? []).map(person => ({ ...person, reference: `pedido-${order.id}` }))];
  const payer = candidates.find(item => item?.name && isValidCpf(onlyDigits(item.cpf ?? '')));
  if (!payer) return null;
  return { name: payer.name, cpf: onlyDigits(payer.cpf ?? ''), email: payer.email && !payer.email.endsWith('.invalid') ? payer.email : undefined, phone: onlyDigits(payer.phone ?? '') || undefined, reference: payer.reference };
}

// Vencimento da fatura: o fim da reserva (no mínimo amanhã). Link da equipe vale os 7 dias da vaga reservada.
function chargeOf(data: LocalData, order: LocalOrder, customer: NonNullable<ReturnType<typeof payerOf>>) {
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.', 409);
  if (order.total <= 0) throw new LocalError('Este pedido não tem valor a pagar.', 409);
  return {
    orderId: order.id, reference: asaasReference(order.id), total: order.total, reuse: order.gateway?.provider === 'ASAAS' ? order.gateway : undefined,
    description: `Pedido CG-${String(order.id).padStart(4, '0')} · ${order.items.map(item => `${item.quantity}× ${item.name}`).join(', ')}`,
    dueDate: brDay(Math.max(Date.now() + 86_400_000, Date.parse(order.expiresAt))),
    customer
  };
}

// Cliente no site (pedido da própria conta): os portadores dos ingressos vêm junto, e o CPF é o do perfil.
export function chargeRequest(data: LocalData, orderId: number, holders?: Record<string, Array<TicketHolder | string>>) {
  const account = requireAccount(data);
  const order = ownOrder(data, orderId);
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.', 409);
  applyHolders(order, holders);
  const profile = account.profile, cpf = onlyDigits(profile.cpf ?? '');
  if (!profile.name || !isValidCpf(cpf)) throw new LocalError('Complete o perfil com nome e CPF para pagar.', 422);
  return chargeOf(data, order, { name: profile.name, cpf, email: profile.email || undefined, phone: onlyDigits(profile.phone ?? '') || undefined, reference: account.id });
}

// Equipe (Inscrições ou Financeiro): link do Asaas para qualquer pedido pendente, inclusive sem conta no site.
export function staffChargeRequest(data: LocalData, orderId: number) {
  requireStaff(data, grantsOf(data).includes('financeiro') ? 'financeiro' : 'alunos');
  const order = data.orders.find(item => item.id === orderId);
  if (!order) throw new LocalError('Pedido não encontrado.', 404);
  const payer = payerOf(data, order);
  if (!payer) throw new LocalError('O pedido não tem nome e CPF válido de quem paga. Corrija o cadastro antes de gerar o link.', 422);
  return chargeOf(data, order, payer);
}

// staff: a equipe gerou o link (o pedido pode não ser da conta logada).
export function attachCharge(data: LocalData, orderId: number, charge: { id: string; invoiceUrl: string; status?: string }, staff = false) {
  const order = staff ? data.orders.find(item => item.id === orderId) : ownOrder(data, orderId);
  if (!order) throw new LocalError('Pedido não encontrado.', 404);
  const actor = staff ? requireStaff(data, grantsOf(data).includes('financeiro') ? 'financeiro' : 'alunos') : 'aluno';
  const previous = order.gateway;
  if (previous?.paymentId === charge.id) { previous.invoiceUrl = charge.invoiceUrl; previous.status = charge.status ?? previous.status; return previous.invoiceUrl; }
  order.gateway = {
    provider: 'ASAAS', paymentId: charge.id, billingType: 'UNDEFINED', invoiceUrl: charge.invoiceUrl, createdAt: nowIso(), status: charge.status,
    events: previous?.events, previous: previous ? [...(previous.previous ?? []), previous.paymentId].slice(-10) : undefined
  };
  if (orderStatus(order) === 'PENDENTE') order.expiresAt = new Date(Math.max(Date.parse(order.expiresAt), Date.now() + chargeReservationMs)).toISOString();
  audit(data, actor, staff ? 'Link de pagamento gerado no Asaas' : 'Cobrança criada no Asaas', String(order.id), { after: `R$ ${order.total.toFixed(2).replace('.', ',')}` });
  return charge.invoiceUrl;
}

export type AsaasEvent = { id?: unknown; event?: unknown; payment?: { id?: unknown; status?: unknown; value?: unknown; externalReference?: unknown; billingType?: unknown } };
export type AsaasOutcome = 'ignorado' | 'repetido' | 'pago' | 'estornado' | 'cancelado' | 'registrado';
const billingLabels: Record<string, string> = { PIX: 'Pix', CREDIT_CARD: 'Cartão de crédito', DEBIT_CARD: 'Cartão de débito', BOLETO: 'Boleto' };

// Cobrança preparada para o Asaas: pedido, ingressos do aluno (ingressos-<solicitação>) ou mesa (mesa-<reserva>).
export type ChargePrepared = { orderId?: number; reference: string; total: number; reuse?: OrderGateway; description: string; dueDate: string; customer: { name: string; cpf: string; email?: string; phone?: string; reference: string } };

// Aviso repetido ou de outra cobrança: mesma regra dos pedidos (id do evento e cobranças anteriores).
function gatewayCheck(gateway: OrderGateway | undefined, event: AsaasEvent, paymentId: string): 'ok' | 'ignorado' | 'repetido' {
  if (!gateway || !paymentId || (gateway.paymentId !== paymentId && !gateway.previous?.includes(paymentId))) return 'ignorado';
  const eventId = typeof event.id === 'string' ? event.id : '';
  if (eventId && gateway.events?.includes(eventId)) return 'repetido';
  if (eventId) gateway.events = [...(gateway.events ?? []), eventId].slice(-30);
  if (paymentId === gateway.paymentId && typeof event.payment?.status === 'string') gateway.status = event.payment.status;
  return 'ok';
}
function otherCharge(data: LocalData, event: AsaasEvent, kind: string, paymentId: string, reference: string): AsaasOutcome | null {
  const billing = typeof event.payment?.billingType === 'string' ? event.payment.billingType : '';
  const label = billingLabels[billing] ?? 'Asaas';
  const value = typeof event.payment?.value === 'number' ? event.payment.value : NaN;
  const paid = kind === 'PAYMENT_CONFIRMED' || kind === 'PAYMENT_RECEIVED';
  const quota = /^ingressos-(.+)$/.exec(reference)?.[1];
  if (quota) {
    const request = data.quotaRequests.find(item => item.id === quota);
    const check = gatewayCheck(request?.gateway, event, paymentId);
    if (check !== 'ok' || !request) return check === 'ok' ? 'ignorado' : check;
    if (paid) {
      if (request.status === 'PAGA') return 'repetido';
      if (!(value + 0.009 >= request.total)) { audit(data, 'sistema', 'Aviso do Asaas registrado', request.id, { after: 'Valor divergente', reason: `Recebido R$ ${Number.isFinite(value) ? value.toFixed(2) : '?'}; ingressos R$ ${request.total.toFixed(2)}. Confira no Asaas.` }); return 'registrado'; }
      confirmQuotaCharge(data, request, label);
      return 'pago';
    }
    if (kind === 'PAYMENT_DELETED' && paymentId === request.gateway?.paymentId) return cancelQuotaCharge(data, request) ? 'cancelado' : 'repetido';
    audit(data, 'sistema', 'Aviso do Asaas registrado', request.id, { after: kind, reason: kind.includes('REFUND') || kind.includes('CHARGEBACK') ? 'Estorno ou contestação dos ingressos: acerte a baixa no painel.' : undefined });
    return 'registrado';
  }
  const tableReservation = /^mesa-(.+)$/.exec(reference)?.[1];
  if (tableReservation) {
    const table = findTableReservation(data, tableReservation);
    if (!table) { if (paid) audit(data, 'sistema', 'Aviso do Asaas registrado', reference, { after: 'Mesa sem a reserva', reason: 'Pagamento de mesa cuja reserva foi retirada ou cancelada: confira no Asaas e no mapa.' }); return paid ? 'registrado' : 'ignorado'; }
    const check = gatewayCheck(table.reservation?.gateway, event, paymentId);
    if (check !== 'ok') return check;
    if (paid) {
      const price = table.reservation?.price ?? table.price ?? 0;
      if (!(value + 0.009 >= price)) { audit(data, 'sistema', 'Aviso do Asaas registrado', reference, { after: 'Valor divergente', reason: `Recebido R$ ${Number.isFinite(value) ? value.toFixed(2) : '?'}; mesa R$ ${price.toFixed(2)}. Confira no Asaas.` }); return 'registrado'; }
      return confirmTableCharge(data, table, label, billing === 'CREDIT_CARD' || billing === 'DEBIT_CARD') ? 'pago' : 'repetido';
    }
    if (kind === 'PAYMENT_DELETED' && table.reservation && table.reservation.status !== 'PAGA') { delete table.reservation.gateway; return 'cancelado'; }
    audit(data, 'sistema', 'Aviso do Asaas registrado', reference, { after: kind, reason: kind.includes('REFUND') || kind.includes('CHARGEBACK') ? 'Estorno ou contestação da mesa: cancele a venda no mapa se for o caso.' : undefined });
    return 'registrado';
  }
  return null;
}

export function applyAsaasEvent(data: LocalData, event: AsaasEvent): AsaasOutcome {
  const payment = event.payment;
  const reference = typeof payment?.externalReference === 'string' ? payment.externalReference : '';
  if (!reference.startsWith('pedido-')) {
    const outcome = otherCharge(data, event, typeof event.event === 'string' ? event.event : '', typeof payment?.id === 'string' ? payment.id : '', reference);
    if (outcome) return outcome;
  }
  const kind = typeof event.event === 'string' ? event.event : '';
  const paymentId = typeof payment?.id === 'string' ? payment.id : '';
  const order = data.orders.find(item => item.id === orderIdOf(payment?.externalReference));
  const gateway = order?.gateway;
  if (!order || !gateway || !kind || !paymentId || (gateway.paymentId !== paymentId && !gateway.previous?.includes(paymentId))) return 'ignorado';
  const eventId = typeof event.id === 'string' ? event.id : '';
  if (eventId && gateway.events?.includes(eventId)) return 'repetido';
  if (eventId) gateway.events = [...(gateway.events ?? []), eventId].slice(-30);
  if (paymentId === gateway.paymentId && typeof payment?.status === 'string') gateway.status = payment.status;
  const billing = typeof payment?.billingType === 'string' ? payment.billingType : '';
  const target = String(order.id);
  if (kind === 'PAYMENT_CONFIRMED' || kind === 'PAYMENT_RECEIVED') {
    if (order.status === 'PAGO' || order.status === 'ESTORNADO') return 'repetido';
    const value = typeof payment?.value === 'number' ? payment.value : NaN;
    if (!(value + 0.009 >= order.total)) {
      audit(data, 'sistema', 'Aviso do Asaas registrado', target, { after: 'Valor divergente', reason: `Recebido R$ ${Number.isFinite(value) ? value.toFixed(2) : '?'}; pedido R$ ${order.total.toFixed(2)}. Confira no Asaas.` });
      return 'registrado';
    }
    const late = orderStatus(order) !== 'PENDENTE';
    if (billing === 'PIX') order.method = 'PIX';
    else if (billing === 'CREDIT_CARD' || billing === 'DEBIT_CARD') order.method = 'CARTAO';
    confirmOrderPaid(data, order, 'sistema');
    audit(data, 'sistema', 'Pagamento confirmado pelo Asaas', target, { before: late ? 'Reserva expirada' : 'PENDENTE', after: 'PAGO', reason: `${billingLabels[billing] ?? 'Asaas'}${late ? ' · pago depois do fim da reserva: confira vagas e estoque' : ''}` });
    reconcileQuotas(data);
    return 'pago';
  }
  if (kind === 'PAYMENT_REFUNDED' || kind === 'PAYMENT_RECEIVED_IN_CASH_UNDONE') {
    if (order.status !== 'PAGO') return 'repetido';
    refundOrder(data, order, 'sistema');
    audit(data, 'sistema', 'Estorno registrado pelo Asaas', target, { before: 'PAGO', after: 'ESTORNADO' });
    reconcileQuotas(data);
    return 'estornado';
  }
  if (kind === 'PAYMENT_DELETED' && paymentId === gateway.paymentId && orderStatus(order) === 'PENDENTE') {
    order.status = 'CANCELADO';
    audit(data, 'sistema', 'Cobrança cancelada no Asaas', target, { before: 'PENDENTE', after: 'CANCELADO' });
    return 'cancelado';
  }
  if (kind.startsWith('PAYMENT_CHARGEBACK') || kind === 'PAYMENT_AWAITING_CHARGEBACK_REVERSAL' || kind === 'PAYMENT_PARTIALLY_REFUNDED' || kind === 'PAYMENT_REFUND_DENIED' || kind === 'PAYMENT_REPROVED_BY_RISK_ANALYSIS') {
    audit(data, 'sistema', 'Aviso do Asaas registrado', target, { after: kind, reason: kind.includes('CHARGEBACK') ? 'Contestação no cartão: acompanhe no Asaas.' : undefined });
  }
  return 'registrado';
}

// Estorno pedido pela equipe: o Asaas devolve o dinheiro; o pedido é estornado na mesma hora (o aviso depois é repetido).
export function refundTarget(data: LocalData, orderId: number) {
  const order = data.orders.find(item => item.id === orderId);
  if (!order) throw new LocalError('Pedido não encontrado.', 404);
  if (order.status !== 'PAGO' || !order.gateway) throw new LocalError('Só pedidos pagos pelo Asaas podem ser estornados por aqui.', 409);
  return order.gateway.paymentId;
}
export function registerStaffRefund(data: LocalData, order: LocalOrder, actor: Parameters<typeof refundOrder>[2], reason: string) {
  if (order.status !== 'PAGO') return false;
  refundOrder(data, order, actor);
  audit(data, actor, 'Estorno solicitado ao Asaas', String(order.id), { before: 'PAGO', after: 'ESTORNADO', reason });
  reconcileQuotas(data);
  return true;
}
