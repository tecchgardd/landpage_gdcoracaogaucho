import type { CartItem } from '../../components/providers/CartProvider';
import type { CartValidation, ValidatedItem } from '../account/meService';
import { codeFor, normalizeParticipant, nowIso, requireAccount, text, uid, validateParticipant } from './accounts';
import { isValidCpf, isValidPhone, onlyDigits } from '../../utils/validators';
import { audit } from './audit';
import { deadlineLabel, eventAvailability, groupAvailability, moneyTotal, orderStatus, signupExpired } from './catalog';
import { findPublicProduct } from './store';
import { LocalError, serverDataMode } from './mode';
import { poster, trialCourse } from './seed';
import { updateLocal } from './storage';
import { courtesyReasons, staffPaymentLabels, staffPayments, type Audit, type Courtesy, type CourtesyReason, type Enrollment, type EnrollmentCourtesy, type LocalData, type LocalEvent, type LocalOrder, type Participant, type Role, type StaffPayment } from './types';
import type { TicketHolder } from '../store/types';
import { enqueue, findGroup, reconcileQuotas, requireStaff, scheduleReminders } from './workflow';
import { command } from './command';
import { renderMessage } from './messages';
import { queueEnrollmentReserved, queueEnrollmentWelcome, queueOrderTickets, queueStoreOrder } from './welcome';
import { queueEnrollmentConfirmed, queueEnrollmentReceived } from './emails';
import { emitTickets } from './tickets';
import { canSeeGroup, requireStudentFree } from './pendencies';
import { prepareEnrollment } from './courseRules';
import { emitDomainEvent } from './domainEvents';

type InputLine = { eventId?: number; productId?: string; variantId?: string; courseId?: string; quantity: number; holders?: TicketHolder[] };
type Quote = { item: ValidatedItem; cartItem: CartItem };
const reservationMillis = 30 * 60_000;
const validQuantity = (quantity: number) => Number.isInteger(quantity) && quantity >= 1 && quantity <= 20;

