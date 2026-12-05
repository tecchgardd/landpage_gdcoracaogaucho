'use client';

import { useState } from 'react';
import { faClipboardCheck, faTicket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { inputStyle, Panel } from '@/app/_shared/components/local/LocalUi';
import type { LocalData } from '@/app/_shared/services/local/types';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { AttendancePanel } from './AttendancePanel';
import { CheckInReader } from './CheckInReader';
import { QrScanner } from './QrScanner';

const modes = [
  { id: 'ingressos', label: 'Ingressos', icon: faTicket },
  { id: 'inscricoes', label: 'Inscrições', icon: faClipboardCheck }
] as const;
type Mode = typeof modes[number]['id'];

export function CheckInPanel({ data, initialMode = 'ingressos' }: { data: LocalData; initialMode?: Mode }) {
  const grants = grantsOf(data);
  const canReadTickets = grants.includes('evento');
  const canReadEnrollments = grants.includes('frequencia');
  const [selectedMode, setSelectedMode] = useState<Mode>(initialMode);
  const [eventId, setEventId] = useState('');
  const mode = canReadTickets && canReadEnrollments ? selectedMode : canReadTickets ? 'ingressos' : 'inscricoes';
  const event = data.events.find(item => String(item.id) === eventId);
  const modeSelector = canReadTickets && canReadEnrollments && <fieldset>
    <legend className="mb-2 text-sm font-semibold">Tipo de check-in</legend>
    <div className="grid max-w-md grid-cols-2 gap-2 rounded-xl bg-[var(--soft)] p-1.5">
      {modes.map(item => <label key={item.id} className="relative min-w-0">
        <input type="radio" name="check-in-mode" value={item.id} className="peer sr-only" checked={mode === item.id} onChange={() => setSelectedMode(item.id)} />
        <span className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent px-2 text-sm font-semibold text-[var(--ink-2)] hover:border-[var(--line)] peer-checked:border-[var(--line)] peer-checked:bg-[var(--surface)] peer-checked:text-[var(--accent)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)]">
          <FontAwesomeIcon icon={item.icon} aria-hidden="true" />{item.label}
        </span>
      </label>)}
    </div>
  </fieldset>;

  return <>
    {modeSelector}
    {mode === 'inscricoes' ? <AttendancePanel data={data} /> : <>
      <Panel title="Entrada no evento">
        {data.events.length > 0 ? <label className="grid max-w-xl min-w-0 gap-1.5 text-sm font-semibold">Evento
          <select className={`${inputStyle} text-base sm:text-sm`} value={event?.id ?? ''} onChange={e => setEventId(e.target.value)}>
            <option value="">Selecione o evento</option>
            {data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label> : <p className="text-sm text-[var(--muted)]">Nenhum evento cadastrado para o check-in.</p>}
      </Panel>
      {event ? <CheckInReader key={event.id} scope={{ mode: 'ingressos', event }} />
        : <div className="grid md:grid-cols-2"><QrScanner prompt="Selecione o evento para abrir a câmera." /></div>}
    </>}
  </>;
}
