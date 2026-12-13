'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Hidden, useValuesHidden } from './HiddenValues';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowTrendDown, faArrowTrendUp } from '@fortawesome/free-solid-svg-icons';
import { brl } from '@/app/_shared/components/local/LocalUi';
import type { LocalData } from '@/app/_shared/services/local/types';


export type Day = { day: number; signups: number; tickets: number; signup: number; ticket: number; other: number; total: number };
export type Scope = { city: string; groupId: number };
export const zone = 'America/Sao_Paulo';
export const monthKey = (date: Date) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit' }).format(date);
export const dayOf = (date: Date) => Number(new Intl.DateTimeFormat('en-US', { timeZone: zone, day: 'numeric' }).format(date));
export const monthLabel = (key: string) => { const [y, m] = key.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
export const monthShort = (key: string) => { const [y, m] = key.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''); };
export const shift = (key: string, delta: number) => { const [y, m] = key.split('-').map(Number); const date = new Date(y, m - 1 + delta, 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; };
export const daysIn = (key: string) => { const [y, m] = key.split('-').map(Number); return new Date(y, m, 0).getDate(); };
export const shortDate = (value: string) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: zone });
export const nice = (max: number) => { if (max <= 0) return 100; const step = 10 ** Math.floor(Math.log10(max)); return Math.ceil(max / step) * step; };
export const tickLabel = (value: number) => value >= 1000 ? `${(value / 1000).toLocaleString('pt-BR')} mil` : brl(value).replace(',00', '');
export const sum = (list: number[]) => list.reduce((total, value) => total + value, 0);
export const running = (list: number[]) => { let acc = 0; return list.map(value => (acc += value)); };
export const card = 'cg-dashboard-card min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6';
export const series = [{ key: 'signup', label: 'Inscrições', color: 'var(--c1)' }, { key: 'ticket', label: 'Ingressos', color: 'var(--c2)' }, { key: 'other', label: 'Loja e cursos', color: 'var(--c3)' }] as const;

// Vendas do mês: pedidos pagos do site + cotas de ingressos quitadas pelos alunos, dia a dia.
export function summarize(data: LocalData, scope: Scope, month: string, groupIds: Set<number>, eventIds: Set<number>) {
  const days: Day[] = Array.from({ length: daysIn(month) }, (_, index) => ({ day: index + 1, signups: 0, tickets: 0, signup: 0, ticket: 0, other: 0, total: 0 }));
  const paid = data.orders.filter(order => order.status === 'PAGO' && order.paidAt && monthKey(new Date(order.paidAt)) === month);
  for (const order of paid) {
    const slot = days[dayOf(new Date(order.paidAt!)) - 1];
    for (const item of order.items) {
      if (item.itemType === 'DANCE') { if (scope.groupId && item.eventId !== scope.groupId) continue; slot.signups += order.participants?.length ?? item.quantity; slot.signup += item.total; }
      else if (item.itemType === 'EVENT') { if (scope.city && !eventIds.has(item.eventId ?? -1)) continue; slot.tickets += item.quantity; slot.ticket += item.total; }
      else slot.other += item.total;
      slot.total += item.total;
    }
  }
  for (const request of data.quotaRequests.filter(item => item.status === 'PAGA' && item.paidAt && monthKey(new Date(item.paidAt)) === month)) {
    const enrollment = data.enrollments.find(item => item.id === request.enrollmentId);
    if (enrollment && !groupIds.has(enrollment.groupId)) continue;
    const slot = days[dayOf(new Date(request.paidAt!)) - 1];
    slot.tickets += request.codes.length; slot.ticket += request.total; slot.total += request.total;
  }
  const total = (key: keyof Day) => sum(days.map(day => day[key]));
  return { days, paid, signups: total('signups'), signupValue: total('signup'), tickets: total('tickets'), ticketValue: total('ticket'), other: total('other'), revenue: total('total') };
}


export function Head({ title, href, link }: { title: string; href: string; link: string }) {
  return <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><h2 className="font-display text-lg font-black">{title}</h2><Link href={href} className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent)] hover:underline">{link} →</Link></div>;
}

