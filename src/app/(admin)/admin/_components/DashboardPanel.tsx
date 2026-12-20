'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useNow } from './useNow';
import { motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBrazilianRealSign, faChevronLeft, faChevronRight, faCircleCheck, faClipboardCheck, faFileSignature, faGraduationCap, faQrcode, faReceipt, faTicket, faTriangleExclamation, faUserClock, faUserPlus, faUsers, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { brl } from '@/app/_shared/components/local/LocalUi';
import { eventAvailability, orderStatus } from '@/app/_shared/services/local/catalog';
import { isCurrent, lessonsDone, situationLabels, situationOf } from '@/app/_shared/services/local/adminPeople';
import { attendanceCount, currentAcceptance, mayGraduate, profileOf, requestExpiry } from '@/app/_shared/services/local/workflow';
import { canAccessAdminSection, isAdminSectionKey, type AdminSectionKey } from '@/app/_shared/services/local/adminSections';
import { quotaOverdue, termOverdue } from '@/app/_shared/services/local/deadlines';
import { situations, type Capability, type Enrollment, type Group, type LocalData } from '@/app/_shared/services/local/types';
import { Money, ValuesToggle } from './HiddenValues';
import { Delta, Empty as EmptyText, Head, Legend, RevenueChart, Spark, card, dayOf, monthKey, monthLabel, monthShort, running, shift, shortDate, sum, summarize, zone } from './DashboardKit';

// A visão geral mostra sempre o grupo inteiro; cidade e turma ficam para as páginas de cada módulo.
const all = { city: '', groupId: 0 };
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const percent = (part: number, whole: number) => whole ? Math.round((part / whole) * 100) : 0;
const weekday = (value: string) => new Date(value).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', timeZone: zone }).replace(/\./g, '');

// Presença só conta aulas encerradas e chamadas registradas; justificada não pesa como falta.
function presence(group: Group, list: Enrollment[]) {
  const closed = new Set(group.lessons.filter(lesson => lesson.status === 'ENCERRADA').map(lesson => lesson.id));
  let present = 0, marked = 0;
  for (const item of list) for (const [lesson, mark] of Object.entries(item.attendance)) if (closed.has(lesson) && mark.state !== 'JUSTIFICADA') { marked += 1; if (mark.state === 'PRESENTE') present += 1; }
  return { present, marked };
}

export function DashboardPanel({ data, grants }: { data: LocalData; grants: Capability[] }) {
  const today = monthKey(new Date());
  const [month, setMonth] = useState(today);
  const clock = useNow();
  const still = useReducedMotion();
  const can = (grant: Capability) => grants.includes(grant);
  const profile = profileOf(data);
  const canOpen = (section: AdminSectionKey) => profile?.sections === undefined || canAccessAdminSection(profile, section);
  const canFollow = (href: string) => {
    const key = href.slice('/admin/'.length).split('?')[0];
    return key === 'frequencia' ? profile?.sections === undefined || canAccessAdminSection(profile, 'check-in', 'frequencia') : isAdminSectionKey(key) && canOpen(key);
  };
  const showRevenue = can('financeiro') && canOpen('financeiro/resumo');

  const groupIds = new Set(data.groups.map(group => group.id));
  const eventIds = new Set(data.events.map(event => event.id));
  const current = data.groups.filter(isCurrent);
  const active = data.enrollments.filter(item => item.status === 'ATIVA');
  const activeIn = (group: Group) => active.filter(item => item.groupId === group.id);
  const now = summarize(data, all, month, groupIds, eventIds);
  const before = summarize(data, all, shift(month, -1), groupIds, eventIds);
  const cutoff = month === today ? dayOf(new Date()) : now.days.length;
  const vs = `vs. ${monthShort(shift(month, -1))}`;

  const rates = current.map(group => presence(group, activeIn(group)));
  const presentAll = sum(rates.map(rate => rate.present));
  const markedAll = sum(rates.map(rate => rate.marked));
  const joined = data.enrollments.filter(item => monthKey(new Date(item.joinedAt)) === month).length;
  const groupOf = (item: Enrollment) => data.groups.find(group => group.id === item.groupId);

  const todo: Array<{ show: boolean; count: number; icon: IconDefinition; title: string; text: string; href: string }> = [
    { show: can('termos'), count: active.filter(item => groupOf(item)?.rules.requireTerm && !currentAcceptance(data, item)).length, icon: faFileSignature, title: 'Termos sem assinatura', text: 'O aluno fica com a pendência até aceitar a versão atual do termo.', href: '/admin/termos' },
    { show: can('alunos'), count: active.filter(item => { const limit = groupOf(item)?.rules.absenceAlert ?? 0; return limit > 0 && attendanceCount(item, 'FALTA') >= limit; }).length, icon: faUserClock, title: 'Alunos no limite de faltas', text: 'Vale um contato antes que desistam.', href: '/admin/alunos' },
    { show: can('termos'), count: active.filter(item => item.termPlan?.alertTeam && termOverdue(data, item)).length, icon: faTriangleExclamation, title: 'Termos com prazo vencido', text: 'O prazo do aceite passou e o termo segue sem assinatura.', href: '/admin/termos' },
    { show: can('financeiro'), count: active.filter(item => item.quotaPlan?.alertTeam && quotaOverdue(data, item)).length, icon: faTicket, title: 'Ingressos com prazo vencido', text: 'O prazo de pagamento passou com ingressos a pagar.', href: '/admin/solicitacoes-baixa?aba=prazos' },
    { show: can('termos'), count: data.incidents.filter(item => !item.decision && !item.answeredAt).length, icon: faTriangleExclamation, title: 'Ocorrências abertas', text: 'Esperando decisão da equipe.', href: '/admin/ocorrencias' },
    { show: can('financeiro'), count: data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status) && !requestExpiry(item)).length, icon: faTicket, title: 'Ingressos para dar baixa', text: 'Alunos pediram a baixa de ingressos vendidos.', href: '/admin/solicitacoes-baixa?aba=solicitacoes' },
    { show: can('financeiro'), count: data.orders.filter(order => orderStatus(order) === 'PENDENTE').length, icon: faReceipt, title: 'Pedidos aguardando pagamento', text: 'Pix ou cartão ainda sem confirmação.', href: '/admin/financeiro' },
    { show: can('formatura'), count: active.filter(item => { const group = groupOf(item); return group && mayGraduate(group, item) && !item.certificate; }).length, icon: faGraduationCap, title: 'Certificados a emitir', text: 'Alunos aptos à formatura sem certificado.', href: '/admin/formaturas' }
  ].filter(item => item.show && canFollow(item.href));
  const open = todo.filter(item => item.count > 0);

  const kpis = [
    { show: can('financeiro'), label: 'Receita', value: <Money value={now.revenue} />, detail: plural(now.paid.length, 'pedido pago', 'pedidos pagos'), delta: [now.revenue, before.revenue], trend: now.days.map(day => day.total), color: 'var(--accent)', icon: faBrazilianRealSign, tile: 'linear-gradient(135deg, #14913f, #06110b)', href: '/admin/financeiro/resumo' },
    { show: can('financeiro') || can('evento'), label: 'Ingressos vendidos', value: String(now.tickets), detail: <Money value={now.ticketValue} />, delta: [now.tickets, before.tickets], trend: now.days.map(day => day.tickets), color: 'var(--c2)', icon: faTicket, tile: 'linear-gradient(135deg, #f6c545, #d09e12)', dark: true, href: '/admin/eventos' },
    { show: can('alunos') || can('catalogo'), label: 'Inscrições em turmas', value: String(now.signups), detail: <Money value={now.signupValue} />, delta: [now.signups, before.signups], trend: now.days.map(day => day.signups), color: 'var(--c1)', icon: faUserPlus, tile: 'linear-gradient(135deg, #14913f, #005b25)', href: '/admin/alunos' },
    { show: can('alunos'), label: 'Alunos ativos', value: String(active.length), detail: `${plural(current.length, 'turma atual', 'turmas atuais')} · ${joined} novo${joined === 1 ? '' : 's'} no mês`, icon: faUsers, tile: 'linear-gradient(135deg, #e2261d, #9e1010)', href: '/admin/alunos', meter: current.length ? [active.filter(item => current.some(group => group.id === item.groupId)).length, sum(current.map(group => group.capacity))] as const : undefined, meterLabel: 'das vagas das turmas' },
    { show: can('frequencia') || can('alunos'), label: 'Presença média', value: markedAll ? `${percent(presentAll, markedAll)}%` : '—', detail: markedAll ? `${presentAll} de ${markedAll} chamadas nas aulas encerradas` : 'Nenhuma chamada registrada ainda', icon: faClipboardCheck, tile: 'linear-gradient(135deg, #2f3b32, #06110b)', href: '/admin/frequencia', meter: markedAll ? [presentAll, markedAll] as const : undefined, meterLabel: 'de presença' }
  ].filter(item => item.show && canFollow(item.href));

  const created = data.orders.filter(order => monthKey(new Date(order.createdAt)) === month);
  const funnel = { paid: created.filter(order => orderStatus(order) === 'PAGO').length, waiting: created.filter(order => orderStatus(order) === 'PENDENTE').length };
  const lost = created.length - funnel.paid - funnel.waiting;
  const pix = now.paid.filter(order => order.method === 'PIX').length;
  const cardPaid = now.paid.filter(order => order.method === 'CARTAO').length;
  const siteRevenue = sum(now.paid.map(order => order.total));
  const upcoming = data.events.filter(event => event.status === 'PUBLICADO' && Date.parse(event.date) >= clock - 864e5).sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).slice(0, 8);
  const bySituation = situations.map(item => ({ item, count: data.enrollments.filter(entry => situationOf(entry, data.groups.find(group => group.id === entry.groupId)) === item).length }));
  const situationTotal = sum(bySituation.map(entry => entry.count));
  const situationMax = Math.max(1, ...bySituation.map(entry => entry.count));

  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-[var(--muted)]">Números de <b className="capitalize text-[var(--ink)]">{monthLabel(month)}</b>, todas as cidades e turmas.</p>
      <div className="flex flex-wrap items-center gap-2"><ValuesToggle /><nav aria-label="Mês do relatório" className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]">
        <button type="button" onClick={() => setMonth(value => shift(value, -1))} aria-label="Mês anterior" className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faChevronLeft} className="text-xs" /></button>
        <b className="min-w-36 text-center text-sm capitalize">{monthLabel(month)}</b>
        <button type="button" onClick={() => setMonth(value => shift(value, 1))} disabled={month >= today} aria-label="Próximo mês" className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)] disabled:opacity-30"><FontAwesomeIcon icon={faChevronRight} className="text-xs" /></button>
      </nav></div>
    </div>

    <dl className={`cg-dashboard-metrics grid gap-3 sm:grid-cols-2 ${kpis.length >= 5 ? 'lg:grid-cols-3 2xl:grid-cols-5' : 'xl:grid-cols-4'}`}>{kpis.map(item => <motion.div key={item.label} whileHover={still ? undefined : { y: -4 }} transition={{ type: 'spring', stiffness: 320, damping: 24 }} className="group relative flex min-h-[11.5rem] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow)]">
      <div className="flex items-center gap-3"><span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-xl shadow-[0_8px_18px_-8px_rgba(0,0,0,.5)] ${item.dark ? 'text-gaucho-ink' : 'text-white'}`} style={{ background: item.tile }}><FontAwesomeIcon icon={item.icon} /></span><dt className="text-sm font-semibold text-[var(--ink-2)]">{item.label}</dt></div>
      <dd className="mt-4 font-display text-[1.85rem] font-black leading-none tabular-nums">{item.value}</dd>
      <dd className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--muted)]">{item.delta && <Delta now={item.delta[0]} before={item.delta[1]} vs={vs} />}<span>{item.detail}</span></dd>
      {item.trend && <dd className="-mx-5 -mb-5 mt-auto pt-3"><Spark values={running(item.trend.slice(0, cutoff))} length={item.trend.length} color={item.color} /></dd>}
      {item.meter && <dd className="mt-auto pt-4"><Bar parts={[{ value: item.meter[0], color: 'var(--c1)' }]} max={item.meter[1]} label={`${percent(item.meter[0], item.meter[1])}% ${item.meterLabel}`} /><span className="mt-1.5 block text-[11px] text-[var(--muted)]">{percent(item.meter[0], item.meter[1])}% {item.meterLabel}</span></dd>}
      <Link href={appHref(item.href)} aria-label={`${item.label}: abrir`} className="absolute inset-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
    </motion.div>)}</dl>

    <div className="grid gap-4 xl:grid-cols-3">
      {showRevenue && <div className="min-w-0 xl:col-span-2 [&>section]:h-full"><RevenueChart now={now} before={before} month={month} cutoff={cutoff} /></div>}
      {todo.length > 0 && <section className={`${card} flex flex-col xl:h-[27rem] ${showRevenue ? '' : 'xl:col-span-3'}`}>
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-display text-lg font-black">Para resolver</h2>{open.length > 0 && <span className="rounded-full bg-gaucho-red px-2.5 py-0.5 text-xs font-black text-white tabular-nums">{sum(open.map(item => item.count))}</span>}</div>
        {open.length ? <ul className="-mr-2 grid min-h-0 flex-1 content-start gap-2 overflow-y-auto pr-2">{open.map(item => <li key={item.title}><Link href={appHref(item.href)} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3 transition hover:border-gaucho-red/40 hover:bg-[var(--soft)]">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gaucho-red/10 text-gaucho-red"><FontAwesomeIcon icon={item.icon} /></span>
          <span className="min-w-0 flex-1"><b className="block text-sm">{item.title}</b><span className="block text-xs text-[var(--muted)]">{item.text}</span></span>
          <b className="font-display text-xl tabular-nums">{item.count}</b>
        </Link></li>)}</ul>
        : <p className="flex items-center gap-3 rounded-xl bg-gaucho-green/10 p-4 text-sm font-semibold text-gaucho-green"><FontAwesomeIcon icon={faCircleCheck} className="text-lg" aria-hidden="true" />Tudo em dia. Nenhuma pendência agora.</p>}
        {open.length > 0 && open.length < todo.length && <p className="mt-3 flex items-start gap-2 text-xs text-[var(--muted)]"><FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 text-gaucho-green" aria-hidden="true" />Em dia: {todo.filter(item => !item.count).map(item => item.title.toLowerCase()).join(', ')}.</p>}
      </section>}
    </div>

    <div className="grid gap-4 xl:grid-cols-3">
      {can('catalogo') && canOpen('turmas') && <section className={`${card} flex min-w-0 flex-col xl:h-[24rem] ${(can('financeiro') && canOpen('financeiro')) ? 'xl:col-span-2' : 'xl:col-span-3'}`}>
        <Head title="Turmas em andamento" href={appHref('/admin/turmas')} link="Gerenciar turmas" />
        {current.length ? <div className="-mx-5 min-h-0 flex-1 overflow-auto sm:-mx-6"><table aria-label="Turmas em andamento" className="cg-mobile-table w-full min-w-[46rem] text-sm">
          <thead className="sticky top-0 z-[1] bg-[var(--surface)] text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2.5 pl-5 sm:pl-6">Turma</th><th className="px-3">Alunos</th><th className="px-3">Presença</th><th className="px-3">Aulas</th><th className="px-3">Termos</th><th className="pr-5 sm:pr-6">Próxima aula</th></tr></thead>
          <tbody className="divide-y divide-[var(--line)]">{current.map((group, index) => { const list = activeIn(group); const rate = rates[index]; const signed = list.filter(item => currentAcceptance(data, item)).length; const next = group.lessons.filter(lesson => lesson.status !== 'ENCERRADA').sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0]; const done = lessonsDone(group); return <tr key={group.id} className="align-middle">
            <td data-label="Turma" className="py-3.5 pl-5 sm:pl-6"><Link href={appHref('/admin/turmas')} className="font-bold hover:underline">{group.title}</Link><span className="block text-xs text-[var(--muted)]">{group.city}{group.details?.teacher ? ` · ${group.details.teacher}` : ''}</span></td>
            <td data-label="Alunos" className="w-36 px-3"><Cell value={`${list.length}/${group.capacity}`} part={list.length} whole={group.capacity} /></td>
            <td data-label="Presença" className="w-36 px-3">{rate.marked ? <Cell value={`${percent(rate.present, rate.marked)}%`} part={rate.present} whole={rate.marked} /> : <span className="text-xs text-[var(--muted)]">Sem chamadas</span>}</td>
            <td data-label="Aulas" className="w-32 px-3"><Cell value={`${done}/${group.lessons.length}`} part={done} whole={group.lessons.length} /></td>
            <td data-label="Termos" className="px-3 tabular-nums">{list.length ? <span className={signed === list.length ? 'font-bold text-gaucho-green' : 'font-bold'}>{signed}/{list.length}</span> : <span className="text-xs text-[var(--muted)]">—</span>}</td>
            <td data-label="Próxima aula" className="pr-5 text-xs sm:pr-6">{next ? <><b className="block text-sm capitalize">{weekday(next.date)}</b><span className="text-[var(--muted)]">{next.status === 'ABERTA' ? 'Chamada aberta' : `Aula ${group.lessons.indexOf(next) + 1}`}</span></> : <span className="text-[var(--muted)]">Todas encerradas</span>}</td>
          </tr>; })}</tbody>
        </table></div> : <Empty text="Nenhuma turma acontecendo agora." />}
      </section>}

      {can('financeiro') && canOpen('financeiro') && <section className={`${card} flex flex-col xl:h-[24rem]`}>
        <Head title="Pedidos do site" href={appHref('/admin/financeiro')} link="Ver pedidos" />
        {created.length || now.paid.length ? <>
          <p className="text-sm text-[var(--muted)]"><b className="font-display text-3xl font-black text-[var(--ink)]">{percent(funnel.paid, created.length)}%</b> dos pedidos de <span className="capitalize">{monthShort(month)}</span> foram pagos</p>
          <Bar parts={[{ value: funnel.paid, color: 'var(--c1)' }, { value: funnel.waiting, color: 'var(--c2)' }, { value: lost, color: 'var(--c3)' }]} max={created.length} label={`${funnel.paid} pagos, ${funnel.waiting} aguardando e ${lost} não concluídos de ${created.length} pedidos`} />
          <div className="mt-3"><Legend items={[{ label: 'Pagos', color: 'var(--c1)', value: String(funnel.paid) }, { label: 'Aguardando', color: 'var(--c2)', value: String(funnel.waiting) }, { label: 'Não concluídos', color: 'var(--c3)', value: String(lost) }]} /></div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-4 text-sm">
            <div><dt className="text-xs text-[var(--muted)]">Valor médio</dt><dd className="font-display text-xl font-black tabular-nums"><Money value={now.paid.length ? siteRevenue / now.paid.length : 0} /></dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Pagamento</dt><dd className="mt-1 grid gap-1 text-xs"><span className="flex justify-between"><span>Pix</span><b className="tabular-nums">{percent(pix, now.paid.length)}%</b></span><span className="flex justify-between"><span>Cartão</span><b className="tabular-nums">{percent(cardPaid, now.paid.length)}%</b></span></dd></div>
          </dl>
        </> : <Empty text={`Nenhum pedido em ${monthLabel(month)}.`} />}
      </section>}
    </div>

    <div className="grid gap-4 xl:grid-cols-3">
      {(can('catalogo') || can('evento')) && canOpen('eventos') && <section className={`${card} flex min-w-0 flex-col xl:h-[24rem] ${(can('alunos') && canOpen('alunos')) ? 'xl:col-span-2' : 'xl:col-span-3'}`}>
        <Head title="Próximos bailes" href={appHref('/admin/eventos')} link="Gerenciar eventos" />
        {upcoming.length ? <>
          <Legend items={[{ label: 'Pagos', color: 'var(--c1)' }, { label: 'Reservados ou entregues a alunos', color: 'var(--c2)' }, { label: 'Livres', color: 'var(--track)' }]} />
          <ul className="-mx-1 mt-3 flex min-h-0 flex-1 snap-x gap-3 overflow-x-auto px-1 pb-2">{upcoming.map(event => { const tickets = data.tickets.filter(ticket => ticket.eventId === event.id); const sold = tickets.filter(ticket => ticket.finance === 'PAGO').length; const taken = event.capacity - eventAvailability(data, event); const held = Math.max(0, taken - sold); const used = tickets.filter(ticket => ticket.access === 'UTILIZADO').length; const date = new Date(event.date); return <li key={event.id} className="flex w-[17rem] shrink-0 snap-start flex-col rounded-xl border border-[var(--line)] bg-[var(--soft)] p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[image:var(--grad)] leading-none text-white"><b className="font-display text-lg">{date.toLocaleDateString('pt-BR', { day: '2-digit', timeZone: zone })}</b><span className="mt-0.5 text-[10px] font-bold uppercase opacity-80">{date.toLocaleDateString('pt-BR', { month: 'short', timeZone: zone }).replace('.', '')}</span></span>
              <div className="min-w-0 flex-1"><b className="block truncate">{event.title}</b><span className="text-xs text-[var(--muted)]">{event.city} · {shortDate(event.date)} · {brl(event.price)}</span></div>
            </div>
            <div className="mt-4 flex items-baseline justify-between text-xs"><span className="text-[var(--muted)]">Ocupação</span><b className="tabular-nums">{taken}/{event.capacity} · {percent(taken, event.capacity)}%</b></div>
            <Bar parts={[{ value: sold, color: 'var(--c1)' }, { value: held, color: 'var(--c2)' }]} max={event.capacity} label={`${sold} pagos e ${held} reservados de ${event.capacity} ingressos`} />
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <Stat label="Pagos" value={String(sold)} /><Stat label="Receita" value={<Money value={sum(tickets.filter(ticket => ticket.finance === 'PAGO').map(ticket => ticket.price))} />} /><Stat label="Check-in" value={String(used)} icon={faQrcode} />
            </dl>
          </li>; })}</ul>
        </> : <Empty text="Nenhum baile publicado com data futura." />}
      </section>}

      {can('alunos') && canOpen('alunos') && <section className={`${card} flex flex-col xl:h-[24rem]`}>
        <Head title="Alunos por situação" href={appHref('/admin/alunos')} link="Ver alunos" />
        {situationTotal ? <>
          <p className="mb-3 text-sm text-[var(--muted)]"><b className="font-display text-3xl font-black text-[var(--ink)]">{situationTotal}</b> {situationTotal === 1 ? 'aluno cadastrado' : 'alunos cadastrados'}</p>
          <ul className="grid min-h-0 flex-1 content-between gap-2">{bySituation.map(({ item, count }) => <li key={item} className="text-sm">
            <div className="flex justify-between gap-3"><span className="text-[var(--ink-2)]">{situationLabels[item]}</span><span className="tabular-nums"><b>{count}</b> <span className="text-xs text-[var(--muted)]">{percent(count, situationTotal)}%</span></span></div>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--track)]">{count > 0 && <span className="block h-full rounded-full" style={{ width: `${(count / situationMax) * 100}%`, background: item === 'DESISTENTE' ? 'var(--c3)' : item === 'ACOMPANHAMENTO' ? 'var(--c2)' : 'var(--c1)' }} />}</span>
          </li>)}</ul>
        </> : <Empty text="Nenhum aluno matriculado ainda." />}
      </section>}
    </div>
  </div>;
}

function Empty({ text }: { text: string }) {
  return <div className="flex min-h-[8rem] flex-1 [&>p]:flex [&>p]:flex-1 [&>p]:items-center [&>p]:justify-center"><EmptyText text={text} /></div>;
}

function Bar({ parts, max, label }: { parts: { value: number; color: string }[]; max: number; label: string }) {
  return <span role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={sum(parts.map(part => part.value))} aria-label={label} className="mt-2 flex h-2 gap-[2px] overflow-hidden rounded-full bg-[var(--track)]">{parts.filter(part => part.value > 0).map((part, index) => <span key={index} className="block h-full min-w-1.5 last:rounded-r-full" style={{ width: `${max ? Math.min(100, (part.value / max) * 100) : 0}%`, background: part.color }} />)}</span>;
}

function Cell({ value, part, whole }: { value: string; part: number; whole: number }) {
  return <div><b className="tabular-nums">{value}</b><span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--track)]">{part > 0 && <span className="block h-full rounded-full" style={{ width: `${whole ? Math.min(100, (part / whole) * 100) : 0}%`, background: 'var(--c1)' }} />}</span></div>;
}

function Stat({ label, value, icon }: { label: string; value: ReactNode; icon?: IconDefinition }) {
  return <div className="rounded-lg bg-[var(--soft)] px-2 py-2"><dt className="flex items-center justify-center gap-1 text-[var(--muted)]">{icon && <FontAwesomeIcon icon={icon} className="text-[10px]" aria-hidden="true" />}{label}</dt><dd className="mt-0.5 truncate font-bold tabular-nums">{value}</dd></div>;
}
