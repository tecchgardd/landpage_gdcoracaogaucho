'use client';

import { Feedback, localDate, Panel, primary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { signOutStaff } from '@/app/_shared/services/local/staffSession';
import { clearOffline, offlineOps, staffKey } from '@/app/_shared/services/offline/store';
import { OfflineAttendance, OfflineBar, useOnline, useServiceWorker } from './OfflineCenter';
import { AdminDialog } from './AdminDialog';
import { grantsOf, processNotices, profileOf, roles } from '@/app/_shared/services/local/workflow';
import type { LocalData } from '@/app/_shared/services/local/types';
import { adminMenuLabels, adminSections, canAccessAdminSection, type AdminMenu, type AdminSectionKey } from '@/app/_shared/services/local/adminSections';
import { EventsPanel } from './EventsPanel';
import { AuditPanel } from './AuditPanel';
import { GraduationPanel, TermPanel, TermTextEditor, IncidentPanel } from './OperationsPanels';
import { BadgesPanel } from './BadgesPanel';
import { PendenciesPanel, RegularizationPanel } from './PendenciesModule';
import { ReportsPanel } from './ReportsPanel';
import { MessageTemplatesPanel } from './MessageTemplatesPanel';
import { CheckInPanel } from './CheckInPanel';
import { FinancePanel, QuotaPanel } from './FinancePanel';
import { AdminLogin } from './AdminLogin';
import { ClassesPanel } from './ClassesPanel';
import { StudentFile, StudentsPanel } from './StudentsPanel';
import { ClientsPanel } from './ClientsPanel';
import { deliveryOf, isStoreOrder, stockAlerts } from '@/app/_shared/services/local/store';
import { StoreDashboardPanel, StoreOrdersPanel, StoreProductsPanel, StoreStockPanel } from './StoreModule';
import { DashboardPanel } from './DashboardPanel';
import { CompanyPanel, ProfilesPanel, SiteContentPanel, UsersPanel } from './SettingsModule';
import { EnrollmentsPanel } from './EnrollmentsPanel';
import { FinanceSummaryPanel, LedgerPanel } from './FinanceModule';
import { AdminSidebar, type NavEntry, type NavLeaf, type QuickAction } from './AdminSidebar';
import { faListCheck, faScrewdriverWrench, faIdCard, faAddressBook, faEnvelopeOpenText, faBagShopping, faCalendarDays, faChair, faArrowRightArrowLeft, faBuilding, faCertificate, faChartColumn, faGear, faGlobe, faUserShield, faUsersGear, faChartPie, faWallet, faClipboardList, faSchool, faComments, faFileSignature, faGraduationCap, faHouse, faPeopleGroup, faQrcode, faReceipt, faShieldHalved, faStore, faBoxesStacked, faTicket, faTriangleExclamation, faUserGraduate, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useState } from 'react';
import { attendanceCount, currentAcceptance, requestExpiry } from '@/app/_shared/services/local/workflow';
import { CertificateTemplatePanel } from './CertificateTemplatePanel';
import { StaffPasswordChange } from './StaffPasswordChange';
import { StaffProfileDialog } from './StaffProfileDialog';
import { pendingAdminModule } from './moduleAvailability';
import { ModuleComingSoon } from './ModuleComingSoon';
import { BrandLoader } from '@/app/_shared/components/brand/BrandLoader';

const sectionIcons: Record<AdminSectionKey, IconDefinition> = {
  '': faHouse,
  'clientes': faAddressBook,
  'turmas': faPeopleGroup,
  'inscricoes': faClipboardList,
  'alunos': faUserGraduate,
  'regularizacao': faScrewdriverWrench,
  'pendencias': faListCheck,
  'crachas': faIdCard,
  'termos': faFileSignature,
  'solicitacoes-baixa': faTicket,
  'ocorrencias': faTriangleExclamation,
  'formaturas': faGraduationCap,
  'check-in': faQrcode,
  'eventos': faCalendarDays,
  'eventos/ingressos': faTicket,
  'eventos/mesas': faChair,
  'financeiro/resumo': faChartPie,
  'financeiro/lancamentos': faArrowRightArrowLeft,
  'financeiro': faReceipt,
  'loja': faChartPie,
  'loja/produtos': faBagShopping,
  'loja/estoque': faBoxesStacked,
  'loja/pedidos': faReceipt,
  'automacoes': faComments,
  'relatorios': faChartColumn,
  'acessos': faShieldHalved,
  'configuracoes/usuarios': faUsersGear,
  'configuracoes/perfis': faUserShield,
  'configuracoes/empresa': faBuilding,
  'configuracoes/mensagens': faEnvelopeOpenText,
  'configuracoes/termo': faFileSignature,
  'configuracoes/certificado': faCertificate,
  'configuracoes/site': faGlobe,
};
const menuIcons: Record<AdminMenu, IconDefinition> = { config: faGear, curso: faSchool, eventos: faCalendarDays, financas: faWallet, loja: faStore };
const sections = adminSections.map((section: { key: AdminSectionKey; title: string; subtitle: string; menu?: AdminMenu }) => ({ ...section, icon: sectionIcons[section.key] }));
const aliases: Record<string, string> = { cursos: 'turmas', 'eventos/check-in': 'check-in', frequencia: 'check-in', atendimento: 'automacoes', mensagens: 'automacoes' };
const themeKey = 'cg-admin-tema';

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => { if (localStorage.getItem(themeKey) === 'dark') setTheme('dark'); }, []);
  const toggle = () => setTheme(value => { const next = value === 'dark' ? 'light' : 'dark'; localStorage.setItem(themeKey, next); return next; });
  return [theme, toggle] as const;
}

