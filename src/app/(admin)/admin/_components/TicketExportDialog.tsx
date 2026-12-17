'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileCsv, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { inputStyle, primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { accessLabels, buildTicketExport, categoryLabels, deliveryLabels, exportFileName, financeLabels, formatLabels, linkLabels, sheetCsv, ticketRecords, selectTickets, type Category, type DeliveryState, type ExportFilters, type ExportFormat, type ExportScope, type FinanceState, type LinkState } from '@/app/_shared/services/local/ticketExport';
import { xlsxBytes } from '@/app/_shared/utils/xlsx';
import type { LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, tones } from './CourseKit';

const muted = 'text-xs text-[var(--muted)]';
const legend = 'mb-1.5 text-xs font-bold uppercase tracking-wider text-[var(--muted)]';
const scopeLabels: Record<ExportScope['kind'], string> = { EVENTO: 'Evento completo', TURMA: 'Turma selecionada', ALUNO: 'Aluno selecionado', INTERVALO: 'Intervalo de numeração', SELECAO: 'Ingressos selecionados' };
const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const save = (blob: Blob, name: string) => { const url = URL.createObjectURL(blob); Object.assign(document.createElement('a'), { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };

// Botões de filtro: nenhum marcado = todas as situações (padrão, sem exclusão silenciosa).
function Toggles<T extends string>({ title, labels, value, onChange }: { title: string; labels: Record<T, string>; value: T[]; onChange: (next: T[]) => void }) {
  return <fieldset><legend className={legend}>{title}</legend><div className="flex flex-wrap gap-1.5">
    {(Object.keys(labels) as T[]).map(key => { const on = value.includes(key); return <button key={key} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter(item => item !== key) : [...value, key])} className={`min-h-9 rounded-full border px-3 text-xs font-bold ${on ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:border-gaucho-green'}`}>{labels[key]}</button>; })}
    {!value.length && <span className={`${muted} self-center`}>Todas</span>}
  </div></fieldset>;
}

