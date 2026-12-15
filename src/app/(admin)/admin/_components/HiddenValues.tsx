'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { brl } from '@/app/_shared/components/local/LocalUi';

// Valores em R$ dos cards começam desfocados; a escolha vale para a aba (sessionStorage) e para todos os cards ao mesmo tempo.
const key = 'cg_admin_valores_visiveis';
const listeners = new Set<() => void>();
const read = () => { try { return sessionStorage.getItem(key) !== '1'; } catch { return true; } };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const setValuesHidden = (hidden: boolean) => { try { if (hidden) sessionStorage.removeItem(key); else sessionStorage.setItem(key, '1'); } catch {} listeners.forEach(listener => listener()); };
export const useValuesHidden = () => useSyncExternalStore(subscribe, read, () => true);

export const blurClass = (hidden: boolean) => hidden ? 'select-none blur-[7px] transition-[filter]' : 'transition-[filter]';
export const maskText = (hidden: boolean, text: string) => hidden ? 'valor oculto' : text;

export function Hidden({ hidden, children }: { hidden: boolean; children: ReactNode }) {
  if (!hidden) return <>{children}</>;
  return <span className="inline-block"><span aria-hidden="true" className={blurClass(true)}>{children}</span><span className="sr-only">Valor oculto</span></span>;
}

export function Money({ value }: { value: number }) {
  return <Hidden hidden={useValuesHidden()}>{brl(value)}</Hidden>;
}

export function ValuesToggle({ className = '' }: { className?: string }) {
  const hidden = useValuesHidden();
  return <button type="button" aria-pressed={!hidden} onClick={() => setValuesHidden(!hidden)} title={hidden ? 'Mostrar valores' : 'Ocultar valores'} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink-2)] shadow-[var(--shadow-sm)] transition hover:text-[var(--ink)] ${className}`}><FontAwesomeIcon icon={hidden ? faEye : faEyeSlash} className="w-4" aria-hidden="true" />{hidden ? 'Mostrar valores' : 'Ocultar valores'}</button>;
}
