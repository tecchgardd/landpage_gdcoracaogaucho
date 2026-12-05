'use client';

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { localChanged, localKey, readLocal } from '../../services/local/storage';
import { localDataMode } from '../../services/local/mode';
import type { LocalData } from '../../services/local/types';
import { LoadingOverlay } from '../ui/LoadingOverlay';

export const brl = (amount: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
export const localDate = (value: string) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
export const inputStyle = 'w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5 text-gaucho-ink focus:border-gaucho-green focus:outline-none focus:ring-2 focus:ring-gaucho-green/30';
export const primary = 'inline-flex items-center justify-center rounded-lg bg-gaucho-green px-4 py-2.5 text-sm font-bold text-white hover:bg-gaucho-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';
export const secondary = 'inline-flex items-center justify-center rounded-lg border border-gaucho-ink/20 bg-white px-4 py-2.5 text-sm font-bold text-gaucho-ink hover:border-gaucho-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';

export function useLocalData() {
  const [data, setData] = useState<LocalData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!localDataMode) return;
    const refresh = () => {
      try { setData(readLocal()); setError(''); }
      catch (caught) { setError(caught instanceof Error ? caught.message : 'Dados locais indisponíveis.'); }
    };
    const storage = (event: StorageEvent) => { if (!event.key || event.key === localKey) refresh(); };
    refresh();
    window.addEventListener(localChanged, refresh);
    window.addEventListener('storage', storage);
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      clearInterval(timer);
      window.removeEventListener(localChanged, refresh);
      window.removeEventListener('storage', storage);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return { data, error };
}

export function useLocalAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const run = async <T,>(action: () => Promise<T>, success = '') => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true); setMessage(''); setError('');
    try {
      const value = await action();
      setMessage(success);
      return value;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível concluir.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { run, busy, error, message };
}

export function Feedback({ error = '', message = '', busy = false }: { error?: string; message?: string; busy?: boolean }) {
  if (busy) return <LoadingOverlay label="Processando…" detail="Estamos registrando a operação e atualizando os dados." />;
  if (error) return <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">{error}</p>;
  if (message) return <p role="status" className="rounded-lg border border-gaucho-green/20 bg-green-50 px-4 py-3 text-sm font-semibold text-gaucho-green">{message}</p>;
  return null;
}

export function Field({ label, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<input {...props} className={`${inputStyle} ${className}`} /></label>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="space-y-4 rounded-xl border border-gaucho-ink/10 bg-white p-5 sm:p-6">
    <h2 className="font-display text-xl font-bold text-gaucho-ink">{title}</h2>{children}
  </section>;
}
