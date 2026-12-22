'use client';

import { absoluteUrl } from '@/app/_shared/utils/hosts';
import { MediaForm } from '@/app/_shared/components/media/MediaForm';

import Image from 'next/image';
import QRCode from 'qrcode';
import { useEffect, useId, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faChevronDown, faEye, faGrip, faImage, faList, faLocationDot, faLock, faMagnifyingGlass, faPen, faPlus, faQrcode, faUserClock, faUsers } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import { EventCard, type EventCardData } from '@/app/_shared/components/ui/EventCard';
import { formatShortDate } from '@/app/_shared/utils/publicFormatters';
import { saveGroup } from '@/app/_shared/services/local/adminCatalog';
import { archiveGroup, groupDetails, groupStageLabels, groupStageStatus, groupStarted, isCurrent, lessonsDone, setGroupStage, stageOf } from '@/app/_shared/services/local/adminPeople';
import { deadlineLabel, defaultSignupLesson, groupAvailability, reopenLesson, signupExpired, signupLesson } from '@/app/_shared/services/local/catalog';
import { currentAcceptance } from '@/app/_shared/services/local/workflow';
import { isDataImage } from '@/app/_shared/services/site/siteContent';
import type { Group, GroupStage, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { SendMessageLink } from './messages/SendMessageLink';
import { citiesOf } from './AdminScope';
import { ImageField } from './ImageField';
import { ImageFocusEditor } from './ImageFocusEditor';
import { focusPosition, focusZoom, type ImageFocus } from '@/app/_shared/utils/imageFocus';
import { RowMenu, rowMenuButton } from './RowMenu';
import { LessonCalendarDialog } from './LessonCalendarDialog';
import { sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
const flyerTypes = ['image/jpeg', 'image/png', 'image/webp'];
const stages = Object.keys(groupStageLabels) as GroupStage[];
const stageHints: Record<GroupStage, string> = {
  PREPARACAO: 'Fica fora do site e não recebe inscrições.', INSCRICOES: 'Aparece na loja e recebe inscrições pelo link.', ANDAMENTO: 'Aulas acontecendo: a chamada pode ser aberta e o link segue aceitando inscrições.',
  CONCLUIDA: 'Curso finalizado. A turma sai do site e vai para Anteriores.', ENCERRADA: 'Turma fechada pela equipe. Sai do site e vai para Anteriores.', CANCELADA: 'A turma não vai acontecer. Sai do site e os avisos automáticos param.'
};
const stageTones: Record<GroupStage, string> = {
  PREPARACAO: 'border-[var(--line)] bg-[var(--soft)] text-[var(--ink-2)]', INSCRICOES: 'border-gaucho-green/30 bg-green-50 text-gaucho-green', ANDAMENTO: 'border-amber-300/60 bg-amber-50 text-amber-900',
  CONCLUIDA: 'border-transparent bg-gaucho-green text-white', ENCERRADA: 'border-[var(--line)] bg-[var(--track)] text-[var(--muted)]', CANCELADA: 'border-red-300/60 bg-red-50 text-red-800'
};
const card = 'rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]';
const small = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--line)] px-3 text-xs font-bold hover:border-gaucho-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:opacity-45';
const weekdayOf = (value: string) => { const date = new Date(`${value.slice(0, 10)}T12:00:00`); return Number.isFinite(date.getTime()) ? weekdays[(date.getDay() + 6) % 7] : ''; };
const toInputDate = (date: string) => date ? new Date(new Date(date).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : '';
const dayOf = (date?: string) => date ? new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }) : '—';
const firstDate = (group: Group) => Date.parse(group.lessons[0]?.date ?? '') || 0;
const num = (fields: FormData, name: string) => Number(fields.get(name));
const get = (fields: FormData, name: string) => String(fields.get(name) ?? '').trim();
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function ClassesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [editing, setEditing] = useState<number | null>(null);
  const [sharing, setSharing] = useState<number | null>(null);
  const [calendar, setCalendar] = useState<number | null>(null);
  const [view, setView] = useState<'cards' | 'lista'>('cards');
  const [tab, setTab] = useState<'atuais' | 'anteriores'>('atuais');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const term = normalize(query.trim());
  const counts = { atuais: data.groups.filter(isCurrent).length, anteriores: data.groups.filter(group => !isCurrent(group)).length };
  const groups = data.groups.filter(group => (tab === 'atuais') === isCurrent(group) && (!term || normalize(`${group.title} ${group.city} ${group.place}`).includes(term)))
    .sort((a, b) => tab === 'atuais' ? firstDate(a) - firstDate(b) : firstDate(b) - firstDate(a));
  const changeStage = (group: Group, stage: GroupStage) => {
    if (stage === stageOf(group)) return;
    const reopen = stage === 'INSCRICOES' && signupExpired(group) ? reopenLesson(group) : null;
    if (reopen && !window.confirm(`Reabrir as inscrições de “${group.title}”? O prazo passa a ser a ${reopen}ª aula (${deadlineLabel({ ...group, rules: { ...group.rules, signupUntilLesson: reopen } })}). Para outra data, ajuste “Inscrições até a aula nº” em Editar.`)) return;
    if (groupStageStatus[stage] === 'ENCERRADO' && !window.confirm(`Marcar “${group.title}” como ${groupStageLabels[stage].toLowerCase()}? ${stageHints[stage]}`)) return;
    setNotice('');
    void action.run(() => setGroupStage(group.id, stage), `${group.title}: ${groupStageLabels[stage].toLowerCase()}.`);
  };
  const actions = { busy: action.busy, onStage: changeStage, onEdit: (id: number) => { setNotice(''); setEditing(id); }, onShare: setSharing, onCalendar: (id: number) => { setNotice(''); setCalendar(id); } };
  const shared = data.groups.find(group => group.id === sharing);
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <div role="tablist" aria-label="Período" className="grid grid-cols-2 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full">
        {(['atuais', 'anteriores'] as const).map(item => <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-md px-4 py-2 ${tab === item ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{item === 'atuais' ? 'Atuais' : 'Anteriores'} <span className="tabular-nums opacity-60">{counts[item]}</span></button>)}
      </div>
      <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">Buscar turma</span><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]" /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar por nome, cidade ou local" className={`${inputStyle} pl-9`} /></label>
      <div role="group" aria-label="Visualização" className="flex rounded-lg bg-[var(--soft)] p-1">
        {([['cards', faGrip, 'Cards'], ['lista', faList, 'Lista']] as const).map(([key, icon, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-bold ${view === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={icon} aria-hidden="true" />{label}</button>)}
      </div>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => actions.onEdit(0)}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar turma</button>
    </section>
    {notice && <Feedback message={notice} />}
    <Feedback {...action} />
    {!groups.length ? <div className={`${card} grid justify-items-center gap-3 px-4 py-10 text-center`}>
      <p className="text-sm text-[var(--muted)]">{term ? 'Nenhuma turma encontrada nessa busca.' : `Nenhuma turma ${tab === 'atuais' ? 'atual' : 'anterior'}.`}</p>
      {tab === 'atuais' && !term && <button type="button" className={primary} onClick={() => actions.onEdit(0)}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar a primeira turma</button>}
    </div> : view === 'cards'
      ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{groups.map(group => <li key={group.id} className="min-w-0"><GroupCard data={data} group={group} {...actions} /></li>)}</ul>
      : <GroupTable data={data} groups={groups} {...actions} />}
    {editing !== null && <GroupDialog data={data} group={data.groups.find(group => group.id === editing)} onClose={() => setEditing(null)} onSaved={message => { setEditing(null); setNotice(message); }} />}
    {data.groups.some(group => group.id === calendar) && <LessonCalendarDialog data={data} group={data.groups.find(group => group.id === calendar)!} onClose={() => setCalendar(null)} onDone={message => { setCalendar(null); setNotice(message); }} />}
    {shared && <AdminDialog title="Link e QR de inscrição" subtitle={shared.title} onClose={() => setSharing(null)}><SignupLink group={shared} /></AdminDialog>}
  </div>;
}

type Actions = { busy: boolean; onStage: (group: Group, stage: GroupStage) => void; onEdit: (id: number) => void; onShare: (id: number) => void; onCalendar: (id: number) => void };

function summary(data: LocalData, group: Group) {
  const details = groupDetails(group);
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const signup = group.status !== 'PUBLICADO' ? '' : signupExpired(group) ? 'Inscrições encerradas' : `Inscrições até ${deadlineLabel(group)} (${signupLesson(group)}ª aula)`;
  return { details, signup, late: group.status === 'PUBLICADO' && signupExpired(group), students: students.length, signed: students.filter(item => currentAcceptance(data, item)).length, done: lessonsDone(group), schedule: [details.weekday || weekdayOf(toInputDate(group.lessons[0]?.date ?? '')), details.time].filter(Boolean).join(' às ') || 'Dia a definir' };
}

function Flyer({ group, className, sizes }: { group: Group; className: string; sizes: string }) {
  return <span className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[var(--soft)] ${className}`}>{group.image ? <Image src={group.image} alt={`Flyer da turma ${group.title}`} fill sizes={sizes} unoptimized={isDataImage(group.image)} style={{ ...focusPosition(group.imageFocus), ...focusZoom(group.imageFocus) }} className="object-cover object-top" /> : <FontAwesomeIcon icon={faImage} aria-hidden="true" className="text-xl text-[var(--muted)]" />}</span>;
}

function Bar({ part, whole }: { part: number; whole: number }) {
  return <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-[var(--track)]"><span className="block h-full rounded-full bg-gaucho-green" style={{ width: `${whole ? Math.min(100, part / whole * 100) : 0}%` }} /></span>;
}

function StageSelect({ group, busy, onStage }: { group: Group; busy: boolean; onStage: Actions['onStage'] }) {
  const stage = stageOf(group);
  const started = groupStarted(group);
  return <label className={`relative inline-flex min-h-10 min-w-0 items-center rounded-full border text-xs font-bold ${stageTones[stage]}`}><span className="sr-only">Situação da turma {group.title}</span>
    <select value={stage} disabled={busy} onChange={event => onStage(group, event.target.value as GroupStage)} className="min-h-10 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full !border-0 !bg-transparent py-1.5 pl-3.5 pr-8 !text-inherit focus:outline-none focus-visible:ring-2 focus-visible:ring-gaucho-green/40 disabled:cursor-wait">
      {stages.map(key => <option key={key} value={key} disabled={(started && key === 'PREPARACAO') || (key === 'INSCRICOES' && reopenLesson(group) === null)} className="bg-[var(--surface)] text-[var(--ink)]">{groupStageLabels[key]}</option>)}
    </select><FontAwesomeIcon icon={faChevronDown} aria-hidden="true" className="pointer-events-none absolute right-3 text-[10px]" />
  </label>;
}

function RowActions({ data, group, onEdit, onShare, onCalendar }: Pick<Actions, 'onEdit' | 'onShare' | 'onCalendar'> & { data: LocalData; group: Group }) {
  return <RowMenu label={`Ações de ${group.title}`} title={group.title} items={[
    { label: 'Editar turma', icon: faPen, strong: true, onSelect: () => onEdit(group.id) },
    { label: 'Calendário das aulas', icon: faCalendarDays, onSelect: () => onCalendar(group.id) },
    { label: 'Link e QR de inscrição', icon: faQrcode, onSelect: () => onShare(group.id) }
  ]}><SendMessageLink data={data} category="CURSOS" groupIds={[group.id]} label="Mensagem para a turma" className={rowMenuButton} /></RowMenu>;
}

function GroupCard({ data, group, ...actions }: Actions & { data: LocalData; group: Group }) {
  const info = summary(data, group);
  return <article className={`${card} flex h-full flex-col overflow-hidden`}>
    <button type="button" onClick={() => actions.onEdit(group.id)} aria-label={`Editar ${group.title}`} className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gaucho-green">
      <Flyer group={group} className="aspect-[16/10] w-full transition-opacity group-hover:opacity-90" sizes="(min-width: 1280px) 380px, (min-width: 720px) 50vw, 100vw" />
      {info.details.archived && <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white">Arquivada</span>}
      <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold tabular-nums text-white">{brl(group.price)}</span>
    </button>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <div><h3 className="font-display text-lg font-black leading-tight">{group.title}</h3>{group.description && <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{group.description}</p>}</div>
      <ul className="grid gap-1.5 text-sm text-[var(--ink-2)]">
        <li className="flex gap-2"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{group.place} · {group.city}</span></li>
        <li className="flex gap-2"><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{info.schedule} · início {dayOf(group.lessons[0]?.date)}</span></li>
        <li className="flex gap-2"><FontAwesomeIcon icon={faUsers} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{info.students}/{group.capacity} alunos · {info.signed}/{info.students} termos</span></li>
        {info.signup && <li className={`flex gap-2 ${info.late ? 'font-bold text-red-800' : ''}`}><FontAwesomeIcon icon={info.late ? faLock : faUserClock} aria-hidden="true" className="mt-1 w-3.5 shrink-0 text-[var(--accent)]" /><span className="min-w-0">{info.signup}</span></li>}
      </ul>
      <div className="grid gap-1.5"><span className="flex justify-between text-xs font-bold text-[var(--muted)]"><span>Aulas</span><span className="tabular-nums">{info.done}/{group.lessons.length}</span></span><Bar part={info.done} whole={group.lessons.length} /></div>
      <div className="mt-auto flex items-center gap-2 border-t border-[var(--line)] pt-3"><div className="min-w-0 flex-1"><StageSelect group={group} busy={actions.busy} onStage={actions.onStage} /></div><RowActions data={data} group={group} {...actions} /></div>
    </div>
  </article>;
}

const groupColumns = [['turma', 'Turma'], ['inicio', 'Início e horário'], ['aulas', 'Aulas'], ['alunos', 'Alunos'], ['situacao', 'Situação']] as const;
function GroupTable({ data, groups: list, ...actions }: Actions & { data: LocalData; groups: Group[] }) {
  const { sort, sortBy, choose } = useSort<typeof groupColumns[number][0]>('inicio');
  const groups = sortRows(list, sort, (group, key) => { const info = summary(data, group); return { turma: group.title, inicio: group.lessons[0]?.date ? Date.parse(group.lessons[0].date) : null, aulas: group.lessons.length ? info.done / group.lessons.length : null, alunos: info.students, situacao: stages.indexOf(stageOf(group)) }[key]; }, (a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  return <section className={`${card} overflow-x-auto p-3 sm:p-0`}><div className="mb-3 flex sm:hidden"><SortSelect columns={groupColumns} sort={sort} onChange={choose} /></div><table aria-label="Turmas" className="cg-mobile-table w-full min-w-[56rem] text-sm">
    <thead className={theadClass}><tr className={theadRow}>{groupColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} />)}<th scope="col" className="pr-5"><span className="sr-only">Ações</span></th></tr></thead>
    <tbody className="divide-y divide-[var(--line)]">{groups.map(group => { const info = summary(data, group); return <tr key={group.id} className="align-middle">
      <td data-label="Turma" className="py-3 pl-5"><div className="flex items-center gap-3"><Flyer group={group} className="h-14 w-11 rounded-md ring-1 ring-[var(--line)]" sizes="44px" /><div className="min-w-0"><b className="block leading-tight">{group.title}</b><span className="block text-xs text-[var(--muted)]">{group.place} · {group.city}{info.details.archived ? ' · Arquivada' : ''}</span></div></div></td>
      <td data-label="Início e horário" className="px-3"><b className="block font-semibold tabular-nums">{dayOf(group.lessons[0]?.date)}</b><span className="text-xs text-[var(--muted)]">{info.schedule}</span></td>
      <td data-label="Aulas" className="w-32 px-3"><span className="mb-1 block text-xs font-bold tabular-nums">{info.done}/{group.lessons.length}</span><Bar part={info.done} whole={group.lessons.length} /></td>
      <td data-label="Alunos" className="px-3 tabular-nums"><b>{info.students}/{group.capacity}</b><span className="block text-xs text-[var(--muted)]">{info.signed}/{info.students} termos</span></td>
      <td data-label="Situação" className="w-52 px-3 max-sm:col-span-2"><StageSelect group={group} busy={actions.busy} onStage={actions.onStage} />{info.signup && <span className={`mt-1 block text-xs ${info.late ? 'font-bold text-red-800' : 'text-[var(--muted)]'}`}>{info.signup}</span>}</td>
      <td data-label="Ações" className="pr-3 text-right"><RowActions data={data} group={group} {...actions} /></td>
    </tr>; })}</tbody>
  </table></section>;
}

function GroupDialog({ data, group, onClose, onSaved }: { data: LocalData; group?: Group; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<{ card: EventCardData; description: string } | null>(null);
  const details = group ? groupDetails(group) : undefined;
  const [image, setImage] = useState(group?.image ?? '');
  const [focus, setFocus] = useState<ImageFocus | undefined>(group?.imageFocus);
  const [weekday, setWeekday] = useState(details?.weekday || weekdayOf(toInputDate(group?.lessons[0]?.date ?? '')));
  const [stage, setStage] = useState<GroupStage>(group ? stageOf(group) : 'PREPARACAO');
  const [first, setFirst] = useState(toInputDate(group?.lessons[0]?.date ?? ''));
  const [until, setUntil] = useState(group ? signupLesson(group) : defaultSignupLesson);
  const untilDate = first && until > 0 ? new Date(Date.parse(`${first.slice(0, 10)}T12:00:00-03:00`) + (until - 1) * 7 * 86_400_000) : null;
  const locked = group ? groupStarted(group) : false;
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const date = get(fields, 'date');
    void action.run(async () => {
      const id = await saveGroup({
        id: group?.id ?? 0, title: get(fields, 'title'), city: get(fields, 'city'), place: get(fields, 'place'), description: get(fields, 'description'), whatsappNote: get(fields, 'whatsappNote'), program: group?.program ?? '', image, imageFocus: focus,
        price: num(fields, 'price'), capacity: num(fields, 'capacity'), status: group?.status ?? groupStageStatus[stage], firstDate: date, lessonCount: num(fields, 'lessonCount'), rules: { signupUntilLesson: until, consecutiveAbsenceLimit: group?.rules.consecutiveAbsenceLimit },
        details: { address: get(fields, 'address'), weekday, time: date.slice(11, 16) || '20:00', ...(group ? {} : { stage }) }
      });
      if (group && stage !== stageOf(group)) await setGroupStage(id, stage);
      return true;
    }).then(done => { if (done) onSaved(group ? 'Turma atualizada.' : 'Turma cadastrada. Agora ela pode receber alunos.'); });
  };
  const archive = () => {
    if (!group || (!details?.archived && !window.confirm('Arquivar esta turma? Ela vai para “Anteriores” e as mensagens automáticas param.'))) return;
    void action.run(async () => { await archiveGroup(group.id, !details?.archived); return true; }).then(done => done && onSaved(details?.archived ? 'Turma reativada.' : 'Turma arquivada. As automações foram interrompidas.'));
  };
  return <AdminDialog wide title={group ? 'Editar turma' : 'Cadastrar turma'} subtitle={group?.title ?? 'Preencha os dados da turma. Depois do cadastro ela pode receber alunos.'} busy={action.busy} onClose={onClose}
    footer={<>
      <button type="button" className={`${secondary} sm:mr-auto`} disabled={action.busy} onClick={() => {
        const fields = new FormData(form.current ?? undefined);
        const short = formatShortDate(first ? `${first.slice(0, 16)}:00Z` : undefined);
        setPreview({ description: get(fields, 'description'), card: { id: group?.id ?? 0, type: 'CURSO', title: get(fields, 'title') || 'Nome do curso', city: get(fields, 'city'), place: get(fields, 'place'), date: short.day, month: short.month, time: first.slice(11, 16), price: num(fields, 'price') || 0, remain: group ? groupAvailability(data, group) : num(fields, 'capacity') || undefined, image, imageFocus: focus } });
      }}><FontAwesomeIcon icon={faEye} className="mr-2" aria-hidden="true" />Ver como fica no site</button>
      {group && <button type="button" className={secondary} disabled={action.busy} onClick={archive}>{details?.archived ? 'Reativar turma' : 'Arquivar turma'}</button>}
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button>
      <button form={formId} className={primary} disabled={action.busy || !weekday}>{group ? 'Salvar alterações' : 'Cadastrar turma'}</button>
    </>}>
    <MediaForm ref={form} id={formId} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <div className="sm:col-span-2"><ImageField purpose="catalogo" label="Flyer do curso" value={image} onChange={next => { setImage(next); if (next !== image) setFocus(undefined); }} types={flyerTypes} tall removable hint="JPG, PNG ou WebP. Aparece na loja, no site e no cadastro do aluno." /></div>
      {image && <div className="sm:col-span-2"><ImageFocusEditor image={image} value={focus} onChange={setFocus} /></div>}

      <Section title="Curso e local" />
      <div className="sm:col-span-2"><Field name="title" label="Nome do curso" defaultValue={group?.title} placeholder="Ex.: Curso de dança Palhoça" required maxLength={100} /></div>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Descrição breve<textarea className={inputStyle} name="description" rows={3} defaultValue={group?.description} maxLength={600} placeholder="Para quem é o curso, o ritmo das aulas e o que esperar." /></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Texto extra no WhatsApp<textarea className={inputStyle} name="whatsappNote" rows={2} defaultValue={group?.whatsappNote} maxLength={600} placeholder="Ex.: Venha de roupa confortável e calçado de sola lisa. Chegue 10 minutos antes." /><span className="text-xs font-normal text-[var(--muted)]">Vai no fim das mensagens automáticas de WhatsApp. Deixe em branco para não incluir nada.</span></label>
      <label className="grid gap-1.5 text-sm font-semibold">Cidade<input className={inputStyle} name="city" list="cidades" defaultValue={group?.city} required maxLength={60} /><datalist id="cidades">{citiesOf(data).map(city => <option key={city} value={city} />)}</datalist></label>
      <Field name="place" label="Local (salão)" defaultValue={group?.place} placeholder="Ex.: CTG Os Praianos" required maxLength={80} />
      <div className="sm:col-span-2"><Field name="address" label="Endereço do local" defaultValue={details?.address} placeholder="Rua, número, bairro" required maxLength={160} /></div>

      <Section title="Calendário e vagas" hint={locked ? 'A primeira aula já foi aberta: para mudar o dia, o horário ou a quantidade de aulas, use “Calendário das aulas” nas ações da turma.' : 'As aulas são semanais a partir da primeira data, sempre no mesmo horário. Para ajustar uma aula (feriado, troca de horário), use “Calendário das aulas” nas ações da turma.'} />
      <DatePicker name="date" withTime label="Primeira aula: dia e horário" defaultValue={toInputDate(group?.lessons[0]?.date ?? '')} onChange={value => { setFirst(value); const day = weekdayOf(value); if (day) setWeekday(day); }} min={new Date(new Date().getFullYear() - 1, 0)} required disabled={locked} labelClassName="text-sm font-semibold" buttonClassName={inputStyle} />
      <label className="grid gap-1.5 text-sm font-semibold">Dia da semana<select className={inputStyle} value={weekday} onChange={event => setWeekday(event.target.value)} required><option value="">Selecione</option>{weekdays.map(day => <option key={day}>{day}</option>)}</select></label>
      <Field name="lessonCount" label="Quantidade de aulas" type="number" min={1} max={52} defaultValue={group?.lessons.length ?? 10} required disabled={locked} />
      <Field name="capacity" label="Número de vagas" type="number" min={1} defaultValue={group?.capacity ?? 30} required />
      {locked && <input type="hidden" name="lessonCount" value={group?.lessons.length} />}

      <Section title="Inscrição e situação" />
      <label className="grid gap-1.5 text-sm font-semibold">Inscrições até a aula nº<input className={inputStyle} type="number" min={1} max={52} value={until || ''} onChange={event => setUntil(Math.trunc(Number(event.target.value)))} required />
        <span className="text-xs font-normal text-[var(--muted)]">{untilDate ? `Até ${untilDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}, pelo site e pelo painel.` : 'Vale pelo site e pelo painel.'} Depois, só com liberação da equipe.</span></label>
      <Field name="price" label="Valor da inscrição (R$)" type="number" min={0} step="0.01" defaultValue={group?.price ?? 30} required />
      <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} value={stage} onChange={event => setStage(event.target.value as GroupStage)}>{stages.map(key => <option key={key} value={key} disabled={locked && (key === 'PREPARACAO' || key === 'INSCRICOES')}>{groupStageLabels[key]}</option>)}</select>
        <span className="text-xs font-normal text-[var(--muted)]">{stageHints[stage]}</span></label>

      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </MediaForm>
    {preview && <AdminDialog wide title="Como fica no site" subtitle="Prévia com os dados preenchidos, antes de salvar." onClose={() => setPreview(null)}><SitePreview {...preview} /></AdminDialog>}
  </AdminDialog>;
}

export function SitePreview({ card, description }: { card: EventCardData; description: string }) {
  return <div className="grid items-start gap-6 rounded-2xl bg-gaucho-night p-4 sm:grid-cols-[320px_minmax(0,1fr)] sm:p-6">
    <div className="pointer-events-none mx-auto w-full max-w-[340px] select-none" aria-hidden="true"><EventCard event={card} onBuy={() => undefined} onDetails={() => undefined} /></div>
    <div className="grid gap-4 text-white">
      <p className="text-xs font-black uppercase tracking-wider text-gaucho-gold">Flyer e descrição</p>
      {card.image ? <span className="relative block aspect-[4/5] w-full max-w-sm overflow-hidden rounded-xl ring-1 ring-white/15"><Image src={card.image} alt={`Flyer de ${card.title}`} fill sizes="384px" unoptimized={isDataImage(card.image)} className="object-cover" /></span>
        : <p className="rounded-xl border border-dashed border-white/25 p-6 text-sm text-white/70">Sem flyer: o site usa a imagem padrão. Envie o flyer para o anúncio se destacar.</p>}
      <div><h3 className="font-display text-2xl font-black leading-tight">{card.title}</h3><p className="mt-2 whitespace-pre-line text-sm text-white/75">{description || 'Sem descrição breve.'}</p></div>
    </div>
  </div>;
}

export function Section({ title, hint }: { title: string; hint?: string }) {
  return <div className="border-t border-[var(--line)] pt-4 sm:col-span-2"><h3 className="font-display text-lg font-bold">{title}</h3>{hint && <p className="text-sm text-[var(--muted)]">{hint}</p>}</div>;
}

function SignupLink({ group }: { group: Group }) {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => { const link = absoluteUrl(`/inscricao?turma=${group.id}`, window.location.origin); setUrl(link); QRCode.toDataURL(link, { width: 240, margin: 1 }).then(setQr).catch(() => setQr('')); }, [group.id]);
  return <div className="grid gap-4">
    {group.status === 'PUBLICADO' && signupExpired(group) && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">As inscrições encerraram em {deadlineLabel(group)} ({signupLesson(group)}ª aula). O link não recebe mais inscrições: para um aluno fora do prazo, use Cadastrar aluno e libere com a sua senha.</p>}
    {group.status !== 'PUBLICADO' && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">{group.status === 'ENCERRADO' ? 'A turma está finalizada.' : 'As inscrições pelo site estão fechadas.'} O link só recebe inscrições com “Inscrições abertas” ou “Em andamento”.</p>}
    <div className="flex flex-wrap items-center gap-5">
      {qr ? <Image src={qr} alt={`QR de inscrição da turma ${group.title}`} width={160} height={160} unoptimized className="rounded-lg border border-[var(--line)] bg-white" /> : <div className="size-40 animate-pulse rounded-lg bg-[var(--track)]" />}
      <div className="min-w-0 flex-1 space-y-3">
        <p className="break-all rounded-lg bg-[var(--soft)] p-3 font-mono text-sm">{url}</p>
        <p className="text-sm text-[var(--muted)]">Inscrição de {brl(group.price)} · {group.lessons.length} aulas</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} onClick={() => void navigator.clipboard.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); })}>{copied ? 'Link copiado!' : 'Copiar link'}</button>
          {qr && <a className={secondary} href={qr} download={`inscricao-${group.slug}.png`}>Baixar QR</a>}
        </div>
      </div>
    </div>
  </div>;
}
