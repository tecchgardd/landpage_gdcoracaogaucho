'use client';

import { useState } from 'react';
import { inputStyle, localDate, Panel } from '@/app/_shared/components/local/LocalUi';
import type { LocalData } from '@/app/_shared/services/local/types';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { CatalogPanel } from './CatalogPanel';
import { EventTablesPanel } from './EventTablesPanel';
import { EventTicketsPanel } from './EventTicketsPanel';

const eventSelectionKey = 'cg-admin-evento-selecionado';

export function EventsPanel({ data, view }: { data: LocalData; view: 'cadastro' | 'ingressos' | 'mesas' }) {
  const [selectedEvent, setSelectedEvent] = useState(() => typeof window === 'undefined' ? 0 : Number(sessionStorage.getItem(eventSelectionKey)) || 0);
  const canValidate = grantsOf(data).includes('evento');
  const event = data.events.find(item => item.id === selectedEvent) ?? data.events[0];
  const setEvent = (id: number) => {
    setSelectedEvent(id);
    sessionStorage.setItem(eventSelectionKey, String(id));
  };

  if (view === 'cadastro') return <CatalogPanel data={data} type="events" selected={data.events.some(item => item.id === selectedEvent) ? selectedEvent : 0} onSelect={setEvent} />;

  return <>
    <Panel title="Evento selecionado">
      {event ? <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Evento
          <select className={`${inputStyle} text-base sm:text-sm`} value={event.id} onChange={e => setEvent(Number(e.target.value))}>
            {data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <p className="text-sm text-[var(--muted)]">{localDate(event.date)} · {event.place}, {event.city}</p>
      </div> : <p className="text-sm text-[var(--muted)]">Cadastre um evento para gerenciar ingressos e mesas.</p>}
    </Panel>
    {event && (view === 'ingressos'
      ? <EventTicketsPanel key={event.id} data={data} event={event} canValidate={canValidate} />
      : <EventTablesPanel key={event.id} data={data} event={event} />)}
  </>;
}
