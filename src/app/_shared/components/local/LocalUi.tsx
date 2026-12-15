'use client';

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { localChanged, localKey, readLocal } from '../../services/local/storage';
import { localDataMode, serverDataMode } from '../../services/local/mode';
import type { LocalData } from '../../services/local/types';
import { LoadingOverlay } from '../ui/LoadingOverlay';

export const brl = (amount: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
export const localDate = (value: string) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
export const inputStyle = 'min-h-11 min-w-0 w-full max-w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5 text-base text-gaucho-ink focus:border-gaucho-green focus:outline-none focus:ring-2 focus:ring-gaucho-green/30';
export const primary = 'inline-flex items-center justify-center rounded-lg bg-gaucho-green px-4 py-2.5 text-sm font-bold text-white hover:bg-gaucho-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';
export const secondary = 'inline-flex items-center justify-center rounded-lg border border-gaucho-ink/20 bg-white px-4 py-2.5 text-sm font-bold text-gaucho-ink hover:border-gaucho-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';

// Gravação numa aba avisa as outras abas do mesmo site (BroadcastChannel): a visível atualiza na hora, as escondidas ao voltar.
const otherTabChanged = 'cg-other-tab-changed';
let tabsLinked = false;
function linkTabs() {
  if (tabsLinked || typeof BroadcastChannel === 'undefined') return;
  tabsLinked = true;
  const channel = new BroadcastChannel('cg-dados');
  window.addEventListener(localChanged, event => { if ((event as CustomEvent).detail !== 'leitura') channel.postMessage('mudou'); });
  channel.onmessage = () => window.dispatchEvent(new Event(otherTabChanged));
}

export function useLocalData() {
  const [data, setData] = useState<LocalData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!localDataMode) return;
    let latest = 0;
    // Modo servidor: os dados vêm do banco por GET /api/painel/estado (só o que esta sessão pode ver).
    const refresh = serverDataMode ? () => {
      const call = ++latest;
      fetch('/api/painel/estado', { credentials: 'same-origin', cache: 'no-store' })
        .then(async response => { const payload = await response.json(); if (!response.ok) throw new Error(payload.message || 'Não foi possível carregar os dados.'); return payload as LocalData; })
        .then(value => { if (call === latest) { setData(value); setError(''); } })
        .catch((caught: Error) => { if (call === latest) setError(caught.message); });
    } : () => {
      try { setData(readLocal()); setError(''); }
      catch (caught) { setError(caught instanceof Error ? caught.message : 'Dados locais indisponíveis.'); }
    };
    const storage = (event: StorageEvent) => { if (!event.key || event.key === localKey) refresh(); };
    // Cada leitura no modo servidor traz o banco inteiro (cota de transferência do Neon): atualiza a cada 2 min só com a
    // aba visível, e ao voltar para a aba no máximo a cada 20 s. Gravações (localChanged) atualizam na hora.
    let last = Date.now();
    let stale = false;
    const fetchNow = () => { last = Date.now(); stale = false; refresh(); };
    const back = () => { if (document.visibilityState === 'visible' && (stale || Date.now() - last > 20_000)) fetchNow(); };
    const other = () => { if (document.visibilityState === 'visible') fetchNow(); else stale = true; };
    refresh();
    if (serverDataMode) linkTabs();
    window.addEventListener(localChanged, fetchNow);
    window.addEventListener(otherTabChanged, other);
    window.addEventListener('storage', storage);
    window.addEventListener('focus', back);
    document.addEventListener('visibilitychange', back);
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') fetchNow(); }, 120_000);
    return () => {
      clearInterval(timer);
      window.removeEventListener(localChanged, fetchNow);
      window.removeEventListener(otherTabChanged, other);
      window.removeEventListener('storage', storage);
      window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', back);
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
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}<input {...props} className={`${inputStyle} ${className}`} /></label>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="cg-panel min-w-0 space-y-4 rounded-xl border border-gaucho-ink/10 bg-white p-4 sm:p-6">
    <h2 className="font-display text-xl font-bold text-gaucho-ink">{title}</h2>{children}
  </section>;
}
