'use client';

import { useState } from 'react';
import { Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { listRecoveryForSupport } from '@/app/_shared/services/local/adminCatalog';
import { attendanceCount, fileIncident, issueCertificate, issueClaim, mayGraduate, publishTerm, resolveIncident } from '@/app/_shared/services/local/workflow';
import type { LocalData } from '@/app/_shared/services/local/types';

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
