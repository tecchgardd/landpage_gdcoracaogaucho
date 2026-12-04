'use client';

import { useState } from 'react';
import { Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { listRecoveryForSupport } from '@/app/_shared/services/local/adminCatalog';
import { attendanceCount, changeLesson, checkIn, fileIncident, issueCertificate, issueClaim, mayGraduate, publishTerm, registerAttendance, resolveIncident, staffGroups } from '@/app/_shared/services/local/workflow';
import { QrScanner } from './QrScanner';
import type { Group, LocalData } from '@/app/_shared/services/local/types';

export function AttendancePanel({ data }: { data: LocalData }) {
  const [selected, select] = useState<number>();
  const groups = staffGroups(data);
  const group = groups.find(item => item.id === selected) ?? groups[0];
  if (!group) return <Panel title="Nenhuma turma"><p>Não há turmas atribuídas ao seu perfil.</p></Panel>;
  return <div className="grid gap-4">
    <Panel title="Minhas turmas"><label className="grid gap-1.5 text-sm font-semibold">Turma
      <select className={inputStyle} value={group.id} onChange={event => select(Number(event.target.value))}>
        {groups.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label></Panel>
    <ClassAttendance key={group.id} group={group} data={data} />
  </div>;
}

function ClassAttendance({ group, data }: { group: Group; data: LocalData }) {
  const action = useLocalAction();
  const [selected, select] = useState('');
  const lesson = group.lessons.find(item => item.id === selected) ?? group.lessons.find(item => item.status !== 'ENCERRADA') ?? group.lessons.at(-1);
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  if (!lesson) return <Panel title="Sem aulas"><p>Configure um calendário no cadastro da turma.</p></Panel>;
  const index = group.lessons.indexOf(lesson);
  const canOpen = lesson.status === 'AGENDADA' && group.status === 'PUBLICADO' && group.lessons.slice(0, index).every(item => item.status === 'ENCERRADA' || item.status === 'CANCELADA');
  const scan = (code: string) => void action.run(async () => {
    const saved = await registerAttendance(group.id, lesson.id, code, 'PRESENTE');
    if (!saved) throw new Error('Esta presença já foi registrada nesta aula.');
  }, `Presença registrada · ${new Date().toLocaleTimeString('pt-BR')}`);
  const present = students.filter(item => item.attendance[lesson.id]?.state === 'PRESENTE').length;
  return <Panel title={`Aula ${index + 1} · ${({ ABERTA: 'Chamada aberta', ENCERRADA: 'Encerrada', CANCELADA: 'Cancelada', AGENDADA: 'Agendada' })[lesson.status]}`}>
    <label className="grid gap-1.5 text-sm font-semibold">Selecionar aula
      <select className={inputStyle} value={lesson.id} onChange={event => select(event.target.value)}>
        {group.lessons.map((item, pos) => <option key={item.id} value={item.id}>Aula {pos + 1} · {localDate(item.date)} · {item.status}</option>)}
      </select>
    </label>
    {canOpen && <button className={primary} disabled={action.busy} onClick={() => void action.run(async () => {
      await changeLesson(group.id, lesson.id, 'abrir');
      select(lesson.id);
    }, 'Aula aberta para registro de frequência.')}>Abrir aula</button>}
    {lesson.status === 'AGENDADA' && <details><summary className="cursor-pointer text-sm font-bold">Cancelar esta aula</summary>
      <form className="mt-2 grid items-end gap-3 sm:grid-cols-[1fr_auto]" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void action.run(() => changeLesson(group.id, lesson.id, 'cancelar', String(values.get('reason'))), 'Aula cancelada. Nenhuma falta será registrada.');
      }}><Field name="reason" label="Justificativa do cancelamento" required /><button className={secondary} disabled={action.busy}>Cancelar aula</button></form>
    </details>}
    {lesson.status === 'ABERTA' && <><p className="text-sm font-bold">{present} de {students.length} presença(s) registradas</p><QrScanner onCode={scan} /></>}
    {lesson.status === 'ABERTA' && <form className="grid items-end gap-3 sm:grid-cols-[1fr_auto]" onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      void action.run(async () => {
        const saved = await registerAttendance(group.id, lesson.id, String(values.get('code')), 'PRESENTE');
        form.reset();
        if (!saved) throw new Error('Esta presença já foi registrada nesta aula.');
      }, 'Presença registrada.');
    }}>
      <Field name="code" label="Código do QR da matrícula" placeholder="Cole o código ou use um leitor USB" required />
      <button className={primary} disabled={action.busy}>Registrar pelo QR</button>
    </form>}
    <ul className="divide-y divide-gaucho-ink/10">{students.map(item => <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
      <span>{item.participant.name}</span><b>{item.attendance[lesson.id]?.state ?? 'Sem registro'}</b>
    </li>)}</ul>
    {['ABERTA', 'ENCERRADA'].includes(lesson.status) && students.length > 0 && <details className="border-t border-gaucho-ink/10 pt-3">
      <summary className="cursor-pointer font-bold">Registrar ou corrigir manualmente</summary>
      <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void action.run(() => registerAttendance(group.id, lesson.id, String(values.get('student')), values.get('state') as 'PRESENTE' | 'FALTA' | 'JUSTIFICADA', String(values.get('reason'))), 'Frequência atualizada.');
      }}>
        <label className="grid gap-1.5 text-sm font-semibold">Matrícula<select className={inputStyle} name="student">{students.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}</select></label>
        <label className="grid gap-1.5 text-sm font-semibold">Registro<select className={inputStyle} name="state">
          <option value="PRESENTE">Presente</option><option value="FALTA">Falta</option><option value="JUSTIFICADA">Falta justificada</option>
        </select></label>
        <Field name="reason" label="Motivo da alteração" required /><button className={`${secondary} self-end`} disabled={action.busy}>Salvar frequência</button>
      </form>
    </details>}
    {lesson.status === 'ABERTA' && <button className={secondary} disabled={action.busy} onClick={() => void action.run(async () => {
      await changeLesson(group.id, lesson.id, 'encerrar');
      select('');
    }, 'Aula encerrada. Frequência e liberações atualizadas.')}>Encerrar aula</button>}
    <Feedback {...action} />
  </Panel>;
}

