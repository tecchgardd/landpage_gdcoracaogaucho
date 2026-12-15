'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Feedback, primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { financialStatement, financeDay, financeRange, financeReceivable, financeSegments, financeSeries, financeTotals, selectFinanceLines, type FinanceFilter, type FinancePeriod } from '@/app/_shared/services/local/financeReporting';
import type { LocalData } from '@/app/_shared/services/local/types';
import { canAccessAdminSection } from '@/app/_shared/services/local/adminSections';
import { profileOf } from '@/app/_shared/services/local/workflow';
import { card, Delta } from './DashboardKit';
import { FinanceFilters } from './FinanceFilters';
import { FinanceCharts } from './FinanceCharts';
import { Money, ValuesToggle } from './HiddenValues';

export function FinanceSummaryPanel({ data }: { data: LocalData }) {
  const [period, setPeriod] = useState<FinancePeriod>('DIAS90');
  const [filter, setFilter] = useState<FinanceFilter>({});
  const [custom, setCustom] = useState({ start: financeDay(), end: financeDay() });
  const statement = useMemo(() => financialStatement(data), [data]);
  const now = new Date();
  const range = financeRange(period, now, custom);
  const controls = <FinanceFilters {...{ data, filter, period, custom }} onFilter={setFilter} onPeriod={setPeriod} onCustom={setCustom} />;
  if (!range) return <div className="grid gap-4">{controls}<Feedback error="Escolha um período válido, com a data inicial antes da final e até hoje." /></div>;
  const lines = selectFinanceLines(statement.lines, range, filter);
  const previous = selectFinanceLines(statement.lines, range.previous, filter);
  const totals = financeTotals(lines);
  const profile = profileOf(data);
  const due = financeReceivable(data, filter, now);
  const activities = Object.entries(financeSegments).filter(([key]) => !filter.segment || key === filter.segment).map(([key, label]) => ({ key, label, ...financeTotals(lines.filter(line => line.segment === key)) }));
  return <div className="grid gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-2xl text-sm text-[var(--muted)]">Acompanhe vendas confirmadas, despesas e o saldo de caixa. Datas no horário de Brasília.</p><div className="flex flex-wrap gap-2"><ValuesToggle />{canAccessAdminSection(profile, 'financeiro/lancamentos') && <Link href={appHref('/admin/financeiro/lancamentos')} className={primary}>Lançar despesa ou receita</Link>}{canAccessAdminSection(profile, 'financeiro') && <Link href={appHref('/admin/financeiro')} className={secondary}>Pedidos e pagamentos</Link>}{canAccessAdminSection(profile, 'solicitacoes-baixa') && <Link href={appHref('/admin/solicitacoes-baixa')} className={secondary}>Baixas de ingressos</Link>}</div></div>
    {controls}
    <section aria-label="Vendas confirmadas por período" className="grid grid-cols-2 gap-3 xl:grid-cols-4">{([['HOJE', 'Vendido hoje'], ['SEMANA', 'Vendido na semana'], ['MES', 'Vendido no mês'], ['ANO', 'Vendido no ano']] as const).map(([key, label]) => {
      const window = financeRange(key, now)!;
      const value = financeTotals(selectFinanceLines(statement.lines, window, filter));
      const before = financeTotals(selectFinanceLines(statement.lines, window.previous, filter));
      return <div key={key} className={`${card} min-w-0 !p-4`}><h2 className="text-sm font-semibold text-[var(--muted)]">{label}</h2><p className="mt-3 break-words font-display text-xl font-black tabular-nums sm:text-2xl"><Money value={value.sales} /></p><p className="mt-2 text-xs"><Delta now={value.sales} before={before.sales} vs="vs. anterior" /></p></div>;
    })}</section>
    <section aria-label="Resultado do período" className={card}><div className="mb-4 flex flex-wrap items-end justify-between gap-2"><h2 className="font-display text-lg font-black">Resultado de {range.start.split('-').reverse().join('/')} a {range.end.split('-').reverse().join('/')}</h2><span className="text-xs text-[var(--muted)]">Valores brutos · caixa realizado</span></div><dl className="grid grid-cols-2 gap-5 lg:grid-cols-5">{[['Vendas confirmadas', totals.sales], ['Entradas', totals.income], ['Saídas', totals.expense], ['Saldo de caixa', totals.balance], ['Em aberto agora', due.total]].map(([label, value]) => <div key={label}><dt className="text-sm text-[var(--muted)]">{label}</dt><dd className={`mt-1 break-words text-xl font-black tabular-nums ${label === 'Saídas' || Number(value) < 0 ? 'text-gaucho-red' : ''}`}><Money value={Number(value)} /></dd></div>)}</dl><p className="mt-4 text-xs text-[var(--muted)]">Saídas incluem <Money value={totals.refunds} /> em estornos. Em aberto é a posição atual, incluindo {due.tickets} ingresso(s) entregue(s) a alunos sem baixa, independentemente do período.</p></section>
    <FinanceCharts points={financeSeries(lines, range)} previous={financeSeries(previous, range.previous)} />
    <section className={`${card} min-w-0`}><h2 className="mb-4 font-display text-lg font-black">Resultado por atividade</h2><div className="overflow-x-auto"><table className="w-full text-sm" aria-label="Resultado por atividade"><thead className="sr-only border-b border-[var(--line)] text-left text-xs text-[var(--muted)] sm:not-sr-only"><tr><th className="pb-3">Atividade</th>{['Vendas', 'Entradas', 'Saídas', 'Saldo'].map(label => <th key={label} className="pb-3 text-right">{label}</th>)}</tr></thead><tbody className="divide-y divide-[var(--line)]">{activities.map(activity => <tr key={activity.key} className="grid grid-cols-2 gap-x-4 py-3 sm:table-row sm:py-0"><th scope="row" className="col-span-2 py-2 text-left font-bold sm:py-3">{activity.label}</th>{[['Vendas', activity.sales], ['Entradas', activity.income], ['Saídas', activity.expense], ['Saldo', activity.balance]].map(([label, value]) => <td key={label} data-label={label} className={`py-2 text-left tabular-nums sm:py-3 sm:text-right ${Number(value) < 0 ? 'text-gaucho-red' : ''}`}><span className="mb-1 block text-xs text-[var(--muted)] sm:hidden">{label}</span><Money value={Number(value)} /></td>)}</tr>)}</tbody></table></div></section>
    <p className="text-xs leading-relaxed text-[var(--muted)]">Vendas incluem pedidos e ingressos de alunos pagos; receitas avulsas entram somente no caixa. Pedidos mistos são rateados entre suas atividades. Estornos são registrados na data da devolução. O gráfico agrupa dias em semanas ou meses nos períodos maiores.</p>
    {statement.undatedTickets > 0 && <Feedback error={`${statement.undatedTickets} ingresso(s) pago(s) sem data de baixa: confira o histórico. Eles não entram nas métricas por período.`} />}
    {lines.some(line => line.estimatedDate) && <Feedback error="Há estornos antigos sem data registrada. Esses lançamentos usam a data original do pagamento até a conferência do histórico." />}
  </div>;
}
