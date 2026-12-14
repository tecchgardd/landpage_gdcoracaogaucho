'use client';

import { useState, type ReactNode } from 'react';
import { Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import type { Group, LocalData } from '@/app/_shared/services/local/types';
import { changeLesson, currentAcceptance, registerAttendance } from '@/app/_shared/services/local/workflow';
import { CheckInReader } from './CheckInReader';
import { InPersonTermDialog } from './InPersonTermDialog';
import { PrepareOfflineButton, useOfflineStore } from './OfflineCenter';
import type { Enrollment } from '@/app/_shared/services/local/types';

const selectStyle = `${inputStyle} text-base sm:text-sm`;
const lessonStatus = { AGENDADA: 'Agendada', ABERTA: 'Aberta', ENCERRADA: 'Encerrada' };
const attendanceStatus = { PRESENTE: 'Presente', FALTA: 'Falta', JUSTIFICADA: 'Falta justificada' };

export function AttendancePanel({ data }: { data: LocalData }) {
  const [groupId, setGroupId] = useState<number>();
  const group = data.groups.find(item => item.id === groupId) ?? data.groups[0];
  if (!group) return <Panel title="Presença na aula"><p>Cadastre uma turma para acompanhar a frequência.</p></Panel>;

  const groupPicker = <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Turma
    <select className={selectStyle} value={group.id} onChange={event => setGroupId(Number(event.target.value))}>
      {data.groups.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
    </select>
  </label>;
  return <ClassAttendance key={group.id} group={group} data={data} groupPicker={groupPicker} />;
}

function ClassAttendance({ group, data, groupPicker }: { group: Group; data: LocalData; groupPicker: ReactNode }) {
  const action = useLocalAction();
  const [feedbackSection, setFeedbackSection] = useState<'setup' | 'roster'>('setup');
  const [selected, select] = useState('');
  const [collecting, setCollecting] = useState<Enrollment>();
  const offline = useOfflineStore();
  const unsent = offline.ops.filter(op => op.groupId === group.id && op.status !== 'ENVIADA').length;
  const lesson = group.lessons.find(item => item.id === selected)
    ?? group.lessons.find(item => item.status !== 'ENCERRADA')
    ?? group.lessons.at(-1);
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  if (!lesson) return <Panel title="Presença na aula">{groupPicker}<p>Configure um calendário no cadastro da turma.</p></Panel>;

  const index = group.lessons.indexOf(lesson);
  const canOpen = lesson.status === 'AGENDADA' && group.status === 'PUBLICADO' && group.lessons.slice(0, index).every(item => item.status === 'ENCERRADA');
  const isOpen = lesson.status === 'ABERTA';
  const canCorrect = lesson.status !== 'AGENDADA' && students.length > 0;
  const feedback = <Feedback {...action} />;

  return <>
    <Panel title="Presença na aula">
      <div className="grid gap-3 sm:grid-cols-2">
        {groupPicker}
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Aula
          <select className={selectStyle} value={lesson.id} onChange={event => select(event.target.value)}>
            {group.lessons.map((item, pos) => <option key={item.id} value={item.id}>Aula {pos + 1} · {localDate(item.date)} · {lessonStatus[item.status]}</option>)}
          </select>
        </label>
      </div>
      {canOpen && <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(async () => {
        setFeedbackSection('setup');
        await changeLesson(group.id, lesson.id, 'abrir');
        select(lesson.id);
      }, 'Aula aberta para registro de frequência.')}>Abrir aula</button>}
      {lesson.status === 'AGENDADA' && !canOpen && <p className="text-sm text-[var(--muted)]">
        {group.status === 'PUBLICADO' ? 'Encerre as aulas anteriores para abrir esta aula.' : 'Publique a turma para abrir a aula.'}
      </p>}
      <PrepareOfflineButton data={data} groupId={group.id} />
      {feedbackSection === 'setup' && feedback}
    </Panel>
    {isOpen && <CheckInReader key={lesson.id} scope={{ mode: 'inscricoes', group, lesson }} enrollments={students} />}
    <Panel title={`Chamada da turma · Aula ${index + 1}`}>
      {students.length > 0 ? <ul className="divide-y divide-[var(--line)]">{students.map(item => {
        const state = item.attendance[lesson.id]?.state;
        return <li key={item.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
          <span className="min-w-0">{item.participant.name}{group.rules.requireTerm && <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${currentAcceptance(data, item) ? 'bg-green-50 text-gaucho-green' : 'bg-amber-50 text-amber-900'}`}>{currentAcceptance(data, item) ? 'Termo assinado' : item.terms.length ? 'Termo desatualizado' : 'Termo pendente'}</span>}{group.rules.requireTerm && !currentAcceptance(data, item) && data.terms.length > 0 && <button type="button" className="ml-2 rounded-full border border-gaucho-green/40 px-2.5 py-0.5 text-[11px] font-bold text-gaucho-green hover:bg-gaucho-green/10" onClick={() => setCollecting(item)}>Assinar agora</button>}</span><b>{state ? attendanceStatus[state] : 'Sem registro'}</b>
        </li>;
      })}</ul> : <p className="text-sm text-[var(--muted)]">Nenhuma matrícula ativa nesta turma.</p>}
      {canCorrect && <details key={lesson.id} className="border-t border-[var(--line)] pt-3">
        <summary className="cursor-pointer font-bold">Registrar ou corrigir manualmente</summary>
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          setFeedbackSection('roster');
          void action.run(() => registerAttendance(group.id, lesson.id, String(values.get('student')), values.get('state') as keyof typeof attendanceStatus, String(values.get('reason'))), 'Frequência atualizada.');
        }}>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Matrícula
            <select className={selectStyle} name="student">{students.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}</select>
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Registro
            <select className={selectStyle} name="state">
              {Object.entries(attendanceStatus).map(([state, label]) => <option key={state} value={state}>{label}</option>)}
            </select>
          </label>
          <Field name="reason" label="Motivo da alteração" required />
          <button className={`${secondary} self-end`} disabled={action.busy}>Salvar frequência</button>
        </form>
      </details>}
      {isOpen && unsent > 0 && <p className="text-sm text-gaucho-red">Há {unsent} registro(s) offline desta turma ainda não enviados ou em conflito. Sincronize ou resolva na Central de sincronização antes de encerrar a aula.</p>}
      {isOpen && <button type="button" className={secondary} disabled={action.busy || unsent > 0} onClick={() => void action.run(async () => {
        setFeedbackSection('roster');
        await changeLesson(group.id, lesson.id, 'encerrar');
        select('');
      }, 'Aula encerrada. Frequência e liberações atualizadas.')}>Encerrar aula</button>}
      {feedbackSection === 'roster' && feedback}
    </Panel>
    {collecting && <InPersonTermDialog data={data} enrollment={collecting} onClose={() => setCollecting(undefined)} />}
  </>;
}
