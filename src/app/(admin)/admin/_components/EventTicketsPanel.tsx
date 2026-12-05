'use client';

import { useState } from 'react';
import { faPrint, faQrcode } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Feedback, Field, inputStyle, localDate, Panel, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import type { LocalData, LocalEvent, Ticket } from '@/app/_shared/services/local/types';
import { CheckInReader } from './CheckInReader';
import { printEventDocument } from './printEventDocument';

const ticketStatus = {
  DISPONIVEL: 'Disponível',
  UTILIZADO: 'Utilizado',
  ABERTO: 'Em aberto',
  RESERVADO: 'Pagamento reservado',
  INVALIDO: 'Cancelado ou inválido'
} as const;
const pageSize = 25;
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function stateOf(ticket: Ticket): keyof typeof ticketStatus {
  if (ticket.access === 'UTILIZADO') return 'UTILIZADO';
  if (ticket.access === 'INVALIDO' || ticket.finance === 'CANCELADO') return 'INVALIDO';
  return ticket.finance === 'PAGO' ? 'DISPONIVEL' : ticket.finance;
}

export function EventTicketsPanel({ data, event, canValidate }: { data: LocalData; event: LocalEvent; canValidate: boolean }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [reader, setReader] = useState(false);
  const action = useLocalAction();
  const terms = normalize(search).trim().split(/\s+/).filter(Boolean);
  const participants = new Map(data.enrollments.map(item => [item.id, item.participant.name]));
  const eventTickets = data.tickets.filter(ticket => ticket.eventId === event.id);
  const results = eventTickets.map(ticket => {
    const quotaOwner = ticket.enrollmentId ? participants.get(ticket.enrollmentId) : undefined;
    return {
      ticket,
      state: stateOf(ticket),
      holder: ticket.holder,
      reference: ticket.orderId ? `Pedido #${ticket.orderId}` : quotaOwner ? `Cota de ${quotaOwner}` : ticket.enrollmentId ? 'Cota de matrícula' : ''
    };
  }).filter(item => {
    const fields = normalize([item.ticket.code, item.holder, item.reference].join(' '));
    return (!status || item.state === status) && terms.every(term => fields.includes(term));
  });

  return <>
    {canValidate && <div className="flex justify-end">
      <button type="button" aria-expanded={reader} aria-controls="event-ticket-reader" className={`${secondary} min-h-11 gap-2`} onClick={() => setReader(value => !value)}>
        <FontAwesomeIcon icon={faQrcode} aria-hidden="true" />{reader ? 'Fechar validador' : 'Validar ingresso'}
      </button>
    </div>}
    {canValidate && <div id="event-ticket-reader" hidden={!reader}>
      {reader && <CheckInReader scope={{ mode: 'ingressos', event }} />}
    </div>}
    <Panel title="Ingressos do evento">
      <div className="grid items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Field label="Buscar ingresso" type="search" className="placeholder:text-[var(--muted)]" placeholder="Código, portador ou pedido" value={search} onChange={e => { setSearch(e.target.value); setLimit(pageSize); }} />
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Situação
          <select className={inputStyle} value={status} onChange={e => { setStatus(e.target.value); setLimit(pageSize); }}>
            <option value="">Todas as situações</option>
            {Object.entries(ticketStatus).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      <Feedback error={action.error} />
      <p role="status" className="text-sm text-[var(--muted)]">{results.length} {results.length === 1 ? 'ingresso encontrado' : 'ingressos encontrados'}</p>
      {results.length ? <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
        {results.slice(0, limit).map(({ ticket, state, holder, reference }) => <li key={ticket.code} className="grid items-center gap-x-4 gap-y-2 py-3 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_7rem]">
          <div className="min-w-0">
            <strong className="block break-words">{holder || 'Portador não informado'}</strong>
            <p className="text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{ticket.code}{reference && ` · ${reference}`}</p>
          </div>
          <div>
            <span className={`font-semibold ${state === 'DISPONIVEL' ? 'text-gaucho-green' : 'text-[var(--ink-2)]'}`}>{ticketStatus[state]}</span>
            {ticket.usedAt && <p className="text-xs text-[var(--muted)]">{localDate(ticket.usedAt)}</p>}
            {state === 'UTILIZADO' && ticket.finance === 'CANCELADO' && <p className="text-xs text-[var(--muted)]">Pagamento cancelado</p>}
          </div>
          {state === 'DISPONIVEL' && <button type="button" className={`${secondary} w-fit gap-2`} disabled={action.busy} onClick={() => void action.run(() =>
            printEventDocument('Ingresso', [event.title, `${localDate(event.date)} · ${event.place}, ${event.city}`, holder || 'Portador não informado'], ticket.code)
          )}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir</button>}
        </li>)}
      </ul> : <p className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
        {eventTickets.length ? 'Nenhum ingresso corresponde aos filtros.' : 'Este evento ainda não tem ingressos emitidos.'}
      </p>}
      {results.length > limit && <button type="button" className={secondary} onClick={() => setLimit(current => current + pageSize)}>Mostrar mais ingressos</button>}
    </Panel>
  </>;
}
