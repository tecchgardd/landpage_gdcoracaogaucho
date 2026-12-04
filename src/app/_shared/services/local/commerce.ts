import type { CartItem } from '../../components/providers/CartProvider';
import type { CartValidation, ValidatedItem } from '../account/meService';
import { codeFor, normalizeParticipant, nowIso, requireAccount, text, uid, validateParticipant } from './accounts';
import { eventAvailability, groupAvailability, localProduct, moneyTotal, orderStatus } from './catalog';
import { LocalError } from './mode';
import { poster, trialCourse } from './seed';
import { updateLocal } from './storage';
import type { Enrollment, LocalData, LocalOrder, Participant } from './types';
import { audit, enqueue, findGroup, notify, requireStaff, scheduleReminders } from './workflow';

type InputLine = { eventId?: number; productId?: string; variantId?: string; courseId?: string; quantity: number };
type Quote = { item: ValidatedItem; cartItem: CartItem };
const reservationMillis = 30 * 60_000;
const validQuantity = (quantity: number) => Number.isInteger(quantity) && quantity >= 1 && quantity <= 20;

function quote(data: LocalData, line: InputLine): Quote {
  if (!validQuantity(line.quantity) || [line.eventId, line.productId, line.courseId].filter(Boolean).length !== 1) throw new LocalError('Item ou quantidade inválida.');
  const product = line.productId ? localProduct(data) : undefined;
  const variant = product?.variants.find(entry => entry.id === line.variantId);
  const course = line.courseId === trialCourse.id ? trialCourse : undefined;
  const event = data.events.find(entry => entry.id === line.eventId && entry.status === 'PUBLICADO');
  const kind = product ? 'PRODUCT' : course ? 'COURSE' : 'EVENT';
  const refId = String(product?.id ?? course?.id ?? event?.id ?? '');
  const key = kind === 'PRODUCT' ? `PRODUCT:${line.productId}:${line.variantId ?? 'u'}` : `${kind}:${refId}`;
  const invalidProduct = product && (line.productId !== product.id || !variant);
  const existingAccess = course && data.onlineAccess.some(access => access.courseId === course.id && access.accountId === data.session && data.session);
  if ((!product && !course && !event) || invalidProduct || existingAccess) {
    const group = data.groups.find(item => item.id === line.eventId);
    throw new LocalError(group ? 'Inscreva os participantes pelo formulário da turma.' : existingAccess ? 'Este curso já está na sua biblioteca.' : 'Item indisponível.');
  }
  const available = product ? variant!.available : event ? eventAvailability(data, event) : 1;
  if (available < line.quantity) throw new LocalError('Quantidade acima da disponibilidade.');
  const title = (product?.title ?? course?.title ?? event?.title)!;
  const unitPrice = (product?.price ?? course?.price ?? event?.price)!;
  const type = product ? 'PRODUTO' : course ? 'CURSO ONLINE' : 'BAILE';
  const image = product?.images[0] ?? course?.image ?? poster;
  const slug = (product?.slug ?? course?.slug ?? event?.slug)!;
  const href = `/loja/${product ? 'produtos' : course ? 'cursos' : 'eventos'}/${slug}`;
  const item: ValidatedItem = {
    key, eventId: event?.id, productId: product?.id, variantId: variant?.id, courseId: course?.id,
    itemType: product ? 'PRODUCT' : course ? 'ONLINE_COURSE' : 'EVENT', name: title,
    type, banner: image, startsAt: event?.date, city: event?.city, venue: event?.place, requestedQuantity: line.quantity,
    quantity: line.quantity, quantityAdjusted: false, unitPrice, total: moneyTotal(unitPrice * line.quantity), available, free: unitPrice === 0
  };
  return { item, cartItem: {
    key, kind, refId, variantId: variant?.id, variantLabel: variant?.label, quantity: line.quantity,
    snapshot: { title, type, startingPrice: unitPrice, href, image, date: event?.date, city: event?.city, place: event?.place }
  } };
}

export const cartItems = (data: LocalData) => data.carts[data.session ?? 'visitante'] ?? [];

