'use client';

import { useRouter } from 'next/navigation';
import { Feedback, localDate, Panel, primary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { signOutStaff } from '@/app/_shared/services/local/staffSession';
import { grantsOf, processNotices, profileOf, roles } from '@/app/_shared/services/local/workflow';
import type { Capability, LocalData } from '@/app/_shared/services/local/types';
import { EventsPanel } from './EventsPanel';
import { AuditPanel } from './AuditPanel';
import { GraduationPanel, TermPanel, TermTextEditor, IncidentPanel } from './OperationsPanels';
import { MessageTemplatesPanel } from './MessageTemplatesPanel';
import { CheckInPanel } from './CheckInPanel';
import { FinancePanel, QuotaPanel } from './FinancePanel';
import { AdminLogin } from './AdminLogin';
import { ClassesPanel } from './ClassesPanel';
import { StudentFile, StudentsPanel } from './StudentsPanel';
import { ClientsPanel } from './ClientsPanel';
import { ProductPanel } from './ProductPanel';
import { DashboardPanel } from './DashboardPanel';
import { CompanyPanel, ProfilesPanel, SiteContentPanel, UsersPanel } from './SettingsModule';
import { EnrollmentsPanel } from './EnrollmentsPanel';
import { FinanceSummaryPanel, LedgerPanel } from './FinanceModule';
import { AdminSidebar, type NavEntry, type NavLeaf, type QuickAction } from './AdminSidebar';
import { faAddressBook, faEnvelopeOpenText, faBagShopping, faCalendarDays, faChair, faArrowRightArrowLeft, faBuilding, faCertificate, faChartColumn, faGear, faGlobe, faUserShield, faUsersGear, faChartPie, faWallet, faClipboardList, faSchool, faComments, faFileSignature, faGraduationCap, faHouse, faPeopleGroup, faQrcode, faReceipt, faShieldHalved, faStore, faTicket, faTriangleExclamation, faUserGraduate, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useState } from 'react';
import { attendanceCount, currentAcceptance, requestExpiry } from '@/app/_shared/services/local/workflow';
import { CertificateTemplatePanel } from './CertificateTemplatePanel';
import { StaffPasswordChange } from './StaffPasswordChange';
import { pendingAdminModule } from './moduleAvailability';
import { ModuleComingSoon } from './ModuleComingSoon';

type Menu = 'curso' | 'eventos' | 'financas' | 'site' | 'config';
const sections: Array<{ key: string; title: string; subtitle: string; icon: IconDefinition; menu?: Menu; grant?: Capability | Capability[] }> = [
  { key: '', icon: faHouse, title: 'Visão geral', subtitle: 'Como estão as turmas, os alunos e as pendências da equipe.' },
  { key: 'clientes', icon: faAddressBook, title: 'Clientes', subtitle: 'Cadastro único da pessoa: dados pessoais, endereço e o usuário e senha do site. Daqui ela vira aluno, compra ingressos e cursos.', grant: ['clientes', 'alunos'] },
  { key: 'turmas', icon: faPeopleGroup, title: 'Cadastro de turmas', subtitle: 'Flyer, local, calendário, vagas e valor da inscrição de cada turma.', menu: 'curso', grant: 'catalogo' },
  { key: 'inscricoes', icon: faClipboardList, title: 'Inscrições', subtitle: 'Inscreva alunos nas turmas, com pagamento avulso ou link, e envie a ficha de inscrição.', menu: 'curso', grant: 'alunos' },
  { key: 'alunos', icon: faUserGraduate, title: 'Alunos', subtitle: 'Clientes que fazem curso: par, padrinhos e a liberação da plataforma de cursos.', menu: 'curso', grant: 'alunos' },
  { key: 'termos', icon: faFileSignature, title: 'Termos', subtitle: 'Gere o termo por aluno ou por turma e registre quem assinou. Sem termo, nenhuma cota é entregue.', menu: 'curso', grant: 'termos' },
  { key: 'solicitacoes-baixa', icon: faTicket, title: 'Ingressos e cotas', subtitle: 'Cotas de cada turma (10 ingressos para o compromisso de 7), baixas e benefícios por vendas.', menu: 'curso', grant: 'financeiro' },
  { key: 'ocorrencias', icon: faTriangleExclamation, title: 'Ocorrências', subtitle: 'Alunos com faltas, ingressos sem baixa e registros que pedem decisão da equipe.', menu: 'curso', grant: 'termos' },
  { key: 'formaturas', icon: faGraduationCap, title: 'Formaturas', subtitle: 'Certificados da turma inteira: um por aluno e um por casal de padrinhos.', menu: 'curso', grant: 'formatura' },
  { key: 'check-in', icon: faQrcode, title: 'Check-in', subtitle: 'Valide ingressos de eventos e registre a presença nas aulas.', grant: ['evento', 'frequencia'] },
  { key: 'eventos', icon: faCalendarDays, title: 'Cadastro de eventos', subtitle: 'Cadastre bailes e eventos e configure a disponibilidade de ingressos.', menu: 'eventos', grant: 'catalogo' },
  { key: 'eventos/ingressos', icon: faTicket, title: 'Ingressos', subtitle: 'Consulte, imprima e valide os ingressos de cada evento.', menu: 'eventos', grant: ['evento', 'financeiro'] },
  { key: 'eventos/mesas', icon: faChair, title: 'Mesas e reservas', subtitle: 'Organize as mesas do evento e acompanhe as reservas.', menu: 'eventos', grant: 'catalogo' },
  { key: 'financeiro/resumo', icon: faChartPie, title: 'Resumo financeiro', subtitle: 'Vendas por atividade, crescimento, entradas, despesas e saldo por período.', menu: 'financas', grant: 'financeiro' },
  { key: 'financeiro/lancamentos', icon: faArrowRightArrowLeft, title: 'Entradas e saídas', subtitle: 'Extrato, despesas e receitas por atividade, turma ou evento.', menu: 'financas', grant: 'financeiro' },
  { key: 'financeiro', icon: faReceipt, title: 'Pedidos e pagamentos', subtitle: 'Pedidos do site e confirmação de pagamentos.', menu: 'financas', grant: 'financeiro' },
  { key: 'loja', icon: faBagShopping, title: 'Loja', subtitle: 'Produto, preço, fotos e estoque por variação.', menu: 'site', grant: 'catalogo' },
  { key: 'automacoes', icon: faComments, title: 'Mensagens', subtitle: 'Central de atendimento: WhatsApp, Instagram e chat do site.', grant: 'automacoes' },
  { key: 'acessos', icon: faShieldHalved, title: 'Histórico e acessos', subtitle: 'Consulte as operações por categoria, responsável e período.', grant: 'auditoria' },
  { key: 'configuracoes/usuarios', icon: faUsersGear, title: 'Usuários', subtitle: 'Quem pode entrar no painel, com qual perfil e senha.', menu: 'config', grant: 'configuracoes' },
  { key: 'configuracoes/perfis', icon: faUserShield, title: 'Perfis de acesso', subtitle: 'O que cada perfil pode ver e fazer no painel.', menu: 'config', grant: 'configuracoes' },
  { key: 'configuracoes/empresa', icon: faBuilding, title: 'Perfil da empresa', subtitle: 'Dados do grupo, contatos, redes sociais e logo.', menu: 'config', grant: 'configuracoes' },
  { key: 'configuracoes/mensagens', icon: faEnvelopeOpenText, title: 'Modelos de mensagem', subtitle: 'Textos dos avisos automáticos e das mensagens de WhatsApp e e-mail para alunos e clientes.', menu: 'config', grant: 'configuracoes' },
  { key: 'configuracoes/termo', icon: faFileSignature, title: 'Termo de compromisso', subtitle: 'Texto do termo que os alunos aceitam. Publicar cria uma nova versão.', menu: 'config', grant: ['configuracoes', 'termos'] },
  { key: 'configuracoes/certificado', icon: faCertificate, title: 'Modelo do certificado', subtitle: 'Arte, texto, assinatura e nome do aluno nos certificados de formatura.', menu: 'config', grant: 'configuracoes' },
  { key: 'configuracoes/site', icon: faGlobe, title: 'Configuração do site', subtitle: 'Textos e fotos da página inicial do site.', menu: 'config', grant: 'configuracoes' }
];
const menus: Record<Menu, { title: string; icon: IconDefinition }> = {
  config: { title: 'Configurações', icon: faGear },
  curso: { title: 'Curso', icon: faSchool },
  eventos: { title: 'Eventos', icon: faCalendarDays },
  financas: { title: 'Financeiro', icon: faWallet },
  site: { title: 'Site e loja', icon: faStore }
};
const soon: NavEntry[] = [
  { soon: 'relatorios', title: 'Relatórios', icon: faChartColumn, text: 'Exportação em Excel, PDF e CSV por cidade e turma: alunos, presenças, termos, ingressos, pagamentos e formatura.' }
];
const aliases: Record<string, string> = { cursos: 'turmas', 'eventos/check-in': 'check-in', frequencia: 'check-in', atendimento: 'automacoes', mensagens: 'automacoes' };
const themeKey = 'cg-admin-tema';

function canOpenSection(grants: Capability[], grant?: Capability | Capability[]) {
  return !grant || (Array.isArray(grant) ? grant.some(item => grants.includes(item)) : grants.includes(grant));
}

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => { if (localStorage.getItem(themeKey) === 'dark') setTheme('dark'); }, []);
  const toggle = () => setTheme(value => { const next = value === 'dark' ? 'light' : 'dark'; localStorage.setItem(themeKey, next); return next; });
  return [theme, toggle] as const;
}

