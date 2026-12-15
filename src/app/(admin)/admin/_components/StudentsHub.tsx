'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Feedback, secondary } from '@/app/_shared/components/local/LocalUi';
import { deliveryPending, legacyAbsenceBlocks } from '@/app/_shared/services/local/courseRules';
import { restrictionsOf } from '@/app/_shared/services/local/pendencies';
import { currentAcceptance, grantsOf } from '@/app/_shared/services/local/workflow';
import type { LocalData } from '@/app/_shared/services/local/types';
import { card, Stat } from './CourseKit';
import { IncidentPanel } from './OperationsPanels';
import { StudentsPanel } from './StudentsPanel';
import { LegacyAbsenceDialog } from './TicketAuditDialogs';

const tabs = [['todos', 'Todos'], ['bloqueados', 'Bloqueados'], ['faltas', 'Faltas'], ['ingressos', 'Ingressos'], ['ocorrencias', 'Ocorrências']] as const;
type Tab = typeof tabs[number][0];

// Central de alunos: indicadores e abas. Ocorrências (antigo menu próprio) fica aqui, com os mesmos registros.
export function StudentsHub({ data }: { data: LocalData }) {
  const asked = useSearchParams().get('aba');
  const [tab, setTab] = useState<Tab>(tabs.find(item => item[0] === asked)?.[0] ?? 'todos');
  const [reviewing, setReviewing] = useState(false);
  const [notice, setNotice] = useState('');
  const stats = useMemo(() => {
    const active = data.enrollments.filter(item => item.status === 'ATIVA');
    const infos = active.map(item => restrictionsOf(data, item));
    return {
      active: active.length, blocked: infos.filter(info => info.blocked).length, pending: infos.filter(info => !info.regular && !info.blocked).length,
      notReceived: active.filter(item => deliveryPending(data, item)).length,
      term: active.filter(item => data.groups.find(group => group.id === item.groupId)?.rules.requireTerm && data.terms.length && !currentAcceptance(data, item)).length,
      incidents: data.incidents.filter(item => !item.decision).length, legacy: legacyAbsenceBlocks(data).length
    };
  }, [data]);
  const manage = grantsOf(data).includes('alunos');
  return <div className="grid gap-4">
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Stat label="Inscrições ativas" value={stats.active} /><Stat label="Bloqueados" value={stats.blocked} tone={stats.blocked ? 'bad' : undefined} />
      <Stat label="Com pendência" value={stats.pending} tone={stats.pending ? 'warn' : undefined} /><Stat label="Ingressos não recebidos" value={stats.notReceived} tone={stats.notReceived ? 'warn' : undefined} />
      <Stat label="Termo pendente" value={stats.term} tone={stats.term ? 'warn' : undefined} /><Stat label="Ocorrências abertas" value={stats.incidents} />
    </dl>
    <div role="tablist" aria-label="Alunos" className="flex flex-wrap gap-1 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold">
      {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-11 flex-1 basis-24 rounded-md px-3 ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label}</button>)}
    </div>
    {notice && <Feedback message={notice} />}
    {tab === 'bloqueados' && manage && stats.legacy > 0 && <section className={`${card} flex flex-wrap items-center justify-between gap-3 border-amber-300 bg-amber-50/70 p-4 text-sm`}>
      <p><b>{stats.legacy} bloqueio(s) pela regra antiga de faltas seguidas.</b> A regra foi eliminada; reavalie cada caso antes de liberar.</p>
      <button type="button" className={secondary} onClick={() => { setNotice(''); setReviewing(true); }}>Reavaliar bloqueios por faltas</button>
    </section>}
    {tab === 'todos' && <StudentsPanel key="todos" data={data} />}
    {tab === 'bloqueados' && <StudentsPanel key="bloqueados" data={data} initialStatus="bloqueados" />}
    {tab === 'faltas' && <IncidentPanel key="faltas" data={data} view="faltas" />}
    {tab === 'ingressos' && <IncidentPanel key="ingressos" data={data} view="ingressos" />}
    {tab === 'ocorrencias' && <IncidentPanel key="registros" data={data} view="registros" />}
    {reviewing && <LegacyAbsenceDialog data={data} onClose={() => setReviewing(false)} onDone={text => { setReviewing(false); setNotice(text); }} />}
  </div>;
}
