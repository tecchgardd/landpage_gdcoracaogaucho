'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { brl, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { meService, type CustomerOrder } from '@/app/_shared/services/account/meService';
import { courseAccessService, type CourseAccess } from '@/app/_shared/services/courses/courseAccessService';
import { dashboardOf, type Dashboard, type EnrollmentView } from '@/app/_shared/services/local/journey';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { card, ClosingCard, preview, FinanceCard, GraduationCard, longDate, NextLesson, QrCard, shortTime, TermCard, Walk } from './JourneyCards';

const label = 'font-label text-xs font-bold uppercase tracking-wider';

export function AccountDashboard() {
  return localDataMode ? <LocalDashboard /> : <ApiDashboard />;
}

function LocalDashboard() {
  const { data, error } = useLocalData();
  if (error) return <LoadError message={error} />;
  if (!data) return <Skeleton />;
  const board = dashboardOf(data);
  if (!board) return <LoadError message="Não foi possível identificar a conta conectada. Entre novamente." />;
  return <div className="grid gap-8">
    <Greeting name={board.firstName} subtitle={board.enrollments.some(item => item.enrollment.status === 'ATIVA') ? 'Que alegria ter você na família Coração Gaúcho! Aqui está tudo sobre a sua caminhada.' : board.hasAcquisitions ? 'Aqui estão suas aquisições e os próximos passos.' : undefined} />
    {board.pendingOrders.map(order => <PendingOrder key={order.id} order={order} />)}
    {board.enrollments.map(view => <EnrollmentModule key={view.enrollment.id} view={view} />)}
    {board.courses.length > 0 && <Block title="Meus cursos online">{board.courses.map(item => <OnlineCourse key={item.access.id} title={item.course.title} image={item.course.image} progress={item.progress} last={item.lastLesson?.title} href={item.href} />)}</Block>}
    {board.events.length > 0 && <EventsBlock board={board} />}
    {board.sponsored.length > 0 && <section className={card}><span className={`${label} text-gaucho-green`}>Inscrições feitas por você</span>
      <ul className="mt-3 divide-y text-sm">{board.sponsored.map((item, index) => <li key={index} className="flex flex-wrap justify-between gap-2 py-2"><span><b>{item.name}</b> · {item.group}</span><span className="text-black/55">{item.linked ? 'Participante com acesso à própria conta' : 'Aguardando vínculo do participante'}</span></li>)}</ul>
      <p className="mt-2 text-xs text-black/55">Cada participante acompanha a própria matrícula, assina o próprio termo e recebe o QR Code na sua conta.</p>
    </section>}
    {!board.hasAcquisitions && !board.pendingOrders.length && <EmptyAccount />}
    <Secondary />
  </div>;
}

function EnrollmentModule({ view }: { view: EnrollmentView }) {
  const active = view.enrollment.status === 'ATIVA';
  return <article className="grid gap-4" aria-labelledby={`course-${view.enrollment.id}`}>
    <header className="overflow-hidden rounded-2xl bg-gaucho-ink text-white shadow-lg">
      <div className="flag-sash h-1.5" />
      <div className="p-5 sm:p-7">
        <span className={`${label} text-gaucho-gold`}>Curso presencial · {view.group.city}</span>
        <h2 id={`course-${view.enrollment.id}`} className="mt-1 font-display text-3xl font-black md:text-4xl">{view.group.title}</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-black">
          <span className={`rounded-full px-3 py-1 ${active ? 'bg-gaucho-green' : 'bg-gaucho-red'}`}>{active ? 'Matrícula ativa' : 'Matrícula cancelada'}</span>
          {active && <span className="rounded-full bg-white/10 px-3 py-1">{view.walk.completed ? 'Curso concluído' : view.walk.held ? 'Curso em andamento' : 'Começa em breve'}</span>}
          <span className="rounded-full bg-white/10 px-3 py-1">Matrícula {view.number}</span>
          {view.details.professor && <span className="rounded-full bg-white/10 px-3 py-1">Professor: {view.details.professor}</span>}
        </div>
        {active && !view.walk.held && <p className="mt-4 max-w-2xl text-white/80">Olá, {view.enrollment.participant.name.split(/\s+/)[0]}! Sua inscrição está confirmada. Mais do que aprender a dançar, você está começando uma caminhada de amizade, tradição e cultura. Estamos contando os dias para receber você! 💚</p>}
      </div>
    </header>
    {active ? <>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_280px]"><NextLesson view={view} /><QrCard view={view} /></div>
      {view.features.closing && <ClosingCard view={view} />}
      <Walk view={view} />
      <div className="grid gap-4 md:grid-cols-2">
        <TermCard view={view} />
        {view.features.sellTickets ? <FinanceCard view={view} /> : <section className={card}><span className={`${label} text-gaucho-red`}>Ingressos da formatura</span>
          <p className="mt-2 text-sm text-black/65">{view.delivery.delivered ? '' : `Os ingressos impressos para o baile de formatura são entregues pelo professor a partir da ${view.group.rules.quotaLesson}ª aula, com o termo assinado.`}</p>
          {view.term !== 'ASSINADO' && view.group.rules.requireTerm && <p className="mt-2 text-sm font-bold">Assine o termo para estar pronto(a) para a entrega.</p>}</section>}
      </div>
      {view.features.graduation && <GraduationCard view={view} />}
      {view.notices.length > 0 && <section className={card}><span className={`${label} text-gaucho-green`}>Avisos da turma</span>
        <ul className="mt-3 space-y-3">{view.notices.map(item => <li key={item.key}><b>{item.title}</b><p className="line-clamp-2 text-sm text-black/65">{preview(item.text)}</p></li>)}</ul></section>}
    </> : <section className={card}><p className="text-sm">Esta matrícula foi cancelada. O histórico de frequência e financeiro continua disponível em <Link href={`/minha-conta/inscricoes/${view.enrollment.id}`} className="font-bold text-gaucho-green">detalhes da matrícula</Link>.</p></section>}
  </article>;
}

