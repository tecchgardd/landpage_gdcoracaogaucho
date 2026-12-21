'use client';

import { restrictionsOf } from '@/app/_shared/services/local/pendencies';
import { qrAllowed } from './StudentSituation';
import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { TicketQrCode } from '@/app/(areadoaluno)/(portal)/_components/account/TicketQrCode';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { brl, localDate, Panel, primary, secondary, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { currentAcceptance, attendanceCount, maySign } from '@/app/_shared/services/local/workflow';
import { deliveryLesson } from '@/app/_shared/services/local/courseRules';
import { noticeVisible } from '@/app/_shared/services/local/deadlines';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { trialCourse } from '@/app/_shared/services/local/seed';
import type { Enrollment, Group, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { courseAccessService, type CourseAccess } from '@/app/_shared/services/courses/courseAccessService';
import { meService, type CustomerOrder } from '@/app/_shared/services/account/meService';
import { studentTicketsEnabled } from '@/app/_shared/services/local/studentTickets';
import { StudentQuotaSummary } from './StudentQuotaSummary';

type RemoteSnapshot = { orders: CustomerOrder[]; tickets: Array<Record<string, unknown>>; enrollments: Array<Record<string, unknown>>; courses: CourseAccess[] };
type LoadState = { data: RemoteSnapshot | null; error: string };

const firstName = (name: string) => name.trim().split(/\s+/)[0] || 'gaúcho';
const orderTone = (status: string) => /pago|confirmado/i.test(status) ? 'text-gaucho-green' : /falhou|cancelado|expirado/i.test(status) ? 'text-gaucho-red' : 'text-gaucho-ink/70';

export function AccountOverview() {
  const { user } = useAuth();
  const local = useLocalData();
  const [remote, setRemote] = useState<LoadState>({ data: null, error: '' });
  useEffect(() => {
    if (localDataMode || !user) return;
    let active = true;
    Promise.all([meService.orders(), meService.tickets(), meService.enrollments(), courseAccessService.myCourses()])
      .then(([orders, tickets, enrollments, courses]) => { if (active) setRemote({ data: { orders: orders.data, tickets: tickets.data, enrollments: enrollments.data, courses }, error: '' }); })
      .catch(caught => { if (active) setRemote({ data: null, error: caught instanceof Error ? caught.message : 'Não foi possível carregar os dados da sua conta.' }); });
    return () => { active = false; };
  }, [user]);

  if (localDataMode) {
    if (local.error) return <DashboardError message={local.error} />;
    if (!local.data || !local.data.session) return <DashboardLoading />;
    return <LocalDashboard data={local.data} accountId={local.data.session} name={user?.name ?? ''} />;
  }
  if (remote.error) return <DashboardError message={remote.error} />;
  if (!remote.data) return <DashboardLoading />;
  return <RemoteDashboard data={remote.data} name={user?.name ?? ''} />;
}

function LocalDashboard({ data, accountId, name }: { data: LocalData; accountId: string; name: string }) {
  const enrollments = data.enrollments.filter(item => item.accountId === accountId);
  // Só a inscrição ativa ganha o painel completo; as canceladas ficam em Minhas inscrições.
  const active = enrollments.filter(item => item.status === 'ATIVA');
  const tickets = data.tickets.filter(item => !item.enrollmentId && item.accountId === accountId && item.finance === 'PAGO');
  const courses = data.onlineAccess.filter(item => item.accountId === accountId);
  const orders = data.orders.filter(item => item.accountId === accountId).slice().reverse();
  const notices = data.notices.filter(item => enrollments.some(enrollment => enrollment.id === item.enrollmentId) && noticeVisible(data, item)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 4);
  const hasAcquisition = enrollments.length > 0 || tickets.length > 0 || courses.length > 0 || orders.some(order => ['PAGO', 'PENDENTE'].includes(order.status));
  return <div className="space-y-8">
    <Greeting name={name} subtitle={active.length ? 'Aqui está o que está acontecendo na sua caminhada.' : 'Acompanhe suas compras, cursos e próximos passos em um só lugar.'} />
    {active.map(enrollment => <EnrollmentDashboard key={enrollment.id} data={data} enrollment={enrollment} />)}
    {courses.map(access => <OnlineCourseCard key={access.id} access={access} />)}
    {tickets.length > 0 && <TicketSummary data={data} tickets={tickets} />}
    {notices.length > 0 && <NoticePanel notices={notices} />}
    {orders.length > 0 && <OrderSummary orders={orders} />}
    <AccountLinks showOrders={orders.length === 0} />
    {!hasAcquisition && <EmptyDashboard />}
  </div>;
}

function EnrollmentDashboard({ data, enrollment }: { data: LocalData; enrollment: Enrollment }) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (!group) return null;
  const closed = group.lessons.filter(item => item.status === 'ENCERRADA').length;
  const next = group.lessons.find(item => item.status !== 'ENCERRADA');
  const event = data.events.find(item => item.id === group.rules.eventId);
  const acceptance = currentAcceptance(data, enrollment);
  const term = data.terms.at(-1);
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const pending = tickets.filter(item => !['PAGO', 'CANCELADO'].includes(item.finance));
  const progress = group.lessons.length ? Math.round(closed / group.lessons.length * 100) : 0;
  const nextLabel = next ? `Aula ${group.lessons.indexOf(next) + 1} · ${localDate(next.date)}` : 'Caminhada concluída';
  return <div className="space-y-5">
    <Panel title="Sua inscrição presencial">
      <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
        <div className="space-y-2"><p className="text-sm font-bold uppercase tracking-wider text-gaucho-green">Inscrição ativa</p><h2 className="font-display text-2xl font-black sm:text-3xl">{group.title}</h2><p className="text-black/65">Aluno: <b>{enrollment.participant.name}</b></p><dl className="grid gap-2 pt-2 text-sm sm:grid-cols-2"><div><dt className="text-black/55">Próxima aula</dt><dd className="font-bold">{nextLabel}</dd></div><div><dt className="text-black/55">Local</dt><dd className="font-bold">{group.place} · {group.city}</dd></div><div><dt className="text-black/55">Professor</dt><dd className="font-bold">{group.details?.teacher || 'A confirmar'}</dd></div><div><dt className="text-black/55">Inscrição desde</dt><dd className="font-bold">{new Date(enrollment.joinedAt).toLocaleDateString('pt-BR')}</dd></div></dl>{closed === 0 && enrollment.status === 'ATIVA' && <p className="mt-4 rounded-xl bg-gaucho-gold/20 p-4 text-sm font-semibold text-gaucho-ink">Seja bem-vindo(a)! Estamos preparando tudo para receber você na primeira aula.</p>}</div>
        {qrAllowed(data, enrollment) ? <div className="rounded-xl border border-gaucho-green/20 bg-gaucho-green/5 p-4 text-center"><TicketQrCode value={enrollment.qr} /><p className="mt-2 break-all text-xs text-black/55">QR Code da matrícula</p></div> : <div className="max-w-56 rounded-xl border border-amber-300 bg-amber-50 p-4 text-center text-sm text-amber-950"><b className="block">{restrictionsOf(data, enrollment).suspended ? 'Inscrição bloqueada' : 'QR aguardando liberação'}</b>{restrictionsOf(data, enrollment).reasons.join(', ')}</div>}
      </div>
      <div className="flex flex-wrap gap-2"><Link href={`/minha-conta/inscricoes/${enrollment.id}`} className={primary}>Ver detalhes da matrícula</Link><Link href={`/minha-conta/inscricoes/${enrollment.id}/documentos`} className={secondary}>Documentos</Link></div>
    </Panel>
    <JourneyPanel group={group} enrollment={enrollment} />
    <Panel title="Termo de compromisso">
      {!term ? <p className="rounded-xl bg-black/5 p-4 text-sm font-semibold">Aguardando disponibilização do termo pela turma.</p> : acceptance ? <div className="space-y-3"><p className="rounded-xl bg-gaucho-green/10 p-4 text-sm font-bold text-gaucho-green">Termo assinado em {localDate(acceptance.signedAt)}.</p><p className="text-sm text-black/60">A assinatura está registrada e libera a entrega dos ingressos na aula {enrollment.conditions?.deliveryLesson ?? deliveryLesson(group)}.</p><Link href={`/minha-conta/inscricoes/${enrollment.id}/termo`} className={secondary}>Consultar termo assinado</Link></div> : <div className="space-y-3"><p className="rounded-xl bg-gaucho-gold/20 p-4 text-sm font-semibold">{maySign(group, enrollment) ? 'Aguardando a sua assinatura. O termo é obrigatório para a entrega dos ingressos.' : 'O termo abre para assinatura ao fim da primeira aula e é obrigatório para a entrega dos ingressos.'}</p>{maySign(group, enrollment) &&<Link href={`/minha-conta/inscricoes/${enrollment.id}/termo`} className={primary}>Ler e assinar termo</Link>}</div>}
    </Panel>
    {enrollment.status === 'ATIVA' && studentTicketsEnabled(group) && <StudentQuotaSummary {...{ data, group, enrollment }} />}
    {closed >= group.rules.graduationLesson && <GraduationDashboard group={group} enrollment={enrollment} event={event} />}
    {closed >= 9 && <CocktailCard group={group} event={event} pending={pending.length > 0} />}
  </div>;
}

function JourneyPanel({ group, enrollment }: { group: Group; enrollment: Enrollment }) {
  const closed = group.lessons.filter(item => item.status === 'ENCERRADA').length;
  const next = group.lessons.find(item => item.status !== 'ENCERRADA');
  const presence = attendanceCount(enrollment, 'PRESENTE');
  const absences = attendanceCount(enrollment, 'FALTA');
  return <Panel title="Minha caminhada"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"><Metric value={`${Math.round(closed / Math.max(group.lessons.length, 1) * 100)}%`} label="Progresso" /><Metric value={String(presence)} label="Presenças" /><Metric value={String(absences)} label="Faltas" /><Metric value={String(closed)} label="Aulas realizadas" /></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-gaucho-green transition-all" style={{ width: `${Math.round(closed / Math.max(group.lessons.length, 1) * 100)}%` }} /></div><p className="mt-3 text-sm font-semibold">{next ? `Próxima aula: ${localDate(next.date)}` : 'Todas as aulas foram encerradas.'}</p><Link href={`/minha-conta/inscricoes/${enrollment.id}`} className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green sm:hidden">Ver a frequência aula por aula</Link><ol className="mt-4 hidden gap-2 sm:grid sm:grid-cols-2">{group.lessons.map((lesson, index) => { const state = enrollment.attendance[lesson.id]?.state; const label = lesson.status !== 'ENCERRADA' ? 'Aguardando' : state === 'PRESENTE' ? 'Presente' : state === 'JUSTIFICADA' ? 'Falta justificada' : state === 'FALTA' ? 'Ausente' : 'Sem registro'; return <li key={lesson.id} className="flex items-center justify-between rounded-lg border border-black/10 px-3 py-2 text-sm"><span>Aula {index + 1} · {localDate(lesson.date)}</span><b className={state === 'PRESENTE' ? 'text-gaucho-green' : state === 'FALTA' ? 'text-gaucho-red' : ''}>{label}</b></li>; })}</ol></Panel>;
}

function GraduationDashboard({ group, enrollment, event }: { group: Group; enrollment: Enrollment; event?: LocalData['events'][number] }) {
  return <Panel title="Minha formatura"><div className="grid gap-2 text-sm sm:grid-cols-2"><p>Nome no certificado: <b>{enrollment.graduation?.certificateName ?? enrollment.participant.name}</b></p><p>Par: <b>{enrollment.graduation?.partner || enrollment.participant.partner || 'A informar'}</b></p><p>Padrinho: <b>{enrollment.graduation?.sponsorOne || enrollment.participant.sponsorOne || 'A informar'}</b></p><p>Madrinha: <b>{enrollment.graduation?.sponsorTwo || enrollment.participant.sponsorTwo || 'A informar'}</b></p><p>Data: <b>{event ? localDate(event.date) : 'A confirmar'}</b></p><p>Local: <b>{event ? `${event.place} · ${event.city}` : group.rules.ceremony || 'A confirmar'}</b></p></div><Link href={`/minha-conta/inscricoes/${enrollment.id}/formatura`} className={`${secondary} mt-4`}>Acessar detalhes da formatura</Link></Panel>;
}

function CocktailCard({ group, event, pending }: { group: Group; event?: LocalData['events'][number]; pending: boolean }) {
  return <Panel title="Coquetel de encerramento"><div className="rounded-xl bg-gaucho-gold/20 p-4"><p className="font-display text-xl font-black">A décima aula está chegando</p><p className="mt-2 text-sm">Vamos celebrar o encerramento da caminhada com a turma. {event ? `O evento de formatura acontece em ${localDate(event.date)}, no ${event.place}.` : 'As orientações serão divulgadas pelo administrativo.'}</p><p className="mt-3 text-sm font-semibold">A participação no coquetel não é bloqueada por pendências financeiras.</p>{pending && <p className="mt-2 text-xs text-black/60">Há um aviso financeiro separado na sua matrícula.</p>}</div></Panel>;
}

function OnlineCourseCard({ access }: { access: LocalData['onlineAccess'][number] }) {
  const completed = access.completed.length;
  const total = trialCourse.modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const progress = Math.round(completed / Math.max(total, 1) * 100);
  return <Panel title="Cursos online"><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className="relative h-28 w-full overflow-hidden rounded-xl bg-gaucho-ink sm:w-48"><Image src={trialCourse.image} alt="" fill sizes="192px" className="object-cover" /></div><div className="flex-1"><h2 className="font-display text-2xl font-black">{trialCourse.title}</h2><div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-gaucho-green" style={{ width: `${progress}%` }} /></div><p className="mt-2 text-sm text-black/60">{progress}% concluído{access.lastLessonId ? ` · última aula: ${access.lastLessonId}` : ''}</p><Link href={`/aulas/${trialCourse.slug}`} className={`${primary} mt-4`}>Continuar assistindo</Link></div></div><Link href="/minha-conta/dispositivos" className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green">Gerenciar aparelhos dentro dos cursos</Link></Panel>;
}

function TicketSummary({ data, tickets }: { data: LocalData; tickets: Ticket[] }) {
  const event = data.events.find(item => item.id === tickets[0]?.eventId);
  return <Panel title="Meus ingressos"><div className="grid gap-3 sm:grid-cols-3"><Metric value={String(tickets.length)} label="Ingressos disponíveis" /><Metric value={String(tickets.filter(item => item.access === 'UTILIZADO').length)} label="Utilizados" /><Metric value={event?.title ?? 'Eventos'} label="Próximo evento" /></div><div className="mt-4 flex flex-wrap gap-2"><Link href="/minha-conta/ingressos" className={primary}>Ver meus ingressos</Link>{tickets[0] && <div className="rounded-xl border border-dashed border-black/15 p-3"><TicketQrCode value={tickets[0].code} /></div>}</div></Panel>;
}

function NoticePanel({ notices }: { notices: LocalData['notices'] }) { return <Panel title="Avisos e pendências"><ul className="grid gap-3">{notices.map(item => <li key={item.key} className="rounded-xl bg-gaucho-gold/15 p-4"><b>{item.title}</b><p className="mt-1 text-sm">{item.text}</p></li>)}</ul></Panel>; }
function OrderSummary({ orders }: { orders: LocalData['orders'] }) { return <Panel title="Meus pedidos"><ul className="divide-y divide-black/10">{orders.slice(0, 4).map(order => { const status = orderStatus(order); const pending = status === 'PENDENTE'; return <li key={order.id} className="space-y-2 py-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span>Pedido CG-{String(order.id).padStart(4, '0')} · {localDate(order.createdAt)}</span><b className={orderTone(status)}>{status}</b></div><p className="text-black/60">{order.items.map(item => `${item.quantity} × ${item.name}`).join(' · ')}</p><div className="flex flex-wrap gap-3"><Link href={`/minha-conta/pedidos/${order.id}`} className="inline-flex min-h-11 items-center px-1 font-bold text-gaucho-green">Detalhes</Link>{pending && <Link href={`/checkout/local/${order.id}`} className="font-bold text-gaucho-red">Continuar pagamento</Link>}</div>{pending && <p className="rounded-lg bg-gaucho-gold/20 px-3 py-2 text-xs font-semibold">O pagamento ainda não foi confirmado. A matrícula e os acessos serão liberados depois da confirmação.</p>}</li>; })}</ul><Link href="/minha-conta/pedidos" className={`${secondary} mt-4`}>Ver todos os pedidos</Link></Panel>; }
function AccountLinks({ showOrders }: { showOrders: boolean }) { return <div className={`grid gap-3 ${showOrders ? 'sm:grid-cols-2' : ''}`}>{showOrders && <Link href="/minha-conta/pedidos" className="rounded-xl border border-black/10 bg-white p-4 font-bold shadow-sm">Meus pedidos <span className="block text-sm font-normal text-black/55">Compras e pagamentos</span></Link>}<Link href="/minha-conta/perfil" className="rounded-xl border border-black/10 bg-white p-4 font-bold shadow-sm">Meus dados <span className="block text-sm font-normal text-black/55">Cadastro e endereço</span></Link></div>; }
function EmptyDashboard() { return <div className="rounded-2xl border border-dashed border-black/15 bg-white p-6 shadow-sm"><h2 className="font-display text-xl font-black">Sua conta está pronta para a próxima experiência</h2><p className="mt-2 max-w-2xl text-sm text-black/60">Escolha um ingresso, curso online ou turma presencial na Loja Oficial. O acompanhamento correspondente aparecerá aqui após a confirmação.</p><Link href={appHref('/loja')} className={`${primary} mt-4`}>Conhecer a loja</Link></div>; }
function Greeting({ name, subtitle }: { name: string; subtitle: string }) { return <div><h2 className="font-display text-2xl font-black sm:text-4xl">Olá, {firstName(name)}!</h2><p className="mt-2 text-black/60">{subtitle}</p></div>; }
function Metric({ value, label }: { value: string; label: string }) { return <div className="rounded-xl bg-gaucho-paper/70 p-3"><b className="block break-words text-lg font-black">{value}</b><span className="text-xs text-black/55">{label}</span></div>; }
function DashboardLoading() { return <div className="space-y-4"><div className="h-20 animate-pulse rounded-2xl bg-black/5" /><div className="h-64 animate-pulse rounded-2xl bg-black/5" /><div className="h-40 animate-pulse rounded-2xl bg-black/5" /></div>; }
function DashboardError({ message }: { message: string }) { return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900"><h2 className="font-display text-xl font-black">Não foi possível carregar sua conta</h2><p className="mt-2 text-sm">{message}</p><button type="button" onClick={() => location.reload()} className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-bold">Tentar novamente</button></div>; }

function RemoteDashboard({ data, name }: { data: RemoteSnapshot; name: string }) {
  const hasAcquisition = data.orders.length > 0 || data.tickets.length > 0 || data.enrollments.length > 0 || data.courses.length > 0;
  return <div className="space-y-8"><Greeting name={name} subtitle={hasAcquisition ? 'Aqui está o resumo das suas aquisições.' : 'Acompanhe suas compras e atividades em um só lugar.'} />{data.enrollments.map(item => <Panel key={String(item.id)} title="Inscrição presencial"><h2 className="font-display text-2xl font-black">{String((item.evento as Record<string, unknown> | undefined)?.nome ?? 'Turma presencial')}</h2><p className="mt-2 text-sm">{String(item.statusLabel ?? item.status ?? 'Em análise')}</p><Link href={`/minha-conta/inscricoes/${String(item.id)}`} className={`${primary} mt-4`}>Ver detalhes da matrícula</Link></Panel>)}{data.courses.map(access => <OnlineCourseCardRemote key={access.id} access={access} />)}{data.tickets.length > 0 && <Panel title="Meus ingressos"><p>{data.tickets.length} ingresso(s) disponível(is) na sua conta.</p><Link href="/minha-conta/ingressos" className={`${primary} mt-4`}>Ver QR Codes</Link></Panel>}{data.orders.length > 0 && <Panel title="Meus pedidos"><ul className="divide-y divide-black/10">{data.orders.slice(0, 4).map(order => <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span>{order.code}</span><b className={orderTone(order.statusLabel)}>{order.statusLabel}</b><Link href={`/minha-conta/pedidos/${order.id}`} className="inline-flex min-h-11 items-center px-1 font-bold text-gaucho-green">Detalhes</Link></li>)}</ul></Panel>}<AccountLinks showOrders={data.orders.length === 0} />{!hasAcquisition && <EmptyDashboard />}</div>;
}
function OnlineCourseCardRemote({ access }: { access: CourseAccess }) { return <Panel title="Curso online"><h2 className="font-display text-2xl font-black">{access.course.title}</h2><p className="mt-2 text-sm text-black/60">{access.progressPercent}% concluído{access.lastLessonId ? ` · última aula: ${access.lastLessonId}` : ''}</p><Link href={`/aulas/${access.course.slug}`} className={`${primary} mt-4`}>Continuar assistindo</Link></Panel>; }
