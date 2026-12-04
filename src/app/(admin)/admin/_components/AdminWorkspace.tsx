'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { brl, Feedback, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { signOutStaff } from '@/app/_shared/services/local/staffSession';
import { processNotices, roles, saveTemplate } from '@/app/_shared/services/local/workflow';
import { templateFor, templates } from '@/app/_shared/services/local/messages';
import type { Capability, LocalData } from '@/app/_shared/services/local/types';
import { CatalogPanel } from './CatalogPanel';
import { AttendancePanel, CheckInPanel, GraduationPanel, PeoplePanel, TermPanel, IncidentPanel } from './OperationsPanels';
import { FinancePanel, QuotaPanel } from './FinancePanel';
import { DeliveryPanel } from './DeliveryPanel';
import { AdminLogin } from './AdminLogin';

const sections: Array<{ key: string; title: string; grant?: Capability }> = [
  { key: '', title: 'Visão geral' }, { key: 'cursos', title: 'Cursos e turmas', grant: 'catalogo' }, { key: 'eventos', title: 'Bailes e eventos', grant: 'catalogo' },
  { key: 'frequencia', title: 'Chamada e frequência', grant: 'frequencia' }, { key: 'entrega-ingressos', title: 'Entrega de ingressos', grant: 'entrega' },
  { key: 'solicitacoes-baixa', title: 'Acertos e quitações', grant: 'acertos' }, { key: 'alunos', title: 'Alunos e matrículas', grant: 'alunos' },
  { key: 'termos', title: 'Termos', grant: 'termos' }, { key: 'ocorrencias', title: 'Ocorrências', grant: 'termos' },
  { key: 'financeiro', title: 'Pedidos e pagamentos', grant: 'financeiro' },
  { key: 'eventos/check-in', title: 'Portaria', grant: 'evento' }, { key: 'formaturas', title: 'Formaturas', grant: 'formatura' },
  { key: 'automacoes', title: 'Automações', grant: 'automacoes' }, { key: 'acessos', title: 'Acessos e auditoria', grant: 'auditoria' }
];

