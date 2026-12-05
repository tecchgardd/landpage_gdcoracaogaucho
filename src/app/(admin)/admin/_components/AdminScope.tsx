'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { inputStyle } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import type { Group, LocalData } from '@/app/_shared/services/local/types';

type Scope = { city: string; groupId: number };
type ScopeValue = Scope & { setCity: (city: string) => void; setGroup: (id: number) => void; inScope: (group?: Group) => boolean };
const ScopeContext = createContext<ScopeValue | null>(null);
const key = 'cg-admin-escopo';

// Todo módulo começa por cidade e depois turma (documento mestre, seção 5). A escolha vale para todas as páginas.
export function AdminScopeProvider({ children }: { children: React.ReactNode }) {
  const [scope, setScope] = useState<Scope>({ city: '', groupId: 0 });
  useEffect(() => { try { const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Scope | null; if (saved) setScope(saved); } catch { /* escopo inválido volta ao padrão */ } }, []);
  const save = (next: Scope) => { setScope(next); sessionStorage.setItem(key, JSON.stringify(next)); };
  const value = useMemo<ScopeValue>(() => ({
    ...scope,
    setCity: city => save({ city, groupId: 0 }),
    setGroup: groupId => save({ ...scope, groupId }),
    inScope: group => Boolean(group) && (!scope.city || group!.city === scope.city) && (!scope.groupId || group!.id === scope.groupId)
  }), [scope]);
  return <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>;
}

export function useAdminScope() {
  const value = useContext(ScopeContext);
  if (!value) throw new Error('useAdminScope precisa do AdminScopeProvider.');
  return value;
}

export const citiesOf = (data: LocalData) => Array.from(new Set(data.groups.map(group => group.city).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'));

export function ScopeBar({ data }: { data: LocalData }) {
  const scope = useAdminScope();
  const groups = data.groups.filter(group => !scope.city || group.city === scope.city);
  const current = groups.filter(isCurrent);
  const previous = groups.filter(group => !isCurrent(group));
  return <div className="grid gap-3 rounded-xl border border-gaucho-ink/10 bg-white p-3 sm:grid-cols-2 sm:p-4" role="group" aria-label="Filtrar por cidade e turma">
    <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-gaucho-ink/60">Cidade
      <select className={inputStyle} value={scope.city} onChange={event => scope.setCity(event.target.value)}>
        <option value="">Todas as cidades</option>{citiesOf(data).map(city => <option key={city} value={city}>{city}</option>)}
      </select>
    </label>
    <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-gaucho-ink/60">Turma
      <select className={inputStyle} value={scope.groupId} onChange={event => scope.setGroup(Number(event.target.value))}>
        <option value={0}>Todas as turmas{scope.city ? ` de ${scope.city}` : ''}</option>
        {current.length > 0 && <optgroup label="Turmas atuais">{current.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}</optgroup>}
        {previous.length > 0 && <optgroup label="Turmas anteriores">{previous.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}</optgroup>}
      </select>
    </label>
  </div>;
}