export const upsertCart = (line: InputLine) => updateLocal(data => {
  const { cartItem } = quote(data, line);
  const cart = cartItems(data);
  const previous = cart.findIndex(item => item.key === cartItem.key);
  if (previous === -1) cart.push(cartItem);
  else cart[previous] = cartItem;
  return { items: (data.carts[data.session ?? 'visitante'] = cart) };
});

export const editCart = (key?: string, quantity?: number) => updateLocal(data => {
  const cart = cartItems(data);
  const found = cart.find(item => item.key === key);
  if (found && quantity !== undefined) {
    const line: InputLine = found.kind === 'EVENT' ? { eventId: Number(found.refId), quantity }
      : found.kind === 'PRODUCT' ? { productId: found.refId, variantId: found.variantId, quantity } : { courseId: found.refId, quantity };
    found.quantity = quote(data, line).cartItem.quantity;
  }
  return { items: (data.carts[data.session ?? 'visitante'] = !key ? [] : quantity === undefined ? cart.filter(item => item.key !== key) : cart) };
});

export function validateCart(data: LocalData, lines: InputLine[]): CartValidation {
  const result: CartValidation = { validItems: [], invalidItems: [], subtotal: 0, fee: 0, total: 0, changed: false };
  const keys = new Set<string>();
  for (const line of lines) {
    try {
      const { item } = quote(data, line);
      if (keys.has(item.key!)) throw new LocalError('Esta linha está duplicada.');
      keys.add(item.key!);
      result.validItems.push(item);
    } catch (caught) { result.invalidItems.push({ ...line, reason: caught instanceof Error ? caught.message : 'Item indisponível.' }); }
  }
  result.total = result.subtotal = moneyTotal(result.validItems.reduce((sum, item) => sum + item.total, 0));
  return result;
}

function makeOrder(data: LocalData, accountId: string, requestKey: string, items: ValidatedItem[], participants?: Participant[]) {
  const order: LocalOrder = {
    id: (data.orders.at(-1)?.id ?? 0) + 1, accountId, requestKey, createdAt: nowIso(),
    expiresAt: new Date(Date.now() + reservationMillis).toISOString(), status: 'PENDENTE',
    items, total: moneyTotal(items.reduce((sum, item) => sum + item.total, 0)), participants
  };
  data.orders.push(order);
  audit(data, 'aluno', 'Pedido criado', String(order.id), { after: order.status });
  return order;
}

export const createCartOrder = (lines: InputLine[], requestKey: string) => updateLocal(data => {
  const account = requireAccount(data);
  const previous = data.orders.find(item => item.accountId === account.id && item.requestKey === requestKey);
  if (previous) return previous;
  if (!account.profile.complete) throw new LocalError('Complete o perfil para continuar.', 422);
  const validated = validateCart(data, lines);
  if (!validated.validItems.length || validated.invalidItems.length) throw new LocalError('Revise a disponibilidade do carrinho.', 409);
  const order = makeOrder(data, account.id, requestKey, validated.validItems);
  data.carts[account.id] = [];
  return order;
});

export const createEnrollmentOrder = (groupId: number, entries: Participant[], expectedPrice: number, requestKey: string) => updateLocal(data => {
  const account = requireAccount(data);
  const previous = data.orders.find(item => item.accountId === account.id && item.requestKey === requestKey);
  if (previous) return previous.id;
  const group = findGroup(data, groupId);
  if (!entries.length || entries.length > 20 || group.status !== 'PUBLICADO' || groupAvailability(data, group) < entries.length) {
    throw new LocalError('A turma não tem vagas suficientes para esta inscrição.', 409);
  }
  if (group.price !== expectedPrice) throw new LocalError('O valor da turma mudou. Confira o total e revise novamente.', 409);
  const participants = entries.map(normalizeParticipant);
  for (const person of participants) validateParticipant(person);
  const cpfs = new Set(participants.map(person => person.cpf));
  const enrolled = data.enrollments.some(item => item.groupId === groupId && item.status === 'ATIVA' && cpfs.has(item.participant.cpf));
  const reserved = data.orders.some(order => orderStatus(order) === 'PENDENTE' && order.items[0]?.eventId === groupId && order.participants?.some(person => cpfs.has(person.cpf)));
  if (cpfs.size !== participants.length || enrolled || reserved) throw new LocalError('Já existe uma inscrição ou reserva para um dos CPFs desta turma.', 409);
  const quantity = participants.length;
  const item: ValidatedItem = { eventId: group.id, itemType: 'DANCE', name: group.title, type: 'TURMA PRESENCIAL',
    requestedQuantity: quantity, quantity, quantityAdjusted: false, unitPrice: group.price, total: moneyTotal(group.price * quantity),
    available: groupAvailability(data, group), free: group.price === 0 };
  return makeOrder(data, account.id, requestKey, [item], participants).id;
});

