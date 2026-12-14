'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faIdCard, faLock, faPrint } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { canSeeGroup, issueBadges, restrictionsOf, studentStatusLabels, studentStatuses, unpaidTickets, type StudentStatus } from '@/app/_shared/services/local/pendencies';
import type { Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { card, chip, Empty, plain, Search, small, tones } from './CourseKit';
import { badgeSize, badgesPerSheet, printStudentBadges } from './printStudentBadges';

// Imprime só o que o servidor liberou (crachas/emitir confere termo, pagamento e suspensão de cada aluno).
export const printIssued = async (ids: string[]) => printStudentBadges(await issueBadges(ids));
const footerOf = (group: Group) => group.city?.trim() ? `Curso de Danças ${group.city.trim()}` : group.title;

// Crachás (carteirinhas): todos começam desmarcados; aluno com pendência aparece com o motivo e sem seleção.
export function BadgesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const groups = useMemo(() => data.groups.filter(group => isCurrent(group) && canSeeGroup(data, group.id)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')), [data]);
  const unpaid = useMemo(() => unpaidTickets(data), [data]);
  const rows = useMemo(() => data.enrollments.filter(item => item.status === 'ATIVA' && groups.some(group => group.id === item.groupId)).map(enrollment => ({ enrollment, group: groups.find(group => group.id === enrollment.groupId)!, info: restrictionsOf(data, enrollment, unpaid) }))
    .sort((a, b) => a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR')), [data, groups, unpaid]);
  const cities = [...new Set(groups.map(footerOf))].sort();
  const [filters, setFilters] = useState({ course: '', group: String(groups.find(group => rows.some(row => row.group.id === group.id))?.id ?? ''), status: '', badge: '' });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const set = (patch: Partial<typeof filters>) => { setFilters(value => ({ ...value, ...patch })); setSelected([]); };
  const shown = rows.filter(row => (!filters.course || footerOf(row.group) === filters.course) && (!filters.group || String(row.group.id) === filters.group) && (!filters.status || row.info.status === filters.status)
    && (!filters.badge || (filters.badge === 'sim') === Boolean(row.enrollment.badges?.length)) && (!query.trim() || plain(`${row.enrollment.participant.name} ${row.enrollment.participant.cpf}`).includes(plain(query).replace(/[.-]/g, '')) || row.enrollment.participant.cpf.includes(query.replace(/\D/g, '') || '#')));
  const eligible = shown.filter(row => row.info.regular);
  const groupRows = filters.group ? rows.filter(row => String(row.group.id) === filters.group) : [];
  const filtered = Boolean(query.trim() || filters.status || filters.badge || filters.course) || !filters.group;
  const chosen = rows.filter(row => selected.includes(row.enrollment.id));
  const toggle = (id: string) => setSelected(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  const print = (ids: string[]) => void action.run(() => printIssued(ids));
  const select = (key: keyof typeof filters, label: string, options: Array<[string, string]>, all: string) => <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}<select className={inputStyle} value={filters[key]} onChange={event => set({ [key]: event.target.value })}><option value="">{all}</option>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
  if (!groups.length) return <Empty>Nenhuma turma em andamento sob a sua responsabilidade.</Empty>;
  return <div className="grid gap-4">
    <section className={`${card} grid gap-4 p-4 sm:p-5`}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {select('course', 'Curso', cities.map(item => [item, item]), 'Todos os cursos')}
        {select('group', 'Turma', groups.map(group => [String(group.id), `${group.title}${group.city ? ` · ${group.city}` : ''}`]), 'Todas as turmas')}
        {select('status', 'Situação cadastral', studentStatuses.filter(item => ['ATIVO', 'PENDENTE', 'BLOQUEADO', 'EM_REGULARIZACAO'].includes(item)).map(item => [item, studentStatusLabels[item as StudentStatus]]), 'Todas as situações')}
        {select('badge', 'Crachá', [['sim', 'Já gerado'], ['nao', 'Ainda não gerado']], 'Gerados ou não')}
      </div>
      <p className="text-sm text-[var(--muted)]">Em pé, {badgeSize.width} × {badgeSize.height} mm (justo na capa plástica), {badgesPerSheet} por folha A4. Imprima em <b>tamanho real (100%)</b> ou salve em PDF na janela de impressão. O QR é o da matrícula, sem CPF, e só sai para aluno sem pendência: o servidor confere cada um.</p>
      <Feedback error={action.error} />
    </section>
    <section className={`${card} grid gap-3 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center gap-2">
        <Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Nome ou CPF" />
        <button type="button" className={small} disabled={!eligible.length} onClick={() => setSelected(list => [...new Set([...list, ...eligible.map(row => row.enrollment.id)])])}>{filtered ? `Selecionar os ${eligible.length} elegíveis do filtro` : `Selecionar toda a turma (${eligible.length} elegíveis de ${groupRows.length})`}</button>
        <button type="button" className={small} disabled={!selected.length} onClick={() => setSelected([])}>Desmarcar todos</button>
        <button type="button" className={`${primary} ml-auto gap-2`} disabled={action.busy || !chosen.length} onClick={() => print(chosen.map(row => row.enrollment.id))}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir {chosen.length} crachá{chosen.length === 1 ? '' : 's'}</button>
      </div>
      <p className="text-sm font-bold" role="status">{chosen.length} selecionado{chosen.length === 1 ? '' : 's'} · {eligible.length} elegíve{eligible.length === 1 ? 'l' : 'is'} e {shown.length - eligible.length} com pendência entre os {shown.length} exibidos</p>
      {shown.length ? <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2 xl:grid-cols-3">{shown.map(({ enrollment, group, info }) => <BadgeRow key={enrollment.id} {...{ enrollment, group, info }} checked={selected.includes(enrollment.id)} onToggle={() => toggle(enrollment.id)} onPrint={() => print([enrollment.id])} busy={action.busy} showGroup={!filters.group} />)}</ul>
        : <Empty>{rows.length ? 'Nenhum aluno com essa busca ou filtro.' : 'Nenhum aluno com inscrição ativa nas turmas.'}</Empty>}
    </section>
  </div>;
}

function BadgeRow({ enrollment, group, info, checked, onToggle, onPrint, busy, showGroup }: { enrollment: Enrollment; group: Group; info: ReturnType<typeof restrictionsOf>; checked: boolean; onToggle: () => void; onPrint: () => void; busy: boolean; showGroup: boolean }) {
  const last = enrollment.badges?.at(-1);
  return <li className="min-w-0"><div className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2 ${checked ? 'border-gaucho-green bg-green-50 dark:bg-gaucho-green/15' : 'border-[var(--line)]'} ${info.regular ? '' : 'opacity-80'}`}>
    <input type="checkbox" aria-label={`Selecionar ${enrollment.participant.name}`} className="size-5 shrink-0 accent-[#005b25] disabled:cursor-not-allowed" checked={checked} disabled={!info.regular} onChange={onToggle} />
    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${info.regular ? 'bg-[var(--soft)] text-[var(--muted)]' : 'bg-red-50 text-gaucho-red'}`}><FontAwesomeIcon icon={info.regular ? faIdCard : faLock} aria-hidden="true" /></span>
    <span className="min-w-0 flex-1"><b className="block truncate text-sm">{enrollment.participant.name}</b>
      <span className="block truncate text-[11px] text-[var(--muted)]">{showGroup ? `${group.title} · ` : ''}{last ? `Crachá gerado em ${localDate(last.at)}` : 'Crachá ainda não gerado'}</span>
      {!info.regular && <span className="mt-1 block text-[11px] font-semibold text-gaucho-red">Bloqueado: {info.reasons.join(', ') || 'inscrição inativa'}</span>}</span>
    {info.regular ? <button type="button" className={small} disabled={busy} onClick={onPrint} aria-label={`Pré-visualizar e imprimir o crachá de ${enrollment.participant.name}`}><FontAwesomeIcon icon={faEye} aria-hidden="true" /></button> : <span className={`${chip} ${tones[info.suspended ? 'bad' : 'warn']}`}>{studentStatusLabels[info.status]}</span>}
  </div></li>;
}
