import { nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { moneyTotal } from './catalog';
import { LocalError, serverDataMode } from './mode';
import { updateLocal } from './storage';
import { externalPayments, ledgerMethods, staffPaymentLabels, type EventTable, type ExternalPayment, type LedgerEntry, type LedgerMethod, type LocalData, type LocalEvent, type Role, type TableReservation } from './types';
import { grantsOf, requireStaff } from './workflow';
import { command } from './command';
import { storedMediaUrl } from '../media/policy';
import { financeDay } from './financeReporting';
import { isValidCpf, onlyDigits } from '../../utils/validators';

// Mapa das mesas do evento (só pelo painel): a planta do salão, as mesas posicionadas por cima (x/y em % da planta),
// o valor de cada mesa (só o lugar, sem ingressos) e a reserva/venda. Venda paga lança a entrada no Financeiro
// (categoria "Venda de mesas", ligada ao evento); cancelar uma venda paga com devolução lança a saída "Estorno de mesa".
const tableReference = (table: EventTable) => `Evento ${table.eventId} · Mesa ${table.number}`;
const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const shapes = ['REDONDA', 'QUADRADA'] as const;
const clampPercent = (value: unknown) => Math.round(Math.min(100, Math.max(0, Number(value))) * 100) / 100;
export const tableState = (table: EventTable) => !table.reservation ? 'LIVRE' : table.reservation.status === 'PAGA' ? 'VENDIDA' : 'RESERVADA';
export const tableStateLabels = { LIVRE: 'Livre', RESERVADA: 'Aguardando pagamento', VENDIDA: 'Reservada (paga)' } as const;
// Reserva a pagar no dia do evento (ou depois): pode ser retirada e a mesa vendida de novo, antes do baile ou na hora.
export const tableOverdue = (table: EventTable, event: Pick<LocalEvent, 'date'>, today = financeDay()) => tableState(table) === 'RESERVADA' && Boolean(event.date) && financeDay(event.date) <= today;

function findEvent(data: LocalData, eventId: number) {
  const event = data.events.find(item => item.id === eventId);
  if (!event) throw new LocalError('Evento não encontrado.', 404);
  return event;
}

function findTable(data: LocalData, eventId: number, tableId: string) {
  const table = data.eventTables?.find(item => item.eventId === eventId && item.id === tableId);
  if (!table) throw new LocalError('Mesa não encontrada neste evento.', 404);
  return table;
}

const price = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined;
  const amount = moneyTotal(Number(value));
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) throw new LocalError('Informe um valor de mesa válido.');
  return amount;
};

// Grade que ocupa a planta inteira para `total` mesas (mais colunas que linhas, como um salão), devolvendo as vagas
// de `start` a `start + count - 1`. Serve para o lote novo e para a prévia do painel; o operador arrasta depois.
export function gridSpots(start: number, count: number, total = start + count) {
  const columns = Math.max(1, Math.ceil(Math.sqrt(total * 1.6))), rows = Math.max(1, Math.ceil(total / columns));
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const spot = start + index;
    return { x: clampPercent(5 + ((spot % columns) + 0.5) * 90 / columns), y: clampPercent(6 + (Math.floor(spot / columns) + 0.5) * 88 / rows) };
  });
}

// Mesa avulsa sem posição: a próxima vaga da grade atual.
function nextSpot(tables: EventTable[]) {
  const taken = tables.filter(item => item.x !== undefined).length;
  return gridSpots(taken, 1, Math.max(taken + 1, 10))[0];
}

// Forma do pagamento da mesa: as do Financeiro (Pix, cartão, dinheiro...) ou débito/crédito, lançados como Cartão
// com o detalhe guardado na venda.
export type TablePayment = LedgerMethod | ExternalPayment;
function tableMethod(value: unknown): { method: LedgerMethod; detail?: string } {
  if (value === 'DEBITO' || value === 'CREDITO') return { method: 'CARTAO', detail: staffPaymentLabels[value] };
  if (ledgerMethods.includes(value as LedgerMethod) || externalPayments.includes(value as ExternalPayment)) return { method: value as LedgerMethod };
  throw new LocalError('Escolha a forma de pagamento.');
}