export function CheckInPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  return <Panel title="Validar entrada por código">
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      void action.run(async () => { await checkIn(Number(values.get('event')), String(values.get('code'))); form.reset(); }, 'Entrada confirmada.');
    }}>
      <label className="grid gap-1.5 text-sm font-semibold">Evento<select name="event" className={inputStyle} required>
        {data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <Field name="code" label="Código do ingresso" required />
      <button className={`${primary} w-fit`} disabled={action.busy || !data.events.length}>Validar entrada</button>
    </form>
    <Feedback {...action} />
  </Panel>;
}

export function PeoplePanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [claim, setClaim] = useState<{ id: string; code: string }>();
  const [inbox, setInbox] = useState<Awaited<ReturnType<typeof listRecoveryForSupport>>>();
  return <div className="grid gap-4">
    <Panel title="Matrículas confirmadas">
      {!data.enrollments.length && <p>Nenhuma matrícula registrada.</p>}
      <ul className="divide-y divide-gaucho-ink/10">{data.enrollments.map(item => <li key={item.id} className="space-y-2 py-3 text-sm">
        <b>{item.participant.name}</b><p>{data.groups.find(group => item.groupId === group.id)?.title} · {item.status} · {item.accountId ? 'Conta vinculada' : 'Vínculo pendente'}</p>
        {!item.accountId && item.status === 'ATIVA' && <button className={secondary} disabled={action.busy} onClick={() => void action.run(async () => {
          const code = await issueClaim(item.id);
          setClaim({ id: item.id, code });
        })}>Gerar convite de vínculo</button>}
        {claim?.id === item.id && <p className="break-all font-bold">Convite simulado: {claim.code}</p>}
      </li>)}</ul>
    </Panel>
    <Panel title="Recuperação simulada">
      <p className="text-sm">Consulte aqui os códigos que representariam a entrega por um canal verificado.</p>
      <button className={secondary} disabled={action.busy} onClick={() => void action.run(async () => setInbox(await listRecoveryForSupport()))}>Abrir caixa de recuperação</button>
      {inbox && <ul className="grid gap-2">{inbox.length ? inbox.map(item => <li className="break-all text-sm" key={item.accountId}>{item.email} · {item.code}</li>) : <li>Nenhuma solicitação ativa.</li>}</ul>}
    </Panel>
    <Feedback {...action} />
  </div>;
}

