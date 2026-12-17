'use client';

import { useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent } from 'react';
import { faArrowsUpDownLeftRight, faChair, faLayerGroup, faPlus, faPrint, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { canSellTables, cancelEventTableReservation, createEventTables, payEventTable, placeEventTables, removeEventTable, reserveEventTable, saveEventTable, saveTableMap, tableState, tableStateLabels, tableSummary } from '@/app/_shared/services/local/eventTables';
import { methodLabels } from '@/app/_shared/services/local/finance';
import { ledgerMethods, type Enrollment, type EventTable, type LedgerMethod, type LocalData, type LocalEvent } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { ImageField } from './ImageField';
import { Stat } from './CourseKit';
import { printEventDocument } from './printEventDocument';

const people = (count: number) => `${count} ${count === 1 ? 'pessoa' : 'pessoas'}`;
const seats = (count: number) => `${count} ${count === 1 ? 'lugar' : 'lugares'}`;
const muted = 'text-xs text-[var(--muted)]';
const stateStyle = { LIVRE: 'border-gaucho-green bg-white text-gaucho-green', RESERVADA: 'border-amber-500 bg-amber-100 text-amber-900', VENDIDA: 'border-gaucho-red bg-gaucho-red text-white' } as const;
const mapTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
type Spot = { x: number; y: number };

// Mapa das mesas: a planta do salão com as mesas por cima. "Vender" seleciona a mesa para reservar ou vender;
// "Organizar mapa" deixa arrastar as mesas (ou mover com as setas) e salva as posições de uma vez.
export function EventTablesPanel({ data, event }: { data: LocalData; event: LocalEvent }) {
  const [selected, select] = useState('');
  const [mode, setMode] = useState<'vender' | 'organizar'>('vender');
  const [drafts, setDrafts] = useState<Record<string, Spot>>({});
  const [creating, setCreating] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const action = useLocalAction();
  const map = useRef<HTMLDivElement>(null);
  const dragging = useRef<string>('');
  const tables = (data.eventTables ?? []).filter(item => item.eventId === event.id).sort((a, b) => a.number - b.number);
  const summary = tableSummary(tables);
  const table = tables.find(item => item.id === selected);
  const enrollments = data.enrollments.filter(item => item.status === 'ATIVA' && data.groups.some(group => group.id === item.groupId && group.rules.eventId === event.id));
  const changed = Object.keys(drafts).length;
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

  return <div className="grid gap-4">
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Stat label="Mesas" value={summary.total} /><Stat label="Livres" value={summary.free} tone="ok" /><Stat label="Reservadas" value={summary.reserved} tone={summary.reserved ? 'warn' : undefined} />
      <Stat label="Vendidas" value={summary.sold} /><Stat label="Recebido" value={brl(summary.received)} /><Stat label="A receber" value={brl(summary.pending)} tone={summary.pending ? 'warn' : undefined} />
    </dl>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Panel title="Mapa das mesas">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Modo do mapa" className="inline-flex rounded-lg border border-[var(--line)] p-0.5">
            {(['vender', 'organizar'] as const).map(key => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={`min-h-10 rounded-md px-3 text-sm font-bold ${mode === key ? 'bg-gaucho-green text-white' : ''}`}>{key === 'vender' ? 'Vender' : <><FontAwesomeIcon icon={faArrowsUpDownLeftRight} className="mr-1.5" aria-hidden="true" />Organizar mapa</>}</button>)}
          </div>
          <button type="button" className={`${secondary} min-h-10 gap-2`} onClick={() => setPlanOpen(true)}>Planta do salão</button>
          <button type="button" className={`${secondary} min-h-10 gap-2`} onClick={() => setCreating(true)}><FontAwesomeIcon icon={faLayerGroup} aria-hidden="true" />Criar várias</button>
          <button type="button" className={`${primary} min-h-10 gap-2`} onClick={() => select('nova')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Nova mesa</button>
        </div>
        {mode === 'organizar' && <p className={muted}>Arraste as mesas até o lugar delas na planta (no teclado: Tab até a mesa e setas; Shift move mais rápido). Depois, salve as posições.</p>}
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div ref={map} className={`relative min-w-[640px] select-none overflow-hidden rounded-xl border border-[var(--line)] ${event.tableMap ? '' : 'aspect-[16/10] bg-[var(--soft)] bg-[radial-gradient(circle,rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:24px_24px]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {event.tableMap && <img src={event.tableMap} alt={`Planta do salão de ${event.title}`} className="block w-full" draggable={false} />}
            {!tables.length && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-[var(--muted)]">Cadastre as mesas com “Criar várias” ou “Nova mesa”. Elas aparecem aqui para você posicionar.</p>}
            {tables.map(item => { const spot = spotOf(item), state = tableState(item); return <button key={item.id} type="button"
              aria-pressed={item.id === selected} aria-label={`Mesa ${item.number}, ${seats(item.seats)}, ${tableStateLabels[state]}${item.price ? `, ${brl(item.price)}` : ''}`} title={`Mesa ${item.number} · ${tableStateLabels[state]}${item.reservation ? ` · ${item.reservation.name}` : ''}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, touchAction: mode === 'organizar' ? 'none' : undefined }}
              className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 text-xs font-black leading-none shadow-sm ${item.shape === 'QUADRADA' ? 'rounded-md' : 'rounded-full'} ${stateStyle[state]} ${item.id === selected ? 'ring-4 ring-gaucho-gold' : ''} ${mode === 'organizar' ? 'cursor-grab active:cursor-grabbing' : 'hover:scale-110'} ${drafts[item.id] ? 'outline outline-2 outline-offset-2 outline-dashed outline-gaucho-ink/50' : ''}`}
              onClick={() => select(item.id)} onKeyDown={key => keyMove(item, key)}
              onPointerDown={down => { if (mode !== 'organizar') return; dragging.current = item.id; down.currentTarget.setPointerCapture(down.pointerId); select(item.id); }}
              onPointerMove={change => { if (dragging.current !== item.id) return; const spot = pointer(change); if (spot) move(item.id, spot); }}
              onPointerUp={() => { dragging.current = ''; }} onPointerCancel={() => { dragging.current = ''; }}>
              <span>{item.number}<span className="block text-[9px] font-bold opacity-80">{item.seats}p</span></span>
            </button>; })}
          </div>
        </div>
        <ul className="flex flex-wrap gap-3 text-xs" aria-label="Legenda">{(['LIVRE', 'RESERVADA', 'VENDIDA'] as const).map(key => <li key={key} className="flex items-center gap-1.5"><span className={`size-3.5 rounded-full border-2 ${stateStyle[key]}`} />{tableStateLabels[key]}</li>)}</ul>
        {changed > 0 && <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm"><span className="mr-auto font-semibold">{changed} mesa(s) com posição nova, ainda não salva.</span>
          <button type="button" className={secondary} disabled={action.busy} onClick={() => setDrafts({})}>Descartar</button><button type="button" className={primary} disabled={action.busy} onClick={savePositions}>Salvar posições</button></div>}
        <Feedback error={action.error} message={action.message} />
      </Panel>
      {table ? <TableDetails key={table.id} data={data} event={event} table={table} enrollments={enrollments} onRemoved={() => select('')} />
        : selected === 'nova' ? <Panel title="Nova mesa"><TableForm eventId={event.id} onSaved={id => select(id)} /></Panel>
        : <Panel title="Mesa"><p className="text-sm text-[var(--muted)]">Toque numa mesa do mapa para reservar, vender ou editar.</p>
          {summary.available > 0 && <p className={muted}>{summary.free} mesa(s) livre(s), {brl(summary.available)} ainda à venda.</p>}</Panel>}
    </div>
    {creating && <CreateTablesDialog event={event} tables={tables} onClose={() => setCreating(false)} />}
    {planOpen && <PlanDialog event={event} onClose={() => setPlanOpen(false)} />}
  </div>;
}

function PlanDialog({ event, onClose }: { event: LocalEvent; onClose: () => void }) {
  const action = useLocalAction();
  const [image, setImage] = useState(event.tableMap ?? '');
  return <AdminDialog title="Planta do salão" subtitle={event.title} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || image === (event.tableMap ?? '')} onClick={() => void action.run(async () => { await saveTableMap(event.id, image || null); onClose(); })}>Salvar planta</button></>}>
    <div className="grid gap-3 text-sm">
      <ImageField purpose="catalogo" label="Imagem da planta" value={image} onChange={setImage} types={mapTypes} removable hint="Foto ou desenho do salão, com palco e pista. JPG, PNG ou WebP, até 5 MB. As mesas ficam por cima, na posição em %, e se ajustam a uma nova planta." />
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

function CreateTablesDialog({ event, tables, onClose }: { event: LocalEvent; tables: EventTable[]; onClose: () => void }) {
  const action = useLocalAction();
  const next = (tables.at(-1)?.number ?? 0) + 1;
  return <AdminDialog title="Criar várias mesas" subtitle={event.title} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form="criar-mesas" className={primary} disabled={action.busy}>Criar mesas</button></>}>
    <form id="criar-mesas" className="grid gap-3 sm:grid-cols-2" onSubmit={submit => {
      submit.preventDefault();
      const values = new FormData(submit.currentTarget);
      void action.run(async () => { await createEventTables(event.id, { from: Number(values.get('from')), count: Number(values.get('count')), seats: Number(values.get('seats')), price: String(values.get('price') ?? ''), shape: values.get('shape') as EventTable['shape'] }); onClose(); });
    }}>
      <Field label="Começar no número" name="from" type="number" min={1} defaultValue={next} required />
      <Field label="Quantidade de mesas" name="count" type="number" min={1} max={300} defaultValue={10} required />
      <Field label="Lugares por mesa" name="seats" type="number" min={1} max={100} defaultValue={8} required />
      <Field label="Valor de cada mesa (R$)" name="price" type="number" min={0} step="0.01" placeholder="Ex.: 150,00" />
      <label className="grid gap-1.5 text-sm font-semibold">Formato<select className={inputStyle} name="shape" defaultValue="REDONDA"><option value="REDONDA">Redonda</option><option value="QUADRADA">Quadrada</option></select></label>
      <p className={`${muted} sm:col-span-2`}>As mesas entram em grade no mapa; depois é só arrastar em “Organizar mapa”. O valor de cada mesa pode ser mudado na própria mesa.</p>
      <div className="sm:col-span-2"><Feedback error={action.error} /></div>
    </form>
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
      <p className="text-sm"><b className={state === 'LIVRE' ? 'text-gaucho-green' : state === 'VENDIDA' ? 'text-gaucho-red' : 'text-amber-800'}>{tableStateLabels[state]}</b><span className="text-[var(--muted)]"> · {seats(table.seats)} · {table.price !== undefined ? brl(table.price) : 'sem valor'}</span></p>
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
        : <button type="button" className={`${secondary} w-fit`} onClick={() => setCanceling(true)}>{state === 'VENDIDA' ? 'Cancelar venda' : 'Cancelar reserva'}</button>}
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