export function AdminWorkspace({ section }: { section: string }) {
  const { data, error } = useLocalData();
  const action = useLocalAction();
  const router = useRouter();
  const [theme, toggleTheme] = useTheme();
  if (!data || error) return <div className="mx-auto max-w-2xl p-8">{error ? <Feedback error={error} /> : <p>Carregando painel…</p>}</div>;
  const route = aliases[section] ?? section;
  const pending = pendingAdminModule(route);
  const studentId = route.startsWith('alunos/') ? decodeURIComponent(route.slice(7)) : '';
  const target = sections.find(item => item.key === (studentId ? 'alunos' : route)) ?? (pending ? sections.find(item => item.key === pending.key) : undefined);
  const attendanceEntry = section === 'frequencia';
  const grant = attendanceEntry ? 'frequencia' : target?.grant;
  if (!data.staff) return <AdminLogin onSignIn={role => {
    if (!canOpenSection(roles[role].grants, grant)) router.replace('/admin');
  }} />;
  if (data.staff.mustChangePassword) return <StaffPasswordChange name={data.staff.name} />;
  const profile = profileOf(data);
  const info = { label: data.staff.name ? `${data.staff.name} · ${profile?.label ?? 'Sem acesso'}` : profile?.label ?? roles[data.staff.role].label, grants: grantsOf(data) };
  const allowed = target && canOpenSection(info.grants, grant);
  const badges: Record<string, number> = {
    termos: data.enrollments.filter(item => item.status === 'ATIVA' && !currentAcceptance(data, item)).length,
    'solicitacoes-baixa': data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE'].includes(item.status) && !requestExpiry(item)).length + (data.benefits ?? []).filter(item => item.status === 'PENDENTE').length,
    ocorrencias: data.incidents.filter(item => !item.decision).length + data.enrollments.filter(item => { const group = data.groups.find(entry => entry.id === item.groupId); return item.status === 'ATIVA' && group && attendanceCount(item, 'FALTA') >= (group.rules.absenceAlert || 3); }).length,
    automacoes: data.inbox?.conversations.filter(item => item.status === 'FILA').length ?? 0,
    inscricoes: data.orders.filter(item => item.items[0]?.itemType === 'DANCE' && orderStatus(item) === 'PENDENTE').length,
    financeiro: data.orders.filter(item => orderStatus(item) === 'PENDENTE').length
  };
  const visible = sections.filter(item => canOpenSection(info.grants, item.grant));
  const leaf = (item: typeof sections[number]): NavLeaf => {
    const comingSoon = Boolean(pendingAdminModule(item.key));
    return { key: item.key, title: item.title, icon: item.icon, comingSoon, badge: comingSoon ? undefined : badges[item.key] || undefined, external: item.key === 'automacoes' && !comingSoon ? '/admin/atendimento' : undefined };
  };
  const entries: NavEntry[] = [];
  for (const item of visible) {
    if (!item.menu) { entries.push(leaf(item)); continue; }
    if (entries.some(entry => 'group' in entry && entry.group === item.menu)) continue;
    const children = visible.filter(other => other.menu === item.menu).map(leaf);
    entries.push(children.length === 1 && item.menu !== 'eventos' ? children[0] : { group: item.menu, title: menus[item.menu].title, icon: menus[item.menu].icon, children });
  }
  const last = entries.findIndex(entry => 'key' in entry && entry.key === 'acessos');
  entries.splice(last < 0 ? entries.length : last, 0, ...soon);
  const can = (grant: Capability) => info.grants.includes(grant);
  const quick: QuickAction[] = [
    ...(can('catalogo') ? [{ href: '/admin/turmas', title: 'Turma', icon: faPeopleGroup }, { href: '/admin/eventos', title: 'Evento', icon: faCalendarDays }, ...(!pendingAdminModule('loja') ? [{ href: '/admin/loja', title: 'Produto', icon: faBagShopping }] : [])] : []),
    ...(can('evento') || can('frequencia') ? [{ href: '/admin/check-in', title: 'Check-in', icon: faQrcode }] : [])
  ];
  return <div className="cg-adm cg-admin-workspace min-h-dvh bg-[var(--adm-bg)] text-[var(--ink)] sm:flex" data-theme={theme}>
    <AdminSidebar entries={entries} active={target?.key} roleLabel={info.label} theme={theme} onTheme={toggleTheme} busy={action.busy} onSignOut={() => void action.run(signOutStaff)} quick={quick} tabs={['', 'alunos', 'check-in']} />
    <main className="cg-admin-content mx-auto w-full min-w-0 max-w-[1240px] flex-1 space-y-5 px-4 pb-28 pt-6 sm:px-6 sm:pb-12 sm:pt-9 xl:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-display text-3xl font-black tracking-tight sm:text-[2.1rem]">{pending?.title ?? (target?.key === '' ? 'Olá, equipe!' : target?.title ?? 'Página não encontrada')}</h1>{target && <p className="mt-1 text-[15px] text-[var(--muted)]">{pending ? 'Este módulo estará disponível em breve.' : target.subtitle}</p>}</div>
      </header>
      <Feedback {...action} />
      {allowed ? (pending ? <ModuleComingSoon title={pending.title} /> : route === 'check-in'
        ? <CheckInPanel key={section} data={data} initialMode={attendanceEntry ? 'inscricoes' : 'ingressos'} />
        : <Section key={route} section={target!.key} studentId={studentId} data={data} />)
        : <Feedback error="Este perfil não tem acesso a esta página." />}
    </main>
  </div>;
}

