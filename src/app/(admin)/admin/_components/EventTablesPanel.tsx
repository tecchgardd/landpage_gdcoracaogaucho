'use client';

import { useState } from 'react';
import { faChair, faPlus, faPrint } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { cancelEventTableReservation, reserveEventTable, saveEventTable } from '@/app/_shared/services/local/eventTables';
import type { Enrollment, EventTable, LocalData, LocalEvent } from '@/app/_shared/services/local/types';
import { printEventDocument } from './printEventDocument';

const people = (count: number) => `${count} ${count === 1 ? 'pessoa' : 'pessoas'}`;
const seats = (count: number) => `${count} ${count === 1 ? 'lugar' : 'lugares'}`;

export function EventTablesPanel({ data, event }: { data: LocalData; event: LocalEvent }) {
  const [selected, select] = useState('');
  const [filter, setFilter] = useState('todas');
  const tables = (data.eventTables ?? []).filter(item => item.eventId === event.id).sort((a, b) => a.number - b.number);
  const reserved = tables.filter(item => Boolean(item.reservation)).length;
  const free = tables.length - reserved;
  const visible = tables.filter(item => filter === 'todas' || Boolean(item.reservation) === (filter === 'reservadas'));
  const table = tables.find(item => item.id === selected);
  const enrollments = data.enrollments.filter(item => item.status === 'ATIVA' && data.groups.some(group => group.id === item.groupId && group.rules.eventId === event.id));

  return <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
    <Panel title="Mesas do evento">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1.5 text-sm font-semibold">Exibir mesas
          <select className={inputStyle} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="todas">Todas</option><option value="livres">Livres</option><option value="reservadas">Reservadas</option>
          </select>
        </label>
        <button type="button" className={`${primary} gap-2`} onClick={() => select('nova')}>
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />Nova mesa
        </button>
      </div>
      <p role="status" className="text-sm text-[var(--muted)]">{free} {free === 1 ? 'livre' : 'livres'} · {reserved} {reserved === 1 ? 'reservada' : 'reservadas'}</p>
      {visible.length > 0 ? <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {visible.map(item => <li key={item.id} className="min-w-0">
          <button type="button" aria-pressed={item.id === selected} onClick={() => select(item.id)}
            className={`grid w-full gap-1 rounded-xl border p-3 text-left text-sm hover:bg-[var(--soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${item.id === selected ? 'border-[var(--accent)] bg-[var(--soft)]' : 'border-[var(--line)]'}`}>
            <strong className="break-words"><FontAwesomeIcon icon={faChair} aria-hidden="true" className="mr-1.5 text-xs text-[var(--muted)]" />Mesa {item.number}</strong>
            <span className={item.reservation ? 'font-semibold text-[var(--ink-2)]' : 'font-semibold text-gaucho-green'}>{item.reservation ? 'Reservada' : 'Livre'}</span>
            <span className="text-xs text-[var(--muted)]">{seats(item.seats)}</span>
          </button>
        </li>)}
      </ul> : <p className="text-sm text-[var(--muted)]">
        {tables.length ? 'Nenhuma mesa nesta situação.' : 'Cadastre a primeira mesa para começar a reservar.'}
      </p>}
    </Panel>
    {table ? <TableDetails key={table.id} event={event} table={table} enrollments={enrollments} />
      : (selected === 'nova' || !tables.length) ? <Panel title="Cadastrar mesa">
        <TableForm eventId={event.id} onSaved={id => { select(id); setFilter('todas'); }} />
      </Panel>
      : <Panel title="Detalhes da mesa"><p className="text-sm text-[var(--muted)]">Selecione uma mesa para consultar ou fazer uma reserva.</p></Panel>}
  </div>;
}

