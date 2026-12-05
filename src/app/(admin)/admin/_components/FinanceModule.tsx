'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowUp, faChevronLeft, faChevronRight, faDownload, faHourglassHalf, faScaleBalanced, faTrashCan, faRotateLeft, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { addLedgerEntry, ledgerCategories, methodLabels, removeLedgerEntry } from '@/app/_shared/services/local/finance';
import { requestExpiry } from '@/app/_shared/services/local/workflow';
import { ledgerMethods, type LedgerEntry, type LocalData } from '@/app/_shared/services/local/types';
import { card, dayOf, daysIn, Empty, Legend, monthKey, monthLabel, nice, shift, sum, tickLabel, zone } from './DashboardKit';

type Line = { id: string; at: string; kind: 'ENTRADA' | 'SAIDA'; origin: 'Site' | 'Equipe' | 'Cota' | 'Manual' | 'Estorno'; category: string; description: string; amount: number; method: string; groupId?: number; eventId?: number; manualId?: string };
const kinds: Record<string, string> = { DANCE: 'Inscrições', EVENT: 'Ingressos', PRODUCT: 'Loja', ONLINE_COURSE: 'Cursos online', COURSE: 'Cursos online' };
const dayLabel = (value: string) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: zone });
const todayInput = () => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date());

// Extrato único do mês: vendas pagas do site, cotas quitadas, estornos e lançamentos manuais.
function statement(data: LocalData, month?: string): Line[] {
  const lines: Line[] = [];
  for (const order of data.orders.filter(item => item.paidAt && (item.status === 'PAGO' || item.status === 'ESTORNADO'))) {
    const staff = order.accountId.startsWith('equipe:');
    const method = order.method ? methodLabels[order.method] : staff ? 'Na secretaria' : '—';
    for (const [index, item] of order.items.entries()) if (item.total > 0) lines.push({ id: `pedido-${order.id}-${index}`, at: order.paidAt!, kind: 'ENTRADA', origin: staff ? 'Equipe' : 'Site', category: kinds[item.itemType] ?? 'Outros', description: `${item.name} · pedido #${order.id}`, amount: item.total, method, groupId: item.itemType === 'DANCE' ? item.eventId : undefined, eventId: item.itemType === 'EVENT' ? item.eventId : undefined });
    if (order.status === 'ESTORNADO' && order.total > 0) {
      const refund = data.audit.find(entry => entry.action === 'Pedido atualizado' && entry.target === String(order.id) && entry.after === 'ESTORNADO');
      lines.push({ id: `estorno-${order.id}`, at: refund?.at ?? order.paidAt!, kind: 'SAIDA', origin: 'Estorno', category: 'Estornos', description: `Estorno do pedido #${order.id}`, amount: order.total, method, groupId: order.items[0]?.itemType === 'DANCE' ? order.items[0].eventId : undefined, eventId: order.items[0]?.itemType === 'EVENT' ? order.items[0].eventId : undefined });
    }
  }
  for (const request of data.quotaRequests.filter(item => item.status === 'PAGA' && item.paidAt && item.total > 0)) {
    const enrollment = data.enrollments.find(item => item.id === request.enrollmentId);
    const group = data.groups.find(item => item.id === enrollment?.groupId);
    lines.push({ id: `cota-${request.id}`, at: request.paidAt!, kind: 'ENTRADA', origin: 'Cota', category: 'Cotas de ingressos', description: `Cota de ${enrollment?.participant.name ?? 'aluno'} · ${request.codes.length} ingresso${request.codes.length === 1 ? '' : 's'}`, amount: request.total, method: request.evidence ? 'Comprovante' : '—', groupId: group?.id, eventId: group?.rules.eventId });
  }
  for (const entry of (data.ledger ?? []).filter(item => !item.removed)) lines.push({ id: entry.id, manualId: entry.id, at: `${entry.date}T12:00:00-03:00`, kind: entry.kind, origin: 'Manual', category: entry.category, description: entry.description, amount: entry.amount, method: methodLabels[entry.method], groupId: entry.groupId, eventId: entry.eventId });
  return lines.filter(line => !month || monthKey(new Date(line.at)) === month).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

function receivable(data: LocalData) {
  const orders = data.orders.filter(order => orderStatus(order) === 'PENDENTE');
  const quotas = data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status) && !requestExpiry(item));
  return { orders: orders.length, quotas: quotas.length, total: sum(orders.map(order => order.total)) + sum(quotas.map(item => item.total)) };
}

