'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Feedback, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import { changeLines, planCalendar, saveLessonCalendar } from '@/app/_shared/services/local/lessonCalendar';
import type { Group, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, tones } from './CourseKit';

// Horário de Brasília no formato do campo (AAAA-MM-DDTHH:mm), como no cadastro da turma.
const toInput = (iso: string) => new Date(Date.parse(iso) - 3 * 3_600_000).toISOString().slice(0, 16);
const statusLabel = { AGENDADA: 'Programada', ABERTA: 'Em andamento', ENCERRADA: 'Encerrada' } as const;
const statusTone = { AGENDADA: 'off', ABERTA: 'warn', ENCERRADA: 'ok' } as const;
type Row = { key: string; id?: string; date: string; status: Group['lessons'][number]['status'] };

// Calendário das aulas: dia e horário de cada aula programada, aulas novas e retiradas. A presença acompanha a aula.
export function LessonCalendarDialog({ data, group, onClose, onDone }: { data: LocalData; group: Group; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [rows, setRows] = useState<Row[]>(() => group.lessons.map(lesson => ({ key: lesson.id, id: lesson.id, date: toInput(lesson.date), status: lesson.status })));
  const [notify, setNotify] = useState(true);
  const active = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const presence = (id?: string) => id ? active.filter(item => item.attendance[id]).length : 0;
  let plan: ReturnType<typeof planCalendar> | null = null, problem = '';
  try { plan = planCalendar(data, group, rows.map(row => ({ id: row.id, date: row.date }))); } catch (caught) { problem = (caught as Error).message; }
  const set = (key: string, date: string) => setRows(current => current.map(row => row.key === key ? { ...row, date } : row));
  const add = () => setRows(current => { const last = current.at(-1)?.date; const next = last ? toInput(new Date(Date.parse(`${last}:00-03:00`) + 7 * 86_400_000).toISOString()) : ''; return [...current, { key: `nova-${Date.now()}`, date: next, status: 'AGENDADA' }]; });
  const remove = (key: string) => setRows(current => current.filter(row => row.key !== key));
  const changes = plan?.changes ?? [];
  const save = () => void action.run(() => saveLessonCalendar(group.id, rows.map(row => ({ id: row.id, date: row.date })), notify)).then(result => {
    if (result) onDone(`Calendário de ${group.title} salvo: ${result.changes} mudança(s).${notify ? ` ${result.notified} aluno(s) avisado(s).` : ''}`);
  });
  return <AdminDialog wide title="Calendário das aulas" subtitle={`${group.title} · ${group.place}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !plan || !changes.length || rows.some(row => !row.date)} onClick={save}><FontAwesomeIcon icon={faCalendarDays} className="mr-2" aria-hidden="true" />Salvar calendário</button></>}>
    <div className="grid gap-4 text-sm">
      <p className="rounded-xl bg-[var(--soft)] p-3">Mude o dia e o horário das aulas programadas, acrescente aulas ou retire as que ainda não tiveram presença. As aulas abertas e encerradas não mudam. A presença já registrada continua na mesma aula, e a ordem segue as datas.</p>
      <ol className="grid gap-2">{rows.map((row, index) => { const count = presence(row.id); const editable = row.status === 'AGENDADA'; return <li key={row.key} className="grid items-end gap-3 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]">
        <div className="flex items-center gap-2 sm:grid sm:gap-1"><b className="font-display text-lg">{index + 1}ª</b><span className={`${chip} ${tones[row.id ? statusTone[row.status] : 'warn']}`}>{row.id ? statusLabel[row.status] : 'Nova'}</span></div>
        <DatePicker withTime label={`Dia e horário da ${index + 1}ª aula`} value={row.date} disabled={!editable} onChange={value => set(row.key, value)} />
        <div className="flex items-center gap-2">{count > 0 && <span className="text-xs text-[var(--muted)]">{count} com presença</span>}
          {editable && !count && <button type="button" className={`${secondary} min-h-11 !px-3 text-gaucho-red`} onClick={() => remove(row.key)} aria-label={`Retirar a ${index + 1}ª aula`} title="Retirar aula"><FontAwesomeIcon icon={faTrash} aria-hidden="true" /></button>}</div>
      </li>; })}</ol>
      <div><button type="button" className={secondary} onClick={add} disabled={rows.length >= 52}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Acrescentar aula</button></div>
      {problem ? <p role="alert" className="font-semibold text-red-800">{problem}</p>
        : changes.length ? <div className="grid gap-1 rounded-xl border border-gaucho-green/30 bg-green-50/60 p-3"><b>O que muda</b><p className="whitespace-pre-line">{changeLines(changes)}</p></div>
          : <p className="text-[var(--muted)]">Nenhuma mudança ainda.</p>}
      <label className="flex min-h-11 items-start gap-3"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#005b25]" checked={notify} onChange={event => setNotify(event.target.checked)} /><span><b className="block">Avisar os alunos da mudança</b><span className="text-xs text-[var(--muted)]">{active.length ? `${active.length} aluno(s) com inscrição ativa recebem pelo WhatsApp (e por e-mail, se tiverem) a lista das aulas que mudaram. O texto fica em Gestão de mensagens › “Calendário das aulas alterado”.` : 'A turma ainda não tem alunos com inscrição ativa.'}</span></span></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