export function AdminWorkspace({ section }: { section: string }) {
  const { data, error } = useLocalData();
  const action = useLocalAction();
  const [theme, toggleTheme] = useTheme();
  const [editingProfile, setEditingProfile] = useState(false);
  const [offlineAttendance, setOfflineAttendance] = useState(false);
  const online = useOnline();
  useServiceWorker();
  if (error && !online) return <div className="cg-adm min-h-dvh bg-[var(--adm-bg)] text-[var(--ink)]" data-theme={theme}><OfflineBar data={data} onAttendance={() => undefined} /><main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-8"><h1 className="font-display text-3xl font-black">Chamada offline</h1><p className="text-sm text-[var(--muted)]">Sem internet: o restante do painel volta quando a conexão voltar.</p><OfflineAttendance /></main></div>;
  if (error) return <div className="mx-auto max-w-2xl p-8"><Feedback error={error} /></div>;
  if (!data) return <BrandLoader label="Carregando o painel" />;
  const route = aliases[section] ?? section;
  const pending = pendingAdminModule(route);
  const studentId = route.startsWith('alunos/') ? decodeURIComponent(route.slice(7)) : '';
  const target = sections.find(item => item.key === (studentId ? 'alunos' : route)) ?? (pending ? sections.find(item => item.key === pending.key) : undefined);
  const attendanceEntry = section === 'frequencia';
  if (!data.staff) return <AdminLogin />;
  if (data.staff.mustChangePassword) return <StaffPasswordChange name={data.staff.name} />;
  const profile = profileOf(data);
  const me = data.staff.userId ? data.staffUsers?.find(item => item.id === data.staff?.userId) : undefined;
  const info = { label: me ? profile?.label ?? 'Sem acesso' : data.staff.name ? `${data.staff.name} · ${profile?.label ?? 'Sem acesso'}` : profile?.label ?? roles[data.staff.role].label };
  const allowed = target && canAccessAdminSection(profile, target.key, attendanceEntry ? 'frequencia' : undefined);
  const badges: Record<string, number> = {
    termos: data.enrollments.filter(item => item.status === 'ATIVA' && !currentAcceptance(data, item)).length,
    'solicitacoes-baixa': data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE'].includes(item.status) && !requestExpiry(item)).length + (data.benefits ?? []).filter(item => item.status === 'PENDENTE').length,
    ocorrencias: data.incidents.filter(item => !item.decision).length + data.enrollments.filter(item => { const group = data.groups.find(entry => entry.id === item.groupId); return item.status === 'ATIVA' && group && attendanceCount(item, 'FALTA') >= (group.rules.absenceAlert || 3); }).length,
    automacoes: data.inbox?.conversations.filter(item => item.status === 'FILA').length ?? 0,
    inscricoes: data.orders.filter(item => item.items[0]?.itemType === 'DANCE' && orderStatus(item) === 'PENDENTE').length,
    financeiro: data.orders.filter(item => orderStatus(item) === 'PENDENTE').length,
    'loja/estoque': stockAlerts(data).length,
    'loja/pedidos': data.orders.filter(item => isStoreOrder(item) && orderStatus(item) === 'PAGO' && deliveryOf(item) === 'SEPARACAO').length
  };
  const visible = sections.filter(item => canAccessAdminSection(profile, item.key));
  const leaf = (item: typeof sections[number]): NavLeaf => {
    const comingSoon = Boolean(pendingAdminModule(item.key));
    return { key: item.key, title: item.title, icon: item.icon, comingSoon, badge: comingSoon ? undefined : badges[item.key] || undefined, external: item.key === 'automacoes' && !comingSoon ? '/admin/atendimento' : undefined };
  };
  const entries: NavEntry[] = [];
  for (const item of visible) {
    if (!item.menu) { entries.push(leaf(item)); continue; }
    if (entries.some(entry => 'group' in entry && entry.group === item.menu)) continue;
    const children = visible.filter(other => other.menu === item.menu).map(leaf);
    entries.push(children.length === 1 && item.menu !== 'eventos' && profile?.sections === undefined ? children[0] : { group: item.menu, title: adminMenuLabels[item.menu], icon: menuIcons[item.menu], children });
  }
  const can = (key: AdminSectionKey) => canAccessAdminSection(profile, key);
  const quick: QuickAction[] = [
    ...(can('turmas') ? [{ href: '/admin/turmas', title: 'Turma', icon: faPeopleGroup }] : []),
    ...(can('eventos') ? [{ href: '/admin/eventos', title: 'Evento', icon: faCalendarDays }] : []),
    ...(can('loja/produtos') && !pendingAdminModule('loja') ? [{ href: '/admin/loja/produtos', title: 'Produto', icon: faBagShopping }] : []),
    ...(can('check-in') ? [{ href: '/admin/check-in', title: 'Check-in', icon: faQrcode }] : [])
  ];
  return <div className="cg-adm cg-admin-workspace min-h-dvh bg-[var(--adm-bg)] text-[var(--ink)] sm:flex" data-theme={theme}>
    <AdminSidebar entries={entries} active={target?.key} roleLabel={info.label} theme={theme} onTheme={toggleTheme} busy={action.busy} onSignOut={() => void action.run(async () => { const unsent = (await offlineOps()).filter(op => op.status !== 'ENVIADA').length; if (unsent && !window.confirm(`Há ${unsent} registro(s) offline não enviados neste aparelho. Sair apaga esses registros. Sair mesmo assim?`)) return; await clearOffline(); await signOutStaff(); })} me={me ? { name: me.name, photo: me.photo } : undefined} onProfile={me ? () => setEditingProfile(true) : undefined} quick={quick} tabs={['', 'alunos', 'check-in']} />
    {offlineAttendance && <AdminDialog wide title="Chamada offline" subtitle="Registros guardados no aparelho e enviados ao reconectar." onClose={() => setOfflineAttendance(false)}><OfflineAttendance staffUserId={staffKey(data)} /></AdminDialog>}
    <main className="cg-admin-content mx-auto w-full min-w-0 max-w-[1240px] flex-1 space-y-5 px-4 pb-28 pt-6 sm:px-6 sm:pb-12 sm:pt-9 xl:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-display text-3xl font-black tracking-tight sm:text-[2.1rem]">{pending?.title ?? (target?.key === '' ? 'Olá, equipe!' : target?.title ?? 'Página não encontrada')}</h1>{target && <p className="mt-1 text-[15px] text-[var(--muted)]">{pending ? 'Este módulo estará disponível em breve.' : target.subtitle}</p>}</div>
      </header>
      <OfflineBar data={data} onAttendance={() => setOfflineAttendance(true)} />
      <Feedback {...action} />
      {allowed ? (pending ? <ModuleComingSoon title={pending.title} /> : route === 'check-in'
        ? <CheckInPanel key={section} data={data} initialMode={attendanceEntry ? 'inscricoes' : 'ingressos'} />
        : <Section key={route} section={target!.key} studentId={studentId} data={data} />)
        : <Feedback error="Este perfil não tem acesso a esta página." />}
    </main>
    {editingProfile && me && <StaffProfileDialog user={me} profileLabel={profile?.label} onClose={() => setEditingProfile(false)} />}
  </div>;
}

