'use client';

import { useState } from 'react';
import { faArrowDown19, faMagnifyingGlass, faPrint, faQrcode, faTicketSimple } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Feedback, Field, inputStyle, localDate, Panel, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import type { LocalData, LocalEvent, Ticket } from '@/app/_shared/services/local/types';
import { CheckInReader } from './CheckInReader';
import { PaperTicketsDialog } from './PaperTicketsDialog';
import { TicketLookupDialog } from './TicketLookupDialog';
import { chip, tones } from './CourseKit';
import { numberOldTickets } from '@/app/_shared/services/local/course';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { printTickets } from './printTickets';
import { ticketMatches } from '@/app/_shared/services/local/search';
import { lastTicketNumber, ticketLabel, ticketNumberLabel } from '@/app/_shared/services/local/tickets';

const ticketStatus = {
  DISPONIVEL: 'Disponível',
  UTILIZADO: 'Utilizado',
  ABERTO: 'Em aberto',
  RESERVADO: 'Pagamento reservado',
  INVALIDO: 'Cancelado ou inválido'
} as const;
const pageSize = 25;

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
  const [paper, setPaper] = useState(false);
  const [lookup, setLookup] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const action = useLocalAction();
  const canRegister = grantsOf(data).includes('financeiro');
  const participants = new Map(data.enrollments.map(item => [item.id, item.participant.name]));
  const eventTickets = data.tickets.filter(ticket => ticket.eventId === event.id).sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity));
  const results = eventTickets.map(ticket => {
    const quotaOwner = ticket.enrollmentId ? participants.get(ticket.enrollmentId) : undefined;
    return {
      ticket,
      state: stateOf(ticket),
      holder: ticket.holder,
      reference: ticket.orderId ? `Pedido #${ticket.orderId}` : quotaOwner ? `Entregue a ${quotaOwner}` : ticket.enrollmentId ? 'Entregue a aluno' : ''
    };
  }).filter(item => (!status || item.state === status) && ticketMatches(search, data, item.ticket));
  const last = lastTicketNumber(data, event.id);
  // Só ingressos válidos para a entrada (pagos e não utilizados) vão para a impressão.
  const unnumbered = eventTickets.filter(ticket => !ticket.number).length;
  const printable = results.filter(item => item.state === 'DISPONIVEL' && item.ticket.origin !== 'PAPEL').map(item => ({ ticket: item.ticket, event, holder: item.holder, reference: item.reference }));

  return <>
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" className={`${secondary} min-h-11 gap-2`} aria-haspopup="dialog" onClick={() => setLookup('')}><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />Consultar ingresso</button>
      {canRegister && unnumbered > 0 && <button type="button" className={`${secondary} min-h-11 gap-2`} disabled={action.busy} onClick={() => { if (window.confirm(`Numerar os ${unnumbered} ingresso(s) emitidos antes da numeração? Eles recebem os menores números livres, na ordem de emissão, e mantêm o código do QR.`)) { setNotice(''); void action.run(() => numberOldTickets(event.id)).then(count => { if (count) setNotice(`${count} ingresso(s) antigo(s) numerado(s). O código do QR continua o mesmo.`); }); } }}><FontAwesomeIcon icon={faArrowDown19} aria-hidden="true" />Numerar antigos ({unnumbered})</button>}
      {canRegister && <button type="button" className={`${secondary} min-h-11 gap-2`} aria-haspopup="dialog" onClick={() => setPaper(true)}><FontAwesomeIcon icon={faTicketSimple} aria-hidden="true" />Registrar em papel</button>}
      {canValidate && <button type="button" aria-expanded={reader} aria-controls="event-ticket-reader" className={`${secondary} min-h-11 gap-2`} onClick={() => setReader(value => !value)}>
        <FontAwesomeIcon icon={faQrcode} aria-hidden="true" />{reader ? 'Fechar validador' : 'Validar ingresso'}
      </button>}
    </div>
    {lookup !== null && <TicketLookupDialog data={data} event={event} initial={lookup} onClose={() => setLookup(null)} />}
    {paper && <PaperTicketsDialog data={data} event={event} target={{ kind: 'avulso' }} onClose={() => setPaper(false)} onDone={setNotice} />}
    {canValidate && <div id="event-ticket-reader" hidden={!reader}>
      {reader && <CheckInReader scope={{ mode: 'ingressos', event }} />}
    </div>}
    <Panel title="Ingressos do evento">
      <div className="grid items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Field label="Buscar ingresso" type="search" className="placeholder:text-[var(--muted)]" placeholder="Nº, código, portador, CPF, aluno ou pedido" value={search} onChange={e => { setSearch(e.target.value); setLimit(pageSize); }} />
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Situação
          <select className={inputStyle} value={status} onChange={e => { setStatus(e.target.value); setLimit(pageSize); }}>
            <option value="">Todas as situações</option>
            {Object.entries(ticketStatus).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      <Feedback error={action.error} message={notice} />
      {printable.length > 0 && <button type="button" className={`${secondary} w-fit gap-2`} disabled={action.busy} onClick={() => void action.run(() => printTickets(data, printable.slice(0, 300)))}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir ingressos ({Math.min(printable.length, 300)}{printable.length > 300 ? ` de ${printable.length}` : ''})</button>}
      <p role="status" className="text-sm text-[var(--muted)]">{results.length} {results.length === 1 ? 'ingresso encontrado' : 'ingressos encontrados'} · numeração até Nº {ticketNumberLabel(last) || '—'} · capacidade {event.capacity}</p>
      {results.length ? <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
        {results.slice(0, limit).map(({ ticket, state, holder, reference }) => <li key={ticket.code} className="grid items-center gap-x-4 gap-y-2 py-3 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <strong className="block break-words"><span className="mr-2 tabular-nums text-[var(--accent)]">{ticketLabel(ticket)}</span>{holder || 'Portador não informado'}{ticket.origin === 'PAPEL' && <span className={`${chip} ${tones.off} ml-2 align-middle`}>Papel</span>}</strong>
            <p className="text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{ticket.number && ticket.origin !== 'PAPEL' ? ticket.code : ''}{ticket.holderCpf ? ` · CPF ${ticket.holderCpf.replace(/^(\d{3})\d{6}(\d{2})$/, '$1.***.***-$2')}` : ''}{reference && ` · ${reference}`}{ticket.issuedAt ? ` · emitido em ${localDate(ticket.issuedAt)}` : ''}</p>
          </div>
          <div>
            <span className={`font-semibold ${state === 'DISPONIVEL' ? 'text-gaucho-green' : 'text-[var(--ink-2)]'}`}>{ticketStatus[state]}</span>
            {ticket.usedAt && <p className="text-xs text-[var(--muted)]">{localDate(ticket.usedAt)}</p>}
            {state === 'UTILIZADO' && ticket.finance === 'CANCELADO' && <p className="text-xs text-[var(--muted)]">Pagamento cancelado</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${secondary} w-fit gap-2`} aria-haspopup="dialog" onClick={() => setLookup(ticket.number ? String(ticket.number) : ticket.code)}><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />Consultar</button>
            {state === 'DISPONIVEL' && ticket.origin !== 'PAPEL' && <button type="button" className={`${secondary} w-fit gap-2`} disabled={action.busy} onClick={() => void action.run(() =>
              printTickets(data, [{ ticket, holder }])
            )}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir</button>}
          </div>
        </li>)}
      </ul> : <p className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
        {eventTickets.length ? 'Nenhum ingresso corresponde aos filtros.' : 'Este evento ainda não tem ingressos emitidos.'}
      </p>}
      {results.length > limit && <button type="button" className={secondary} onClick={() => setLimit(current => current + pageSize)}>Mostrar mais ingressos</button>}
    </Panel>
  </>;
}
