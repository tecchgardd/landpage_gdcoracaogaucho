'use client';

import { useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent } from 'react';
import { faArrowsUpDownLeftRight, faChair, faCirclePlus, faPlus, faPrint, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { canSellTables, cancelEventTableReservation, createEventTables, gridSpots, payEventTable, placeEventTables, releaseOverdueTables, removeEventTable, reserveEventTable, saveEventTable, saveTableMap, tableOverdue, tableState, tableStateLabels, tableSummary } from '@/app/_shared/services/local/eventTables';
import { methodLabels } from '@/app/_shared/services/local/finance';
import { ledgerMethods, type Enrollment, type EventTable, type LedgerMethod, type LocalData, type LocalEvent } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { ImageField } from './ImageField';
import { Stat } from './CourseKit';
import { printEventDocument } from './printEventDocument';

const people = (count: number) => `${count} ${count === 1 ? 'pessoa' : 'pessoas'}`;
const seats = (count: number) => `${count} ${count === 1 ? 'lugar' : 'lugares'}`;
const muted = 'text-xs text-[var(--muted)]';
// Verde: livre · laranja: aguardando pagamento · cinza: reservada e paga.
const stateStyle = { LIVRE: 'border-green-800 bg-green-600 text-white', RESERVADA: 'border-orange-700 bg-orange-500 text-white', VENDIDA: 'border-gray-600 bg-gray-400 text-white' } as const;
const stateText = { LIVRE: 'text-green-700', RESERVADA: 'text-orange-700', VENDIDA: 'text-gray-600' } as const;
const mapTypes = ['image/jpeg', 'image/png'] as const;
type Spot = { x: number; y: number };

// Mapa das mesas: a planta do salão com as mesas por cima. "Vender" seleciona a mesa para reservar ou vender;
// "Organizar mapa" deixa arrastar as mesas (ou mover com as setas) e salva as posições de uma vez.
export function EventTablesPanel({ data, event, events, onEvent }: { data: LocalData; event: LocalEvent; events: LocalEvent[]; onEvent: (id: number) => void }) {
  const [selected, select] = useState('');
  const [mode, setMode] = useState<'vender' | 'organizar'>('vender');
  const [drafts, setDrafts] = useState<Record<string, Spot>>({});
  const [creating, setCreating] = useState(false);
  const action = useLocalAction();
  const map = useRef<HTMLDivElement>(null);
  const dragging = useRef<string>('');
  const tables = (data.eventTables ?? []).filter(item => item.eventId === event.id).sort((a, b) => a.number - b.number);
  const summary = tableSummary(tables);
  const table = tables.find(item => item.id === selected);
  const enrollments = data.enrollments.filter(item => item.status === 'ATIVA' && data.groups.some(group => group.id === item.groupId && group.rules.eventId === event.id));
  const changed = Object.keys(drafts).length;
  const overdue = tables.filter(item => tableOverdue(item, event));
  const spotOf = (item: EventTable): Spot => drafts[item.id] ?? { x: item.x ?? 50, y: item.y ?? 50 };
  const move = (id: string, spot: Spot) => setDrafts(list => ({ ...list, [id]: { x: Math.min(100, Math.max(0, Math.round(spot.x * 10) / 10)), y: Math.min(100, Math.max(0, Math.round(spot.y * 10) / 10)) } }));
  const pointer = (change: ReactPointerEvent) => { const box = map.current?.getBoundingClientRect(); return box ? { x: (change.clientX - box.left) / box.width * 100, y: (change.clientY - box.top) / box.height * 100 } : undefined; };
  const keyMove = (item: EventTable, key: KeyboardEvent) => {
    const step = key.shiftKey ? 5 : 1, spot = spotOf(item);
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[key.key];
    if (!delta || mode !== 'organizar') return;
    key.preventDefault();
    move(item.id, { x: spot.x + delta[0], y: spot.y + delta[1] });
  };
  const savePositions = () => void action.run(async () => { await placeEventTables(event.id, Object.entries(drafts).map(([id, spot]) => ({ id, ...spot }))); setDrafts({}); }, 'Posições salvas.');

  const newSale = <button type="button" className={`${primary} min-h-11 gap-2`} onClick={() => setCreating(true)}><FontAwesomeIcon icon={faCirclePlus} aria-hidden="true" />Nova venda</button>;
  const dialog = creating && <NewSaleDialog data={data} event={event} events={events} onEvent={onEvent} onClose={() => setCreating(false)} />;

  if (!tables.length) return <div className="grid gap-4">
    <section className="grid justify-items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-white px-4 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-[var(--soft)] text-2xl text-[var(--accent)]"><FontAwesomeIcon icon={faChair} aria-hidden="true" /></span>
      <div className="grid max-w-md gap-1"><h2 className="font-display text-xl font-bold">Nenhuma mesa neste evento</h2>
        <p className="text-sm text-[var(--muted)]">Em “Nova venda”, envie a planta do salão (PNG ou JPG) e diga quantas mesas são. Os quadradinhos aparecem por cima da planta, prontos para vender.</p></div>
      <div className="flex flex-wrap justify-center gap-2">{newSale}<button type="button" className={`${secondary} min-h-11 gap-2`} onClick={() => select('nova')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Cadastrar uma mesa</button></div>
      {selected === 'nova' && <div className="w-full max-w-lg text-left"><TableForm eventId={event.id} onSaved={id => select(id)} /></div>}
    </section>
    {dialog}
  </div>;

  return <div className="grid gap-4">
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Stat label="Mesas" value={summary.total} /><Stat label="Livres" value={summary.free} tone="ok" /><Stat label="Aguardando pagamento" value={summary.reserved} tone={summary.reserved ? 'warn' : undefined} />
      <Stat label="Reservadas (pagas)" value={summary.sold} /><Stat label="Recebido" value={brl(summary.received)} /><Stat label="A receber" value={brl(summary.pending)} tone={summary.pending ? 'warn' : undefined} />
    </dl>
    {overdue.length > 0 && <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 p-3 text-sm"><span className="mr-auto"><b>{overdue.length} mesa(s) sem pagamento</b> no dia do evento. Retire a reserva para vender de novo, antes do baile ou na hora.</span>
      <button type="button" className={secondary} disabled={action.busy} onClick={() => void action.run(async () => { const count = await releaseOverdueTables(event.id); select(''); return count; }, 'Reservas retiradas. As mesas estão livres para vender.')}>Liberar todas para venda</button></div>}
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <Panel title="Mapa das mesas">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Modo do mapa" className="inline-flex rounded-lg border border-[var(--line)] p-0.5">
            {(['vender', 'organizar'] as const).map(key => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={`min-h-10 rounded-md px-3 text-sm font-bold ${mode === key ? 'bg-gaucho-green text-white' : ''}`}>{key === 'vender' ? 'Vender' : <><FontAwesomeIcon icon={faArrowsUpDownLeftRight} className="mr-1.5" aria-hidden="true" />Organizar mapa</>}</button>)}
          </div>
          <div className="flex flex-wrap gap-2 sm:ml-auto"><button type="button" className={`${secondary} min-h-11 gap-2`} onClick={() => select('nova')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Nova mesa</button>{newSale}</div>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs" aria-label="Legenda">{(['LIVRE', 'RESERVADA', 'VENDIDA'] as const).map(key => <li key={key} className="flex items-center gap-1.5"><span className={`size-3.5 rounded border-2 ${stateStyle[key]}`} />{tableStateLabels[key]}</li>)}
          <li className="flex items-center gap-1.5"><span className="grid size-3.5 place-items-center rounded-full bg-gaucho-red text-[9px] font-bold text-white">!</span>Sem pagamento no dia do evento</li></ul>
        {mode === 'organizar' && <p className={muted}>Arraste as mesas até o lugar delas na planta (no teclado: Tab até a mesa e setas; Shift move mais rápido). Depois, salve as posições.</p>}
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div ref={map} className={`relative min-w-[640px] select-none overflow-hidden rounded-xl border border-[var(--line)] ${event.tableMap ? '' : 'aspect-[16/10] bg-[var(--soft)] bg-[radial-gradient(circle,rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:24px_24px]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {event.tableMap && <img src={event.tableMap} alt={`Planta do salão de ${event.title}`} className="block w-full" draggable={false} />}
            {tables.map(item => { const spot = spotOf(item), state = tableState(item), late = overdue.includes(item); return <button key={item.id} type="button"
              aria-pressed={item.id === selected} aria-label={`Mesa ${item.number}, ${seats(item.seats)}, ${tableStateLabels[state]}${late ? ', sem pagamento no dia do evento' : ''}${item.price ? `, ${brl(item.price)}` : ''}`} title={`Mesa ${item.number} · ${tableStateLabels[state]}${item.reservation ? ` · ${item.reservation.name}` : ''}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, touchAction: mode === 'organizar' ? 'none' : undefined }}
              className={`absolute grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 text-xs font-black leading-none shadow-sm ${item.shape === 'REDONDA' ? 'rounded-full' : 'rounded-md'} ${stateStyle[state]} ${item.id === selected ? 'ring-4 ring-gaucho-gold' : ''} ${mode === 'organizar' ? 'cursor-grab active:cursor-grabbing' : 'hover:scale-110'} ${drafts[item.id] ? 'outline outline-2 outline-offset-2 outline-dashed outline-gaucho-ink/50' : ''}`}
              onClick={() => select(item.id)} onKeyDown={key => keyMove(item, key)}
              onPointerDown={down => { if (mode !== 'organizar') return; dragging.current = item.id; down.currentTarget.setPointerCapture(down.pointerId); select(item.id); }}
              onPointerMove={change => { if (dragging.current !== item.id) return; const spot = pointer(change); if (spot) move(item.id, spot); }}
              onPointerUp={() => { dragging.current = ''; }} onPointerCancel={() => { dragging.current = ''; }}>
              <span>{item.number}<span className="block text-[9px] font-bold opacity-80">{item.seats}p</span></span>
              {late && <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-gaucho-red text-[10px] text-white ring-2 ring-white">!</span>}
            </button>; })}
          </div>
        </div>
        {changed > 0 && <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm"><span className="mr-auto font-semibold">{changed} mesa(s) com posição nova, ainda não salva.</span>
          <button type="button" className={secondary} disabled={action.busy} onClick={() => setDrafts({})}>Descartar</button><button type="button" className={primary} disabled={action.busy} onClick={savePositions}>Salvar posições</button></div>}
        <Feedback error={action.error} message={action.message} />
      </Panel>
      {table ? <TableDetails key={table.id} data={data} event={event} table={table} enrollments={enrollments} onRemoved={() => select('')} />
        : selected === 'nova' ? <Panel title="Nova mesa"><TableForm eventId={event.id} onSaved={id => select(id)} /></Panel>
        : <ReservationList tables={tables} event={event} available={summary.free ? `${summary.free} mesa(s) livre(s)${summary.available ? `, ${brl(summary.available)} ainda à venda` : ''}.` : 'Todas as mesas estão reservadas.'} onPick={select} />}
    </div>
    {dialog}
  </div>;
}