function EventsBlock({ board }: { board: Dashboard }) {
  const next = board.upcoming[0];
  return <Block title="Meus ingressos">
    {next ? <section className={`${card} sm:col-span-2`}><span className={`${label} text-gaucho-red`}>Próximo evento</span>
      <h3 className="mt-1 font-display text-2xl font-black">{next.event.title}</h3>
      <p className="mt-1 text-sm text-black/65">{longDate(next.event.date)} · {shortTime(next.event.date)} · {next.event.place}, {next.event.city}</p>
      <p className="mt-2 text-sm"><b>{next.available}</b> de {next.total} ingresso(s) disponível(is) para entrada.</p>
      <Link href="/minha-conta/ingressos" className="mt-4 inline-block rounded-xl bg-gaucho-red px-4 py-2.5 text-sm font-black text-white">Ver QR Codes</Link></section>
      : <section className={card}><p className="text-sm">Seus eventos já aconteceram. O histórico está em <Link href="/minha-conta/ingressos" className="font-bold text-gaucho-green">Meus ingressos</Link>.</p></section>}
  </Block>;
}

function PendingOrder({ order }: { order: Dashboard['pendingOrders'][number] }) {
  return <section role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaucho-gold bg-gaucho-gold/15 p-5">
    <div><span className={`${label} text-gaucho-green`}>Pedido aguardando pagamento</span><p className="font-bold">{order.code} · {order.items.join(', ')} · {brl(order.total)}</p>
      <p className="text-sm text-black/60">Os itens são liberados automaticamente quando a confirmação do pagamento chegar.</p></div>
    <Link href={`/checkout/local/${order.id}`} className="rounded-xl bg-gaucho-green px-4 py-2.5 text-sm font-black text-white">Acompanhar pagamento</Link>
  </section>;
}

function OnlineCourse({ title, image, progress, last, href }: { title: string; image?: string; progress: number; last?: string; href: string }) {
  return <article className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5">
    <div className="relative aspect-[16/7] bg-gaucho-ink">{image && <Image src={image} alt="" fill sizes="(max-width:768px) 90vw, 420px" className="object-cover opacity-80" />}</div>
    <div className="p-5"><h3 className="font-display text-xl font-black">{title}</h3>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="flag-sash h-full" style={{ width: `${progress}%` }} /></div>
      <p className="mt-2 text-xs text-black/55">{progress}% concluído{last && ` · última aula: ${last}`}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Link href={href} className="rounded-xl bg-gaucho-green px-4 py-2.5 text-sm font-black text-white">{progress > 0 || last ? 'Continuar assistindo' : 'Começar o curso'}</Link>
        <Link href="/minha-conta/dispositivos" className="rounded-xl border border-black/15 px-4 py-2.5 text-sm font-black">Dispositivos</Link></div>
    </div>
  </article>;
}

function Greeting({ name, subtitle }: { name: string; subtitle?: string }) {
  return <div><h2 className="font-display text-2xl font-black md:text-3xl">Olá, {name || 'bem-vindo(a)'}!</h2>{subtitle && <p className="mt-2 max-w-2xl text-black/65">{subtitle}</p>}</div>;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="mb-3 font-display text-2xl font-black">{title}</h2><div className="grid gap-4 md:grid-cols-2">{children}</div></section>;
}

function Secondary() {
  return <nav aria-label="Atalhos da conta" className="grid gap-3 sm:grid-cols-2">
    {[['/minha-conta/pedidos', 'Meus pedidos', 'Compras, pagamentos e comprovantes.'], ['/minha-conta/perfil', 'Meus dados', 'Cadastro, endereço e contato.']].map(([href, title, text]) =>
      <Link key={href} href={href} className="group rounded-xl bg-white/70 p-4 ring-1 ring-black/5 transition hover:bg-white"><b>{title}</b><p className="text-sm text-black/55">{text}</p></Link>)}
    <Link href="/minha-conta/inscricoes" className="text-sm font-bold text-gaucho-green sm:col-span-2">Alguém fez sua inscrição? Vincule com o código recebido →</Link>
  </nav>;
}

