'use client';

import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { Field, inputStyle } from '@/app/_shared/components/local/LocalUi';
import { financeDay, financePeriods, financeSegments, type FinanceFilter, type FinancePeriod } from '@/app/_shared/services/local/financeReporting';
import type { LocalData } from '@/app/_shared/services/local/types';
import { card } from './DashboardKit';

export function FinanceFilters({ data, filter, onFilter, period, onPeriod, custom, onCustom }: { data: LocalData; filter: FinanceFilter; onFilter: (value: FinanceFilter) => void; period: FinancePeriod; onPeriod: (value: FinancePeriod) => void; custom: { start: string; end: string }; onCustom: (value: { start: string; end: string }) => void }) {
  const context = filter.groupId ? `g:${filter.groupId}` : filter.eventId ? `e:${filter.eventId}` : '';
  return <section aria-label="Filtros financeiros" className={`${card} grid gap-3 !p-4 sm:grid-cols-2 xl:grid-cols-3`}>
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Período<select className={inputStyle} value={period} onChange={event => onPeriod(event.target.value as FinancePeriod)}>{Object.entries(financePeriods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Atividade<select className={inputStyle} value={filter.segment ?? ''} onChange={event => onFilter({ ...filter, segment: event.target.value as FinanceFilter['segment'] })}><option value="">Todas as atividades</option>{Object.entries(financeSegments).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Turma ou evento<select className={inputStyle} value={context} onChange={event => { const [kind, id] = event.target.value.split(':'); onFilter({ ...filter, groupId: kind === 'g' ? Number(id) : undefined, eventId: kind === 'e' ? Number(id) : undefined }); }}><option value="">Todas as turmas e eventos</option><optgroup label="Turmas">{data.groups.map(group => <option key={group.id} value={`g:${group.id}`}>{group.title}</option>)}</optgroup><optgroup label="Eventos">{data.events.map(event => <option key={event.id} value={`e:${event.id}`}>{event.title}</option>)}</optgroup></select></label>
    {period === 'PERSONALIZADO' && <><DateField label="Data inicial" min="2000-01-01" max={custom.end || financeDay()} value={custom.start} onChange={start => onCustom({ ...custom, start })} /><DateField label="Data final" min={custom.start || '2000-01-01'} max={financeDay()} value={custom.end} onChange={end => onCustom({ ...custom, end })} /></>}
  </section>;
}