function quote(data: LocalData, line: InputLine): Quote {
  if (!validQuantity(line.quantity) || [line.eventId, line.productId, line.courseId].filter(Boolean).length !== 1) throw new LocalError('Item ou quantidade inválida.');
  const product = line.productId ? findPublicProduct(data, line.productId) : undefined;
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
  const unitPrice = (product ? variant?.price ?? product.price : course?.price ?? event?.price)!;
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

export const upsertCart = command('carrinho/adicionar', (line: InputLine) => updateLocal(data => {
  const { cartItem } = quote(data, line);
  const cart = cartItems(data);
  const previous = cart.findIndex(item => item.key === cartItem.key);
  if (previous === -1) cart.push(cartItem);
  else cart[previous] = cartItem;
  return { items: (data.carts[data.session ?? 'visitante'] = cart) };
}));

export const editCart = command('carrinho/editar', (key?: string, quantity?: number, holders?: TicketHolder[]) => updateLocal(data => {
  const cart = cartItems(data);
  const found = cart.find(item => item.key === key);
  if (found && quantity !== undefined) {
    const line: InputLine = found.kind === 'EVENT' ? { eventId: Number(found.refId), quantity, holders: found.holders }
      : found.kind === 'PRODUCT' ? { productId: found.refId, variantId: found.variantId, quantity } : { courseId: found.refId, quantity };
    found.quantity = quote(data, line).cartItem.quantity;
  }
  if (found && holders && found.kind === 'EVENT') found.holders = quote(data, { eventId: Number(found.refId), quantity: found.quantity, holders }).cartItem.holders;
  return { items: (data.carts[data.session ?? 'visitante'] = !key ? [] : quantity === undefined && holders === undefined ? cart.filter(item => item.key !== key) : cart) };
}));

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

export const createCartOrder = command('pedidos/criar', (lines: InputLine[], requestKey: string) => updateLocal(data => {
  const account = requireAccount(data);
  const previous = data.orders.find(item => item.accountId === account.id && item.requestKey === requestKey);
  if (previous) return previous;
  requireStudentFree(data, account);
  if (!account.profile.complete) throw new LocalError('Complete o perfil para continuar.', 422);
  const validated = validateCart(data, lines);
  if (!validated.validItems.length || validated.invalidItems.length) throw new LocalError('Revise a disponibilidade do carrinho.', 409);
  const order = makeOrder(data, account.id, requestKey, validated.validItems);
  data.carts[account.id] = [];
  return order;
}));

export const createEnrollmentOrder = command('inscricoes/reservar', (groupId: number, entries: Participant[], expectedPrice: number, requestKey: string) => updateLocal(data => {
  const account = requireAccount(data);
  const previous = data.orders.find(item => item.accountId === account.id && item.requestKey === requestKey);
  if (previous) return previous.id;
  requireStudentFree(data, account);
  const group = findGroup(data, groupId);
  if (!entries.length || entries.length > 20 || group.status !== 'PUBLICADO' || groupAvailability(data, group) < entries.length) {
    throw new LocalError('A turma não tem vagas suficientes para esta inscrição.', 409);
  }
  if (signupExpired(group)) throw new LocalError(`As inscrições desta turma encerraram em ${deadlineLabel(group)}.`, 409);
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
  const order = makeOrder(data, account.id, requestKey, [item], participants);
  queueEnrollmentReceived(data, order);
  queueEnrollmentReserved(data, order);
  return order.id;
}));

export type { StaffPayment };

// Inscrição feita pela equipe a partir do cadastro do aluno (id) ou dos dados digitados.
// Avulso: o pagamento é recebido na hora e a matrícula nasce confirmada. LINK: o pedido fica aguardando pagamento e a
// matrícula só é criada na baixa (Financeiro › Pedidos e pagamentos). Fora do prazo, só com liberação (releaseLateSignup).
export type StaffEnrollmentPayment = StaffPayment | 'LINK';
const linkDays = 7;
// accessInvite: na 1ª aula sai pelo WhatsApp o link para o aluno criar a senha e completar o cadastro (se ainda não tem acesso).
export const enrollByStaff = command('inscricoes/cadastrar-equipe', (groupId: number, input: string | Partial<Participant>, payment: StaffEnrollmentPayment, release?: string, courtesy?: CourtesyInput, accessInvite?: boolean) => updateLocal(data =>
  enrollByStaffIn(data, requireStaff(data, 'alunos'), groupId, input, payment, release, courtesy, { accessInvite: accessInvite === true })));

// Cortesia (RN03.07): motivo obrigatório; na indicação, quem indicou (aluno cadastrado ou só o nome, para vincular
// depois). Indicação não é par de dança nem padrinho. A cortesia vale para a inscrição, não para o compromisso de ingressos.
export type CourtesyInput = { reason: CourtesyReason; note?: string; referrerStudentId?: string; referrerName?: string; exemptTickets?: boolean };
export const courtesyReasonLabels: Record<CourtesyReason, string> = { INDICACAO: 'Indicação', PROMOCAO: 'Promoção', ADMINISTRATIVA: 'Autorização administrativa', BENEFICIO: 'Benefício', OUTRO: 'Outro' };
function courtesyOf(data: LocalData, input: CourtesyInput | undefined, original: number, by: string, cpf: string): Courtesy {
  const reason = input?.reason;
  if (!reason || !courtesyReasons.includes(reason)) throw new LocalError('Escolha o motivo da cortesia.');
  const note = String(input?.note ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if ((reason === 'OUTRO' || reason === 'ADMINISTRATIVA') && note.length < 5) throw new LocalError('Descreva o motivo da cortesia.');
  const courtesy: Courtesy = { reason, originalValue: original, by, at: nowIso(), ...(note ? { note } : {}) };
  if (reason === 'INDICACAO') {
    const student = input?.referrerStudentId ? data.students?.find(item => item.id === input.referrerStudentId) : undefined;
    if (input?.referrerStudentId && !student) throw new LocalError('Quem indicou não foi encontrado. Atualize a lista.', 404);
    if (student?.cpf === cpf) throw new LocalError('A pessoa não pode indicar a si mesma.');
    const name = student?.name ?? String(input?.referrerName ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (name.length < 3) throw new LocalError('Informe quem fez a indicação.');
    const enrollment = student ? data.enrollments.filter(item => item.studentId === student.id).at(-1) : undefined;
    courtesy.referrer = { name, ...(student ? { studentId: student.id, clientId: student.clientId, enrollmentId: enrollment?.id } : { pending: true }) };
  }
  return courtesy;
}

// A mesma regra, dentro de uma gravação já aberta (usada também pela importação por planilha).
// reuse: volta da lista de espera aproveitando a inscrição anterior (waitlist.ts): sem cobrança e sem cortesia.
// accessInvite: convite de acesso na 1ª aula (vai no pedido e passa para a inscrição na confirmação).
export type StaffEnrollmentExtra = { reuse?: NonNullable<LocalOrder['reused']> & { note: string }; accessInvite?: boolean };
export function enrollByStaffIn(data: LocalData, actor: Audit['actor'], groupId: number, input: string | Partial<Participant>, payment: StaffEnrollmentPayment, release?: string, courtesyInput?: CourtesyInput, extra: StaffEnrollmentExtra = {}) {
  const { reuse } = extra;
  const group = findGroup(data, groupId);
  if (group.status === 'ENCERRADO' || group.details?.archived) throw new LocalError('Esta turma já foi encerrada.', 409);
  const late = signupExpired(group);
  if (late && !data.signupReleases?.some(item => item.token === release && item.groupId === groupId && Date.parse(item.until) > Date.now())) {
    throw new LocalError(`As inscrições desta turma encerraram em ${deadlineLabel(group)}. Libere a inscrição fora do prazo com sua senha.`, 409);
  }
  if (groupAvailability(data, group) < 1) throw new LocalError('A turma não tem vagas livres.', 409);
  if (payment !== 'LINK' && !staffPayments.includes(payment)) throw new LocalError('Escolha a forma de pagamento.');
  const student = typeof input === 'string' ? data.students?.find(item => item.id === input) : undefined;
  if (typeof input === 'string' && !student) throw new LocalError('Aluno não encontrado. Atualize a lista e tente de novo.', 404);
  if (student?.clientId && data.accounts.find(item => item.id === student.clientId)?.archived) throw new LocalError('O cliente deste aluno está arquivado. Reative o cadastro em Clientes antes da inscrição.', 409);
  const person = normalizeParticipant(student ?? (input as Partial<Participant>));
  if (person.name.split(/\s+/).length < 2) throw new LocalError('Informe o nome completo do aluno.');
  if (!isValidCpf(person.cpf)) throw new LocalError('Informe um CPF válido.');
  if (!isValidPhone(person.phone)) throw new LocalError('Informe um WhatsApp válido com DDD, como (51) 99999-9999.');
  if (person.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email)) throw new LocalError('Informe um e-mail válido.');
  if (person.cep && person.cep.length !== 8) throw new LocalError('O CEP precisa ter 8 números.');
  if (person.state && !/^[A-Z]{2}$/.test(person.state)) throw new LocalError('Informe a UF com duas letras.');
  if (data.enrollments.some(item => item.groupId === groupId && item.status === 'ATIVA' && item.participant.cpf === person.cpf)) throw new LocalError('Este CPF já está inscrito nesta turma.', 409);
  if (data.orders.some(order => orderStatus(order) === 'PENDENTE' && order.items[0]?.eventId === groupId && order.items[0]?.itemType === 'DANCE' && order.participants?.some(entry => entry.cpf === person.cpf))) {
    throw new LocalError('Já existe uma inscrição aguardando pagamento para este CPF nesta turma.', 409);
  }
  if (reuse) payment = 'CORTESIA';
  const free = payment === 'CORTESIA' || group.price === 0;
  // A importação por planilha não traz o motivo: vira cortesia administrativa com a anotação da linha.
  const courtesy = payment === 'CORTESIA' && group.price > 0 && !reuse ? courtesyOf(data, courtesyInput ?? { reason: 'ADMINISTRATIVA', note: 'Cortesia registrada sem motivo detalhado' }, group.price, data.staff?.name ?? actor, person.cpf) : undefined;
  const item: ValidatedItem = { eventId: group.id, itemType: 'DANCE', name: group.title, type: 'TURMA PRESENCIAL',
    requestedQuantity: 1, quantity: 1, quantityAdjusted: false, unitPrice: free ? 0 : group.price, total: free ? 0 : moneyTotal(group.price),
    available: groupAvailability(data, group), free };
  // Aluno cadastrado: o pedido vai para a conta só se a plataforma estiver liberada (checkbox do aluno).
  const owner = student ? student.accountId : data.accounts.find(account => account.profile.cpf === person.cpf)?.id;
  const value = `R$ ${item.total.toFixed(2).replace('.', ',')}`;
  if (late) data.signupReleases = data.signupReleases?.filter(entry => entry.token !== release);
  if (payment === 'LINK' && !free) {
    const order = makeOrder(data, owner ?? `equipe:${actor}`, uid(), [item], [person]);
    order.expiresAt = new Date(Date.now() + linkDays * 86_400_000).toISOString();
    order.createdBy = data.staff?.name ?? actor;
    if (late) order.lateSignup = true;
    if (extra.accessInvite) order.accessInvite = true;
    enqueue(data, { key: `link-inscricao:${order.id}`, orderId: order.id, ...renderMessage(data, 'inscricao-reservada', { turma: group.title, valor: value, dias: linkDays }) });
    queueEnrollmentReceived(data, order);
    queueEnrollmentReserved(data, order);
    audit(data, actor, 'Inscrição reservada pela equipe', String(order.id), { after: `${person.name} · ${group.title}`, reason: `Link de pagamento · ${value}${late ? ' · fora do prazo' : ''}` });
    return { orderId: order.id, enrollmentId: null as string | null };
  }
  const method = payment === 'LINK' ? 'CORTESIA' : payment;
  const order = makeOrder(data, owner ?? `equipe:${actor}`, uid(), [item], [person]);
  order.status = 'PAGO';
  order.paidAt = nowIso();
  order.payment = method;
  order.createdBy = data.staff?.name ?? actor;
  if (courtesy) order.courtesy = courtesy;
  if (reuse) { order.reused = { enrollmentId: reuse.enrollmentId, groupId: reuse.groupId, paid: reuse.paid }; order.note = { text: reuse.note, actor: actor as Role, at: nowIso() }; }
  if (late) order.lateSignup = true;
  if (extra.accessInvite) order.accessInvite = true;
  if (method === 'PIX') order.method = 'PIX';
  if (method === 'DEBITO' || method === 'CREDITO') order.method = 'CARTAO';
  fulfillPaidOrder(data, order, actor);
  if (courtesyInput?.exemptTickets === true) {
    const finance = requireStaff(data, 'financeiro');
    const note = text(courtesyInput.note ?? '');
    if (note.length < 10) throw new LocalError('Descreva a regra da cortesia dos ingressos (pelo menos 10 caracteres).');
    const enrollment = data.enrollments.find(entry => entry.orderId === order.id)!;
    applyEnrollmentCourtesy(data, finance, [enrollment], { registration: payment === 'CORTESIA', tickets: true, reason: courtesyInput.reason, note });
  }
  if (courtesy) audit(data, actor, 'Cortesia autorizada', String(order.id), { after: `${courtesyReasonLabels[courtesy.reason]} · valor original R$ ${courtesy.originalValue}`, reason: [courtesy.referrer ? `indicado por ${courtesy.referrer.name}${courtesy.referrer.pending ? ' (a vincular)' : ''}` : '', courtesy.note ?? ''].filter(Boolean).join(' · ') || undefined });
  audit(data, actor, 'Aluno cadastrado pela equipe', String(order.id), { after: `${person.name} · ${group.title}`, reason: `${reuse ? 'Inscrição aproveitada' : staffPaymentLabels[method]} · ${value}${late ? ' · fora do prazo' : ''}` });
  reconcileQuotas(data);
  return { orderId: order.id, enrollmentId: data.enrollments.filter(entry => entry.orderId === order.id).at(-1)!.id as string | null };
}

// Cortesia do aluno já inscrito (ex.: o aluno ou o casal indicou outro casal): isenta a inscrição, o compromisso de venda
// dos ingressos ou os dois, conforme a regra combinada, que fica escrita na observação. Soma com a cortesia anterior.
// Inscrição isenta é só o registro: o valor já pago não volta sozinho (estorno no Financeiro). Ingressos isentos: o
// compromisso mínimo vai a zero (sem cobrança nem bloqueio por prazo); os ingressos entregues seguem podendo ser vendidos.
type StaffRole = ReturnType<typeof requireStaff>;
export type EnrollmentCourtesyInput = { registration: boolean; tickets: boolean; reason: CourtesyReason; note: string; referred?: string };
function applyEnrollmentCourtesy(data: LocalData, actor: StaffRole, enrollments: Enrollment[], input: EnrollmentCourtesyInput) {
  const note = text(input?.note ?? '');
  if (!input || (!input.registration && !input.tickets) || typeof input.registration !== 'boolean' || typeof input.tickets !== 'boolean') throw new LocalError('Escolha a isenção da inscrição, dos ingressos ou de ambos.');
  if (!courtesyReasons.includes(input.reason)) throw new LocalError('Escolha o motivo da cortesia.');
  if (note.length < 10 || note.length > 500) throw new LocalError('Descreva a regra da cortesia em 10 a 500 caracteres.');
  const referred = text(input.referred ?? '').slice(0, 160);
  for (const enrollment of enrollments) {
    const before = enrollment.commitment ?? enrollment.conditions?.commitment ?? findGroup(data, enrollment.groupId).rules.quotaSize;
    const record: EnrollmentCourtesy = { registration: Boolean(enrollment.courtesy?.registration || input.registration), tickets: Boolean(enrollment.courtesy?.tickets || input.tickets), reason: input.reason, note, at: nowIso(), by: data.staff?.name ?? actor, originalCommitment: enrollment.courtesy?.originalCommitment ?? before, beneficiaries: enrollments.map(item => item.id), ...(referred ? { referred } : {}) };
    enrollment.courtesy = record;
    (enrollment.courtesyHistory ??= []).push({ ...record });
    if (input.tickets && before !== 0) {
      enrollment.commitment = 0;
      (enrollment.commitmentHistory ??= []).push({ at: record.at, actor, before, after: 0, reason: `Cortesia: ${note}` });
    }
    (enrollment.notes ??= []).push({ id: uid(), at: record.at, actor, text: `Cortesia: ${courtesyScope(record)}${referred ? ` · indicou ${referred}` : ''}. ${note}` });
    audit(data, actor, 'Cortesia do aluno autorizada', enrollment.id, { after: courtesyScope(record), reason: [referred ? `indicou ${referred}` : '', note].filter(Boolean).join(' · ') });
  }
  return enrollments.length;
}
export const courtesyScope = (courtesy: Pick<EnrollmentCourtesy, 'registration' | 'tickets'>) => courtesy.registration && courtesy.tickets ? 'inscrição e venda de ingressos' : courtesy.registration ? 'inscrição' : 'venda de ingressos';

// Retira a cortesia (registro errado ou regra que deixou de valer): o compromisso volta ao valor de antes da cortesia.
export const revokeEnrollmentCourtesy = command('inscricoes/cortesia-retirar', (id: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment?.courtesy) throw new LocalError('Esta inscrição não tem cortesia.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  const why = text(reason ?? '');
  if (why.length < 5) throw new LocalError('Informe o motivo para retirar a cortesia.');
  const courtesy = enrollment.courtesy, at = nowIso();
  if (courtesy.tickets && (enrollment.commitment ?? 0) === 0 && courtesy.originalCommitment > 0) {
    enrollment.commitment = courtesy.originalCommitment;
    (enrollment.commitmentHistory ??= []).push({ at, actor, before: 0, after: courtesy.originalCommitment, reason: `Cortesia retirada: ${why}` });
  }
  (enrollment.courtesyHistory ??= []).push({ ...courtesy, revokedAt: at, revokedBy: data.staff?.name ?? actor, revokeReason: why });
  delete enrollment.courtesy;
  (enrollment.notes ??= []).push({ id: uid(), at, actor, text: `Cortesia retirada (${courtesyScope(courtesy)}). ${why}` });
  audit(data, actor, 'Cortesia do aluno retirada', enrollment.id, { before: courtesyScope(courtesy), reason: why });
  return 1;
}));

// Benefício individual ou do casal escolhido explicitamente; não altera dinheiro recebido nem ingressos emitidos.
export const grantEnrollmentCourtesy = command('inscricoes/cortesia', (ids: string[], input: EnrollmentCourtesyInput) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (!Array.isArray(ids) || !ids.length || ids.length > 2 || ids.some(id => typeof id !== 'string') || new Set(ids).size !== ids.length) throw new LocalError('Selecione um aluno ou um casal da mesma turma.');
  const enrollments = ids.map(id => data.enrollments.find(item => item.id === id && item.status === 'ATIVA'));
  if (enrollments.some(item => !item)) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  const selected = enrollments as Enrollment[];
  if (new Set(selected.map(item => item.groupId)).size !== 1) throw new LocalError('Os beneficiários precisam estar na mesma turma.');
  if (!canSeeGroup(data, selected[0].groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  if (input?.reason === 'INDICACAO' && text(input.referred ?? '').length < 3) throw new LocalError('Informe quem foi indicado (o aluno ou o casal).');
  return applyEnrollmentCourtesy(data, actor, selected, input);
}));

// Correções da inscrição pela equipe. Turma: antes de presença, ingressos e formatura (depois disso, situação
// "Transferido" e nova inscrição). Valor: só reserva sem cobrança no Asaas. Forma: só a registrada pela equipe, fora
// cortesia. Valor e forma exigem a permissão Financeiro; toda mudança pede motivo e fica na auditoria.
export type EnrollmentEdit = { groupId?: number; price?: number; payment?: StaffPayment; note?: string; reason?: string };
export const editEnrollment = command('inscricoes/editar', (orderId: number, cpf: string, changes: EnrollmentEdit) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const order = data.orders.find(entry => entry.id === orderId && entry.items[0]?.itemType === 'DANCE');
  const person = order?.participants?.find(entry => entry.cpf === onlyDigits(text(cpf)));
  if (!order || !person) throw new LocalError('Inscrição não encontrada. Atualize a lista e tente de novo.', 404);
  const status = orderStatus(order);
  if (status !== 'PAGO' && status !== 'PENDENTE') throw new LocalError('Só é possível editar inscrições confirmadas ou aguardando pagamento.', 409);
  const enrollment = data.enrollments.find(entry => entry.orderId === order.id && entry.participant.cpf === person.cpf);
  const item = order.items[0];
  const reason = text(changes.reason).replace(/\s+/g, ' ').slice(0, 300);
  const target = enrollment?.id ?? String(order.id);
  const motive = () => { if (reason.length < 3) throw new LocalError('Informe o motivo da alteração.'); };
  const asaas = 'Já existe cobrança do Asaas para este pedido. Cancele no Financeiro e refaça a inscrição.';
  const done: string[] = [];
  if (changes.groupId !== undefined && changes.groupId !== item.eventId) {
    motive();
    if ((order.participants?.length ?? 0) > 1) throw new LocalError('Esta inscrição foi feita junto com outras pessoas no mesmo pedido: a turma não pode ser trocada só para uma delas.', 409);
    const group = findGroup(data, changes.groupId);
    if (group.status === 'ENCERRADO' || group.details?.archived) throw new LocalError('A turma escolhida já foi encerrada.', 409);
    if (groupAvailability(data, group) < 1) throw new LocalError('A turma escolhida não tem vagas livres.', 409);
    const taken = data.enrollments.some(entry => entry.groupId === group.id && entry.status === 'ATIVA' && entry.participant.cpf === person.cpf)
      || data.orders.some(entry => entry.id !== order.id && orderStatus(entry) === 'PENDENTE' && entry.items[0]?.eventId === group.id && entry.items[0]?.itemType === 'DANCE' && entry.participants?.some(other => other.cpf === person.cpf));
    if (taken) throw new LocalError('Este CPF já tem inscrição ou reserva na turma escolhida.', 409);
    if (enrollment && (Object.keys(enrollment.attendance).length || enrollment.quotaIssued || enrollment.graduation || enrollment.certificate
      || data.tickets.some(ticket => ticket.enrollmentId === enrollment.id) || data.benefits?.some(benefit => benefit.enrollmentId === enrollment.id))) {
      throw new LocalError('O aluno já tem presença, ingressos ou formatura nesta turma. Marque a situação "Transferido" e faça uma nova inscrição na outra turma.', 409);
    }
    const before = item.name;
    item.eventId = group.id;
    item.name = group.title;
    if (enrollment) {
      enrollment.groupId = group.id;
      for (const notice of data.notices) if (notice.status === 'AGENDADA' && notice.enrollmentId === enrollment.id && /^D(-1|0):/.test(notice.key)) notice.status = 'CANCELADA';
      scheduleReminders(data, enrollment, group);
    }
    audit(data, actor, 'Turma da inscrição alterada', target, { before, after: group.title, reason });
    done.push('turma');
  }
  if (changes.price !== undefined && moneyTotal(Number(changes.price)) !== item.unitPrice) {
    motive();
    requireStaff(data, 'financeiro');
    const value = moneyTotal(Number(changes.price));
    if (status !== 'PENDENTE') throw new LocalError('O valor só muda enquanto a inscrição aguarda pagamento. Para devolver dinheiro, use o estorno no Financeiro.', 409);
    if (order.gateway) throw new LocalError(asaas, 409);
    if (!Number.isFinite(value) || value <= 0 || value > 100_000) throw new LocalError('Informe um valor maior que zero. Sem custo, registre a baixa como cortesia.');
    const before = item.unitPrice;
    item.unitPrice = value;
    item.total = moneyTotal(value * item.quantity);
    item.free = false;
    order.total = moneyTotal(order.items.reduce((sum, entry) => sum + entry.total, 0));
    audit(data, actor, 'Valor da inscrição alterado', target, { before: `R$ ${before.toFixed(2)}`, after: `R$ ${value.toFixed(2)}`, reason });
    done.push('valor');
  }
  if (changes.payment && changes.payment !== order.payment) {
    motive();
    requireStaff(data, 'financeiro');
    if (status !== 'PAGO' || !order.payment) throw new LocalError('Só a forma de pagamento registrada pela equipe pode ser corrigida.', 409);
    if (order.gateway) throw new LocalError(asaas, 409);
    if (!staffPayments.includes(changes.payment) || changes.payment === 'CORTESIA' || order.payment === 'CORTESIA') throw new LocalError('Cortesia muda o valor da inscrição: estorne e refaça a inscrição.');
    const before = staffPaymentLabels[order.payment];
    order.payment = changes.payment;
    if (changes.payment === 'PIX') order.method = 'PIX'; else if (changes.payment === 'DINHEIRO') delete order.method; else order.method = 'CARTAO';
    audit(data, actor, 'Forma de pagamento corrigida', target, { before, after: staffPaymentLabels[changes.payment], reason });
    done.push('forma de pagamento');
  }
  const note = text(changes.note).slice(0, 1000);
  if (note && note !== (enrollment ? '' : order.note?.text)) {
    if (enrollment) enrollment.notes = [{ id: uid(), at: nowIso(), actor, text: note }, ...(enrollment.notes ?? [])];
    else order.note = { text: note, actor, at: nowIso() };
    audit(data, actor, 'Anotação da inscrição registrada', target);
    done.push('anotação');
  }
  if (!done.length) throw new LocalError('Nenhuma alteração para salvar.');
  if (done.includes('turma')) reconcileQuotas(data);
  return done;
}));