function EmptyAccount() {
  return <section className="rounded-2xl bg-white p-8 text-center shadow-lg ring-1 ring-black/5"><h2 className="font-display text-2xl font-black">Sua conta está pronta para a próxima experiência</h2>
    <p className="mx-auto mt-2 max-w-lg text-black/60">Cursos presenciais, cursos online e ingressos para os bailes do grupo aparecem aqui assim que a compra for confirmada.</p>
    <Link href="/loja" className="btn-premium mt-6 inline-block rounded-xl bg-gaucho-red px-6 py-3 font-black text-white">Conhecer a loja</Link></section>;
}

function Skeleton() {
  return <div className="grid gap-4" aria-busy="true" aria-label="Carregando sua conta"><div className="h-24 animate-pulse rounded-2xl bg-black/10" /><div className="h-56 animate-pulse rounded-2xl bg-black/10" /><div className="h-40 animate-pulse rounded-2xl bg-black/10" /></div>;
}

function LoadError({ message }: { message: string }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800"><h2 className="font-black">Não foi possível carregar sua conta</h2><p className="mt-1 text-sm">{message} Suas aquisições não foram perdidas.</p>
    <button onClick={() => location.reload()} className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-bold">Tentar novamente</button></div>;
}

// Modo API: cada módulo carrega separado. Uma falha mostra erro no módulo e nunca é tratada como conta sem aquisições.
type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const settle = <T,>(promise: Promise<T>): Promise<Result<T>> => promise.then(value => ({ ok: true as const, value })).catch((caught: unknown) => ({ ok: false as const, error: caught instanceof Error ? caught.message : 'Falha ao carregar.' }));

function ApiDashboard() {
  const { user } = useAuth();
  const [state, setState] = useState<{ orders: Result<CustomerOrder[]>; tickets: Result<Array<Record<string, unknown>>>; enrollments: Result<Array<Record<string, unknown>>>; courses: Result<CourseAccess[]> } | null>(null);
  useEffect(() => {
    void Promise.all([settle(meService.orders().then(r => r.data)), settle(meService.tickets().then(r => r.data)), settle(meService.enrollments().then(r => r.data)), settle(courseAccessService.myCourses())])
      .then(([orders, tickets, enrollments, courses]) => setState({ orders, tickets, enrollments, courses }));
  }, []);
  if (!state) return <Skeleton />;
  const results = Object.values(state);
  if (results.every(item => !item.ok)) return <LoadError message={(results[0] as { error: string }).error} />;
  const list = <T,>(item: Result<T[]>) => item.ok ? item.value : [];
  const enrollments = list(state.enrollments).filter(item => item.status !== 'CANCELADA');
  const pending = list(state.orders).filter(item => ['PENDENTE', 'PROCESSANDO'].includes(String(item.paymentStatus ?? item.status)));
  const empty = results.every(item => item.ok) && !enrollments.length && !list(state.tickets).length && !list(state.courses).length;
  const failed = results.filter(item => !item.ok).length;
  return <div className="grid gap-8">
    <Greeting name={user?.name?.split(/\s+/)[0] ?? ''} />
    {failed > 0 && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-bold text-red-800">Parte das informações não carregou agora. Atualize a página em instantes; nada foi perdido.</p>}
    {pending.map(order => <section key={order.id} role="status" className="rounded-2xl border border-gaucho-gold bg-gaucho-gold/15 p-5"><span className={`${label} text-gaucho-green`}>Pedido aguardando pagamento</span><p className="font-bold">{order.code} · {brl(Number(order.total))}</p><Link href={`/minha-conta/pedidos/${order.id}`} className="mt-2 inline-block text-sm font-black text-gaucho-green">Ver pedido →</Link></section>)}
    {enrollments.length > 0 && <Block title="Meus cursos presenciais">{enrollments.map(item => { const event = item.evento as Record<string, unknown> | undefined; return <section key={String(item.id)} className={card}><span className={`${label} text-gaucho-green`}>{String(item.statusLabel ?? 'Inscrição confirmada')}</span><h3 className="mt-1 font-display text-xl font-black">{String(event?.nome ?? 'Curso presencial')}</h3><p className="text-sm text-black/60">{[event?.local, event?.cidade].filter(Boolean).map(String).join(' • ')}</p><Link href="/minha-conta/inscricoes" className="mt-3 inline-block text-sm font-black text-gaucho-green">Abrir inscrição →</Link></section>; })}</Block>}
    {list(state.courses).length > 0 && <Block title="Meus cursos online">{list(state.courses).map(access => <OnlineCourse key={access.id} title={access.course.title} image={access.course.image} progress={access.progressPercent} href={`/aulas/${access.course.slug}${access.lastLessonId ? `?aula=${access.lastLessonId}` : ''}`} />)}</Block>}
    {list(state.tickets).length > 0 && <Block title="Meus ingressos"><section className={card}><p className="text-sm">Você tem <b>{list(state.tickets).length}</b> ingresso(s).</p><Link href="/minha-conta/ingressos" className="mt-3 inline-block rounded-xl bg-gaucho-red px-4 py-2.5 text-sm font-black text-white">Ver QR Codes</Link></section></Block>}
    {empty && !pending.length && <EmptyAccount />}
    <Secondary />
  </div>;
}