function TableForm({ eventId, table, onSaved }: { eventId: number; table?: EventTable; onSaved?: (id: string) => void }) {
  const action = useLocalAction();
  return <form className="grid gap-3 sm:grid-cols-2" onSubmit={e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(async () => {
      const id = await saveEventTable(eventId, { id: table?.id, number: Number(values.get('number')), seats: Number(values.get('seats')) });
      onSaved?.(id);
    }, 'Mesa salva.');
  }}>
    <Field label="Número da mesa" name="number" type="number" min={1} defaultValue={table?.number} required />
    <Field label="Lugares" name="seats" type="number" min={table?.reservation?.guests ?? 1} defaultValue={table?.seats} required />
    <div className="sm:col-span-2"><button className={primary} disabled={action.busy}>{table ? 'Salvar mesa' : 'Cadastrar mesa'}</button></div>
    <div className="sm:col-span-2"><Feedback error={action.error} message={action.message} /></div>
  </form>;
}

function TableDetails({ event, table, enrollments }: { event: LocalEvent; table: EventTable; enrollments: Enrollment[] }) {
  const action = useLocalAction();
  const [confirmCancel, setConfirmCancel] = useState('');
  const reservation = table.reservation;
  return <Panel title={`Mesa ${table.number}`}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-[var(--muted)]">{reservation ? 'Reservada' : 'Livre'} · {seats(table.seats)}</p>
      <button type="button" className={`${secondary} gap-2`} disabled={action.busy} onClick={() => void action.run(() => printEventDocument(
        `Mesa ${table.number}`,
        [event.title, `${localDate(event.date)} · ${event.place}, ${event.city}`, seats(table.seats), ...(reservation ? [reservation.name, people(reservation.guests)] : [])]
      ))}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir identificação</button>
    </div>
    {reservation ? <div className="space-y-3 border-t border-[var(--line)] pt-4">
      <div><p className="break-words font-bold">{reservation.name}</p><p className="text-sm text-[var(--muted)]">{people(reservation.guests)}{reservation.enrollmentId && ' · Matrícula vinculada'}</p></div>
      {confirmCancel === reservation.id ? <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(async () => {
          await cancelEventTableReservation(event.id, table.id, confirmCancel);
          setConfirmCancel('');
        }, 'Reserva cancelada. Mesa liberada.')}>Confirmar cancelamento</button>
        <button type="button" className={secondary} disabled={action.busy} onClick={() => setConfirmCancel('')}>Voltar</button>
      </div> : <button type="button" className={secondary} onClick={() => setConfirmCancel(reservation.id)}>Cancelar reserva</button>}
    </div> : event.status === 'ENCERRADO'
      ? <p className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">As reservas deste evento estão encerradas.</p>
      : <ReservationForm eventId={event.id} table={table} enrollments={enrollments} />}
    <Feedback error={action.error} message={action.message} />
    <details className="border-t border-[var(--line)] pt-3">
      <summary className="cursor-pointer font-semibold">Editar dados da mesa</summary>
      <div className="mt-3"><TableForm key={`${table.number}-${table.seats}`} eventId={event.id} table={table} /></div>
    </details>
  </Panel>;
}

function ReservationForm({ eventId, table, enrollments }: { eventId: number; table: EventTable; enrollments: Enrollment[] }) {
  const [enrollmentId, setEnrollmentId] = useState('');
  const action = useLocalAction();
  return <form className="space-y-3 border-t border-[var(--line)] pt-4" onSubmit={e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(() => reserveEventTable(eventId, table.id, {
      enrollmentId: enrollmentId || undefined, name: String(values.get('name') ?? ''), guests: Number(values.get('guests'))
    }));
  }}>
    <h3 className="font-display text-lg font-bold">Reservar mesa</h3>
    {enrollments.length > 0 && <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Vincular matrícula (opcional)
      <select className={inputStyle} value={enrollmentId} onChange={e => setEnrollmentId(e.target.value)}>
        <option value="">Reserva avulsa</option>
        {enrollments.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}
      </select>
    </label>}
    {!enrollmentId && <Field label="Responsável pela reserva" name="name" maxLength={120} required />}
    <Field label="Quantidade de pessoas" name="guests" type="number" min={1} max={table.seats} defaultValue={1} required />
    <button className={primary} disabled={action.busy}>Confirmar reserva</button>
    <Feedback error={action.error} />
  </form>;
}