export function ownOrder(data: LocalData, id: number) {
  const account = requireAccount(data);
  const order = data.orders.find(item => item.id === id && item.accountId === account.id);
  if (!order) throw new LocalError('Pedido não encontrado nesta conta.', 404);
  return order;
}

export const selectPayment = (id: number, method: LocalOrder['method'], holders: Record<string, string[]>) => updateLocal(data => {
  const order = ownOrder(data, id);
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.');
  if (method !== 'PIX' && method !== 'CARTAO') throw new LocalError('Selecione uma forma de pagamento.');
  order.method = method;
  order.holders = Object.fromEntries(order.items.filter(item => item.itemType === 'EVENT').map(item => [
    String(item.eventId), (holders[String(item.eventId)] ?? []).slice(0, item.quantity).map(holder => text(holder).slice(0, 100))
  ]));
});

const enrollmentNumber = (data: LocalData) => `CG${new Date().getFullYear()}-${String(data.enrollments.length + 1).padStart(5, '0')}`;

// Uma matrícula por participante e pedido. Idempotente: reprocessar o mesmo pedido não duplica matrículas.
// O QR usa um identificador aleatório (MAT-<uuid>), sem CPF ou outro dado pessoal.
function emitEnrollments(data: LocalData, order: LocalOrder) {
  const group = findGroup(data, order.items[0].eventId!);
  const payer = data.accounts.find(account => account.id === order.accountId);
  let created = 0;
  for (const person of order.participants ?? []) {
    if (data.enrollments.some(item => item.orderId === order.id && item.participant.cpf === person.cpf)) continue;
    const enrollment: Enrollment = {
      id: uid(), qr: codeFor('MAT'), number: enrollmentNumber(data), groupId: group.id, orderId: order.id, participant: person,
      accountId: person.cpf === payer?.profile.cpf ? payer.id : undefined,
      joinedAt: order.paidAt ?? nowIso(), attendance: {}, status: 'ATIVA', terms: [], quotaIssued: false
    };
    data.enrollments.push(enrollment);
    notify(data, 'boas-vindas', enrollment, { key: `inscricao:${enrollment.id}` });
    scheduleReminders(data, enrollment, group);
    created += 1;
  }
  return created;
}

// Reconciliação auditada para pedidos pagos sem as matrículas esperadas e para matrículas do próprio comprador sem vínculo.
export const reconcilePaidOrders = () => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  let created = 0;
  let linked = 0;
  for (const order of data.orders.filter(item => item.status === 'PAGO' && item.participants?.length)) {
    if (!data.groups.some(group => group.id === order.items[0]?.eventId)) continue;
    created += emitEnrollments(data, order);
    const payer = data.accounts.find(account => account.id === order.accountId);
    for (const enrollment of data.enrollments.filter(item => item.orderId === order.id && !item.accountId && item.participant.cpf === payer?.profile.cpf)) {
      enrollment.accountId = payer!.id;
      linked += 1;
    }
  }
  for (const enrollment of data.enrollments.filter(item => !item.number)) enrollment.number = `CG-${enrollment.qr.slice(-8)}`;
  audit(data, actor, 'Reconciliação de pedidos pagos', 'pedidos', { after: `${created} matrícula(s) criada(s) · ${linked} vínculo(s)` });
  return { created, linked };
});

