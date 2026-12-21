'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faChair, faChevronDown, faEye, faGrip, faImage, faList, faLocationDot, faMagnifyingGlass, faPen, faPlus, faTicket } from '@fortawesome/free-solid-svg-icons';
import { MediaForm } from '@/app/_shared/components/media/MediaForm';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import type { EventCardData } from '@/app/_shared/components/ui/EventCard';
import { saveEvent } from '@/app/_shared/services/local/adminCatalog';
import { eventAvailability } from '@/app/_shared/services/local/catalog';
import { isDataImage } from '@/app/_shared/services/site/siteContent';
import type { LocalData, LocalEvent, Publication } from '@/app/_shared/services/local/types';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { formatShortDate } from '@/app/_shared/utils/publicFormatters';
import { AdminDialog } from './AdminDialog';
import { citiesOf } from './AdminScope';
import { SitePreview, Section } from './ClassesPanel';
import { card, small } from './CourseKit';
import { EventTablesPanel } from './EventTablesPanel';
import { EventTicketsPanel } from './EventTicketsPanel';
import { ImageField } from './ImageField';
import { RowMenu } from './RowMenu';
import { sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

const eventSelectionKey = 'cg-admin-evento-selecionado';
const flyerTypes = ['image/jpeg', 'image/png', 'image/webp'];
const statuses = ['RASCUNHO', 'PUBLICADO', 'ENCERRADO'] as const satisfies readonly Publication[];
const statusLabels: Record<Publication, string> = { RASCUNHO: 'Em preparação', PUBLICADO: 'À venda', ENCERRADO: 'Encerrado' };
const statusHints: Record<Publication, string> = { RASCUNHO: 'Fica fora do site e não vende ingressos.', PUBLICADO: 'Aparece na loja e vende ingressos até esgotar.', ENCERRADO: 'Sai do site e vai para Anteriores. Os ingressos emitidos continuam válidos no check-in.' };
const statusTones: Record<Publication, string> = { RASCUNHO: 'border-[var(--line)] bg-[var(--soft)] text-[var(--ink-2)]', PUBLICADO: 'border-gaucho-green/30 bg-green-50 text-gaucho-green', ENCERRADO: 'border-[var(--line)] bg-[var(--track)] text-[var(--muted)]' };
const typeLabels = { BAILE: 'Baile', EVENTO: 'Evento' } as const;
const toInputDate = (date: string) => date ? new Date(new Date(date).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : '';
const brasilia = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date).toLocaleString('pt-BR', { ...options, timeZone: 'America/Sao_Paulo' });
const dayOf = (date: string) => `${brasilia(date, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })} · ${brasilia(date, { hour: '2-digit', minute: '2-digit' })}`;
const num = (fields: FormData, name: string) => Number(fields.get(name));
const get = (fields: FormData, name: string) => String(fields.get(name) ?? '').trim();
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const isUpcoming = (event: LocalEvent) => event.status !== 'ENCERRADO' && Date.parse(event.date) > Date.now() - 12 * 3_600_000;
const rememberEvent = (id: number) => sessionStorage.setItem(eventSelectionKey, String(id));

export function EventsPanel({ data, view }: { data: LocalData; view: 'cadastro' | 'ingressos' | 'mesas' }) {
  const [selectedEvent, setSelectedEvent] = useState(() => typeof window === 'undefined' ? 0 : Number(sessionStorage.getItem(eventSelectionKey)) || 0);
  if (view === 'cadastro') return <EventCatalog data={data} />;
  const ordered = [...data.events].sort((a, b) => Number(isUpcoming(b)) - Number(isUpcoming(a)) || (isUpcoming(a) ? Date.parse(a.date) - Date.parse(b.date) : Date.parse(b.date) - Date.parse(a.date)));
  const event = ordered.find(item => item.id === selectedEvent) ?? ordered[0];
  const setEvent = (id: number) => { setSelectedEvent(id); rememberEvent(id); };
  return <div className="grid gap-4">
    {event ? <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <EventFlyer event={event} className="h-14 w-11 rounded-md ring-1 ring-[var(--line)]" sizes="44px" />
      <label className="grid min-w-0 flex-1 basis-60 gap-1 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Evento
        <select className={`${inputStyle} text-base normal-case tracking-normal text-[var(--ink)] sm:text-sm`} value={event.id} onChange={change => setEvent(Number(change.target.value))}>
          {ordered.map(item => <option key={item.id} value={item.id}>{item.title} · {new Date(item.date).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}{isUpcoming(item) ? '' : ' (anterior)'}</option>)}
        </select>
      </label>
      <p className="min-w-0 basis-60 text-sm text-[var(--muted)]"><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="mr-1.5 text-[var(--accent)]" />{dayOf(event.date)}<span className="block"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="mr-1.5 text-[var(--accent)]" />{event.place} · {event.city}</span></p>
      <StatusChip status={event.status} />
    </section> : <div className={`${card} grid justify-items-center gap-3 px-4 py-10 text-center`}><p className="text-sm text-[var(--muted)]">Cadastre um evento para gerenciar ingressos e mesas.</p><Link href={appHref('/admin/eventos')} className={primary}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar evento</Link></div>}
    {event && (view === 'ingressos'
      ? <EventTicketsPanel key={event.id} data={data} event={event} canValidate={grantsOf(data).includes('evento')} />
      : <EventTablesPanel key={event.id} data={data} event={event} events={ordered} onEvent={setEvent} />)}
  </div>;
}

type Actions = { busy: boolean; onStatus: (event: LocalEvent, status: Publication) => void; onEdit: (id: number) => void };

function EventCatalog({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [editing, setEditing] = useState<number | null>(null);
  const [view, setView] = useState<'cards' | 'lista'>('cards');
  const [tab, setTab] = useState<'proximos' | 'anteriores'>('proximos');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const term = normalize(query.trim());
  const counts = { proximos: data.events.filter(isUpcoming).length, anteriores: data.events.filter(item => !isUpcoming(item)).length };
  const events = data.events.filter(item => (tab === 'proximos') === isUpcoming(item) && (!term || normalize(`${item.title} ${item.city} ${item.place}`).includes(term)))
    .sort((a, b) => tab === 'proximos' ? Date.parse(a.date) - Date.parse(b.date) : Date.parse(b.date) - Date.parse(a.date));
  const changeStatus = (event: LocalEvent, status: Publication) => {
    if (status === event.status) return;
    if (status === 'ENCERRADO' && !window.confirm(`Encerrar “${event.title}”? ${statusHints.ENCERRADO}`)) return;
    setNotice('');
    void action.run(async () => { const { slug: _slug, ...input } = event; await saveEvent({ ...input, status }); }, `${event.title}: ${statusLabels[status].toLowerCase()}.`);
  };
  const actions: Actions = { busy: action.busy, onStatus: changeStatus, onEdit: id => { setNotice(''); setEditing(id); } };
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <div role="tablist" aria-label="Período" className="grid grid-cols-2 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full">
        {(['proximos', 'anteriores'] as const).map(item => <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-md px-4 py-2 ${tab === item ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{item === 'proximos' ? 'Próximos' : 'Anteriores'} <span className="tabular-nums opacity-60">{counts[item]}</span></button>)}
      </div>
      <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">Buscar evento</span><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]" /><input type="search" value={query} onChange={change => setQuery(change.target.value)} placeholder="Buscar por nome, cidade ou local" className={`${inputStyle} pl-9`} /></label>
      <div role="group" aria-label="Visualização" className="flex rounded-lg bg-[var(--soft)] p-1">
        {([['cards', faGrip, 'Cards'], ['lista', faList, 'Lista']] as const).map(([key, icon, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-bold ${view === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={icon} aria-hidden="true" />{label}</button>)}
      </div>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => actions.onEdit(0)}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar evento</button>
    </section>
    {notice && <Feedback message={notice} />}
    <Feedback {...action} />
    {!events.length ? <div className={`${card} grid justify-items-center gap-3 px-4 py-10 text-center`}>
      <p className="text-sm text-[var(--muted)]">{term ? 'Nenhum evento encontrado nessa busca.' : tab === 'proximos' ? 'Nenhum evento programado.' : 'Nenhum evento anterior.'}</p>
      {tab === 'proximos' && !term && <button type="button" className={primary} onClick={() => actions.onEdit(0)}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar o primeiro evento</button>}
    </div> : view === 'cards'
      ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{events.map(item => <li key={item.id} className="min-w-0"><EventCardAdmin data={data} event={item} {...actions} /></li>)}</ul>
      : <EventTable data={data} events={events} {...actions} />}
    {editing !== null && <EventDialog data={data} event={data.events.find(item => item.id === editing)} onClose={() => setEditing(null)} onSaved={message => { setEditing(null); setNotice(message); }} />}
  </div>;
}

function summary(data: LocalData, event: LocalEvent) {
  const tickets = data.tickets.filter(ticket => ticket.eventId === event.id && ticket.finance !== 'CANCELADO');
  const tables = (data.eventTables ?? []).filter(table => table.eventId === event.id);
  return { used: tickets.filter(ticket => ticket.access === 'UTILIZADO').length, available: eventAvailability(data, event), tables: tables.length, reserved: tables.filter(table => table.reservation).length };
}

function EventFlyer({ event, className, sizes }: { event: LocalEvent; className: string; sizes: string }) {
  return <span className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[var(--soft)] ${className}`}>{event.image ? <Image src={event.image} alt={`Flyer de ${event.title}`} fill sizes={sizes} unoptimized={isDataImage(event.image)} className="object-cover object-top" /> : <FontAwesomeIcon icon={faImage} aria-hidden="true" className="text-xl text-[var(--muted)]" />}</span>;
}

function Bar({ part, whole }: { part: number; whole: number }) {
  return <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-[var(--track)]"><span className="block h-full rounded-full bg-gaucho-green" style={{ width: `${whole ? Math.min(100, part / whole * 100) : 0}%` }} /></span>;
}

function StatusChip({ status }: { status: Publication }) {
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${statusTones[status]}`}>{statusLabels[status]}</span>;
}

function StatusSelect({ event, busy, onStatus }: { event: LocalEvent; busy: boolean; onStatus: Actions['onStatus'] }) {
  return <label className={`relative inline-flex min-h-10 min-w-0 items-center rounded-full border text-xs font-bold ${statusTones[event.status]}`}><span className="sr-only">Situação do evento {event.title}</span>
    <select value={event.status} disabled={busy} onChange={change => onStatus(event, change.target.value as Publication)} className="min-h-10 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full !border-0 !bg-transparent py-1.5 pl-3.5 pr-8 !text-inherit focus:outline-none focus-visible:ring-2 focus-visible:ring-gaucho-green/40 disabled:cursor-wait">
      {statuses.map(key => <option key={key} value={key} className="bg-[var(--surface)] text-[var(--ink)]">{statusLabels[key]}</option>)}
    </select><FontAwesomeIcon icon={faChevronDown} aria-hidden="true" className="pointer-events-none absolute right-3 text-[10px]" />
  </label>;
}

function RowActions({ event, onEdit }: { event: LocalEvent; onEdit: Actions['onEdit'] }) {
  return <RowMenu label={`Ações de ${event.title}`} title={event.title} items={[
    { label: 'Editar evento', icon: faPen, strong: true, onSelect: () => onEdit(event.id) },
    { label: 'Ingressos', icon: faTicket, href: appHref('/admin/eventos/ingressos'), onSelect: () => rememberEvent(event.id) },
    { label: 'Mesas e reservas', icon: faChair, href: appHref('/admin/eventos/mesas'), onSelect: () => rememberEvent(event.id) }
  ]} />;
}

function EventCardAdmin({ data, event, ...actions }: Actions & { data: LocalData; event: LocalEvent }) {
  const info = summary(data, event);
  return <article className={`${card} flex h-full flex-col overflow-hidden`}>
    <button type="button" onClick={() => actions.onEdit(event.id)} aria-label={`Editar ${event.title}`} className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gaucho-green">
      <EventFlyer event={event} className="aspect-[16/10] w-full transition-opacity group-hover:opacity-90" sizes="(min-width: 1280px) 380px, (min-width: 720px) 50vw, 100vw" />
      <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white">{typeLabels[event.type ?? 'BAILE']}</span>
      <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold tabular-nums text-white">{event.price > 0 ? brl(event.price) : 'Gratuito'}</span>
    </button>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <div><h3 className="font-display text-lg font-black leading-tight">{event.title}</h3>{event.description && <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{event.description}</p>}</div>
      <ul className="grid gap-1.5 text-sm text-[var(--ink-2)]">
        <li className="flex gap-2"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{event.place} · {event.city}</span></li>
        <li className="flex gap-2"><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{dayOf(event.date)}</span></li>
        <li className="flex gap-2"><FontAwesomeIcon icon={faChair} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{info.tables ? `${info.reserved}/${info.tables} mesas reservadas` : 'Sem mesas cadastradas'} · {info.used} check-ins</span></li>
      </ul>
      <div className="grid gap-1.5"><span className="flex justify-between text-xs font-bold text-[var(--muted)]"><span>Vendidos e reservados</span><span className="tabular-nums">{event.capacity - info.available}/{event.capacity}</span></span><Bar part={event.capacity - info.available} whole={event.capacity} /></div>
      <div className="mt-auto flex items-center gap-2 border-t border-[var(--line)] pt-3"><div className="min-w-0 flex-1"><StatusSelect event={event} busy={actions.busy} onStatus={actions.onStatus} /></div><RowActions event={event} onEdit={actions.onEdit} /></div>
    </div>
  </article>;
}

const eventColumns = [['evento', 'Evento'], ['data', 'Data e horário'], ['ingressos', 'Ingressos'], ['mesas', 'Mesas'], ['situacao', 'Situação']] as const;
function EventTable({ data, events: list, ...actions }: Actions & { data: LocalData; events: LocalEvent[] }) {
  const { sort, sortBy, choose } = useSort<typeof eventColumns[number][0]>('data');
  const events = sortRows(list, sort, (event, key) => { const info = summary(data, event); return { evento: event.title, data: event.date ? Date.parse(event.date) : null, ingressos: event.capacity - info.available, mesas: info.tables ? info.reserved : null, situacao: statusLabels[event.status as Publication] }[key]; }, (a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  return <section className={`${card} overflow-x-auto p-3 sm:p-0`}><div className="mb-3 flex sm:hidden"><SortSelect columns={eventColumns} sort={sort} onChange={choose} /></div><table aria-label="Eventos" className="cg-mobile-table w-full min-w-[56rem] text-sm">
    <thead className={theadClass}><tr className={theadRow}>{eventColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} />)}<th scope="col" className="pr-5"><span className="sr-only">Ações</span></th></tr></thead>
    <tbody className="divide-y divide-[var(--line)]">{events.map(event => { const info = summary(data, event); return <tr key={event.id} className="align-middle">
      <td data-label="Evento" className="py-3 pl-5"><div className="flex items-center gap-3"><EventFlyer event={event} className="h-14 w-11 rounded-md ring-1 ring-[var(--line)]" sizes="44px" /><div className="min-w-0"><b className="block leading-tight">{event.title}</b><span className="block text-xs text-[var(--muted)]">{typeLabels[event.type ?? 'BAILE']} · {event.place} · {event.city}</span></div></div></td>
      <td data-label="Data e horário" className="px-3"><b className="block font-semibold tabular-nums">{dayOf(event.date)}</b><span className="text-xs text-[var(--muted)]">{event.price > 0 ? brl(event.price) : 'Gratuito'}</span></td>
      <td data-label="Ingressos" className="w-36 px-3"><span className="mb-1 block text-xs font-bold tabular-nums">{event.capacity - info.available}/{event.capacity} · {info.available} livres</span><Bar part={event.capacity - info.available} whole={event.capacity} /></td>
      <td data-label="Mesas" className="px-3 tabular-nums">{info.tables ? <><b>{info.reserved}/{info.tables}</b><span className="block text-xs text-[var(--muted)]">reservadas</span></> : <span className="text-xs text-[var(--muted)]">Sem mesas</span>}</td>
      <td data-label="Situação" className="w-48 px-3 max-sm:col-span-2"><StatusSelect event={event} busy={actions.busy} onStatus={actions.onStatus} /></td>
      <td data-label="Ações" className="pr-3 text-right"><RowActions event={event} onEdit={actions.onEdit} /></td>
    </tr>; })}</tbody>
  </table></section>;
}

function EventDialog({ data, event, onClose, onSaved }: { data: LocalData; event?: LocalEvent; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<{ card: EventCardData; description: string } | null>(null);
  const [image, setImage] = useState(event?.image ?? '');
  const [date, setDate] = useState(toInputDate(event?.date ?? ''));
  const [status, setStatus] = useState<Publication>(event?.status ?? 'RASCUNHO');
  const committed = event ? event.capacity - eventAvailability(data, event) : 0;
  const submit = (submitted: React.FormEvent<HTMLFormElement>) => {
    submitted.preventDefault();
    const fields = new FormData(submitted.currentTarget);
    void action.run(async () => {
      await saveEvent({ id: event?.id ?? 0, title: get(fields, 'title'), type: get(fields, 'type') as LocalEvent['type'], city: get(fields, 'city'), place: get(fields, 'place'), description: get(fields, 'description'), whatsappNote: get(fields, 'whatsappNote'), program: get(fields, 'program'), subtitle: get(fields, 'subtitle'), attraction: get(fields, 'attraction'), highlights: get(fields, 'highlights'),
        image, price: num(fields, 'price'), capacity: num(fields, 'capacity'), date: get(fields, 'date'), status });
      return true;
    }).then(done => { if (done) onSaved(event ? 'Evento atualizado.' : status === 'PUBLICADO' ? 'Evento cadastrado e à venda na loja.' : 'Evento cadastrado. Coloque à venda quando estiver pronto.'); });
  };
  return <AdminDialog wide title={event ? 'Editar evento' : 'Cadastrar evento'} subtitle={event?.title ?? 'Preencha os dados do baile ou evento. Os ingressos são vendidos na loja.'} busy={action.busy} onClose={onClose}
    footer={<>
      <button type="button" className={`${secondary} sm:mr-auto`} disabled={action.busy} onClick={() => {
        const fields = new FormData(form.current ?? undefined);
        const short = formatShortDate(date ? `${date.slice(0, 16)}:00Z` : undefined);
        setPreview({ description: get(fields, 'description'), card: { id: event?.id ?? 0, type: get(fields, 'type') || 'BAILE', title: get(fields, 'title') || 'Nome do evento', city: get(fields, 'city'), place: get(fields, 'place'), date: short.day, month: short.month, time: date.slice(11, 16), price: num(fields, 'price') || 0, remain: event ? eventAvailability(data, event) : num(fields, 'capacity') || undefined, image } });
      }}><FontAwesomeIcon icon={faEye} className="mr-2" aria-hidden="true" />Ver como fica no site</button>
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button>
      <button form={formId} className={primary} disabled={action.busy}>{event ? 'Salvar alterações' : 'Cadastrar evento'}</button>
    </>}>
    <MediaForm ref={form} id={formId} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <div className="sm:col-span-2"><ImageField purpose="catalogo" label="Flyer do evento" value={image} onChange={setImage} types={flyerTypes} tall removable hint="JPG, PNG ou WebP. Aparece na loja, no site e nos ingressos." /></div>

      <Section title="Evento e local" />
      <div className="sm:col-span-2"><Field name="title" label="Nome do evento" defaultValue={event?.title} placeholder="Ex.: Baile de Formatura 2026" required maxLength={100} /></div>
      <label className="grid gap-1.5 text-sm font-semibold">Tipo<select className={inputStyle} name="type" defaultValue={event?.type ?? 'BAILE'}><option value="BAILE">Baile</option><option value="EVENTO">Evento</option></select></label>
      <label className="grid gap-1.5 text-sm font-semibold">Cidade<input className={inputStyle} name="city" list="cidades-evento" defaultValue={event?.city} required maxLength={60} /><datalist id="cidades-evento">{citiesOf(data).map(city => <option key={city} value={city} />)}</datalist></label>
      <div className="sm:col-span-2"><Field name="place" label="Local (salão)" defaultValue={event?.place} placeholder="Ex.: CTG Os Praianos" required maxLength={80} /></div>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Descrição breve<textarea className={inputStyle} name="description" rows={3} defaultValue={event?.description} maxLength={600} placeholder="O que vai acontecer, traje e para quem é o evento." /></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Texto extra no WhatsApp<textarea className={inputStyle} name="whatsappNote" rows={2} defaultValue={event?.whatsappNote} maxLength={600} placeholder="Ex.: Traje: pilcha completa. Entrada a partir das 21h, com documento." /><span className="text-xs font-normal text-[var(--muted)]">Vai no fim das mensagens automáticas de WhatsApp. Deixe em branco para não incluir nada.</span></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Programação<textarea className={inputStyle} name="program" rows={3} defaultValue={event?.program} maxLength={1500} placeholder="Atrações, conjunto musical e horários já confirmados." /></label>

      <Section title="Arte do ingresso" hint="Aparece no ingresso impresso e no PDF, junto com o nome, a data, o horário e o local." />
      <Field name="subtitle" label="Subtítulo (opcional)" defaultValue={event?.subtitle} placeholder="Ex.: Formatura das turmas 2026" maxLength={80} />
      <Field name="attraction" label="Atração (opcional)" defaultValue={event?.attraction} placeholder="Ex.: Grupo Querência" maxLength={80} />
      <div className="sm:col-span-2"><Field name="highlights" label="Destaques (opcional)" defaultValue={event?.highlights} placeholder="Ex.: Traje: pilcha | Jantar no local | Mesas reservadas" maxLength={160} /><span className="text-xs text-[var(--muted)]">Separe os destaques com uma barra vertical ( | ). Cabem até quatro.</span></div>

      <Section title="Data e ingressos" hint={committed ? `${committed} ingresso(s) já emitidos ou reservados: a capacidade não pode ficar abaixo disso.` : 'O horário é o de Brasília.'} />
      <DatePicker name="date" withTime label="Data e horário" defaultValue={toInputDate(event?.date ?? '')} onChange={setDate} min={new Date(new Date().getFullYear() - 1, 0)} required labelClassName="text-sm font-semibold" buttonClassName={inputStyle} />
      <Field name="price" label="Valor do ingresso (R$)" type="number" min={0} step="0.01" defaultValue={event?.price ?? 30} required />
      <Field name="capacity" label="Ingressos disponíveis (capacidade)" type="number" min={Math.max(1, committed)} defaultValue={event?.capacity ?? 300} required />
      <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} value={status} onChange={change => setStatus(change.target.value as Publication)}>{statuses.map(key => <option key={key} value={key}>{statusLabels[key]}</option>)}</select>
        <span className="text-xs font-normal text-[var(--muted)]">{statusHints[status]}</span></label>

      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </MediaForm>
    {preview && <AdminDialog wide title="Como fica no site" subtitle="Prévia com os dados preenchidos, antes de salvar." onClose={() => setPreview(null)}><SitePreview {...preview} /></AdminDialog>}
  </AdminDialog>;
}