// Sem mesa escolhida, o painel lateral lista as reservas: primeiro as que aguardam pagamento (vencidas no topo), depois as pagas.
function ReservationList({ tables, event, available, onPick }: { tables: EventTable[]; event: LocalEvent; available: string; onPick: (id: string) => void }) {
  const reserved = tables.filter(item => item.reservation).sort((a, b) => Number(tableOverdue(b, event)) - Number(tableOverdue(a, event)) || Number(tableState(b) === 'RESERVADA') - Number(tableState(a) === 'RESERVADA') || a.number - b.number);
  return <Panel title="Reservas">
    <p className="text-sm text-[var(--muted)]">Toque num quadradinho do mapa para vender, reservar ou editar a mesa. {available}</p>
    {reserved.length ? <ul className="-mx-2 grid max-h-[32rem] gap-1 overflow-y-auto">{reserved.map(item => { const state = tableState(item), late = tableOverdue(item, event); return <li key={item.id}>
      <button type="button" onClick={() => onPick(item.id)} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--soft)]">
        <span className={`grid size-9 shrink-0 place-items-center rounded-md border-2 text-xs font-black ${stateStyle[state]}`}>{item.number}</span>
        <span className="min-w-0 flex-1"><b className="block truncate text-sm">{item.reservation!.name}</b><span className={`block text-xs ${late ? 'font-semibold text-gaucho-red' : stateText[state]}`}>{late ? 'Sem pagamento no dia do evento' : tableStateLabels[state]} · {people(item.reservation!.guests)}</span></span>
        {item.reservation!.price !== undefined && <span className="text-sm tabular-nums">{brl(item.reservation!.price)}</span>}
      </button></li>; })}</ul>
      : <p className="rounded-lg bg-[var(--soft)] p-3 text-sm text-[var(--muted)]">Nenhuma reserva ainda.</p>}
  </Panel>;
}

