'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faFileCsv, faFilePdf, faFilterCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { buildReport, reportCatalog, reportCities, reportCsv, reportFileName, reportGroups, reportKinds, type ReportFilter, type ReportKind } from '@/app/_shared/services/local/reports';
import type { LocalData } from '@/app/_shared/services/local/types';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import { SettingsCard } from './SettingsCard';

const previewLimit = 100;
const label = 'grid min-w-0 gap-1.5 text-sm font-semibold';
function download(content: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

// Relatórios: escolha cidade, turma e período; cada relatório mostra a prévia e baixa em Excel (CSV) ou PDF.
export function ReportsPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const grantKey = grantsOf(data).join(',');
  const kinds = useMemo(() => reportKinds.filter(kind => grantKey.split(',').includes(reportCatalog[kind].grant)), [grantKey]);
  const [filter, setFilter] = useState<ReportFilter>({});
  const [selected, setSelected] = useState<ReportKind | null>(kinds[0] ?? null);
  const cities = reportCities(data);
  const groups = reportGroups(data, filter.city);
  const reports = useMemo(() => Object.fromEntries(kinds.map(kind => [kind, buildReport(data, kind, filter)])), [data, filter, kinds]);
  const current = selected ? reports[selected] : undefined;
  const set = (patch: Partial<ReportFilter>) => setFilter(value => ({ ...value, ...patch }));
  const filtered = Boolean(filter.city || filter.groupId || filter.from || filter.to || filter.includeCanceled);
  const csv = (kind: ReportKind) => { const report = reports[kind]; download(reportCsv(report), 'text/csv;charset=utf-8', reportFileName(report, 'csv')); };
  const pdf = (kind: ReportKind) => action.run(async () => {
    const { reportPdf } = await import('@/app/_shared/services/documents/reportPdf');
    const report = reports[kind];
    download(await reportPdf(report, mergeCompany(data.company).name) as BlobPart, 'application/pdf', reportFileName(report, 'pdf'));
  });
  if (!kinds.length) return <Feedback error="Seu perfil não tem acesso a nenhum relatório." />;

  return <div className="grid min-w-0 gap-4">
    <SettingsCard title="Filtros" subtitle="Valem para todos os relatórios. O período usa a data indicada em cada relatório." bodyClassName="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_10rem_10rem_auto]"
      actions={filtered ? <button type="button" className={secondary + ' min-h-11 gap-2'} onClick={() => setFilter({})}><FontAwesomeIcon icon={faFilterCircleXmark} aria-hidden="true" />Limpar filtros</button> : undefined}>
      <label className={label}>Cidade<select className={inputStyle} value={filter.city ?? ''} onChange={event => set({ city: event.target.value || undefined, groupId: undefined })}><option value="">Todas</option>{cities.map(city => <option key={city}>{city}</option>)}</select></label>
      <label className={label}>Turma<select className={inputStyle} value={filter.groupId ?? ''} onChange={event => set({ groupId: Number(event.target.value) || undefined })}><option value="">Todas{filter.city ? ` de ${filter.city}` : ''}</option>{groups.map(group => <option key={group.id} value={group.id}>{group.title}{filter.city ? '' : ` · ${group.city}`}</option>)}</select></label>
      <label className={label}>De<input type="date" className={inputStyle} value={filter.from ?? ''} max={filter.to} onChange={event => set({ from: event.target.value || undefined })} /></label>
      <label className={label}>Até<input type="date" className={inputStyle} value={filter.to ?? ''} min={filter.from} onChange={event => set({ to: event.target.value || undefined })} /></label>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-gaucho-green" checked={Boolean(filter.includeCanceled)} onChange={event => set({ includeCanceled: event.target.checked || undefined })} />Incluir canceladas</label>
    </SettingsCard>

    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{kinds.map(kind => { const info = reportCatalog[kind], count = reports[kind].rows.length, active = selected === kind; return <li key={kind}>
      <article className={`flex h-full flex-col gap-3 rounded-2xl border bg-[var(--surface)] p-4 transition ${active ? 'border-gaucho-green ring-1 ring-gaucho-green' : 'border-[var(--line)]'}`}>
        <div className="flex items-start justify-between gap-3"><h2 className="font-display text-lg font-black">{info.title}</h2><span className="shrink-0 rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--muted)]">{count} {count === 1 ? 'registro' : 'registros'}</span></div>
        <p className="flex-1 text-sm text-[var(--muted)]">{info.description}{info.period && <span className="mt-1 block text-xs">Período: {info.period}.</span>}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={active} className={secondary + ' min-h-10 gap-2 !px-3 text-xs'} onClick={() => setSelected(kind)}><FontAwesomeIcon icon={faEye} aria-hidden="true" />Ver</button>
          <button type="button" className={secondary + ' min-h-10 gap-2 !px-3 text-xs'} disabled={!count} onClick={() => csv(kind)}><FontAwesomeIcon icon={faFileCsv} aria-hidden="true" className="text-gaucho-green" />Excel (CSV)</button>
          <button type="button" className={secondary + ' min-h-10 gap-2 !px-3 text-xs'} disabled={!count || action.busy} onClick={() => void pdf(kind)}><FontAwesomeIcon icon={faFilePdf} aria-hidden="true" className="text-gaucho-red" />PDF</button>
        </div>
      </article>
    </li>; })}</ul>
    <Feedback error={action.error} />

    {current && <SettingsCard title={`Prévia: ${current.title}`} subtitle={`${current.filters} · ${current.rows.length} ${current.rows.length === 1 ? 'registro' : 'registros'}${current.rows.length > previewLimit ? `, mostrando os ${previewLimit} primeiros` : ''}`} bodyClassName="!p-0">
      {current.rows.length ? <div className="max-h-[32rem] overflow-auto">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="sticky top-0 bg-[var(--soft)] text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr>{current.columns.map(column => <th key={column} scope="col" className="whitespace-nowrap px-4 py-2.5">{column}</th>)}</tr></thead>
          <tbody className="divide-y divide-[var(--line)]">{current.rows.slice(0, previewLimit).map((row, index) => <tr key={index} className="hover:bg-[var(--soft)]">{row.map((value, column) => <td key={column} className={`whitespace-nowrap px-4 py-2 ${column === 0 ? 'font-semibold' : ''}`}>{value}</td>)}</tr>)}</tbody>
        </table>
      </div> : <p className="px-4 py-8 text-center text-sm text-[var(--muted)] sm:px-6">Nenhum registro com estes filtros.</p>}
    </SettingsCard>}
  </div>;
}
