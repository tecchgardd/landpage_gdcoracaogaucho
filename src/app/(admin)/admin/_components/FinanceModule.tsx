'use client';

import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowUp, faChevronLeft, faChevronRight, faDownload, faTrashCan, faRotateLeft, faPlus } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addLedgerEntry, ledgerCategories, methodLabels, removeLedgerEntry } from '@/app/_shared/services/local/finance';
import { financialStatement, financeDay, financeTotals, financeSegments, financeCsv, parseFinanceAmount, type FinanceLine, type FinanceFilter, type FinanceSegment } from '@/app/_shared/services/local/financeReporting';
import { ledgerMethods, type LedgerEntry, type LocalData } from '@/app/_shared/services/local/types';
import { Money, ValuesToggle } from './HiddenValues';
import { card, Empty, monthKey, monthLabel, shift, zone } from './DashboardKit';
import { AdminDialog } from './AdminDialog';

type Line = FinanceLine;
const dayLabel = (value: string) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: zone });
const todayInput = financeDay;
const statement = (data: LocalData, month?: string) => financialStatement(data).lines.filter(line => !month || line.day.startsWith(month));
const totals = (lines: Line[]) => { const value = financeTotals(lines); return { entradas: value.income, saidas: value.expense, saldo: value.balance }; };

function MonthNav({ month, setMonth }: { month: string; setMonth: (update: (value: string) => string) => void }) {
  const today = monthKey(new Date());
  return <nav aria-label="Mês" className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]">
    <button type="button" onClick={() => setMonth(value => shift(value, -1))} aria-label="Mês anterior" className="flex size-11 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faChevronLeft} className="text-xs" /></button>
    <b className="min-w-36 text-center text-sm capitalize">{monthLabel(month)}</b>
    <button type="button" onClick={() => setMonth(value => shift(value, 1))} disabled={month >= today} aria-label="Próximo mês" className="flex size-11 items-center justify-center rounded-lg hover:bg-[var(--soft)] disabled:opacity-30"><FontAwesomeIcon icon={faChevronRight} className="text-xs" /></button>
  </nav>;
}

export { FinanceSummaryPanel } from './FinanceSummaryPanel';