export function ownOrder(data: LocalData, id: number) {
  const account = requireAccount(data);
  const order = data.orders.find(item => item.id === id && item.accountId === account.id);
  if (!order) throw new LocalError('Pedido não encontrado nesta conta.', 404);
  return order;
}

export const selectPayment = command('pagamentos/escolher-forma', (id: number, method: LocalOrder['method'], holders: Record<string, Array<TicketHolder | string>>) => updateLocal(data => {
  const order = ownOrder(data, id);
  if (orderStatus(order) !== 'PENDENTE') throw new LocalError('Este pedido não está aguardando pagamento.');
  if (method !== 'PIX' && method !== 'CARTAO') throw new LocalError('Selecione uma forma de pagamento.');
  order.method = method;
  applyHolders(order, holders);
}));

// Portadores dos ingressos: nome completo e CPF válido de cada um antes do pagamento.
export function applyHolders(order: LocalOrder, holders: Record<string, Array<TicketHolder | string>> = {}) {
  order.holders = Object.fromEntries(order.items.filter(item => item.itemType === 'EVENT').map(item => {
    const values = (holders[String(item.eventId)] ?? item.holders ?? []).slice(0, item.quantity);
    const legacyNames = values.some(holder => typeof holder === 'string');
    const normalized = values.map(holder => typeof holder === 'string' ? { name: text(holder).slice(0, 100), cpf: '' } : { name: text(holder.name).slice(0, 100), cpf: onlyDigits(text(holder.cpf)) });
    if (!legacyNames && (normalized.length !== item.quantity || normalized.some(holder => holder.name.split(/\s+/).length < 2 || !isValidCpf(holder.cpf)))) {
      throw new LocalError('Informe nome completo e CPF válido de cada portador antes de registrar o pagamento.', 422);
    }
    return [String(item.eventId), normalized];
  }));
}