function ledger(data: LocalData, actor: Role, event: LocalEvent, table: EventTable, kind: LedgerEntry['kind'], amount: number, method: LedgerMethod, who: string) {
  const entry: LedgerEntry = { id: uid(), kind, category: kind === 'ENTRADA' ? 'Venda de mesas' : 'Estorno de mesa', description: `Mesa ${table.number} · ${event.title} · ${who}`.slice(0, 200),
    amount, date: financeDay(), method, segment: 'INGRESSOS', eventId: event.id, createdAt: nowIso(), actor };
  (data.ledger ??= []).push(entry);
  return entry.id;
}

export type TableInput = Pick<EventTable, 'number' | 'seats'> & { id?: string; price?: number | string; shape?: EventTable['shape'] };
export const saveEventTable = command('mesas/salvar', (eventId: number, input: TableInput) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  findEvent(data, eventId);
  const number = Number(input.number), seats = Number(input.seats);
  if (!Number.isSafeInteger(number) || number < 1 || number > 9999 || !Number.isSafeInteger(seats) || seats < 1 || seats > 100) {
    throw new LocalError('Informe um número de mesa e uma quantidade de lugares válidos.');
  }
  if (input.shape !== undefined && !shapes.includes(input.shape)) throw new LocalError('Escolha o formato da mesa.');
  const tables = data.eventTables ??= [];
  const previous = input.id ? findTable(data, eventId, input.id) : undefined;
  if (tables.some(item => item.eventId === eventId && item.number === number && item.id !== previous?.id)) {
    throw new LocalError('Já existe uma mesa com esse número neste evento.', 409);
  }
  if (seats < (previous?.reservation?.guests ?? 0)) {
    throw new LocalError('A capacidade precisa comportar as pessoas da reserva atual.', 409);
  }
  const value = input.price === undefined ? previous?.price : price(input.price);
  const spot = previous?.x !== undefined ? {} : nextSpot(tables.filter(item => item.eventId === eventId));
  const table: EventTable = { ...previous, ...spot, id: previous?.id ?? uid(), eventId, number, seats, price: value, shape: input.shape ?? previous?.shape ?? 'REDONDA' };
  if (previous) tables[tables.indexOf(previous)] = table;
  else tables.push(table);
  audit(data, actor, previous ? 'Mesa atualizada' : 'Mesa cadastrada', tableReference(table), {
    before: previous && `Mesa ${previous.number} · ${previous.seats} lugares${previous.price !== undefined ? ` · ${brl(previous.price)}` : ''}`, after: `${seats} lugares${value !== undefined ? ` · ${brl(value)}` : ''}`
  });
  return table.id;
}));

// Várias mesas de uma vez (ex.: 1 a 40, 8 lugares, R$ 150), numeradas em sequência e dispostas em grade no mapa.
export const createEventTables = command('mesas/gerar', (eventId: number, input: { from: number; count: number; seats: number; price?: number | string; shape?: EventTable['shape'] }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  findEvent(data, eventId);
  const from = Number(input.from), count = Number(input.count), seats = Number(input.seats);
  if (!Number.isSafeInteger(from) || from < 1 || !Number.isSafeInteger(count) || count < 1 || count > 300) throw new LocalError('Informe de 1 a 300 mesas a partir de um número válido.');
  if (!Number.isSafeInteger(seats) || seats < 1 || seats > 100) throw new LocalError('Informe os lugares por mesa.');
  if (input.shape !== undefined && !shapes.includes(input.shape)) throw new LocalError('Escolha o formato da mesa.');
  const value = price(input.price);
  const tables = data.eventTables ??= [];
  const numbers = Array.from({ length: count }, (_, index) => from + index);
  const taken = numbers.filter(number => tables.some(item => item.eventId === eventId && item.number === number));
  if (taken.length) throw new LocalError(`Já existem as mesas ${taken.slice(0, 10).join(', ')}${taken.length > 10 ? '…' : ''} neste evento.`, 409);
  const spots = gridSpots(tables.filter(item => item.eventId === eventId && item.x !== undefined).length, count);
  numbers.forEach((number, index) => tables.push({ id: uid(), eventId, number, seats, price: value, shape: input.shape ?? 'QUADRADA', ...spots[index] }));
  audit(data, actor, 'Mesas cadastradas', `Evento ${eventId}`, { after: `${count} mesa(s), nº ${from} a ${from + count - 1} · ${seats} lugares${value !== undefined ? ` · ${brl(value)}` : ''}` });
  return count;
}));

