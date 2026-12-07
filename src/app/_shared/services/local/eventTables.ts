import { text, uid } from './accounts';
import { audit } from './audit';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import type { EventTable, LocalData, TableReservation } from './types';
import { requireStaff } from './workflow';
import { command } from './command';

const tableReference = (table: EventTable) => `Evento ${table.eventId} · Mesa ${table.number}`;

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

export const saveEventTable = command('mesas/salvar', (eventId: number, input: Pick<EventTable, 'number' | 'seats'> & { id?: string }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  findEvent(data, eventId);
  const { number, seats } = input;
  if (!Number.isSafeInteger(number) || number < 1 || !Number.isSafeInteger(seats) || seats < 1) {
    throw new LocalError('Informe um número de mesa e uma quantidade de lugares válidos.');
  }
  const tables = data.eventTables ??= [];
  const previous = input.id ? findTable(data, eventId, input.id) : undefined;
  if (tables.some(item => item.eventId === eventId && item.number === number && item.id !== previous?.id)) {
    throw new LocalError('Já existe uma mesa com esse número neste evento.', 409);
  }
  if (seats < (previous?.reservation?.guests ?? 0)) {
    throw new LocalError('A capacidade precisa comportar as pessoas da reserva atual.', 409);
  }
  const table = { ...previous, id: previous?.id ?? uid(), eventId, number, seats };
  if (previous) tables[tables.indexOf(previous)] = table;
  else tables.push(table);
  audit(data, actor, previous ? 'Mesa atualizada' : 'Mesa cadastrada', tableReference(table), {
    before: previous && `Mesa ${previous.number} · ${previous.seats} lugares`, after: `${seats} lugares`
  });
  return table.id;
}));

export const reserveEventTable = command('mesas/reservar', (eventId: number, tableId: string, input: Omit<TableReservation, 'id'>) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const event = findEvent(data, eventId);
  const table = findTable(data, eventId, tableId);
  if (event.status === 'ENCERRADO') throw new LocalError('As reservas deste evento estão encerradas.', 409);
  if (table.reservation) throw new LocalError('Esta mesa já está reservada.', 409);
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
  if (!name) throw new LocalError('Informe o nome do responsável pela reserva.');
  table.reservation = { id: uid(), name: name.slice(0, 120), guests: input.guests, enrollmentId: input.enrollmentId };
  audit(data, actor, 'Mesa reservada', tableReference(table), { before: 'Livre', after: 'Reservada' });
}));

export const cancelEventTableReservation = command('mesas/cancelar-reserva', (eventId: number, tableId: string, reservationId: string) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const table = findTable(data, eventId, tableId);
  if (!table.reservation || table.reservation.id !== reservationId) {
    throw new LocalError('A reserva mudou. Confira a situação atual da mesa.', 409);
  }
  delete table.reservation;
  audit(data, actor, 'Reserva de mesa cancelada', tableReference(table), { before: 'Reservada', after: 'Livre' });
}));
