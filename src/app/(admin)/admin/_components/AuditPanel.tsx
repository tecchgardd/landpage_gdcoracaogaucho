'use client';

import { useMemo, useState } from 'react';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { inputStyle, localDate, Panel, secondary } from '@/app/_shared/components/local/LocalUi';
import { auditCategories, auditCategory } from '@/app/_shared/services/local/audit';
import type { Audit } from '@/app/_shared/services/local/types';
import { roles } from '@/app/_shared/services/local/workflow';

const actorLabels: Record<Audit['actor'], string> = {
  aluno: 'Aluno',
  sistema: 'Sistema',
  admin: roles.admin.label,
  professor: roles.professor.label,
  financeiro: roles.financeiro.label,
  evento: roles.evento.label,
  suporte: roles.suporte.label
};
const initialFilters = { search: '', category: '', actor: '', from: '', to: '' };
const pageSize = 25;
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const labelStyle = 'grid min-w-0 content-start gap-1.5 text-sm font-semibold';
const controlStyle = `${inputStyle} h-11 min-w-0 text-sm font-normal`;

export function AuditPanel({ entries }: { entries: Audit[] }) {
  const [filters, setFilters] = useState(initialFilters);
  const [limit, setLimit] = useState(pageSize);

  const operations = useMemo(() => entries.map(item => {
    const category = auditCategory(item.action);
    const role = actorLabels[item.actor] ?? item.actor;
    const actor = item.by ? `${item.by} · ${role}` : role;
    const timestamp = new Date(item.at);
    const day = Number.isNaN(timestamp.getTime()) ? '' : dayFormat.format(timestamp);
    const searchText = normalize([item.action, actor, item.actor, item.target, item.before, item.after, item.reason, auditCategories[category]].join(' '));
    return { item, actor, category, day, searchText };
  }), [entries]);

  const query = filters.search.trim().split(/\s+/).filter(Boolean).map(normalize);
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to);
  const hasFilters = Object.values(filters).some(Boolean);
  const matches = invalidRange ? [] : operations.filter(({ item, category, day, searchText }) =>
    (!filters.category || category === filters.category) &&
    (!filters.actor || item.actor === filters.actor) &&
    (!(filters.from || filters.to) || (day && (!filters.from || day >= filters.from) && (!filters.to || day <= filters.to))) &&
    query.every(term => searchText.includes(term))
  );

  function setFilter(key: keyof typeof initialFilters, value: string) {
    setFilters(current => ({ ...current, [key]: value }));
    setLimit(pageSize);
  }

  function clearFilters() {
    setFilters(initialFilters);
    setLimit(pageSize);
  }

  return <Panel title="Histórico de operações">
    <div role="group" aria-label="Filtros do histórico" className="grid gap-3 rounded-xl bg-[var(--soft)] p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-12">
      <label className={`${labelStyle} sm:col-span-2 xl:col-span-3`}>Buscar operação
        <span className="relative">
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
          <input type="search" placeholder="Ação, ref. ou motivo" className={`${controlStyle} pl-9 placeholder:text-[var(--muted)]`} value={filters.search} onChange={event => setFilter('search', event.target.value)} />
        </span>
      </label>
      <label className={`${labelStyle} xl:col-span-3`}>Categoria
        <select className={controlStyle} value={filters.category} onChange={event => setFilter('category', event.target.value)}>
          <option value="">Todas as categorias</option>
          {Object.entries(auditCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className={`${labelStyle} xl:col-span-2`}>Responsável
        <select className={controlStyle} value={filters.actor} onChange={event => setFilter('actor', event.target.value)}>
          <option value="">Todos os perfis</option>
          {Object.entries(actorLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:col-span-2 xl:col-span-4">
        <label className={labelStyle}>De
          <input type="date" className={controlStyle} value={filters.from} max={filters.to || undefined} aria-invalid={invalidRange || undefined} aria-describedby={invalidRange ? 'audit-period-error' : undefined} onChange={event => setFilter('from', event.target.value)} />
        </label>
        <label className={labelStyle}>Até
          <input type="date" className={controlStyle} value={filters.to} min={filters.from || undefined} aria-invalid={invalidRange || undefined} aria-describedby={invalidRange ? 'audit-period-error' : undefined} onChange={event => setFilter('to', event.target.value)} />
        </label>
      </div>
      {invalidRange && <p id="audit-period-error" role="alert" className="text-sm font-semibold text-red-800 sm:col-span-full">A data final deve ser igual ou posterior à inicial.</p>}
    </div>
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[var(--line)] pb-2">
      <p role="status" className="text-sm text-[var(--muted)]">
        {matches.length > limit && <span>Exibindo {limit} de </span>}
        {matches.length} {matches.length === 1 ? 'operação' : 'operações'}{matches.length > 0 && <span className="hidden sm:inline"> · Mais recentes primeiro</span>}
      </p>
      <button type="button" className={secondary} disabled={!hasFilters} onClick={clearFilters}>Limpar filtros</button>
    </div>
    {matches.length > 0 ? <>
      <ul className="divide-y divide-[var(--line)]">
        {matches.slice(0, limit).map(({ item, actor, category }) => <li key={item.id} className="grid gap-x-4 gap-y-1 py-3 text-sm first:pt-0 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <strong>{item.action}</strong>
              <span className="rounded-md bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--muted)]">{auditCategories[category]}</span>
            </div>
            {(item.before || item.after) && <p className="mt-1 text-[var(--ink-2)]">{item.before ? `${item.before} → ${item.after ?? '—'}` : item.after}</p>}
            {item.reason && <p className="mt-1 text-[var(--muted)]">Motivo: {item.reason}</p>}
          </div>
          <p className="text-[var(--ink-2)]">{actor}<span className="ml-2 text-xs text-[var(--muted)] [overflow-wrap:anywhere] md:ml-0 md:block">Ref. {item.target}</span></p>
          <time dateTime={item.at} className="whitespace-nowrap tabular-nums text-[var(--muted)] md:text-right">{localDate(item.at)}</time>
        </li>)}
      </ul>
      {matches.length > limit && <button type="button" className={secondary} onClick={() => setLimit(current => current + pageSize)}>Mostrar mais operações</button>}
    </> : !invalidRange && <p className="py-4 text-sm text-[var(--muted)]">
      {entries.length ? 'Nenhuma operação corresponde aos filtros. Ajuste ou limpe os filtros para buscar novamente.' : 'As operações registradas neste navegador aparecerão aqui.'}
    </p>}
  </Panel>;
}