// Editar todas as mesas do evento de uma vez (lugares, valor e/ou formato). O valor novo não muda reserva ou venda feita;
// os lugares precisam comportar as pessoas de cada reserva atual.
export const updateEventTables = command('mesas/editar-todas', (eventId: number, input: { seats?: number; price?: number | string; shape?: EventTable['shape'] }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  findEvent(data, eventId);
  const tables = (data.eventTables ?? []).filter(item => item.eventId === eventId);
  if (!tables.length) throw new LocalError('Este evento ainda não tem mesas.', 404);
  const seats = input.seats === undefined ? undefined : Number(input.seats);
  if (seats !== undefined && (!Number.isSafeInteger(seats) || seats < 1 || seats > 100)) throw new LocalError('Informe os lugares por mesa.');
  if (input.shape !== undefined && !shapes.includes(input.shape)) throw new LocalError('Escolha o formato da mesa.');
  const value = input.price === undefined ? undefined : price(input.price);
  const crowded = seats === undefined ? [] : tables.filter(item => (item.reservation?.guests ?? 0) > seats);
  if (crowded.length) throw new LocalError(`As mesas ${crowded.slice(0, 10).map(item => item.number).join(', ')} têm reserva com mais de ${seats} pessoas.`, 409);
  for (const table of tables) {
    if (seats !== undefined) table.seats = seats;
    if (input.price !== undefined) table.price = value;
    if (input.shape !== undefined) table.shape = input.shape;
  }
  audit(data, actor, 'Mesas atualizadas', `Evento ${eventId}`, { after: [`${tables.length} mesa(s)`, seats !== undefined && `${seats} lugares`, input.price !== undefined && (value !== undefined ? brl(value) : 'sem valor'), input.shape && (input.shape === 'REDONDA' ? 'redondas' : 'quadradas')].filter(Boolean).join(' · ') });
  return tables.length;
}));

// Posições depois de arrastar no mapa (várias de uma vez); não mexe em reserva nem valor.
export const placeEventTables = command('mesas/posicionar', (eventId: number, positions: Array<{ id: string; x: number; y: number }>) => updateLocal(data => {
  requireStaff(data, 'catalogo');
  findEvent(data, eventId);
  if (!Array.isArray(positions) || positions.length > 500) throw new LocalError('Posições inválidas.');
  for (const item of positions) {
    if (!Number.isFinite(Number(item?.x)) || !Number.isFinite(Number(item?.y))) throw new LocalError('Posições inválidas.');
    const table = findTable(data, eventId, String(item.id));
    table.x = clampPercent(item.x);
    table.y = clampPercent(item.y);
  }
  return positions.length;
}));

export const removeEventTable = command('mesas/excluir', (eventId: number, tableId: string) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const table = findTable(data, eventId, tableId);
  if (table.reservation) throw new LocalError('A mesa tem reserva ou venda. Cancele antes de excluir.', 409);
  data.eventTables = (data.eventTables ?? []).filter(item => item !== table);
  audit(data, actor, 'Mesa excluída', tableReference(table), { before: `Mesa ${table.number} · ${table.seats} lugares` });
}));

// Planta do salão (imagem enviada pelo upload do painel) ou nenhuma (o mapa fica num fundo liso).
export const saveTableMap = command('mesas/planta', (eventId: number, image: string | null) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = findEvent(data, eventId);
  // Demonstração (sem servidor): o upload devolve a imagem em data URL, como no flyer do evento.
  const demo = !serverDataMode && typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(image) && image.length <= 3_000_000;
  if (image && !demo && !storedMediaUrl(image, 'image')) throw new LocalError('Envie a planta pelo botão de upload (JPG, PNG ou WebP).');
  event.tableMap = image || undefined;
  audit(data, actor, 'Planta das mesas atualizada', String(eventId), { after: image ? 'Planta enviada' : 'Sem planta' });
}));