export function Legend({ items }: { items: { label: string; color: string; value?: ReactNode }[] }) {
  return <ul className="mb-1 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--ink-2)]">{items.map(item => <li key={item.label} className="flex items-center gap-1.5"><i aria-hidden="true" className="size-2.5 rounded-[3px] border border-[var(--line)]" style={{ background: item.color }} />{item.label}{item.value && <b className="tabular-nums text-[var(--ink)]">{item.value}</b>}</li>)}</ul>;
}

export function Delta({ now, before, vs }: { now: number; before: number; vs: string }) {
  if (!now && !before) return null;
  if (!before) return <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-[var(--ink-2)]">novo {vs}</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${up ? 'bg-gaucho-green/10 text-gaucho-green' : 'bg-gaucho-red/10 text-gaucho-red'}`}><FontAwesomeIcon icon={up ? faArrowTrendUp : faArrowTrendDown} className="text-[10px]" aria-hidden="true" /><span className="sr-only">{up ? 'Alta de' : 'Queda de'}</span>{Math.abs(pct)}% {vs}</span>;
}

// Linha acumulada do mês no card: mostra o ritmo, sem eixo. O número grande ao lado é o valor exato.
export function Spark({ values, length, color }: { values: number[]; length: number; color: string }) {
  const top = Math.max(1, ...values);
  if (values.length < 2 || !values[values.length - 1]) return <span className="block h-12" aria-hidden="true" />;
  const x = (index: number) => (index / Math.max(1, length - 1)) * 100;
  const y = (value: number) => 46 - (value / top) * 40;
  const line = values.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)},${y(value).toFixed(2)}`).join(' ');
  return <svg viewBox="0 0 100 48" preserveAspectRatio="none" className="block h-12 w-full" aria-hidden="true"><path d={`${line} L${x(values.length - 1).toFixed(2)},48 L0,48 Z`} fill={color} opacity={0.14} /><path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
}

export function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">{text}</p>;
}

export type Summary = ReturnType<typeof summarize>;

// Dois modos do mesmo dado: barras empilhadas por tipo de venda (dia a dia) ou linha acumulada contra o mês anterior.
export function RevenueChart({ now, before, month, cutoff }: { now: Summary; before: Summary; month: string; cutoff: number }) {
  const [mode, setMode] = useState<'daily' | 'running' | 'table'>('daily');
  const [hover, setHover] = useState<number | null>(null);
  const days = now.days;
  const n = days.length;
  const thisRun = running(days.map(day => day.total)).slice(0, cutoff);
  const lastRun = running(before.days.map(day => day.total));
  const top = mode === 'daily' ? nice(Math.max(...days.map(day => day.total))) : nice(Math.max(thisRun[thisRun.length - 1] ?? 0, lastRun[lastRun.length - 1] ?? 0));
  const x = (index: number) => ((index + 0.5) / n) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const path = (list: number[]) => list.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)},${y(value).toFixed(2)}`).join(' ');
  const active = hover === null ? null : days[hover];
  const align = hover === null ? '' : hover < n * 0.2 ? 'translate-x-[-12px]' : hover > n * 0.8 ? '-translate-x-[calc(100%-12px)]' : '-translate-x-1/2';
  const month1 = monthShort(month);
  const month0 = monthShort(shift(month, -1));
  const diff = now.revenue - before.revenue;
  const empty = now.revenue === 0 && (mode === 'daily' || before.revenue === 0);
  const hidden = useValuesHidden();
  const money = (amount: number) => <Hidden hidden={hidden}>{brl(amount)}</Hidden>;
  const tabs = [['daily', 'Por dia'], ['running', 'Acumulado'], ['table', 'Tabela']] as const;

  return <section className={card}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-lg font-black">Receita</h2><p className="text-sm text-[var(--muted)]"><b className="font-display text-2xl font-black tabular-nums text-[var(--ink)]">{money(now.revenue)}</b> em <span className="capitalize">{monthLabel(month)}</span>{before.revenue > 0 && <> · {diff >= 0 ? '+' : '−'}{money(Math.abs(diff))} vs. {month0}</>}</p></div>
      <div role="group" aria-label="Visualização da receita" className="flex rounded-xl border border-[var(--line)] bg-[var(--soft)] p-1 text-sm font-bold">{tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => { setMode(key); setHover(null); }} className={`rounded-lg px-3 py-1.5 transition ${mode === key ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}>{label}</button>)}</div>
    </div>

    {mode === 'table' ? <div className="max-h-80 overflow-auto"><table className="w-full text-sm"><thead className="sticky top-0 bg-[var(--surface)] text-left text-xs uppercase tracking-wider text-[var(--muted)]"><tr><th className="py-2">Dia</th><th className="text-right">Inscrições</th><th className="text-right">Ingressos</th><th className="text-right">Loja e cursos</th><th className="text-right">Receita</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{days.filter(day => day.total > 0).map(day => <tr key={day.day}><td className="py-2">{String(day.day).padStart(2, '0')}</td><td className="text-right tabular-nums">{day.signups} · {money(day.signup)}</td><td className="text-right tabular-nums">{day.tickets} · {money(day.ticket)}</td><td className="text-right tabular-nums">{money(day.other)}</td><td className="text-right font-bold tabular-nums">{money(day.total)}</td></tr>)}</tbody>
      {now.revenue > 0 && <tfoot className="border-t-2 border-[var(--line)] font-bold"><tr><td className="py-2">Total</td><td className="text-right tabular-nums">{now.signups} · {money(now.signupValue)}</td><td className="text-right tabular-nums">{now.tickets} · {money(now.ticketValue)}</td><td className="text-right tabular-nums">{money(now.other)}</td><td className="text-right tabular-nums">{money(now.revenue)}</td></tr></tfoot>}</table>
      {now.revenue === 0 && <p className="py-4 text-sm text-[var(--muted)]">Nenhuma venda paga neste mês.</p>}</div>
    : <>
      {mode === 'daily'
        ? <Legend items={series.map(item => ({ label: item.label, color: item.color, value: money(item.key === 'signup' ? now.signupValue : item.key === 'ticket' ? now.ticketValue : now.other) }))} />
        : <ul className="mb-1 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--ink-2)]"><li className="flex items-center gap-1.5"><i aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: 'var(--c1)' }} /><span className="capitalize">{month1}</span><b className="tabular-nums text-[var(--ink)]">{money(now.revenue)}</b></li><li className="flex items-center gap-1.5"><i aria-hidden="true" className="w-4 border-t-2 border-dashed border-[var(--muted)]" /><span className="capitalize">{month0}</span><b className="tabular-nums text-[var(--ink)]">{money(before.revenue)}</b></li></ul>}
      <div className="relative mt-4">
        <div className="cg-chart relative ml-14 h-60" onMouseLeave={() => setHover(null)}>
          {[0, top / 2, top].map(tick => <div key={tick} className="absolute inset-x-0 border-t border-[var(--line)]" style={{ bottom: `${(tick / top) * 100}%` }}><span className="absolute -left-14 w-12 -translate-y-1/2 text-right text-[11px] tabular-nums text-[var(--muted)]"><Hidden hidden={hidden}>{tickLabel(tick)}</Hidden></span></div>)}
          {mode === 'running' && <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <path d={path(lastRun.slice(0, n))} fill="none" stroke="var(--muted)" strokeWidth={2} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" opacity={0.7} />
            {thisRun.length > 0 && <path d={`${path(thisRun)} L${x(thisRun.length - 1).toFixed(2)},100 L${x(0).toFixed(2)},100 Z`} fill="var(--c1)" opacity={0.1} />}
            <path d={path(thisRun)} fill="none" stroke="var(--c1)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>}
          {mode === 'running' && hover !== null && <>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-[var(--muted)] opacity-40" style={{ left: `${x(hover)}%` }} />
            {hover < lastRun.length && <Dot left={x(hover)} bottom={100 - y(lastRun[hover])} color="var(--muted)" />}
            {hover < thisRun.length && <Dot left={x(hover)} bottom={100 - y(thisRun[hover])} color="var(--c1)" />}
          </>}
          <div className="absolute inset-0 flex items-end">{days.map((day, index) => <button key={day.day} type="button" onMouseEnter={() => setHover(index)} onFocus={() => setHover(index)} onBlur={() => setHover(null)} aria-label={hidden ? `Dia ${day.day}: valores ocultos` : mode === 'daily' ? `Dia ${day.day}: ${brl(day.total)}; inscrições ${brl(day.signup)}, ingressos ${brl(day.ticket)}, loja e cursos ${brl(day.other)}` : `Até o dia ${day.day}: ${index < thisRun.length ? brl(thisRun[index]) : 'sem dados'} em ${month1}, ${brl(lastRun[index] ?? 0)} em ${month0}`} className="relative flex h-full flex-1 items-end justify-center rounded outline-none focus-visible:bg-[var(--soft)]">
            {mode === 'daily' && day.total > 0 && <span className="flex w-[min(22px,62%)] flex-col-reverse gap-[2px] transition-opacity" style={{ height: `${(day.total / top) * 100}%`, opacity: hover === null || hover === index ? 1 : 0.4 }}>{series.filter(item => day[item.key] > 0).map((item, at, list) => <span key={item.key} className={`block min-h-[2px] ${at === list.length - 1 ? 'rounded-t-[4px]' : ''}`} style={{ flex: `${day[item.key]} 1 0`, background: item.color }} />)}</span>}
          </button>)}</div>
          {active && hover !== null && (mode === 'daily' ? active.total > 0 : true) && <div role="tooltip" className={`pointer-events-none absolute z-10 w-52 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs shadow-[var(--shadow)] ${align}`} style={{ left: `${x(hover)}%`, bottom: `calc(${Math.min(80, mode === 'daily' ? (active.total / top) * 100 : 100 - y(Math.max(thisRun[hover] ?? 0, lastRun[hover] ?? 0)))}% + 14px)` }}>
            <b className="mb-1.5 block text-[var(--ink)]">{mode === 'daily' ? `${String(active.day).padStart(2, '0')} de ${month1}` : `Até ${String(active.day).padStart(2, '0')} de ${month1}`}</b>
            {mode === 'daily' ? <>
              {series.map(item => <Row key={item.key} color={item.color} label={item.key === 'signup' ? `Inscrições (${active.signups})` : item.key === 'ticket' ? `Ingressos (${active.tickets})` : item.label} value={money(active[item.key])} />)}
              <span className="mt-1.5 flex justify-between border-t border-[var(--line)] pt-1.5"><span className="text-[var(--muted)]">Total do dia</span><b className="tabular-nums">{money(active.total)}</b></span>
            </> : <>
              <Row color="var(--c1)" label={month1} value={hover < thisRun.length ? money(thisRun[hover]) : '—'} />
              <Row color="var(--muted)" label={month0} value={money(lastRun[Math.min(hover, lastRun.length - 1)] ?? 0)} />
              {hover < thisRun.length && <span className="mt-1.5 flex justify-between border-t border-[var(--line)] pt-1.5"><span className="text-[var(--muted)]">Diferença</span><b className="tabular-nums">{thisRun[hover] - (lastRun[Math.min(hover, lastRun.length - 1)] ?? 0) >= 0 ? '+' : '−'}{money(Math.abs(thisRun[hover] - (lastRun[Math.min(hover, lastRun.length - 1)] ?? 0)))}</b></span>}
            </>}
          </div>}
          {empty && <p className="absolute inset-x-0 top-1/3 text-center text-sm text-[var(--muted)]">Nenhuma venda paga neste mês.</p>}
        </div>
        <div className="ml-14 mt-2 flex text-[11px] tabular-nums text-[var(--muted)]">{days.map(day => <span key={day.day} className="flex-1 text-center">{day.day === 1 || day.day % 5 === 0 ? day.day : ''}</span>)}</div>
      </div>
    </>}
  </section>;
}

function Dot({ left, bottom, color }: { left: number; bottom: number; color: string }) {
  return <span aria-hidden="true" className="pointer-events-none absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-[var(--surface)]" style={{ left: `${left}%`, bottom: `${bottom}%`, background: color }} />;
}

function Row({ color, label, value }: { color: string; label: string; value: ReactNode }) {
  return <span className="flex items-center justify-between gap-3"><span className="flex items-center gap-1.5 capitalize text-[var(--muted)]"><i aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: color }} />{label}</span><b className="tabular-nums text-[var(--ink)]">{value}</b></span>;
}