// Exportar ingressos: formato, abrangência e filtros, com a prévia das quantidades antes de baixar (CSV ou XLSX).
export function TicketExportDialog({ data, groupId, eventId, onClose }: { data: LocalData; groupId?: number; eventId?: number; onClose: () => void }) {
  const [format, setFormat] = useState<ExportFormat>('DETALHADO');
  const [kind, setKind] = useState<ExportScope['kind']>(groupId ? 'TURMA' : 'EVENTO');
  const [event, setEvent] = useState(eventId ?? data.events[0]?.id ?? 0);
  const [group, setGroup] = useState(groupId ?? data.groups[0]?.id ?? 0);
  const [student, setStudent] = useState('');
  const [from, setFrom] = useState(''), [to, setTo] = useState(''), [selection, setSelection] = useState('');
  const [link, setLink] = useState<LinkState[]>([]), [delivery, setDelivery] = useState<(DeliveryState | 'AGUARDANDO')[]>([]), [finance, setFinance] = useState<FinanceState[]>([]);
  const [category, setCategory] = useState<Category[]>([]), [access, setAccess] = useState<(keyof typeof accessLabels)[]>([]);
  const [receipt, setReceipt] = useState<'' | 'ASSINADO' | 'SEM'>(''), [divergence, setDivergence] = useState<'' | 'COM' | 'SEM'>(''), [maskCpf, setMaskCpf] = useState(false);
  const students = data.enrollments.filter(item => item.groupId === group).sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const scope: ExportScope = { kind, eventId: event, groupId: group, enrollmentId: student, from: Number(from) || undefined, to: Number(to) || undefined, selection };
  const filters: ExportFilters = { link, delivery, finance, category, access, receipt: receipt || undefined, divergence: divergence || undefined };
  const records = useMemo(() => ticketRecords(data), [data]);
  const incomplete = (kind === 'ALUNO' && !student) || (kind === 'SELECAO' && !selection.trim()) || (kind === 'INTERVALO' && !from && !to);
  const result = incomplete ? null : buildTicketExport(data, { format, scope, filters, maskCpf }, records);
  const unfiltered = incomplete ? 0 : selectTickets(data, scope, {}, records).records.length;
  const label = kind === 'ALUNO' ? students.find(item => item.id === student)?.participant.name ?? 'aluno' : kind === 'TURMA' ? data.groups.find(item => item.id === group)?.title ?? 'turma' : data.events.find(item => item.id === event)?.title ?? 'evento';
  const filtered = unfiltered !== result?.preview.tickets;
  const download = (type: 'csv' | 'xlsx') => {
    if (!result) return;
    const { sheet } = result;
    if (type === 'csv') return save(new Blob([sheetCsv(sheet)], { type: 'text/csv;charset=utf-8' }), exportFileName(format, label, 'csv'));
    const bytes = xlsxBytes(sheet.title, sheet.columns.map(item => item.label), sheet.rows, sheet.columns.flatMap((item, index) => item.type === 'money' ? [index] : []));
    save(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), exportFileName(format, label, 'xlsx'));
  };
  return <AdminDialog title="Exportar ingressos" subtitle="A origem são os próprios ingressos: nenhum fica de fora por não ter baixa, recibo ou pagamento." onClose={onClose} wide
    footer={<><button type="button" className={secondary} onClick={onClose}>Fechar</button>
      <button type="button" className={`${secondary} gap-2`} disabled={!result} onClick={() => download('xlsx')} title="Excel com o número do ingresso como texto (preserva zeros à esquerda)"><FontAwesomeIcon icon={faFileExcel} aria-hidden="true" />Baixar XLSX</button>
      <button type="button" className={`${primary} gap-2`} disabled={!result} onClick={() => download('csv')}><FontAwesomeIcon icon={faFileCsv} aria-hidden="true" />Baixar CSV</button></>}>
    <div className="grid gap-4 text-sm">
      <fieldset><legend className={legend}>Formato</legend><div className="grid gap-1.5 sm:grid-cols-2">{(Object.keys(formatLabels) as ExportFormat[]).map(key => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3"><input type="radio" name="formato" className="accent-[#005b25]" checked={format === key} onChange={() => setFormat(key)} />{formatLabels[key]}</label>)}</div></fieldset>
      <fieldset className="grid gap-2"><legend className={legend}>Abrangência</legend>
        <div className="flex flex-wrap gap-1.5">{(Object.keys(scopeLabels) as ExportScope['kind'][]).map(key => <label key={key} className="flex min-h-10 items-center gap-2 rounded-lg border border-[var(--line)] px-3"><input type="radio" name="abrangencia" className="accent-[#005b25]" checked={kind === key} onChange={() => setKind(key)} />{scopeLabels[key]}</label>)}</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {['EVENTO', 'INTERVALO', 'SELECAO'].includes(kind) && <label className="grid gap-1 font-semibold">Evento<select className={inputStyle} value={event} onChange={e => setEvent(Number(e.target.value))}>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
          {['TURMA', 'ALUNO'].includes(kind) && <label className="grid gap-1 font-semibold">Turma<select className={inputStyle} value={group} onChange={e => { setGroup(Number(e.target.value)); setStudent(''); }}>{data.groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>}
          {kind === 'ALUNO' && <label className="grid gap-1 font-semibold">Aluno<select className={inputStyle} value={student} onChange={e => setStudent(e.target.value)}><option value="">Escolha o aluno</option>{students.map(item => <option key={item.id} value={item.id}>{item.participant.name}{item.status !== 'ATIVA' ? ' (cancelada)' : ''}</option>)}</select></label>}
          {kind === 'INTERVALO' && <div className="grid grid-cols-2 gap-2"><label className="grid gap-1 font-semibold">De nº<input className={inputStyle} inputMode="numeric" value={from} onChange={e => setFrom(e.target.value.replace(/\D/g, ''))} placeholder="500" /></label><label className="grid gap-1 font-semibold">Até nº<input className={inputStyle} inputMode="numeric" value={to} onChange={e => setTo(e.target.value.replace(/\D/g, ''))} placeholder="510" /></label></div>}
          {kind === 'SELECAO' && <label className="grid gap-1 font-semibold">Números ou códigos<input className={inputStyle} value={selection} onChange={e => setSelection(e.target.value)} placeholder="501-505, 510, COTA-AB12" /></label>}
        </div>
        {kind === 'TURMA' && <p className={muted}>Todos os ingressos vinculados aos alunos da turma, de qualquer evento, e os alunos ainda sem ingressos.</p>}
        {kind === 'EVENTO' && <p className={muted}>Todos os ingressos gravados no evento, com e sem aluno (avulsos, vendas, sem vínculo).</p>}
      </fieldset>
      <details className="rounded-xl border border-[var(--line)] p-3"><summary className="cursor-pointer font-bold">Filtros {filtered && <span className={`${chip} ${tones.warn} ml-2`}>ativos</span>}</summary>
        <div className="mt-3 grid gap-3">
          <Toggles title="Situação do vínculo" labels={linkLabels} value={link} onChange={setLink} />
          <Toggles title="Situação da entrega" labels={deliveryLabels} value={delivery} onChange={setDelivery} />
          <Toggles title="Situação financeira" labels={financeLabels} value={finance} onChange={setFinance} />
          <Toggles title="Tipo de ingresso" labels={categoryLabels} value={category} onChange={setCategory} />
          <Toggles title="Portaria" labels={accessLabels} value={access} onChange={setAccess} />
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="grid gap-1 font-semibold">Recebimento assinado<select className={inputStyle} value={receipt} onChange={e => setReceipt(e.target.value as typeof receipt)}><option value="">Todos</option><option value="ASSINADO">Com recibo assinado</option><option value="SEM">Sem recibo assinado</option></select></label>
            <label className="grid gap-1 font-semibold">Divergências<select className={inputStyle} value={divergence} onChange={e => setDivergence(e.target.value as typeof divergence)}><option value="">Todos</option><option value="COM">Só com divergência</option><option value="SEM">Só sem divergência</option></select></label>
          </div>
        </div>
      </details>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-[#005b25]" checked={maskCpf} onChange={e => setMaskCpf(e.target.checked)} />Ocultar parte do CPF (***.456.789-**)</label>
      {result ? <dl role="status" className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--soft)] p-3 sm:grid-cols-4">
        <div><dt className={muted}>Alunos</dt><dd className="text-lg font-black tabular-nums">{result.preview.students}</dd></div>
        <div><dt className={muted}>Ingressos</dt><dd className="text-lg font-black tabular-nums">{result.preview.tickets}{result.preview.unlinked ? <span className={`${muted} block font-normal`}>{result.preview.unlinked} sem aluno</span> : null}</dd></div>
        <div><dt className={muted}>Linhas no arquivo</dt><dd className="text-lg font-black tabular-nums">{result.preview.rows}</dd></div>
        <div><dt className={muted}>Valor (sem devolvidos e cancelados)</dt><dd className="text-lg font-black tabular-nums">{brl(result.preview.value)}</dd></div>
        {filtered && <p className={`${muted} col-span-full`}>Os filtros deixam {result.preview.tickets} de {unfiltered} ingresso(s) desta abrangência.</p>}
        {format === 'CONSOLIDADO' && result.preview.consolidatedTickets !== result.preview.tickets && <p className="col-span-full text-xs font-bold text-red-800">Conferência: o consolidado soma {result.preview.consolidatedTickets} ingresso(s), diferente dos {result.preview.tickets} encontrados.</p>}
      </dl> : <p className={muted}>{kind === 'ALUNO' ? 'Escolha o aluno.' : kind === 'SELECAO' ? 'Informe os números ou códigos.' : 'Informe o intervalo.'}</p>}
      <p className={muted}>CSV para o Excel em português (UTF-8 com BOM, ponto e vírgula). O Excel pode tirar os zeros à esquerda dos números no CSV (001 vira 1); o XLSX mantém o número como texto.</p>
    </div>
  </AdminDialog>;
}