function Section({ section, studentId, data }: { section: string; studentId: string; data: LocalData }) {
  switch (section) {
    case 'clientes': return <ClientsPanel data={data} />;
    case 'turmas': return <ClassesPanel data={data} />;
    case 'inscricoes': return <EnrollmentsPanel data={data} />;
    case 'alunos': return studentId ? <StudentFile data={data} id={studentId} /> : <StudentsPanel data={data} />;
    case 'loja': return <StoreDashboardPanel data={data} />;
    case 'loja/produtos': return <StoreProductsPanel data={data} />;
    case 'loja/estoque': return <StoreStockPanel data={data} />;
    case 'loja/pedidos': return <StoreOrdersPanel data={data} />;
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
    case 'regularizacao': return <RegularizationPanel data={data} />;
    case 'pendencias': return <PendenciesPanel data={data} />;
    case 'crachas': return <BadgesPanel data={data} />;
    case 'automacoes': return <NoticesPanel data={data} />;
    case 'configuracoes/usuarios': return <UsersPanel data={data} />;
    case 'configuracoes/perfis': return <ProfilesPanel data={data} />;
    case 'configuracoes/empresa': return <CompanyPanel data={data} />;
    case 'configuracoes/site': return <SiteContentPanel data={data} />;
    case 'configuracoes/mensagens': return <MessageTemplatesPanel data={data} />;
    case 'configuracoes/termo': return <TermTextEditor data={data} open />;
    case 'configuracoes/certificado': return <CertificateTemplatePanel data={data} />;
    case 'relatorios': return <ReportsPanel data={data} />;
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