export function LedgerPanel({ data }: { data: LocalData }) {
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const [month, setMonth] = useState(monthKey(new Date()));
  const [segment, setSegment] = useState<FinanceFilter['segment']>('');
  const [context, setContext] = useState('');
  const [kind, setKind] = useState<'' | 'ENTRADA' | 'SAIDA'>('');
  const scoped = statement(data, month).filter(line => (!segment || line.segment === segment) && (!context || (context.startsWith('g:') ? line.groupId === Number(context.slice(2)) : line.eventId === Number(context.slice(2)))));
  const lines = scoped.filter(line => !kind || line.kind === kind);
  const sums = totals(scoped);
  const exportCsv = () => {
    const blob = new Blob([financeCsv(lines)], { type: 'text/csv;charset=utf-8' });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `financeiro-${month}.csv` });
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  return <div className="grid gap-4">
    <Feedback message={notice} />
    <section className={`${card} min-w-0`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-xl font-black">Extrato</h2><p className="mt-1 text-sm text-[var(--muted)]">Recebimentos e despesas do período selecionado.</p></div><div className="flex flex-wrap gap-2 max-sm:w-full"><ValuesToggle className="max-sm:flex-1" /><button type="button" aria-haspopup="dialog" className={`${primary} min-h-11 gap-2 max-sm:w-full`} onClick={() => { setNotice(''); setCreating(true); }}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Novo lançamento</button></div></div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Atividade do extrato<select className={inputStyle} value={segment} onChange={event => setSegment(event.target.value as FinanceFilter['segment'])}><option value="">Todas as atividades</option>{Object.entries(financeSegments).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Turma ou evento do extrato<select className={inputStyle} value={context} onChange={event => setContext(event.target.value)}><option value="">Todas as turmas e eventos</option><optgroup label="Turmas">{data.groups.map(group => <option key={group.id} value={`g:${group.id}`}>{group.title}</option>)}</optgroup><optgroup label="Eventos">{data.events.map(event => <option key={event.id} value={`e:${event.id}`}>{event.title}</option>)}</optgroup></select></label>
      </div>
      <dl className="mb-4 grid grid-cols-3 gap-4 border-y border-[var(--line)] py-4">{[['Entradas', sums.entradas], ['Saídas', sums.saidas], ['Saldo', sums.saldo]].map(([label, value]) => <div key={label}><dt className="text-xs text-[var(--muted)] sm:text-sm">{label}</dt><dd className={`mt-1 break-words font-display text-lg font-black tabular-nums sm:text-2xl ${label === 'Saídas' || Number(value) < 0 ? 'text-gaucho-red' : label === 'Entradas' ? 'text-gaucho-green' : ''}`}><Money value={Number(value)} /></dd></div>)}</dl>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filtrar extrato" className="flex flex-wrap gap-1.5">{([['', 'Tudo'], ['ENTRADA', 'Entradas'], ['SAIDA', 'Saídas']] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)} className={`min-h-11 rounded-full border px-4 py-2 text-xs font-bold ${kind === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>{label}</button>)}</div>
        <MonthNav month={month} setMonth={setMonth} />
        <button type="button" onClick={exportCsv} disabled={!lines.length} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold hover:bg-[var(--soft)] disabled:opacity-40"><FontAwesomeIcon icon={faDownload} aria-hidden="true" />Exportar planilha</button>
      </div>
      {lines.length ? <div className="-mx-5 max-h-[38rem] overflow-auto sm:-mx-6"><table aria-label="Extrato financeiro" className="w-full min-w-[42rem] text-sm">
        <thead className="sticky top-0 z-[1] bg-[var(--surface)] text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2.5 pl-5 sm:pl-6">Data</th><th className="px-3">Descrição</th><th className="px-3">Origem</th><th className="px-3">Forma</th><th className="px-3 text-right">Valor</th><th className="pr-5 sm:pr-6"><span className="sr-only">Ações</span></th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{lines.map(line => <Row key={line.id} line={line} data={data} />)}</tbody>
      </table></div> : <Empty text="Nenhum lançamento neste mês." />}
    </section>
    {creating && <NewEntry data={data} onClose={() => setCreating(false)} onSaved={message => { setNotice(message); setCreating(false); }} />}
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
        <td className="px-3"><b className="block">{line.description}</b><span className="text-xs text-[var(--muted)]">{financeSegments[line.segment]} · {line.category}{link ? ` · ${link}` : ''}</span></td>
      <td className="px-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[line.origin]}`}>{line.origin === 'Estorno' && <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" aria-hidden="true" />}{line.origin}</span></td>
      <td className="px-3 text-xs">{line.method}</td>
      <td className={`whitespace-nowrap px-3 text-right font-bold tabular-nums ${line.kind === 'ENTRADA' ? 'text-gaucho-green' : 'text-gaucho-red'}`}>{line.kind === 'ENTRADA' ? '+' : '−'} <Money value={line.amount} /></td>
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