export type ReservationInput = Omit<TableReservation, 'id' | 'status' | 'price' | 'at' | 'by' | 'payment' | 'gateway'> & { payment?: TablePayment };
// Reserva (a pagar) ou venda paga na hora (payment, exige a permissão Financeiro). O valor é o da mesa naquele momento.
export const reserveEventTable = command('mesas/reservar', (eventId: number, tableId: string, input: ReservationInput) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = findEvent(data, eventId);
  const table = findTable(data, eventId, tableId);
  if (event.status === 'ENCERRADO') throw new LocalError('As reservas deste evento estão encerradas.', 409);
  if (table.reservation) throw new LocalError('Esta mesa já está reservada ou vendida.', 409);
  if (!Number.isSafeInteger(input.guests) || input.guests < 1 || input.guests > table.seats) {
    throw new LocalError('A quantidade de pessoas precisa caber na mesa.');
  }
  let name = text(input.name);
  if (input.enrollmentId) {
    const enrollment = data.enrollments.find(item => item.id === input.enrollmentId && item.status === 'ATIVA');
    const group = enrollment && data.groups.find(item => item.id === enrollment.groupId && item.rules.eventId === eventId);
    if (!enrollment || !group) throw new LocalError('Selecione uma matrícula ativa vinculada a este evento.', 404);
    const reserved = data.eventTables?.filter(item => item.eventId === eventId && item.reservation?.enrollmentId === enrollment.id).length ?? 0;
    if (reserved >= (group.details?.tableLimit ?? 2)) throw new LocalError('Esta matrícula atingiu o limite de mesas da turma.', 409);
    name = enrollment.participant.name;
  }
  if (!name) throw new LocalError('Informe o nome do responsável pela mesa.');
  const phone = onlyDigits(text(input.phone)), cpf = onlyDigits(text(input.cpf));
  if (phone && (phone.length < 10 || phone.length > 13)) throw new LocalError('Confira o telefone do responsável.');
  if (cpf && !isValidCpf(cpf)) throw new LocalError('Confira o CPF do responsável.');
  if (input.payment !== undefined) requireStaff(data, 'financeiro');
  const paid = input.payment !== undefined ? tableMethod(input.payment) : undefined;
  const at = nowIso(), by = data.staff?.name || String(actor), value = table.price ?? 0;
  const reservation: TableReservation = { id: uid(), name: name.slice(0, 120), guests: input.guests, enrollmentId: input.enrollmentId || undefined, phone: phone || undefined, cpf: cpf || undefined, note: text(input.note).slice(0, 300) || undefined, status: 'RESERVADA', price: value, at, by };
  if (paid) {
    reservation.status = 'PAGA';
    reservation.payment = { method: paid.method, at, by, ledgerId: value > 0 ? ledger(data, actor, event, table, 'ENTRADA', value, paid.method, reservation.name) : '', ...(paid.detail ? { detail: paid.detail } : {}) };
  }
  table.reservation = reservation;
  audit(data, actor, reservation.status === 'PAGA' ? 'Mesa vendida' : 'Mesa reservada', tableReference(table), { before: 'Livre', after: `${reservation.status === 'PAGA' ? 'Vendida' : 'Reservada'} · ${reservation.name} · ${brl(value)}` });
  return reservation.id;
}));

// Pagamento de uma reserva a pagar: vira venda e lança a entrada no Financeiro.
export const payEventTable = command('mesas/pagar', (eventId: number, tableId: string, reservationId: string, payment: TablePayment) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const event = findEvent(data, eventId);
  const table = findTable(data, eventId, tableId);
  const reservation = table.reservation;
  if (!reservation || reservation.id !== reservationId) throw new LocalError('A reserva mudou. Confira a situação atual da mesa.', 409);
  if (reservation.status === 'PAGA') throw new LocalError('Esta mesa já está paga.', 409);
  const { method, detail } = tableMethod(payment);
  const at = nowIso(), by = data.staff?.name || String(actor), value = reservation.price ?? table.price ?? 0;
  reservation.status = 'PAGA';
  reservation.price = value;
  reservation.payment = { method, at, by, ledgerId: value > 0 ? ledger(data, actor, event, table, 'ENTRADA', value, method, reservation.name) : '', ...(detail ? { detail } : {}) };
  audit(data, actor, 'Mesa vendida', tableReference(table), { before: 'Reservada', after: `Paga · ${reservation.name} · ${brl(value)}` });
}));

