import type { CartItem } from '../../components/providers/CartProvider';
import type { CartValidation, ValidatedItem } from '../account/meService';
import { codeFor, normalizeParticipant, nowIso, requireAccount, text, uid, validateParticipant } from './accounts';
import { isValidCpf, onlyDigits } from '../../utils/validators';
import { audit } from './audit';
import { eventAvailability, groupAvailability, localProduct, moneyTotal, orderStatus } from './catalog';
import { LocalError } from './mode';
import { poster, trialCourse } from './seed';
import { updateLocal } from './storage';
import type { Audit, Enrollment, LocalData, LocalOrder, Participant } from './types';
import type { TicketHolder } from '../store/types';
import { enqueue, findGroup, reconcileQuotas, requireStaff, scheduleReminders } from './workflow';

type InputLine = { eventId?: number; productId?: string; variantId?: string; courseId?: string; quantity: number; holders?: TicketHolder[] };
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
  const type = product ? 'PRODUTO' : course ? 'CURSO ONLINE' : event?.type ?? 'BAILE';
  const image = product?.images[0] ?? course?.image ?? poster;
  const slug = (product?.slug ?? course?.slug ?? event?.slug)!;
  const href = `/loja/${product ? 'produtos' : course ? 'cursos' : 'eventos'}/${slug}`;
  const item: ValidatedItem = {
    key, eventId: event?.id, productId: product?.id, variantId: variant?.id, courseId: course?.id,
    itemType: product ? 'PRODUCT' : course ? 'ONLINE_COURSE' : 'EVENT', name: title,
    type, banner: image, startsAt: event?.date, city: event?.city, venue: event?.place, requestedQuantity: line.quantity,
    quantity: line.quantity, quantityAdjusted: false, unitPrice, total: moneyTotal(unitPrice * line.quantity), available, free: unitPrice === 0,
    holders: event ? (line.holders ?? []).slice(0, line.quantity).map(holder => ({ name: text(holder.name), cpf: onlyDigits(text(holder.cpf)) })) : undefined
  };
  return { item, cartItem: {
    key, kind, refId, variantId: variant?.id, variantLabel: variant?.label, quantity: line.quantity,
    holders: event ? item.holders : undefined,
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

export const editCart = (key?: string, quantity?: number, holders?: TicketHolder[]) => updateLocal(data => {
  const cart = cartItems(data);
  const found = cart.find(item => item.key === key);
  if (found && quantity !== undefined) {
    const line: InputLine = found.kind === 'EVENT' ? { eventId: Number(found.refId), quantity, holders: found.holders }
      : found.kind === 'PRODUCT' ? { productId: found.refId, variantId: found.variantId, quantity } : { courseId: found.refId, quantity };
    found.quantity = quote(data, line).cartItem.quantity;
  }
  if (found && holders && found.kind === 'EVENT') found.holders = quote(data, { eventId: Number(found.refId), quantity: found.quantity, holders }).cartItem.holders;
  return { items: (data.carts[data.session ?? 'visitante'] = !key ? [] : quantity === undefined && holders === undefined ? cart.filter(item => item.key !== key) : cart) };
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
    items, total: moneyTotal(items.reduce((sum, item) => sum + item.total, 0)), participants,
    holders: Object.fromEntries(items.filter(item => item.itemType === 'EVENT').map(item => [String(item.eventId), item.holders ?? []]))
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

export type StaffPayment = 'PIX' | 'CARTAO' | 'DINHEIRO' | 'CORTESIA';

// Inscrição feita pela equipe (na aula ou na secretaria): já entra paga e gera a matrícula na hora.
// O endereço fica para o aluno completar depois; aqui bastam nome, CPF e WhatsApp.
export const enrollByStaff = (groupId: number, input: Partial<Participant>, payment: StaffPayment, reference: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const group = findGroup(data, groupId);
  if (group.status === 'ENCERRADO' || group.details?.archived) throw new LocalError('Esta turma já foi encerrada.', 409);
  if (groupAvailability(data, group) < 1) throw new LocalError('A turma não tem vagas livres.', 409);
  const person = normalizeParticipant(input);
  if (person.name.split(/\s+/).length < 2) throw new LocalError('Informe o nome completo do aluno.');
  if (!isValidCpf(person.cpf)) throw new LocalError('Informe um CPF válido.');
  if (person.phone.length < 10 || person.phone.length > 11) throw new LocalError('Informe o WhatsApp com DDD.');
  if (person.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email)) throw new LocalError('Confira o e-mail informado.');
  if (data.enrollments.some(item => item.groupId === groupId && item.status === 'ATIVA' && item.participant.cpf === person.cpf)) throw new LocalError('Este CPF já está inscrito nesta turma.', 409);
  if (!reference.trim() && payment !== 'CORTESIA') throw new LocalError('Registre como o pagamento foi recebido.');
  const free = payment === 'CORTESIA' || group.price === 0;
  const item: ValidatedItem = { eventId: group.id, itemType: 'DANCE', name: group.title, type: 'TURMA PRESENCIAL',
    requestedQuantity: 1, quantity: 1, quantityAdjusted: false, unitPrice: free ? 0 : group.price, total: free ? 0 : moneyTotal(group.price),
    available: groupAvailability(data, group), free };
  const order = makeOrder(data, `equipe:${actor}`, uid(), [item], [person]);
  order.status = 'PAGO';
  order.paidAt = nowIso();
  if (payment === 'PIX' || payment === 'CARTAO') order.method = payment;
  fulfillPaidOrder(data, order, actor);
  const labels: Record<StaffPayment, string> = { PIX: 'Pix', CARTAO: 'Cartão', DINHEIRO: 'Dinheiro', CORTESIA: 'Cortesia' };
  audit(data, actor, 'Inscrição feita pela equipe', String(order.id), { after: `${person.name} · ${group.title}`, reason: [labels[payment], reference.trim()].filter(Boolean).join(' · ') });
  reconcileQuotas(data);
  return data.enrollments.filter(entry => entry.orderId === order.id).at(-1)!.id;
});

export function ownOrder(data: LocalData, id: number) {
  const account = requireAccount(data);
  const order = data.orders.find(item => item.id === id && item.accountId === account.id);
  if (!order) throw new LocalError('Pedido não encontrado nesta conta.', 404);
  return order;
}

export const selectPayment = (id: number, method: LocalOrder['method'], holders: Record<string, Array<TicketHolder | string>>) => updateLocal(data => {
  const order = ownOrder(data, id);
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.');
  if (method !== 'PIX' && method !== 'CARTAO') throw new LocalError('Selecione uma forma de pagamento.');
  order.method = method;
  order.holders = Object.fromEntries(order.items.filter(item => item.itemType === 'EVENT').map(item => {
    const values = (holders[String(item.eventId)] ?? item.holders ?? []).slice(0, item.quantity);
    const legacyNames = values.some(holder => typeof holder === 'string');
    const normalized = values.map(holder => typeof holder === 'string' ? { name: text(holder).slice(0, 100), cpf: '' } : { name: text(holder.name).slice(0, 100), cpf: onlyDigits(text(holder.cpf)) });
    if (!legacyNames && (normalized.length !== item.quantity || normalized.some(holder => holder.name.split(/\s+/).length < 2 || !isValidCpf(holder.cpf)))) {
      throw new LocalError('Informe nome completo e CPF válido de cada portador antes de registrar o pagamento.', 422);
    }
    return [String(item.eventId), normalized];
  }));
});

/** Confirmação exclusivamente local para homologar o fluxo sem gateway real. */
export async function simulatePayment(id: number, method: LocalOrder['method'], holders: Record<string, Array<TicketHolder | string>>) {
  await selectPayment(id, method, holders);
  // Mantém a simulação visível tempo suficiente para o usuário acompanhar o processamento.
  await new Promise(resolve => setTimeout(resolve, 1400));
  return updateLocal(data => {
    const order = ownOrder(data, id);
    if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.');
    order.status = 'PAGO';
    order.paidAt = nowIso();
    fulfillPaidOrder(data, order, 'aluno');
    enqueue(data, { key: `pedido:${id}`, orderId: id, title: 'Pagamento confirmado', text: 'O pedido foi liberado no ambiente local de demonstração.' });
    audit(data, 'aluno', 'Pagamento simulado confirmado', String(id), { before: 'PENDENTE', after: 'PAGO', reason: method ?? 'PIX' });
    reconcileQuotas(data);
    return order;
  });
}

function fulfillPaidOrder(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  if (order.participants) emitEnrollments(data, order, actor);
  let issued = 0;
  for (const item of order.items) {
    if (item.itemType === 'EVENT') {
      for (let index = 0; index < item.quantity; index += 1) {
        const holder = order.holders?.[String(item.eventId)]?.[index];
        data.tickets.push({ code: codeFor('ING'), orderId: order.id, accountId: order.accountId, eventId: item.eventId!,
          holder: holder?.name, holderCpf: holder?.cpf, price: item.unitPrice, finance: 'PAGO', access: 'DISPONIVEL' });
        issued += 1;
      }
    }
    if (item.courseId && !data.onlineAccess.some(access => access.accountId === order.accountId && access.courseId === item.courseId)) {
      data.onlineAccess.push({ id: `pedido-${order.id}`, accountId: order.accountId, courseId: item.courseId, code: codeFor('CURSO'), completed: [] });
      audit(data, actor, 'Acesso ao curso liberado', String(order.id), { after: item.name });
    }
  }
  if (issued) audit(data, actor, 'Ingressos emitidos', String(order.id), { after: issued === 1 ? '1 ingresso' : `${issued} ingressos` });
}

function emitEnrollments(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  const group = findGroup(data, order.items[0].eventId!);
  const payer = data.accounts.find(account => account.id === order.accountId);
  for (const person of order.participants ?? []) {
    const enrollment: Enrollment = {
      id: uid(), qr: codeFor('MAT'), groupId: group.id, orderId: order.id, participant: person,
      accountId: person.cpf === payer?.profile.cpf ? payer.id : undefined,
      joinedAt: nowIso(), attendance: {}, status: 'ATIVA', terms: [], quotaIssued: false
    };
    data.enrollments.push(enrollment);
    audit(data, actor, 'Matrícula criada', enrollment.id, { after: enrollment.status });
    enqueue(data, { key: `inscricao:${enrollment.id}`, enrollmentId: enrollment.id, title: 'Inscrição confirmada', text: 'A ficha e o QR da matrícula já estão disponíveis na central.' });
    scheduleReminders(data, enrollment, group);
  }
}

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
    fulfillPaidOrder(data, order, actor);
    enqueue(data, { key: `pedido:${id}`, orderId: id, title: 'Pedido confirmado', text: 'Consulte a confirmação e os itens liberados na sua conta.' });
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
    const remainingAccess = data.onlineAccess.filter(item => item.id !== `pedido-${id}`);
    if (remainingAccess.length !== data.onlineAccess.length) audit(data, actor, 'Acesso ao curso revogado', String(id));
    data.onlineAccess = remainingAccess;
  }
  audit(data, actor, 'Pedido atualizado', String(id), { before, after: target, reason: reason.trim() });
  reconcileQuotas(data);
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