function NewEntry({ data, onClose, onSaved }: { data: LocalData; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const [kind, setKind] = useState<LedgerEntry['kind']>('SAIDA');
  const [form, setForm] = useState({ category: '', description: '', amount: '', date: todayInput(), method: 'PIX' as LedgerEntry['method'], link: '', segment: 'GERAL' as FinanceSegment });
  const categories = ledgerCategories[kind];
  const category = (categories as readonly string[]).includes(form.category) ? form.category : categories[0];
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const [type, id] = form.link.split(':');
    const amount = parseFinanceAmount(form.amount);
    const done = await action.run(() => addLedgerEntry({ kind, category, description: form.description, amount, date: form.date, method: form.method, segment: form.segment, groupId: type === 'g' ? Number(id) : undefined, eventId: type === 'e' ? Number(id) : undefined }), kind === 'SAIDA' ? 'Saída lançada.' : 'Entrada lançada.');
    if (done) onSaved(kind === 'SAIDA' ? 'Saída lançada com sucesso.' : 'Entrada lançada com sucesso.');
  };
  return <AdminDialog title="Novo lançamento" subtitle="Registre uma despesa ou receita avulsa." onClose={onClose} busy={action.busy} footer={<><button type="button" className={secondary} onClick={onClose} disabled={action.busy}>Cancelar</button><button type="submit" form={formId} className={`${primary} min-w-36 gap-2`} disabled={action.busy}><FontAwesomeIcon icon={kind === 'SAIDA' ? faArrowDown : faArrowUp} aria-hidden="true" />{action.busy ? 'Salvando…' : `Lançar ${kind === 'SAIDA' ? 'saída' : 'entrada'}`}</button></>}>
    <form id={formId} onSubmit={event => void submit(event)}>
      <fieldset disabled={action.busy} className="grid gap-4 sm:grid-cols-2">
      <div role="group" aria-label="Tipo de lançamento" className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-1 text-sm font-bold sm:col-span-2">{(['SAIDA', 'ENTRADA'] as const).map(item => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg py-2 ${kind === item ? `bg-[var(--surface)] shadow-[var(--shadow-sm)] ${item === 'SAIDA' ? 'text-gaucho-red' : 'text-gaucho-green'}` : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={item === 'SAIDA' ? faArrowDown : faArrowUp} aria-hidden="true" />{item === 'SAIDA' ? 'Saída' : 'Entrada'}</button>)}</div>
      <div className="sm:col-span-2 [&_input]:py-4 [&_input]:font-display [&_input]:text-2xl [&_input]:font-black [&_input]:tabular-nums"><Field label="Valor (R$)" required inputMode="decimal" placeholder="0,00" value={form.amount} onChange={event => setForm(value => ({ ...value, amount: event.target.value.replace(/[^\d.,]/g, '') }))} /></div>
      <div className="sm:col-span-2"><Field label="Descrição" required minLength={3} value={form.description} onChange={event => setForm(value => ({ ...value, description: event.target.value }))} placeholder={kind === 'SAIDA' ? 'Ex.: aluguel do CTG para o baile' : 'Ex.: ingressos vendidos na porta'} /></div>
      <label className="grid gap-1.5 text-sm font-semibold">Atividade do lançamento<select className={inputStyle} value={form.segment} onChange={event => setForm(value => ({ ...value, segment: event.target.value as FinanceSegment }))}>{Object.entries(financeSegments).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="grid gap-1.5 text-sm font-semibold">Categoria<select className={inputStyle} value={category} onChange={event => setForm(value => ({ ...value, category: event.target.value }))}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <DateField label="Data" required value={form.date} max={todayInput()} onChange={date => setForm(value => ({ ...value, date }))} />
        <label className="grid gap-1.5 text-sm font-semibold">Forma<select className={inputStyle} value={form.method} onChange={event => setForm(value => ({ ...value, method: event.target.value as LedgerEntry['method'] }))}>{ledgerMethods.map(item => <option key={item} value={item}>{methodLabels[item]}</option>)}</select></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Vincular a (opcional)<select className={inputStyle} value={form.link} onChange={event => { const link = event.target.value; setForm(value => ({ ...value, link, segment: value.segment === 'GERAL' && link ? link.startsWith('g:') ? 'INSCRICOES' : 'INGRESSOS' : value.segment })); }}>
        <option value="">Grupo em geral</option>
        <optgroup label="Turmas">{data.groups.map(group => <option key={group.id} value={`g:${group.id}`}>{group.title}</option>)}</optgroup>
        <optgroup label="Eventos">{data.events.map(event => <option key={event.id} value={`e:${event.id}`}>{event.title}</option>)}</optgroup>
      </select></label>
      </fieldset>
      <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">Pedidos e baixas de ingressos entram automaticamente; evite lançar essas vendas novamente.</p>
      <div className="mt-3"><Feedback {...action} /></div>
    </form>
  </AdminDialog>;
}