// Cancelar a reserva ou a venda: a mesa volta a ficar livre. Venda paga: refund=true lança a saída (devolução do valor,
// exige Financeiro); sem devolução, o valor fica no caixa e o cancelamento é registrado com o motivo.
export const cancelEventTableReservation = command('mesas/cancelar-reserva', (eventId: number, tableId: string, reservationId: string, options?: { reason?: string; refund?: boolean; method?: LedgerMethod }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = findEvent(data, eventId);
  const table = findTable(data, eventId, tableId);
  const reservation = table.reservation;
  if (!reservation || reservation.id !== reservationId) {
    throw new LocalError('A reserva mudou. Confira a situação atual da mesa.', 409);
  }
  const reason = text(options?.reason).slice(0, 300);
  const paid = reservation.status === 'PAGA' && (reservation.price ?? 0) > 0;
  if (paid && reason.length < 3) throw new LocalError('Informe o motivo do cancelamento da venda.');
  if (paid && options?.refund) {
    requireStaff(data, 'financeiro');
    const method = options.method ?? reservation.payment?.method ?? 'OUTRO';
    if (!ledgerMethods.includes(method)) throw new LocalError('Escolha como o valor foi devolvido.');
    ledger(data, actor, event, table, 'SAIDA', reservation.price!, method, reservation.name);
  }
  delete table.reservation;
  audit(data, actor, reservation.status === 'PAGA' ? 'Venda de mesa cancelada' : 'Reserva de mesa cancelada', tableReference(table), {
    before: `${reservation.status === 'PAGA' ? 'Vendida' : 'Reservada'} · ${reservation.name}${reservation.price ? ` · ${brl(reservation.price)}` : ''}`,
    after: paid ? (options?.refund ? 'Livre · valor devolvido' : 'Livre · valor mantido no caixa') : 'Livre', reason: reason || undefined
  });
}));

// Retira de uma vez as reservas sem pagamento quando o dia do evento chegou: as mesas voltam a ficar livres para vender.
export const releaseOverdueTables = command('mesas/liberar-vencidas', (eventId: number) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = findEvent(data, eventId);
  const overdue = (data.eventTables ?? []).filter(item => item.eventId === eventId && tableOverdue(item, event));
  if (!overdue.length) throw new LocalError('Nenhuma reserva sem pagamento para retirar. Isso só vale a partir do dia do evento.', 409);
  for (const table of overdue) {
    const reservation = table.reservation!;
    delete table.reservation;
    audit(data, actor, 'Reserva de mesa cancelada', tableReference(table), { before: `Reservada · ${reservation.name}${reservation.price ? ` · ${brl(reservation.price)}` : ''}`, after: 'Livre', reason: 'Não pago até o dia do evento' });
  }
  return overdue.length;
}));

// Resumo do mapa para os cards: livres, reservadas, vendidas, lugares e valores.
export function tableSummary(tables: EventTable[]) {
  const sold = tables.filter(item => tableState(item) === 'VENDIDA'), reserved = tables.filter(item => tableState(item) === 'RESERVADA');
  return {
    total: tables.length, free: tables.length - sold.length - reserved.length, reserved: reserved.length, sold: sold.length,
    seats: tables.reduce((sum, item) => sum + item.seats, 0),
    received: moneyTotal(sold.reduce((sum, item) => sum + (item.reservation?.price ?? 0), 0)),
    pending: moneyTotal(reserved.reduce((sum, item) => sum + (item.reservation?.price ?? item.price ?? 0), 0)),
    available: moneyTotal(tables.filter(item => !item.reservation).reduce((sum, item) => sum + (item.price ?? 0), 0))
  };
}