const totals = (lines: Line[]) => { const entradas = sum(lines.filter(line => line.kind === 'ENTRADA').map(line => line.amount)); const saidas = sum(lines.filter(line => line.kind === 'SAIDA').map(line => line.amount)); return { entradas, saidas, saldo: entradas - saidas }; };
const groupBy = (lines: Line[], key: (line: Line) => string) => Object.entries(lines.reduce<Record<string, number>>((acc, line) => { acc[key(line)] = (acc[key(line)] ?? 0) + line.amount; return acc; }, {})).sort((a, b) => b[1] - a[1]);

function MonthNav({ month, setMonth }: { month: string; setMonth: (update: (value: string) => string) => void }) {
  const today = monthKey(new Date());
  return <nav aria-label="Mês" className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]">
    <button type="button" onClick={() => setMonth(value => shift(value, -1))} aria-label="Mês anterior" className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faChevronLeft} className="text-xs" /></button>
    <b className="min-w-36 text-center text-sm capitalize">{monthLabel(month)}</b>
    <button type="button" onClick={() => setMonth(value => shift(value, 1))} disabled={month >= today} aria-label="Próximo mês" className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)] disabled:opacity-30"><FontAwesomeIcon icon={faChevronRight} className="text-xs" /></button>
  </nav>;
}