export function TermPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const current = data.terms.at(-1);
  return <div className="grid gap-4">
    <Panel title="Publicar versão do termo">
      <form className="grid gap-3" onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(() => publishTerm(String(fields.get('term'))), 'Nova versão publicada.');
      }}>
        <label className="grid gap-1.5 text-sm font-semibold">Texto integral da nova versão<textarea className={inputStyle} name="term" rows={6} required minLength={20} defaultValue={current?.text} /></label>
        <button className={`${primary} w-fit`} disabled={action.busy}>Publicar nova versão</button>
      </form><Feedback {...action} />
    </Panel>
    <Panel title="Versões e assinaturas">
      <ul className="space-y-3">{data.terms.slice().reverse().map(term => <li key={term.version} className="border-b pb-3"><b>Versão {term.version}</b>
        <p className="text-sm">{localDate(term.at)} · {data.enrollments.filter(item => item.terms.some(entry => entry.version === term.version)).length} aceite(s)</p></li>)}</ul>
    </Panel>
  </div>;
}

export function IncidentPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  return <div className="grid gap-4">
    <Panel title="Registrar ocorrência de compromisso">
      <form className="grid gap-3" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        void action.run(async () => { await fileIncident(String(values.get('enrollment')), String(values.get('reason'))); form.reset(); }, 'Ocorrência aberta para análise.');
      }}>
        <label className="grid gap-1.5 text-sm font-semibold">Matrícula<select className={inputStyle} name="enrollment" required>
          {data.enrollments.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}
        </select></label>
        <Field name="reason" label="Descrição da ocorrência" required /><button className={`${primary} w-fit`} disabled={action.busy || !data.enrollments.length}>Registrar ocorrência</button>
      </form><Feedback {...action} />
    </Panel>
    {data.incidents.map(item => <Panel key={item.id} title={item.decision ?? 'Em análise'}>
      <p className="text-sm">{item.reason}</p>
      {item.resolution ? <p className="text-sm">{item.resolution}</p> : <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void action.run(() => resolveIncident(item.id, values.get('decision') as 'ARQUIVADA' | 'ENCAMINHADA', String(values.get('resolution'))), 'Revisão registrada.');
      }}>
        <label className="grid gap-1.5 text-sm font-semibold">Decisão<select className={inputStyle} name="decision"><option value="ARQUIVADA">Arquivar</option><option value="ENCAMINHADA">Encaminhar para revisão financeira</option></select></label>
        <Field name="resolution" label="Justificativa" required /><button className={`${secondary} w-fit`} disabled={action.busy}>Registrar revisão</button>
      </form>}
    </Panel>)}
  </div>;
}

export function GraduationPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  return <Panel title="Emissão de certificados">
    <p className="text-sm">A emissão depende dos critérios da turma e dos dados preenchidos pelo aluno.</p>
    <Feedback {...action} />
    {!data.enrollments.length && <p>Ainda não há matrículas para revisar.</p>}
    <ul className="divide-y divide-gaucho-ink/10">{data.enrollments.map(item => {
      const group = data.groups.find(group => item.groupId === group.id);
      if (!group) return null;
      const ready = mayGraduate(group, item) && item.graduation && attendanceCount(item, 'PRESENTE') >= group.rules.minimumCertificateAttendances;
      return <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div><b>{item.graduation?.certificateName ?? item.participant.name}</b><p className="text-sm">{group.title} · {item.certificate ? 'Emitido' : ready ? 'Pronto para revisão' : 'Aguardando critérios ou dados'}</p></div>
        {!item.certificate && ready && <button className={primary} disabled={action.busy} onClick={() => void action.run(() => issueCertificate(item.id), 'Certificado emitido.')}>Autorizar emissão</button>}
      </li>;
    })}</ul>
  </Panel>;
}