// Link de pagamento da reserva (Asaas), gerado pela equipe com Financeiro. O responsável precisa de nome e CPF válido.
// A fatura vence no dia do evento (no mínimo amanhã; 7 dias sem data). O webhook confirma a venda.
export const tableChargeReference = (reservationId: string) => `mesa-${reservationId}`;
function reservedTable(data: LocalData, eventId: number, tableId: string, reservationId: string) {
  const table = findTable(data, eventId, tableId);
  const reservation = table.reservation;
  if (!reservation || reservation.id !== reservationId) throw new LocalError('A reserva mudou. Confira a situação atual da mesa.', 409);
  if (reservation.status === 'PAGA') throw new LocalError('Esta mesa já está paga.', 409);
  return { table, reservation };
}
export function tableChargeRequest(data: LocalData, eventId: number, tableId: string, reservationId: string) {
  requireStaff(data, 'financeiro');
  const event = findEvent(data, eventId);
  const { table, reservation } = reservedTable(data, eventId, tableId, reservationId);
  const value = reservation.price ?? table.price ?? 0;
  if (value <= 0) throw new LocalError('Esta mesa não tem valor a pagar.', 409);
  const cpf = onlyDigits(reservation.cpf ?? '');
  if (!isValidCpf(cpf)) throw new LocalError('Informe o CPF do responsável pela mesa para gerar o link.', 422);
  const due = Math.max(Date.now() + 86_400_000, event.date && Number.isFinite(Date.parse(event.date)) ? Date.parse(event.date) : Date.now() + 7 * 86_400_000);
  return {
    reference: tableChargeReference(reservation.id), total: value, reuse: reservation.gateway,
    description: `Mesa ${table.number} · ${event.title} · ${reservation.name}`.slice(0, 200),
    dueDate: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(due)),
    customer: { name: reservation.name, cpf, phone: reservation.phone || undefined, reference: `mesa-${reservation.id}` }
  };
}
export function attachTableCharge(data: LocalData, eventId: number, tableId: string, reservationId: string, charge: { id: string; invoiceUrl: string; status?: string }) {
  const actor = requireStaff(data, 'financeiro');
  const { table, reservation } = reservedTable(data, eventId, tableId, reservationId);
  const previous = reservation.gateway;
  if (previous?.paymentId === charge.id) { previous.invoiceUrl = charge.invoiceUrl; previous.status = charge.status ?? previous.status; return previous.invoiceUrl; }
  reservation.gateway = { provider: 'ASAAS', paymentId: charge.id, billingType: 'UNDEFINED', invoiceUrl: charge.invoiceUrl, createdAt: nowIso(), status: charge.status, events: previous?.events, previous: previous ? [...(previous.previous ?? []), previous.paymentId].slice(-10) : undefined };
  audit(data, actor, 'Link de pagamento da mesa gerado', tableReference(table), { after: `${reservation.name} · ${brl(reservation.price ?? table.price ?? 0)}` });
  return charge.invoiceUrl;
}
export const findTableReservation = (data: LocalData, reservationId: string) => (data.eventTables ?? []).find(item => item.reservation?.id === reservationId);
// Pagamento confirmado pelo webhook: a reserva vira venda e entra no Financeiro (Pix ou cartão, conforme o Asaas).
export function confirmTableCharge(data: LocalData, table: EventTable, billing: string, card: boolean) {
  const reservation = table.reservation;
  if (!reservation || reservation.status === 'PAGA') return false;
  const event = findEvent(data, table.eventId);
  const at = nowIso(), value = reservation.price ?? table.price ?? 0, method: LedgerMethod = card ? 'CARTAO' : 'PIX';
  reservation.status = 'PAGA';
  reservation.price = value;
  reservation.payment = { method, at, by: 'Asaas', ledgerId: value > 0 ? ledger(data, 'sistema' as Role, event, table, 'ENTRADA', value, method, reservation.name) : '', detail: `Asaas · ${billing}` };
  audit(data, 'sistema', 'Mesa paga pelo Asaas', tableReference(table), { before: 'Reservada', after: `Paga · ${reservation.name} · ${brl(value)}` });
  return true;
}

export const canSellTables = (data: LocalData) => grantsOf(data).includes('financeiro');