export function FinanceSummaryPanel({ data }: { data: LocalData }) {
  const [month, setMonth] = useState(monthKey(new Date()));
  const lines = statement(data, month);
  const now = totals(lines);
  const before = totals(statement(data, shift(month, -1)));
  const due = receivable(data);
  const refunds = sum(lines.filter(line => line.origin === 'Estorno').map(line => line.amount));
  const ins = lines.filter(line => line.kind === 'ENTRADA');
  const outs = lines.filter(line => line.kind === 'SAIDA');
  const places = [...data.groups.map(group => ({ key: `g${group.id}`, name: group.title, type: 'Turma', match: (line: Line) => line.groupId === group.id })), ...data.events.map(event => ({ key: `e${event.id}`, name: event.title, type: 'Evento', match: (line: Line) => line.eventId === event.id && !line.groupId }))]
    .map(place => ({ ...place, ...totals(lines.filter(place.match)) })).filter(place => place.entradas || place.saidas).sort((a, b) => b.saldo - a.saldo);
  const kpis: Array<{ label: string; value: number; detail: string; icon: IconDefinition; tone: string; signed?: boolean }> = [
    { label: 'Entradas', value: now.entradas, detail: `${ins.length} lançamento${ins.length === 1 ? '' : 's'} · mês anterior ${brl(before.entradas)}`, icon: faArrowUp, tone: 'linear-gradient(135deg, #14913f, #005b25)' },
    { label: 'Saídas', value: now.saidas, detail: refunds ? `inclui ${brl(refunds)} em estornos` : `mês anterior ${brl(before.saidas)}`, icon: faArrowDown, tone: 'linear-gradient(135deg, #e2261d, #9e1010)' },
    { label: 'Saldo do mês', value: now.saldo, detail: now.saldo >= 0 ? 'Entrou mais do que saiu' : 'Saiu mais do que entrou', icon: faScaleBalanced, tone: 'linear-gradient(135deg, #2f3b32, #06110b)', signed: true },
    { label: 'A receber', value: due.total, detail: `${due.orders} pedido${due.orders === 1 ? '' : 's'} e ${due.quotas} cota${due.quotas === 1 ? '' : 's'} em aberto`, icon: faHourglassHalf, tone: 'linear-gradient(135deg, #f6c545, #d09e12)' }
  ];

  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-[var(--muted)]">Caixa de <b className="capitalize text-[var(--ink)]">{monthLabel(month)}</b>: vendas do site, cotas e lançamentos da equipe.</p><MonthNav month={month} setMonth={setMonth} /></div>

    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(item => <div key={item.label} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-3"><span aria-hidden="true" className="flex size-10 items-center justify-center rounded-xl text-white" style={{ background: item.tone }}><FontAwesomeIcon icon={item.icon} /></span><dt className="text-sm font-semibold text-[var(--ink-2)]">{item.label}</dt></div>
      <dd className={`mt-4 font-display text-[1.85rem] font-black leading-none tabular-nums ${item.signed ? (item.value >= 0 ? 'text-gaucho-green' : 'text-gaucho-red') : ''}`}>{item.signed && item.value < 0 ? '−' : ''}{brl(Math.abs(item.value))}</dd>
      <dd className="mt-2 text-xs font-semibold text-[var(--muted)]">{item.detail}</dd>
    </div>)}</dl>

    <div className="grid gap-4 xl:grid-cols-3">
      <div className="min-w-0 xl:col-span-2"><Flow lines={lines} month={month} /></div>
      <section className={`${card} flex flex-col`}>
        <h2 className="font-display text-lg font-black">Formas de recebimento</h2>
        {ins.length ? <Breakdown rows={groupBy(ins, line => line.method)} total={now.entradas} color="var(--c1)" /> : <Empty text="Nenhuma entrada neste mês." />}
      </section>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className={card}><h2 className="mb-1 font-display text-lg font-black">Entradas por origem</h2>{ins.length ? <Breakdown rows={groupBy(ins, line => line.category)} total={now.entradas} color="var(--c1)" /> : <Empty text="Nenhuma entrada neste mês." />}</section>
      <section className={card}><div className="mb-1 flex items-center justify-between gap-3"><h2 className="font-display text-lg font-black">Saídas por categoria</h2><Link href="/admin/financeiro/lancamentos" className="text-sm font-bold text-[var(--accent)] hover:underline">Lançar despesa →</Link></div>{outs.length ? <Breakdown rows={groupBy(outs, line => line.category)} total={now.saidas} color="var(--c3)" /> : <Empty text="Nenhuma saída lançada neste mês." />}</section>
    </div>

    <section className={card}>
      <h2 className="mb-3 font-display text-lg font-black">Resultado por turma e evento</h2>
      {places.length ? <div className="-mx-5 overflow-x-auto sm:-mx-6"><table className="w-full min-w-[36rem] text-sm">
        <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2.5 pl-5 sm:pl-6">Turma ou evento</th><th className="px-3 text-right">Entradas</th><th className="px-3 text-right">Saídas</th><th className="pr-5 text-right sm:pr-6">Resultado</th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{places.map(place => <tr key={place.key}><td className="py-3 pl-5 sm:pl-6"><b>{place.name}</b><span className="block text-xs text-[var(--muted)]">{place.type}</span></td><td className="px-3 text-right tabular-nums">{brl(place.entradas)}</td><td className="px-3 text-right tabular-nums">{brl(place.saidas)}</td><td className={`pr-5 text-right font-bold tabular-nums sm:pr-6 ${place.saldo >= 0 ? 'text-gaucho-green' : 'text-gaucho-red'}`}>{place.saldo < 0 ? '−' : ''}{brl(Math.abs(place.saldo))}</td></tr>)}</tbody>
      </table></div> : <Empty text="Vincule despesas a uma turma ou evento para ver o resultado de cada um." />}
    </section>
  </div>;
}

function Breakdown({ rows, total, color }: { rows: Array<[string, number]>; total: number; color: string }) {
  const max = Math.max(1, ...rows.map(row => row[1]));
  return <ul className="mt-3 grid gap-3">{rows.map(([label, value]) => <li key={label} className="text-sm">
    <div className="flex justify-between gap-3"><span className="truncate text-[var(--ink-2)]">{label}</span><span className="shrink-0 tabular-nums"><b>{brl(value)}</b> <span className="text-xs text-[var(--muted)]">{total ? Math.round((value / total) * 100) : 0}%</span></span></div>
    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--track)]"><span className="block h-full rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} /></span>
  </li>)}</ul>;
}