/** Confirmação exclusivamente local para homologar o fluxo sem gateway real. */
async function simulatePaymentImpl(id: number, method: LocalOrder['method'], holders: Record<string, Array<TicketHolder | string>>) {
  await selectPayment(id, method, holders);
  // Com banco de dados, o pedido fica aguardando a baixa da equipe no Financeiro (a menos que a simulação esteja ligada).
  if (serverDataMode && process.env.PAGAMENTO_SIMULADO !== 'true') return updateLocal(data => ownOrder(data, id));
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
export const simulatePayment = command('pagamentos/simular', simulatePaymentImpl);

export function fulfillPaidOrder(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  if (order.participants) emitEnrollments(data, order, actor);
  let issued = 0;
  for (const item of order.items) {
    if (item.itemType === 'EVENT') {
      // Pagamento confirmado não pode falhar: evento removido fica com um registro mínimo só para a numeração.
      const event = data.events.find(entry => entry.id === item.eventId) ?? { id: item.eventId!, capacity: Number.MAX_SAFE_INTEGER } as LocalEvent;
      // Idempotente: pedido que já tem os ingressos (webhook repetido, baixa refeita) não ganha outros.
      if (data.tickets.some(ticket => ticket.orderId === order.id && ticket.eventId === event.id)) continue;
      const drafts = Array.from({ length: item.quantity }, (_, index) => {
        const holder = order.holders?.[String(item.eventId)]?.[index];
        return { orderId: order.id, accountId: order.accountId, holder: holder?.name, holderCpf: holder?.cpf, price: item.unitPrice, finance: 'PAGO' as const, access: 'DISPONIVEL' as const };
      });
      const emitted = emitTickets(data, event, drafts, { prefix: 'ING', enforceCapacity: false });
      issued += emitted.length;
      queueOrderTickets(data, order, emitted);
    }
    if (item.courseId && !data.onlineAccess.some(access => access.accountId === order.accountId && access.courseId === item.courseId)) {
      data.onlineAccess.push({ id: `pedido-${order.id}`, accountId: order.accountId, courseId: item.courseId, code: codeFor('CURSO'), completed: [] });
      audit(data, actor, 'Acesso ao curso liberado', String(order.id), { after: item.name });
    }
  }
  if (issued) audit(data, actor, 'Ingressos emitidos', String(order.id), { after: issued === 1 ? '1 ingresso' : `${issued} ingressos` });
  queueStoreOrder(data, order);
  if (order.items.some(item => item.itemType !== 'DANCE')) emitDomainEvent(data, 'pedido.confirmado', { orderId: order.id });
}

function emitEnrollments(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  const group = findGroup(data, order.items[0].eventId!);
  const payer = data.accounts.find(account => account.id === order.accountId);
  const created: Enrollment[] = [];
  for (const person of order.participants ?? []) {
    const enrollment: Enrollment = {
      id: uid(), qr: codeFor('MAT'), groupId: group.id, orderId: order.id, participant: person,
      accountId: person.cpf === payer?.profile.cpf ? payer.id : undefined,
      joinedAt: nowIso(), attendance: {}, status: 'ATIVA', terms: [], quotaIssued: false, ...(order.lateSignup ? { lateSignup: true } : {}), ...(order.accessInvite ? { accessInvite: true } : {}),
      ...(order.note ? { notes: [{ id: uid(), at: order.note.at, actor: order.note.actor, text: order.note.text }] } : {})
    };
    prepareEnrollment(data, group, enrollment, order);
    data.enrollments.push(enrollment);
    created.push(enrollment);
    audit(data, actor, 'Matrícula criada', enrollment.id, { after: enrollment.status });
    enqueue(data, { key: `inscricao:${enrollment.id}`, enrollmentId: enrollment.id, ...renderMessage(data, 'inscricao-confirmada', { turma: group.title }) });
    queueEnrollmentWelcome(data, enrollment);
    scheduleReminders(data, enrollment, group);
  }
  queueEnrollmentConfirmed(data, order, created);
  for (const enrollment of created) emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: enrollment.id });
}