// Nova venda de mesas: evento, planta do salão (PNG ou JPG) e quantas mesas. Os quadradinhos são gerados em grade por
// cima da planta (prévia ao lado), sem mexer na imagem; depois é só arrastar em “Organizar mapa”.
function NewSaleDialog({ data, event, events, onEvent, onClose }: { data: LocalData; event: LocalEvent; events: LocalEvent[]; onEvent: (id: number) => void; onClose: () => void }) {
  const action = useLocalAction();
  const [eventId, setEventId] = useState(event.id);
  const target = events.find(item => item.id === eventId) ?? event;
  const existing = (data.eventTables ?? []).filter(item => item.eventId === target.id).sort((a, b) => a.number - b.number);
  const [image, setImage] = useState(target.tableMap ?? '');
  const [count, setCount] = useState(existing.length ? 0 : 10);
  const [from, setFrom] = useState((existing.at(-1)?.number ?? 0) + 1);
  const [seatsPerTable, setSeats] = useState(8);
  const [value, setValue] = useState('');
  const [shape, setShape] = useState<NonNullable<EventTable['shape']>>('QUADRADA');
  const amount = Math.min(300, Math.max(0, Math.floor(count) || 0));
  const spots = gridSpots(existing.filter(item => item.x !== undefined).length, amount);
  const planChanged = image !== (target.tableMap ?? '');
  const pick = (id: number) => { const next = events.find(item => item.id === id); const list = (data.eventTables ?? []).filter(item => item.eventId === id); setEventId(id); setImage(next?.tableMap ?? ''); setCount(list.length ? 0 : 10); setFrom(Math.max(0, ...list.map(item => item.number)) + 1); };
  const submit = () => void action.run(async () => {
    if (!amount && !planChanged) throw new Error('Informe quantas mesas criar ou envie a planta do salão.');
    if (planChanged) await saveTableMap(target.id, image || null);
    if (amount) await createEventTables(target.id, { from, count: amount, seats: seatsPerTable, price: value, shape });
    if (target.id !== event.id) onEvent(target.id);
    onClose();
  });
  return <AdminDialog title="Nova venda de mesas" subtitle="Planta do salão e mesas do evento" busy={action.busy} onClose={onClose} wide
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy} onClick={submit}>{amount ? `Criar ${amount} mesa(s)` : 'Salvar planta'}</button></>}>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="grid content-start gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Evento<select className={inputStyle} value={target.id} onChange={change => pick(Number(change.target.value))}>{events.map(item => <option key={item.id} value={item.id}>{item.title} · {localDate(item.date)}</option>)}</select></label>
        <div className="sm:col-span-2"><ImageField purpose="catalogo" label="Mapa das mesas (planta do salão)" value={image} onChange={setImage} types={mapTypes} removable hint="PNG, JPG ou JPEG, até 5 MB. A imagem não é alterada: os quadradinhos das mesas ficam por cima." /></div>
        <label className="grid gap-1.5 text-sm font-semibold">Quantidade de mesas<input className={inputStyle} type="number" min={0} max={300} value={count} onChange={change => setCount(Number(change.target.value))} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Começar no número<input className={inputStyle} type="number" min={1} value={from} onChange={change => setFrom(Number(change.target.value))} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Lugares por mesa<input className={inputStyle} type="number" min={1} max={100} value={seatsPerTable} onChange={change => setSeats(Number(change.target.value))} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Valor de cada mesa (R$)<input className={inputStyle} type="number" min={0} step="0.01" value={value} placeholder="Ex.: 150,00" onChange={change => setValue(change.target.value)} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Formato<select className={inputStyle} value={shape} onChange={change => setShape(change.target.value as typeof shape)}><option value="QUADRADA">Quadrada</option><option value="REDONDA">Redonda</option></select></label>
        <p className={`${muted} sm:col-span-2`}>{existing.length ? `O evento já tem ${existing.length} mesa(s); as novas entram em seguida. Deixe 0 para só trocar a planta.` : 'As mesas nascem livres (verde). Depois, ajuste a posição em “Organizar mapa”.'}</p>
      </div>
      <figure className="grid content-start gap-2">
        <div className={`relative overflow-hidden rounded-xl border border-[var(--line)] ${image ? '' : 'aspect-[16/10] bg-[var(--soft)] bg-[radial-gradient(circle,rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:16px_16px]'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image && <img src={image} alt="" className="block w-full" draggable={false} />}
          {existing.map(item => <span key={item.id} aria-hidden="true" style={{ left: `${item.x ?? 50}%`, top: `${item.y ?? 50}%` }} className={`absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center border text-[9px] font-black opacity-70 ${item.shape === 'REDONDA' ? 'rounded-full' : 'rounded'} ${stateStyle[tableState(item)]}`}>{item.number}</span>)}
          {spots.map((spot, index) => <span key={index} aria-hidden="true" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} className={`absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 border-dashed border-white text-[9px] font-black shadow ${shape === 'REDONDA' ? 'rounded-full' : 'rounded'} ${stateStyle.LIVRE}`}>{from + index}</span>)}
          {!image && !amount && !existing.length && <p className="absolute inset-0 grid place-items-center p-4 text-center text-xs text-[var(--muted)]">Envie a planta e informe a quantidade para ver as mesas.</p>}
        </div>
        <figcaption className={muted}>Prévia: {amount ? `${amount} mesa(s) nova(s), nº ${from} a ${from + amount - 1}` : 'nenhuma mesa nova'}{existing.length ? ` · ${existing.length} já cadastrada(s)` : ''}.</figcaption>
      </figure>
      <div className="lg:col-span-2"><Feedback error={action.error} /></div>
    </div>
  </AdminDialog>;
}

function TableForm({ eventId, table, onSaved }: { eventId: number; table?: EventTable; onSaved?: (id: string) => void }) {
  const action = useLocalAction();
  return <form className="grid gap-3 sm:grid-cols-2" onSubmit={e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(async () => {
      const id = await saveEventTable(eventId, { id: table?.id, number: Number(values.get('number')), seats: Number(values.get('seats')), price: String(values.get('price') ?? ''), shape: values.get('shape') as EventTable['shape'] });
      onSaved?.(id);
    }, 'Mesa salva.');
  }}>
    <Field label="Número da mesa" name="number" type="number" min={1} defaultValue={table?.number} required />
    <Field label="Lugares" name="seats" type="number" min={table?.reservation?.guests ?? 1} defaultValue={table?.seats} required />
    <Field label="Valor da mesa (R$)" name="price" type="number" min={0} step="0.01" defaultValue={table?.price} placeholder="Ex.: 150,00" />
    <label className="grid gap-1.5 text-sm font-semibold">Formato<select className={inputStyle} name="shape" defaultValue={table?.shape ?? 'REDONDA'}><option value="REDONDA">Redonda</option><option value="QUADRADA">Quadrada</option></select></label>
    {table?.reservation && <p className={`${muted} sm:col-span-2`}>Mudar o valor não altera a {table.reservation.status === 'PAGA' ? 'venda' : 'reserva'} já feita ({brl(table.reservation.price ?? 0)}).</p>}
    <div className="sm:col-span-2"><button className={primary} disabled={action.busy}>{table ? 'Salvar mesa' : 'Cadastrar mesa'}</button></div>
    <div className="sm:col-span-2"><Feedback error={action.error} message={action.message} /></div>
  </form>;
}

function TableDetails({ data, event, table, enrollments, onRemoved }: { data: LocalData; event: LocalEvent; table: EventTable; enrollments: Enrollment[]; onRemoved: () => void }) {
  const action = useLocalAction();
  const [canceling, setCanceling] = useState(false);
  const [method, setMethod] = useState<LedgerMethod>('PIX');
  const reservation = table.reservation;
  const state = tableState(table);
  const finance = canSellTables(data);
  return <Panel title={`Mesa ${table.number}`}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm"><b className={stateText[state]}>{tableStateLabels[state]}</b><span className="text-[var(--muted)]"> · {seats(table.seats)} · {table.price !== undefined ? brl(table.price) : 'sem valor'}</span></p>
      <button type="button" className={`${secondary} gap-2`} disabled={action.busy} onClick={() => void action.run(() => printEventDocument(
        `Mesa ${table.number}`,
        [event.title, `${localDate(event.date)} · ${event.place}, ${event.city}`, seats(table.seats), ...(reservation ? [reservation.name, people(reservation.guests)] : [])]
      ))}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir identificação</button>
    </div>
    {reservation ? <div className="grid gap-3 border-t border-[var(--line)] pt-4 text-sm">
      <div><p className="break-words font-bold">{reservation.name}</p>
        <p className={muted}>{people(reservation.guests)}{reservation.enrollmentId && ' · Matrícula vinculada'}{reservation.phone ? ` · ${reservation.phone}` : ''}{reservation.at ? ` · ${reservation.status === 'PAGA' ? 'vendida' : 'reservada'} em ${localDate(reservation.at)}${reservation.by ? ` por ${reservation.by}` : ''}` : ''}</p>
        {reservation.price !== undefined && <p className={muted}>{brl(reservation.price)}{reservation.payment ? ` · pago (${methodLabels[reservation.payment.method]}) em ${localDate(reservation.payment.at)} · lançado no Financeiro` : ' · a pagar'}</p>}
        {reservation.note && <p className={muted}>{reservation.note}</p>}</div>
      {state === 'RESERVADA' && (finance ? <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 font-semibold">Forma de pagamento<select className={inputStyle} value={method} onChange={change => setMethod(change.target.value as LedgerMethod)}>{ledgerMethods.map(key => <option key={key} value={key}>{methodLabels[key]}</option>)}</select></label>
        <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => payEventTable(event.id, table.id, reservation.id, method), 'Pagamento registrado. A mesa está vendida.')}>Registrar pagamento</button>
      </div> : <p className={muted}>O pagamento é registrado por quem tem a permissão Financeiro.</p>)}
      {canceling ? <CancelSale data={data} event={event} table={table} onClose={() => setCanceling(false)} />
        : <div className="flex flex-wrap gap-2">
          {tableOverdue(table, event) && <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => cancelEventTableReservation(event.id, table.id, reservation.id, { reason: 'Não pago até o dia do evento' }), 'Reserva retirada. A mesa está livre para vender.')}>Retirar reserva e vender</button>}
          <button type="button" className={`${secondary} w-fit`} onClick={() => setCanceling(true)}>{state === 'VENDIDA' ? 'Cancelar venda' : 'Cancelar reserva'}</button></div>}
    </div> : event.status === 'ENCERRADO'
      ? <p className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">As reservas deste evento estão encerradas.</p>
      : <SaleForm data={data} eventId={event.id} table={table} enrollments={enrollments} />}
    <Feedback error={action.error} message={action.message} />
    <details className="border-t border-[var(--line)] pt-3">
      <summary className="cursor-pointer font-semibold">Editar dados da mesa</summary>
      <div className="mt-3 grid gap-3"><TableForm key={`${table.number}-${table.seats}-${table.price}-${table.shape}`} eventId={event.id} table={table} />
        <button type="button" className={`${secondary} w-fit gap-2 text-gaucho-red`} disabled={action.busy || Boolean(reservation)} title={reservation ? 'Cancele a reserva ou venda antes de excluir' : undefined}
          onClick={() => void action.run(async () => { await removeEventTable(event.id, table.id); onRemoved(); })}><FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />Excluir mesa</button></div>
    </details>
  </Panel>;
}

function CancelSale({ data, event, table, onClose }: { data: LocalData; event: LocalEvent; table: EventTable; onClose: () => void }) {
  const action = useLocalAction();
  const reservation = table.reservation!;
  const paid = reservation.status === 'PAGA' && (reservation.price ?? 0) > 0;
  const [reason, setReason] = useState('');
  const [refund, setRefund] = useState(false);
  const [method, setMethod] = useState<LedgerMethod>(reservation.payment?.method ?? 'PIX');
  const finance = canSellTables(data);
  return <div className="grid gap-2 rounded-xl border border-[var(--line)] p-3">
    <label className="grid gap-1 font-semibold">Motivo{paid ? '' : ' (opcional)'}<input className={inputStyle} value={reason} maxLength={300} onChange={change => setReason(change.target.value)} placeholder="Ex.: desistiu da mesa" /></label>
    {paid && <label className="flex items-start gap-2"><input type="checkbox" className="mt-0.5 size-5 accent-[#005b25]" disabled={!finance} checked={refund} onChange={change => setRefund(change.target.checked)} />
      <span>Devolvi o valor ({brl(reservation.price!)}): lançar a saída no Financeiro{!finance && <span className={`block ${muted}`}>Exige a permissão Financeiro.</span>}</span></label>}
    {paid && refund && <label className="grid gap-1 font-semibold">Devolvido por<select className={inputStyle} value={method} onChange={change => setMethod(change.target.value as LedgerMethod)}>{ledgerMethods.map(key => <option key={key} value={key}>{methodLabels[key]}</option>)}</select></label>}
    {paid && !refund && <p className={muted}>Sem devolução, o valor continua no caixa e o cancelamento fica registrado.</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className={primary} disabled={action.busy || (paid && reason.trim().length < 3)} onClick={() => void action.run(async () => { await cancelEventTableReservation(event.id, table.id, reservation.id, { reason, refund, method }); onClose(); })}>Confirmar cancelamento</button>
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Voltar</button>
    </div>
    <Feedback error={action.error} />
  </div>;
}

function SaleForm({ data, eventId, table, enrollments }: { data: LocalData; eventId: number; table: EventTable; enrollments: Enrollment[] }) {
  const [enrollmentId, setEnrollmentId] = useState('');
  const [payment, setPayment] = useState<'' | LedgerMethod>('');
  const action = useLocalAction();
  const finance = canSellTables(data);
  return <form className="grid gap-3 border-t border-[var(--line)] pt-4" onSubmit={e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    void action.run(() => reserveEventTable(eventId, table.id, {
      enrollmentId: enrollmentId || undefined, name: String(values.get('name') ?? ''), guests: Number(values.get('guests')), phone: String(values.get('phone') ?? ''), cpf: String(values.get('cpf') ?? ''), note: String(values.get('note') ?? ''), payment: payment || undefined
    }), payment ? 'Mesa vendida e lançada no Financeiro.' : 'Mesa reservada. Registre o pagamento quando receber.');
  }}>
    <h3 className="font-display text-lg font-bold"><FontAwesomeIcon icon={faChair} className="mr-2 text-[var(--accent)]" aria-hidden="true" />Vender ou reservar{table.price !== undefined ? ` · ${brl(table.price)}` : ''}</h3>
    {enrollments.length > 0 && <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Aluno do curso (opcional)
      <select className={inputStyle} value={enrollmentId} onChange={e => setEnrollmentId(e.target.value)}>
        <option value="">Cliente avulso</option>
        {enrollments.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}
      </select>
    </label>}
    {!enrollmentId && <Field label="Responsável pela mesa" name="name" maxLength={120} required />}
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="WhatsApp (opcional)" name="phone" inputMode="tel" maxLength={20} />
      <Field label="CPF (opcional)" name="cpf" inputMode="numeric" maxLength={14} />
      <Field label="Quantidade de pessoas" name="guests" type="number" min={1} max={table.seats} defaultValue={table.seats} required />
      <label className="grid gap-1.5 text-sm font-semibold">Pagamento<select className={inputStyle} value={payment} onChange={e => setPayment(e.target.value as typeof payment)}>
        <option value="">A pagar (só reservar)</option>{finance && ledgerMethods.map(key => <option key={key} value={key}>Pago agora · {methodLabels[key]}</option>)}</select>
        {!finance && <span className="text-xs font-normal text-[var(--muted)]">Venda paga exige a permissão Financeiro.</span>}</label>
    </div>
    <Field label="Observação (opcional)" name="note" maxLength={300} />
    <p className={muted}>A mesa reserva só o lugar: os ingressos de entrada são vendidos à parte.</p>
    <button className={`${primary} w-fit`} disabled={action.busy}>{payment ? 'Confirmar venda' : 'Confirmar reserva'}</button>
    <Feedback error={action.error} message={action.message} />
  </form>;
}
