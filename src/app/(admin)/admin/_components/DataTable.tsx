'use client';

import { useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { inputStyle } from '@/app/_shared/components/local/LocalUi';

// Padrão das tabelas do painel: barra de filtros (busca larga + selects do mesmo tamanho), título da coluna que ordena
// (▲▼, aria-sort), select "Ordenar por" no celular e alinhamento fixo (texto à esquerda, valores à direita, ⋮ no fim).
export type Sort<K extends string> = { key: K; desc: boolean };
export type SortValue = string | number | null | undefined;

export function useSort<K extends string>(key: K, desc = false, onChange?: () => void) {
  const [sort, setSort] = useState<Sort<K>>({ key, desc });
  const sortBy = (next: K) => { setSort(current => ({ key: next, desc: current.key === next ? !current.desc : false })); onChange?.(); };
  const choose = (next: Sort<K>) => { setSort(next); onChange?.(); };
  return { sort, sortBy, choose };
}

// Vazios sempre no fim, nos dois sentidos; texto em pt-BR com números naturais ("Turma 2" antes de "Turma 10").
export function sortRows<T, K extends string>(rows: T[], sort: Sort<K>, value: (row: T, key: K) => SortValue, tie?: (a: T, b: T) => number) {
  return [...rows].sort((a, b) => {
    const x = value(a, sort.key), y = value(b, sort.key);
    const ex = x === null || x === undefined || x === '', ey = y === null || y === undefined || y === '';
    if (ex || ey) return ex === ey ? tie?.(a, b) ?? 0 : ex ? 1 : -1;
    const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-BR', { numeric: true, sensitivity: 'base' });
    return (sort.desc ? -order : order) || (tie?.(a, b) ?? 0);
  });
}

export const theadClass = 'text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]';
export const theadRow = 'border-b border-[var(--line)] bg-[var(--soft)]';
type Align = 'left' | 'right' | 'center';
const justify: Record<Align, string> = { left: 'justify-start', right: 'justify-end', center: 'justify-center' };

// Título de coluna. Com sortKey vira botão de ordenação; first dá o recuo da primeira coluna.
export function Th<K extends string>({ label, sortKey, sort, onSort, align = 'left', first = false, className = '' }: { label: ReactNode; sortKey?: K; sort?: Sort<K>; onSort?: (key: K) => void; align?: Align; first?: boolean; className?: string }) {
  const active = Boolean(sortKey && sort?.key === sortKey);
  const pad = first ? 'pl-3' : 'px-1';
  if (!sortKey || !sort || !onSort) return <th scope="col" className={`${first ? 'pl-5' : 'px-3'} py-3 whitespace-nowrap ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : ''} ${className}`}>{label}</th>;
  return <th scope="col" aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'} className={`${pad} whitespace-nowrap ${className}`}>
    <span className={`flex ${justify[align]}`}><button type="button" onClick={() => onSort(sortKey)} title={`Ordenar por ${typeof label === 'string' ? label.toLowerCase() : 'esta coluna'}`}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-2 uppercase tracking-wider hover:bg-[var(--line)]/40 hover:text-[var(--ink)] ${active ? 'text-[var(--ink)]' : ''}`}>
      {label}<FontAwesomeIcon icon={!active ? faSort : sort.desc ? faSortDown : faSortUp} className={active ? '' : 'opacity-40'} aria-hidden="true" />
    </button></span>
  </th>;
}

// No celular os títulos somem (cartões): o select faz a mesma ordenação.
export function SortSelect<K extends string>({ columns, sort, onChange }: { columns: ReadonlyArray<readonly [K, string]>; sort: Sort<K>; onChange: (sort: Sort<K>) => void }) {
  return <label className="min-w-0 flex-1 basis-44 sm:hidden"><span className="sr-only">Ordenar por</span>
    <select className={inputStyle} value={`${sort.key}:${sort.desc ? 'desc' : 'asc'}`} onChange={event => { const [key, order] = event.target.value.split(':'); onChange({ key: key as K, desc: order === 'desc' }); }}>
      {columns.flatMap(([key, label]) => [<option key={`${key}:asc`} value={`${key}:asc`}>Ordenar: {label} ↑</option>, <option key={`${key}:desc`} value={`${key}:desc`}>Ordenar: {label} ↓</option>])}
    </select></label>;
}

// Barra de filtros: a busca (Search) cresce; os selects têm a mesma largura em todas as telas.
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

export function FilterSelect({ label, value, onChange, children }: { label: string; value: string | number; onChange: (value: string) => void; children: ReactNode }) {
  return <label className="min-w-0 flex-1 basis-44 sm:max-w-60"><span className="sr-only">{label}</span>
    <select className={inputStyle} value={value} onChange={event => onChange(event.target.value)}>{children}</select></label>;
}