// Barras divergentes no mesmo eixo: entradas para cima, saídas para baixo da linha do zero.
function Flow({ lines, month }: { lines: Line[]; month: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = Array.from({ length: daysIn(month) }, (_, index) => ({ day: index + 1, in: 0, out: 0 }));
  for (const line of lines) days[dayOf(new Date(line.at)) - 1][line.kind === 'ENTRADA' ? 'in' : 'out'] += line.amount;
  const top = nice(Math.max(...days.map(day => Math.max(day.in, day.out))));
  const active = hover === null ? null : days[hover];
  const n = days.length;
  return <section className={`${card} h-full`}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-black">Fluxo de caixa por dia</h2><Legend items={[{ label: 'Entradas', color: 'var(--c1)' }, { label: 'Saídas', color: 'var(--c3)' }]} /></div>
    <div className="relative ml-14 h-64" onMouseLeave={() => setHover(null)}>
      {[top, top / 2, 0, -top / 2, -top].map(tick => <div key={tick} className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-[var(--ink-2)]' : 'border-[var(--line)]'}`} style={{ top: `${50 - (tick / top) * 50}%`, opacity: tick === 0 ? 0.5 : 1 }}><span className="absolute -left-14 w-12 -translate-y-1/2 text-right text-[11px] tabular-nums text-[var(--muted)]">{tick < 0 ? '−' : ''}{tickLabel(Math.abs(tick))}</span></div>)}
      <div className="absolute inset-0 flex">{days.map((day, index) => <button key={day.day} type="button" onMouseEnter={() => setHover(index)} onFocus={() => setHover(index)} onBlur={() => setHover(null)} aria-label={`Dia ${day.day}: entradas ${brl(day.in)}, saídas ${brl(day.out)}`} className="relative h-full flex-1 rounded outline-none focus-visible:bg-[var(--soft)]">
        {day.in > 0 && <span className="absolute bottom-1/2 left-1/2 w-[min(18px,60%)] -translate-x-1/2 rounded-t-[4px]" style={{ height: `${(day.in / top) * 50}%`, background: 'var(--c1)', opacity: hover === null || hover === index ? 1 : 0.4 }} />}
        {day.out > 0 && <span className="absolute left-1/2 top-1/2 w-[min(18px,60%)] -translate-x-1/2 rounded-b-[4px]" style={{ height: `${(day.out / top) * 50}%`, background: 'var(--c3)', opacity: hover === null || hover === index ? 1 : 0.4 }} />}
      </button>)}</div>
      {active && hover !== null && (active.in > 0 || active.out > 0) && <div role="tooltip" className={`pointer-events-none absolute top-2 z-10 w-48 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs shadow-[var(--shadow)] ${hover < n * 0.2 ? '' : hover > n * 0.8 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: `${((hover + 0.5) / n) * 100}%` }}>
        <b className="mb-1 block">Dia {String(active.day).padStart(2, '0')}</b>
        <span className="flex justify-between"><span className="text-[var(--muted)]">Entradas</span><b className="tabular-nums">{brl(active.in)}</b></span>
        <span className="flex justify-between"><span className="text-[var(--muted)]">Saídas</span><b className="tabular-nums">{brl(active.out)}</b></span>
        <span className="mt-1 flex justify-between border-t border-[var(--line)] pt-1"><span className="text-[var(--muted)]">Saldo</span><b className="tabular-nums">{active.in - active.out < 0 ? '−' : ''}{brl(Math.abs(active.in - active.out))}</b></span>
      </div>}
      {!lines.length && <p className="absolute inset-x-0 top-1/3 text-center text-sm text-[var(--muted)]">Nenhum movimento neste mês.</p>}
    </div>
    <div className="ml-14 mt-2 flex text-[11px] tabular-nums text-[var(--muted)]">{days.map(day => <span key={day.day} className="flex-1 text-center">{day.day === 1 || day.day % 5 === 0 ? day.day : ''}</span>)}</div>
  </section>;
}

export function LedgerPanel({ data }: { data: LocalData }) {
  const [month, setMonth] = useState(monthKey(new Date()));
  const [kind, setKind] = useState<'' | 'ENTRADA' | 'SAIDA'>('');
  const lines = statement(data, month).filter(line => !kind || line.kind === kind);
  const sums = totals(statement(data, month));
  const exportCsv = () => {
    const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const rows = [['Data', 'Tipo', 'Origem', 'Categoria', 'Descrição', 'Forma', 'Valor'], ...lines.map(line => [dayLabel(line.at), line.kind === 'ENTRADA' ? 'Entrada' : 'Saída', line.origin, line.category, line.description, line.method, (line.kind === 'SAIDA' ? -line.amount : line.amount).toFixed(2).replace('.', ',')])];
    const blob = new Blob([`﻿${rows.map(row => row.map(cell).join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `financeiro-${month}.csv` });
    link.click(); URL.revokeObjectURL(link.href);
  };
  return <div className="grid items-start gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
    <NewEntry data={data} />
    <section className={`${card} min-w-0`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-black">Extrato</h2><MonthNav month={month} setMonth={setMonth} /></div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filtrar extrato" className="flex flex-wrap gap-1.5">{([['', 'Tudo'], ['ENTRADA', 'Entradas'], ['SAIDA', 'Saídas']] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)} className={`rounded-full border px-3 py-1 text-xs font-bold ${kind === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>{label}</button>)}</div>
        <p className="text-xs text-[var(--muted)]">Entradas <b className="text-gaucho-green">{brl(sums.entradas)}</b> · Saídas <b className="text-gaucho-red">{brl(sums.saidas)}</b> · Saldo <b className="text-[var(--ink)]">{sums.saldo < 0 ? '−' : ''}{brl(Math.abs(sums.saldo))}</b></p>
        <button type="button" onClick={exportCsv} disabled={!lines.length} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--soft)] disabled:opacity-40"><FontAwesomeIcon icon={faDownload} aria-hidden="true" />Exportar planilha</button>
      </div>
      {lines.length ? <div className="-mx-5 max-h-[38rem] overflow-auto sm:-mx-6"><table className="w-full min-w-[42rem] text-sm">
        <thead className="sticky top-0 z-[1] bg-[var(--surface)] text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2.5 pl-5 sm:pl-6">Data</th><th className="px-3">Descrição</th><th className="px-3">Origem</th><th className="px-3">Forma</th><th className="px-3 text-right">Valor</th><th className="pr-5 sm:pr-6"><span className="sr-only">Ações</span></th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{lines.map(line => <Row key={line.id} line={line} data={data} />)}</tbody>
      </table></div> : <Empty text="Nenhum lançamento neste mês." />}
    </section>
  </div>;
}

function Row({ line, data }: { line: Line; data: LocalData }) {
  const action = useLocalAction();
  const [removing, setRemoving] = useState(false);
  const [reason, setReason] = useState('');
  const link = line.groupId ? data.groups.find(group => group.id === line.groupId)?.title : line.eventId ? data.events.find(event => event.id === line.eventId)?.title : '';
  const tones: Record<Line['origin'], string> = { Site: 'bg-gaucho-green/10 text-gaucho-green', Equipe: 'bg-gaucho-green/10 text-gaucho-green', Cota: 'bg-gaucho-gold/25 text-gaucho-ink', Manual: 'bg-[var(--soft)] text-[var(--ink-2)] ring-1 ring-[var(--line)]', Estorno: 'bg-gaucho-red/10 text-gaucho-red' };
  return <>
    <tr className="align-top">
      <td className="py-3 pl-5 text-xs tabular-nums sm:pl-6">{dayLabel(line.at)}</td>
      <td className="px-3"><b className="block">{line.description}</b><span className="text-xs text-[var(--muted)]">{line.category}{link ? ` · ${link}` : ''}</span></td>
      <td className="px-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[line.origin]}`}>{line.origin === 'Estorno' && <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" aria-hidden="true" />}{line.origin}</span></td>
      <td className="px-3 text-xs">{line.method}</td>
      <td className={`whitespace-nowrap px-3 text-right font-bold tabular-nums ${line.kind === 'ENTRADA' ? 'text-gaucho-green' : 'text-gaucho-red'}`}>{line.kind === 'ENTRADA' ? '+' : '−'} {brl(line.amount)}</td>
      <td className="pr-5 text-right sm:pr-6">{line.manualId && <button type="button" onClick={() => setRemoving(value => !value)} aria-label={`Excluir lançamento ${line.description}`} className="flex size-8 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-gaucho-red/10 hover:text-gaucho-red"><FontAwesomeIcon icon={faTrashCan} /></button>}</td>
    </tr>
    {removing && line.manualId && <tr><td colSpan={6} className="bg-[var(--soft)] px-5 py-3 sm:px-6">
      <form className="flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void action.run(() => removeLedgerEntry(line.manualId!, reason), 'Lançamento excluído.'); }}>
        <div className="min-w-56 flex-1"><Field label="Motivo da exclusão" required value={reason} onChange={event => setReason(event.target.value)} placeholder="Ex.: lançado em duplicidade" /></div>
        <button className="rounded-lg bg-gaucho-red px-4 py-2.5 text-sm font-bold text-white hover:bg-gaucho-red/90" disabled={action.busy}>Excluir</button>
        <button type="button" onClick={() => setRemoving(false)} className="rounded-lg px-3 py-2.5 text-sm font-bold text-[var(--muted)]">Cancelar</button>
      </form>
      <div className="mt-2"><Feedback {...action} /></div>
    </td></tr>}
  </>;
}

function NewEntry({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [kind, setKind] = useState<LedgerEntry['kind']>('SAIDA');
  const [form, setForm] = useState({ category: '', description: '', amount: '', date: todayInput(), method: 'PIX' as LedgerEntry['method'], link: '' });
  const categories = ledgerCategories[kind];
  const category = (categories as readonly string[]).includes(form.category) ? form.category : categories[0];
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const [type, id] = form.link.split(':');
    const amount = Number(form.amount.replace(/\./g, '').replace(',', '.'));
    const done = await action.run(() => addLedgerEntry({ kind, category, description: form.description, amount, date: form.date, method: form.method, groupId: type === 'g' ? Number(id) : undefined, eventId: type === 'e' ? Number(id) : undefined }), kind === 'SAIDA' ? 'Saída lançada.' : 'Entrada lançada.');
    if (done) setForm(value => ({ ...value, description: '', amount: '' }));
  };
  return <section className={card}>
    <h2 className="font-display text-lg font-black">Novo lançamento</h2>
    <p className="mb-4 text-sm text-[var(--muted)]">Despesas e receitas fora do site. As vendas do site entram sozinhas.</p>
    <form onSubmit={event => void submit(event)} className="grid gap-3">
      <div role="group" aria-label="Tipo" className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-1 text-sm font-bold">{(['SAIDA', 'ENTRADA'] as const).map(item => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)} className={`flex items-center justify-center gap-2 rounded-lg py-2 ${kind === item ? `bg-[var(--surface)] shadow-[var(--shadow-sm)] ${item === 'SAIDA' ? 'text-gaucho-red' : 'text-gaucho-green'}` : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={item === 'SAIDA' ? faArrowDown : faArrowUp} aria-hidden="true" />{item === 'SAIDA' ? 'Saída' : 'Entrada'}</button>)}</div>
      <Field label="Valor (R$)" required inputMode="decimal" placeholder="0,00" value={form.amount} onChange={event => setForm(value => ({ ...value, amount: event.target.value.replace(/[^\d.,]/g, '') }))} />
      <label className="grid gap-1.5 text-sm font-semibold">Categoria<select className={inputStyle} value={category} onChange={event => setForm(value => ({ ...value, category: event.target.value }))}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
      <Field label="Descrição" required value={form.description} onChange={event => setForm(value => ({ ...value, description: event.target.value }))} placeholder={kind === 'SAIDA' ? 'Ex.: aluguel do CTG para o baile' : 'Ex.: ingressos vendidos na porta'} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data" type="date" required value={form.date} max={todayInput()} onChange={event => setForm(value => ({ ...value, date: event.target.value }))} />
        <label className="grid gap-1.5 text-sm font-semibold">Forma<select className={inputStyle} value={form.method} onChange={event => setForm(value => ({ ...value, method: event.target.value as LedgerEntry['method'] }))}>{ledgerMethods.map(item => <option key={item} value={item}>{methodLabels[item]}</option>)}</select></label>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold">Vincular a (opcional)<select className={inputStyle} value={form.link} onChange={event => setForm(value => ({ ...value, link: event.target.value }))}>
        <option value="">Grupo em geral</option>
        <optgroup label="Turmas">{data.groups.map(group => <option key={group.id} value={`g:${group.id}`}>{group.title}</option>)}</optgroup>
        <optgroup label="Eventos">{data.events.map(event => <option key={event.id} value={`e:${event.id}`}>{event.title}</option>)}</optgroup>
      </select></label>
      <button className={primary} disabled={action.busy}>Lançar {kind === 'SAIDA' ? 'saída' : 'entrada'}</button>
      <Feedback {...action} />
    </form>
  </section>;
}