export const settleOrder = command('pagamentos/baixa', (id: number, target: 'PAGO' | 'FALHOU' | 'CANCELADO' | 'ESTORNADO', reason: string, payment?: StaffPayment) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const order = data.orders.find(item => item.id === id);
  if (!order) throw new LocalError('Pedido não encontrado.', 404);
  if (order.status === target) return;
  const before = orderStatus(order);
  if (!reason.trim()) throw new LocalError('Registre uma referência ou motivo.');
  if (target === 'ESTORNADO' ? before !== 'PAGO' : before !== 'PENDENTE') {
    throw new LocalError('O pedido mudou de estado. Confirmação tardia requer revisão.');
  }
  if (target === 'PAGO' && payment) {
    if (!staffPayments.includes(payment)) throw new LocalError('Forma de pagamento inválida.');
    order.payment = payment;
    if (payment === 'PIX') order.method = 'PIX';
    if (payment === 'DEBITO' || payment === 'CREDITO') order.method = 'CARTAO';
  }
  if (target === 'PAGO' && !order.method && !order.payment && order.total > 0) throw new LocalError('Informe como o pagamento foi recebido (Pix, cartão ou dinheiro).');
  // Pago pelo Asaas: o estorno precisa devolver o dinheiro no gateway (POST /api/painel/asaas/estorno).
  if (target === 'ESTORNADO' && order.gateway && serverDataMode) throw new LocalError('Este pedido foi pago pelo Asaas. Use "Estornar no Asaas" para devolver o valor ao cliente.', 409, 'ESTORNO_ASAAS');
  if (target === 'PAGO') confirmOrderPaid(data, order, actor);
  else if (target === 'ESTORNADO') refundOrder(data, order, actor);
  else order.status = target;
  audit(data, actor, 'Pedido atualizado', String(id), { before, after: target, reason: reason.trim() });
  reconcileQuotas(data);
}));

// Pagamento confirmado (baixa da equipe ou aviso do gateway): libera inscrições, ingressos e cursos e avisa o cliente.
export function confirmOrderPaid(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  order.status = 'PAGO';
  order.paidAt = nowIso();
  fulfillPaidOrder(data, order, actor);
  enqueue(data, { key: `pedido:${order.id}`, orderId: order.id, ...renderMessage(data, 'pedido-confirmado', { pedido: `CG-${String(order.id).padStart(4, '0')}` }) });
}

// Estorno: cancela as matrículas do pedido e invalida ingressos e acessos. Os produtos voltam ao estoque pelo status.
export function refundOrder(data: LocalData, order: LocalOrder, actor: Audit['actor']) {
  const id = order.id;
  order.status = 'ESTORNADO';
  {
    order.refundedAt = nowIso();
    const enrollments = data.enrollments.filter(item => item.orderId === id);
    for (const enrollment of enrollments) {
      enrollment.status = 'CANCELADA';
      emitDomainEvent(data, 'inscricao.cancelada', { enrollmentId: enrollment.id });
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
}

export const retryOrder = command('pagamentos/reabrir', (id: number) => updateLocal(data => {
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
}));