export const settleOrder = (id: number, target: 'PAGO' | 'FALHOU' | 'CANCELADO' | 'ESTORNADO', reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const order = data.orders.find(item => item.id === id);
  if (!order) throw new LocalError('Pedido não encontrado.', 404);
  if (order.status === target) return;
  const before = orderStatus(order);
  if (!reason.trim()) throw new LocalError('Registre uma referência ou motivo.');
  if (target === 'ESTORNADO' ? before !== 'PAGO' : before !== 'PENDENTE') {
    throw new LocalError('O pedido mudou de estado. Confirmação tardia requer revisão.');
  }
  if (target === 'PAGO' && !order.method && order.total > 0) throw new LocalError('O comprador ainda não selecionou Pix ou cartão.');
  order.status = target;
  if (target === 'PAGO') {
    order.paidAt = nowIso();
    if (order.participants) emitEnrollments(data, order);
    for (const item of order.items) {
      if (item.itemType === 'EVENT') for (let i = 0; i < item.quantity; i += 1) {
        data.tickets.push({ code: codeFor('ING'), orderId: order.id, accountId: order.accountId, eventId: item.eventId!, holder: order.holders?.[String(item.eventId)]?.[i],
          price: item.unitPrice, finance: 'PAGO', access: 'DISPONIVEL', kind: 'LOJA' });
      }
      if (item.courseId && !data.onlineAccess.some(access => access.accountId === order.accountId && access.courseId === item.courseId)) {
        data.onlineAccess.push({ id: `pedido-${order.id}`, accountId: order.accountId, courseId: item.courseId, code: codeFor('CURSO'), completed: [] });
      }
    }
    enqueue(data, { key: `pedido:${id}`, orderId: id, template: 'pedido-confirmado', title: 'Pedido confirmado', text: 'Consulte a confirmação e os itens liberados na sua conta.' });
  }
  if (target === 'ESTORNADO') {
    const enrollments = data.enrollments.filter(item => item.orderId === id);
    for (const enrollment of enrollments) {
      enrollment.status = 'CANCELADA';
      for (const request of data.quotaRequests.filter(item => item.enrollmentId === enrollment.id && !['PAGA', 'EXPIRADA', 'REJEITADA'].includes(item.status))) request.status = 'REJEITADA';
      for (const notice of data.notices.filter(item => item.enrollmentId === enrollment.id && item.status === 'AGENDADA')) notice.status = 'CANCELADA';
    }
    for (const ticket of data.tickets.filter(item => item.orderId === id || (item.finance !== 'PAGO' && enrollments.some(enrollment => enrollment.id === item.enrollmentId)))) {
      ticket.finance = 'CANCELADO';
      if (ticket.access !== 'UTILIZADO') ticket.access = 'INVALIDO';
    }
    data.onlineAccess = data.onlineAccess.filter(item => item.id !== `pedido-${id}`);
  }
  audit(data, actor, 'Pedido atualizado', String(id), { before, after: target, reason: reason.trim() });
});

export const retryOrder = (id: number) => updateLocal(data => {
  const order = ownOrder(data, id);
  const status = orderStatus(order);
  if (status === 'PENDENTE') return order;
  if (!['FALHOU', 'EXPIRADO', 'CANCELADO'].includes(status)) throw new LocalError('Este pedido não pode ser reaberto.');
  if (order.participants) {
    const group = findGroup(data, order.items[0].eventId!);
    const cpfs = new Set(order.participants.map(person => person.cpf));
    if (group.status !== 'PUBLICADO' || group.price !== order.items[0].unitPrice || groupAvailability(data, group) < order.participants.length ||
      data.enrollments.some(item => item.groupId === group.id && item.status === 'ATIVA' && cpfs.has(item.participant.cpf)) ||
      data.orders.some(item => item.id !== order.id && orderStatus(item) === 'PENDENTE' && item.items[0]?.eventId === group.id && item.participants?.some(person => cpfs.has(person.cpf)))) {
      throw new LocalError('As vagas, o valor ou os participantes mudaram. Inicie outra inscrição.');
    }
  } else {
    for (const item of order.items) if (quote(data, item).item.unitPrice !== item.unitPrice) throw new LocalError('Os valores mudaram. Faça um novo pedido.');
  }
  order.status = 'PENDENTE';
  order.expiresAt = new Date(Date.now() + reservationMillis).toISOString();
  audit(data, 'aluno', 'Reserva reaberta', String(id), { before: status, after: order.status });
  return order;
});
