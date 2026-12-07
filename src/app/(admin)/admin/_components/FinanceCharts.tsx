'use client';

import { useId, useState } from 'react';
import { brl } from '@/app/_shared/components/local/LocalUi';
import type { FinancePoint } from '@/app/_shared/services/local/financeReporting';
import { card, nice, tickLabel } from './DashboardKit';

export function FinanceCharts({ points, previous }: { points: FinancePoint[]; previous: FinancePoint[] }) {
  const [selected, setSelected] = useState(0);
  const title = useId();
  const cashTitle = useId();
  const active = points[Math.min(selected, points.length - 1)];
  const width = 680, height = 220, left = 60, right = 16, top = 12, bottom = 30;
  const max = nice(Math.max(1, ...points.map(point => point.cumulative), ...previous.map(point => point.cumulative)));
  const x = (index: number) => left + (index / Math.max(1, points.length - 1)) * (width - left - right);
  const y = (value: number, ceiling = max) => height - bottom - value / ceiling * (height - top - bottom);
  const path = (values: number[]) => values.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)},${y(value).toFixed(2)}`).join(' ');
  const previousValues = points.map((_, index) => previous[Math.min(index, previous.length - 1)]?.cumulative ?? 0);
  const cashMax = nice(Math.max(1, ...points.flatMap(point => [point.income, point.expense])));
  const ticks = (ceiling: number) => [0, ceiling / 2, ceiling].map(value => <g key={value}><line x1={left} x2={width - right} y1={y(value, ceiling)} y2={y(value, ceiling)} stroke="var(--line)" /><text x={left - 8} y={y(value, ceiling) + 4} textAnchor="end" fill="var(--muted)" fontSize="11">{tickLabel(value)}</text></g>);
  const labels = points.map((point, index) => (index === 0 || index === points.length - 1 || index % Math.max(1, Math.ceil(points.length / 6)) === 0) && <text key={point.start} x={x(index)} y={height - 8} textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'} fill="var(--muted)" fontSize="11">{point.label}</text>);
  return <div className="grid gap-4 xl:grid-cols-2">
    <section className={`${card} min-w-0`}><h2 id={title} className="font-display text-lg font-black">Crescimento das vendas</h2><p className="mt-1 text-xs text-[var(--muted)]">Acumulado de vendas confirmadas · comparação com o período anterior equivalente.</p>
      <svg role="img" aria-labelledby={title} viewBox={`0 0 ${width} ${height}`} className="mt-5 w-full"><title>Vendas acumuladas: {brl(points.at(-1)?.cumulative ?? 0)}. Período anterior: {brl(previousValues.at(-1) ?? 0)}.</title>{ticks(max)}<path d={path(previousValues)} fill="none" stroke="var(--muted)" strokeDasharray="5 5" strokeWidth="2" /><path d={path(points.map(point => point.cumulative))} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />{points.map((point, index) => <circle key={point.start} cx={x(index)} cy={y(point.cumulative)} r={points.length === 1 ? 5 : 2.5} fill="var(--accent)" />)}{labels}</svg>
      <p className="flex flex-wrap gap-4 text-xs text-[var(--muted)]"><span className="font-bold text-[var(--accent)]">Linha contínua: atual</span><span>Linha tracejada: anterior</span></p>
    </section>
    <section className={`${card} min-w-0`}><h2 id={cashTitle} className="font-display text-lg font-black">Entradas e saídas</h2><p className="mt-1 text-xs text-[var(--muted)]">Recebimentos, despesas e estornos no período.</p>
      <svg role="img" aria-labelledby={cashTitle} viewBox={`0 0 ${width} ${height}`} className="mt-5 w-full">{ticks(cashMax)}{points.map((point, index) => { const step = (width - left - right) / points.length, center = left + step * (index + .5), bar = Math.max(1, Math.min(16, step * .32)); return <g key={point.start}><title>{point.label}: entradas {brl(point.income)}, saídas {brl(point.expense)}</title><rect x={center - bar} y={y(point.income, cashMax)} width={bar} height={height - bottom - y(point.income, cashMax)} fill="var(--c1)" rx="2" /><rect x={center + 1} y={y(point.expense, cashMax)} width={bar} height={height - bottom - y(point.expense, cashMax)} fill="var(--c3)" rx="2" /></g>; })}{labels}</svg>
      <p className="flex flex-wrap gap-4 text-xs"><span className="font-bold text-[var(--c1)]">Entradas</span><span className="font-bold text-[var(--c3)]">Saídas</span></p>
    </section>
    <details className={`${card} min-w-0 xl:col-span-2`}><summary className="cursor-pointer font-bold">Consultar os valores dos gráficos</summary><label className="mt-4 grid gap-1.5 text-sm font-semibold">Intervalo do gráfico<select className="min-h-11 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3" value={Math.min(selected, points.length - 1)} onChange={event => setSelected(Number(event.target.value))}>{points.map((point, index) => <option key={point.start} value={index}>{point.start} a {point.end}</option>)}</select></label>{active && <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{[['Vendas', active.sales], ['Entradas', active.income], ['Saídas', active.expense], ['Vendas acumuladas', active.cumulative]].map(([label, value]) => <div key={label}><dt className="text-[var(--muted)]">{label}</dt><dd className="font-bold tabular-nums">{brl(Number(value))}</dd></div>)}</dl>}</details>
  </div>;
}