export function AdminWorkspace({ section }: { section: string }) {
  const { data, error } = useLocalData();
  const action = useLocalAction();
  const router = useRouter();
  if (!data || error) return <div className="mx-auto max-w-2xl p-8">{error ? <Feedback error={error} /> : <p>Carregando painel…</p>}</div>;
  const target = sections.find(item => item.key === section);
  if (!data.staff) return <AdminLogin onSignIn={role => {
    if (target?.grant && !roles[role].grants.includes(target.grant)) router.replace('/admin');
  }} />;
  const info = roles[data.staff.role];
  const allowed = target && (!target.grant || info.grants.includes(target.grant));
  return <div className="cg-admin-shell">
    <aside className="cg-admin-rail px-4 py-6">
      <Link href="/admin" className="block px-2 font-display text-2xl font-black text-gaucho-gold">Coração Gaúcho</Link>
      <p className="mb-5 mt-1 px-2 text-sm text-white/65">Painel de demonstração</p>
      <nav aria-label="Módulos administrativos" className="flex flex-wrap gap-1 lg:flex-col">
        {sections.filter(item => !item.grant || info.grants.includes(item.grant)).map(item =>
          <Link key={item.key} href={item.key ? `/admin/${item.key}` : '/admin'} aria-current={section === item.key ? 'page' : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-gaucho-gold ${section === item.key ? 'bg-gaucho-gold text-gaucho-ink' : 'text-white/85 hover:bg-white/10'}`}>{item.title}</Link>)}
      </nav>
      <Link href="/" className="mt-6 inline-block px-2 text-sm font-bold text-gaucho-gold">Voltar ao site</Link>
    </aside>
    <main className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5 px-4 pb-12 pt-5 sm:px-8 lg:pt-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gaucho-ink/20 pb-4">
        <h1 className="font-display text-3xl font-black sm:text-4xl">{target?.title ?? 'Página não encontrada'}</h1>
        <div className="flex flex-wrap items-center gap-3"><span className="text-sm font-bold text-gaucho-green">{info.label}</span><button className={secondary} disabled={action.busy} onClick={() => void action.run(signOutStaff)}>Sair</button></div>
      </header>
      <Feedback {...action} />
      {allowed ? <Section key={section} section={section} data={data} /> : <Feedback error="Este perfil não tem acesso a esta página." />}
    </main>
  </div>;
}

function Section({ section, data }: { section: string; data: LocalData }) {
  switch (section) {
    case 'cursos': return <CatalogPanel data={data} type="groups" />;
    case 'eventos': return <CatalogPanel data={data} type="events" />;
    case 'frequencia': return <AttendancePanel data={data} />;
    case 'alunos': return <PeoplePanel data={data} />;
    case 'termos': return <TermPanel data={data} />;
    case 'ocorrencias': return <IncidentPanel data={data} />;
    case 'financeiro': return <FinancePanel data={data} />;
    case 'solicitacoes-baixa': return <QuotaPanel data={data} />;
    case 'entrega-ingressos': return <DeliveryPanel data={data} />;
    case 'eventos/check-in': return <CheckInPanel data={data} />;
    case 'formaturas': return <GraduationPanel data={data} />;
    case 'automacoes': return <NoticesPanel data={data} />;
    case 'acessos': return <AuditPanel data={data} />;
    default: return <Overview data={data} />;
  }
}

function Overview({ data }: { data: LocalData }) {
  const grants = data.staff ? roles[data.staff.role].grants : [];
  const stats: { grant: Capability; label: string; value: number | string }[] = [
    { grant: 'alunos', label: 'Matrículas ativas', value: data.enrollments.filter(item => item.status === 'ATIVA').length },
    { grant: 'frequencia', label: 'Aulas abertas', value: data.groups.flatMap(item => item.lessons).filter(item => item.status === 'ABERTA').length },
    { grant: 'financeiro', label: 'Pedidos aguardando confirmação', value: data.orders.filter(item => orderStatus(item) === 'PENDENTE').length },
    { grant: 'evento', label: 'Entradas registradas', value: data.tickets.filter(item => item.access === 'UTILIZADO').length },
    { grant: 'financeiro', label: 'Total de pedidos pagos', value: brl(data.orders.filter(item => item.status === 'PAGO').reduce((sum, item) => sum + item.total, 0)) }
  ];
  return <Panel title="Operação de hoje">
    <dl className="grid gap-3 sm:grid-cols-2">{stats.filter(item => grants.includes(item.grant)).map(item => <div key={item.label} className="border-b border-gaucho-ink/10 py-2">
      <dt className="text-sm">{item.label}</dt><dd className="font-display text-2xl font-bold">{item.value}</dd>
    </div>)}</dl>
    <p className="text-sm text-gaucho-ink/70">Use o menu para abrir as tarefas do seu perfil. O painel compartilha os dados da loja e da área do aluno neste navegador.</p>
  </Panel>;
}

function NoticesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  return <div className="grid gap-4"><Panel title="Fila de comunicação">
    <p className="text-sm">Antes do envio, cada mensagem consulta a situação atual da matrícula: lembretes financeiros sem saldo, pedidos de termo já assinado e avisos de matrícula cancelada são suspensos. Nesta demonstração o envio por WhatsApp é simulado.</p>
    <button className={primary} disabled={action.busy} onClick={() => void action.run(processNotices, 'Fila processada.')}>Processar mensagens prontas</button>
    <Feedback {...action} />
    {data.notices.length ? <ul className="divide-y divide-gaucho-ink/10">{data.notices.slice(0, 80).map(item => <li key={item.key} className="py-3">
      <b>{item.title}</b><details><summary className="cursor-pointer text-xs">Texto</summary><p className="whitespace-pre-line text-sm">{item.text}</p></details>
      <p className="mt-1 text-xs font-bold">{localDate(item.at)} · {item.status === 'REGISTRADA' ? 'Enviada (simulação)' : item.status}{item.skipReason && ` · ${item.skipReason}`}{item.template && ` · ${item.template}`}</p>
    </li>)}</ul> : <p>Os avisos aparecem quando houver eventos de negócio.</p>}
  </Panel><TemplatesPanel data={data} /></div>;
}

function TemplatesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [key, setKey] = useState(templates[0].key);
  const model = templateFor(data, key);
  return <Panel title="Modelos de mensagem">
    <p className="text-sm">Variáveis disponíveis: {'{{primeiro_nome}}, {{local}}, {{endereco}}, {{data_inicio}}, {{horario}}, {{aula_entrega}}, {{quantidade_pendentes}}, {{saldo_devedor}}, {{prazo_final}}, {{quantidade_recebidos}}, {{valor_total}}, {{faltas}}, {{valor_solicitacao}}'}.</p>
    <select className="w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5" value={key} onChange={event => setKey(event.target.value)}>
      {templates.map(item => <option key={item.key} value={item.key}>{item.moment} · {item.title}</option>)}
    </select>
    <form key={key} className="grid gap-3" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      void action.run(() => saveTemplate(key, String(values.get('title')), String(values.get('text'))), 'Modelo salvo.');
    }}>
      <input name="title" defaultValue={model.title} aria-label="Título" className="w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5" required />
      <textarea name="text" defaultValue={model.text} rows={10} aria-label="Texto" className="w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5" required />
      <p className="text-xs">Tipo: {model.kind}. Mensagens já agendadas usam o texto vigente no momento do envio.</p>
      <button className={`${primary} w-fit`} disabled={action.busy}>Salvar modelo</button>
    </form>
    <Feedback {...action} />
  </Panel>;
}

function AuditPanel({ data }: { data: LocalData }) {
  return <div className="grid gap-4">
    <Panel title="Papéis disponíveis"><ul className="divide-y divide-gaucho-ink/10">{Object.values(roles).map(role => <li key={role.label} className="py-2">
      <b>{role.label}</b><p className="text-sm">{sections.filter(item => item.grant && role.grants.includes(item.grant)).map(item => item.title).join(', ')}</p>
    </li>)}</ul></Panel>
    <Panel title="Histórico de operações">{data.audit.length ? <ul className="divide-y divide-gaucho-ink/10">{data.audit.slice(0, 100).map(item => <li key={item.id} className="py-2 text-sm">
      <b>{item.action}</b><p>{localDate(item.at)} · {item.actor} · {item.target}</p>
      {(item.before || item.after) && <p>{item.before ?? '—'} → {item.after ?? '—'}</p>}{item.reason && <p>Motivo: {item.reason}</p>}
    </li>)}</ul> : <p>O histórico será preenchido conforme a equipe executar operações.</p>}</Panel>
  </div>;
}