function Section({ section, studentId, data }: { section: string; studentId: string; data: LocalData }) {
  switch (section) {
    case 'clientes': return <ClientsPanel data={data} />;
    case 'turmas': return <ClassesPanel data={data} />;
    case 'inscricoes': return <EnrollmentsPanel data={data} />;
    case 'alunos': return studentId ? <StudentFile data={data} id={studentId} /> : <StudentsPanel data={data} />;
    case 'loja': return <ProductPanel data={data} />;
    case 'eventos': return <EventsPanel data={data} view="cadastro" />;
    case 'eventos/ingressos': return <EventsPanel data={data} view="ingressos" />;
    case 'eventos/mesas': return <EventsPanel data={data} view="mesas" />;
    case 'termos': return <TermPanel data={data} />;
    case 'ocorrencias': return <IncidentPanel data={data} />;
    case 'financeiro': return <FinancePanel data={data} />;
    case 'financeiro/resumo': return <FinanceSummaryPanel data={data} />;
    case 'financeiro/lancamentos': return <LedgerPanel data={data} />;
    case 'solicitacoes-baixa': return <QuotaPanel data={data} />;
    case 'formaturas': return <GraduationPanel data={data} />;
    case 'automacoes': return <NoticesPanel data={data} />;
    case 'configuracoes/usuarios': return <UsersPanel data={data} />;
    case 'configuracoes/perfis': return <ProfilesPanel data={data} />;
    case 'configuracoes/empresa': return <CompanyPanel data={data} />;
    case 'configuracoes/site': return <SiteContentPanel data={data} />;
    case 'configuracoes/mensagens': return <MessageTemplatesPanel data={data} />;
    case 'configuracoes/termo': return <TermTextEditor data={data} open />;
    case 'configuracoes/certificado': return <CertificateTemplatePanel data={data} />;
    case 'acessos': return <AuditPanel entries={data.audit} />;
    default: return <DashboardPanel data={data} grants={grantsOf(data)} />;
  }
}

function NoticesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  return <Panel title="Fila de comunicação local">
    <p className="text-sm">As mensagens prontas são registradas na central da matrícula neste navegador.</p>
    <button className={primary} disabled={action.busy} onClick={() => void action.run(processNotices, 'Fila local processada.')}>Processar mensagens prontas</button>
    <Feedback {...action} />
    {data.notices.length ? <ul className="divide-y divide-gaucho-ink/10">{data.notices.map(item => <li key={item.key} className="py-3">
      <b>{item.title}</b><p className="text-sm">{item.text}</p><p className="mt-1 text-xs font-bold">{localDate(item.at)} · {item.status}</p>
    </li>)}</ul> : <p>Os avisos aparecem quando houver eventos de negócio.</p>}
  </Panel>;
}
