'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faIdCard, faPrint } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import type { Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { card, chip, Empty, plain, Search, small, tones } from './CourseKit';
import { badgeLayouts, badgeWidth, printStudentBadges, storeBadgeRows, storedBadgeRows, type BadgeItem, type BadgeRows } from './printStudentBadges';

// Rodapé: o curso da cidade da turma ("Curso de Danças Palhoça"); turma sem cidade mostra o nome dela.
export const badgeOf = (group: Group, enrollment: Enrollment): BadgeItem => ({ name: enrollment.participant.name, qr: enrollment.qr, group: group.title, footer: group.city?.trim() ? `Curso de Danças ${group.city.trim()}` : group.title });

// Crachás (carteirinhas) da turma: nome e o QR da matrícula, que vale para a chamada no Check-in.
export function BadgesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const groups = useMemo(() => data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')), [data.groups]);
  const students = (groupId: number) => data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const [groupId, setGroupId] = useState(() => groups.find(item => students(item.id).length)?.id ?? groups[0]?.id ?? 0);
  const [query, setQuery] = useState('');
  const [off, setOff] = useState<string[]>([]);
  const [rows, setRows] = useState<BadgeRows>(() => typeof window === 'undefined' ? 4 : storedBadgeRows());
  const layout = badgeLayouts[rows];
  const chooseRows = (value: BadgeRows) => { setRows(value); storeBadgeRows(value); };
  const group = groups.find(item => item.id === groupId);
  const all = group ? students(group.id) : [];
  const shown = all.filter(item => !query.trim() || plain(item.participant.name).includes(plain(query)));
  const chosen = all.filter(item => !off.includes(item.id));
  const pick = (id: number) => { setGroupId(id); setOff([]); setQuery(''); };
  const toggle = (id: string) => setOff(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  if (!groups.length) return <Empty>Nenhuma turma cadastrada.</Empty>;
  return <div className="grid gap-4">
    <section className={`${card} grid gap-4 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={groupId} onChange={event => pick(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title}{item.city ? ` · ${item.city}` : ''} ({students(item.id).length})</option>)}</select></label>
        <label className="grid w-52 gap-1.5 text-sm font-semibold">Grade na folha<select className={inputStyle} value={rows} onChange={event => chooseRows(Number(event.target.value) as BadgeRows)}>{([3, 4] as const).map(value => <option key={value} value={value}>3 × {value} · {value * 3} por folha</option>)}</select></label>
        <button type="button" className={`${primary} gap-2`} disabled={action.busy || !chosen.length || !group} onClick={() => void action.run(() => printStudentBadges(chosen.map(item => badgeOf(group!, item)), rows))}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir {chosen.length} crachá{chosen.length === 1 ? '' : 's'}</button>
      </div>
      <p className="text-sm text-[var(--muted)]">Em pé, {badgeWidth} × {layout.height} mm, grade de 3 colunas × {layout.rows} linhas ({layout.rows * 3} por folha A4). Imprima em <b>tamanho real (100%)</b> e corte nas linhas tracejadas. O QR é o da matrícula: vale para a chamada no Check-in e não mostra o CPF.</p>
      <Feedback error={action.error} />
    </section>
    <section className={`${card} grid gap-3 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Buscar aluno pelo nome" />
        {all.length > 0 && <button type="button" className={small} onClick={() => setOff(chosen.length === all.length ? all.map(item => item.id) : [])}>{chosen.length === all.length ? 'Desmarcar todos' : 'Marcar todos'}</button>}
      </div>
      <p className="text-sm font-bold">{chosen.length} de {all.length} aluno{all.length === 1 ? '' : 's'} selecionado{all.length === 1 ? '' : 's'}</p>
      {shown.length ? <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2 xl:grid-cols-3">{shown.map(item => <li key={item.id} className="min-w-0"><label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-2 has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 dark:has-[:checked]:bg-gaucho-green/15">
        <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" checked={!off.includes(item.id)} onChange={() => toggle(item.id)} />
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--soft)] text-[var(--muted)]"><FontAwesomeIcon icon={faIdCard} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-sm">{item.participant.name}</b><span className="block truncate font-mono text-[11px] text-[var(--muted)]">{item.qr}</span></span>
        {item.lateSignup && <span className={`${chip} ${tones.warn}`}>Fora do prazo</span>}
      </label></li>)}</ul> : <Empty>{all.length ? 'Nenhum aluno com esse nome nesta turma.' : 'Esta turma ainda não tem alunos com inscrição ativa.'}</Empty>}
    </section>
  </div>;
}
