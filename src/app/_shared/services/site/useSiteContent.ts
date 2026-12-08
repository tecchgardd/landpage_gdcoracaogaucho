'use client';

import { useEffect, useState } from 'react';
import { setWhatsappNumber } from '../../components/site/whatsapp';
import { localDataMode, serverDataMode } from '../local/mode';
import { localChanged, localKey } from '../local/storage';
import { defaultCompany, defaultSiteContent, mergeCompany, mergeSiteContent, type CompanyProfile, type SiteContent } from './siteContent';

type State = { content: SiteContent; company: CompanyProfile };
const initial: State = { content: defaultSiteContent, company: defaultCompany };
let cache: { raw: string | null; state: State } = { raw: null, state: initial };

// No modo local, o que a equipe salva em Configurações › Site fica neste navegador.
// A primeira pintura usa o texto original (igual ao do servidor) e troca logo depois de montar.
function read(): State {
  const raw = localStorage.getItem(localKey);
  if (raw === cache.raw) return cache.state;
  let state = initial;
  try { const data = raw ? JSON.parse(raw) as { siteContent?: Partial<SiteContent>; company?: Partial<CompanyProfile> } : {}; state = { content: mergeSiteContent(data.siteContent), company: mergeCompany(data.company) }; } catch { /* dados inválidos mantêm o conteúdo original */ }
  cache = { raw, state };
  setWhatsappNumber(state.company.whatsapp);
  return state;
}

// Modo servidor: o conteúdo salvo pela equipe vem do banco (GET /api/public/site), uma vez por carregamento.
let remote: Promise<State> | undefined;
function fetchRemote() {
  remote ??= fetch('/api/public/site', { credentials: 'same-origin' }).then(response => response.ok ? response.json() : {})
    .then((data: { siteContent?: Partial<SiteContent> | null; company?: Partial<CompanyProfile> | null }) => {
      const state = { content: mergeSiteContent(data.siteContent ?? undefined), company: mergeCompany(data.company ?? undefined) };
      setWhatsappNumber(state.company.whatsapp);
      return state;
    }).catch(() => { remote = undefined; return initial; });
  return remote;
}

// Prévia em Configurações › Site: a landing abre num iframe com ?previa e recebe o rascunho da equipe por postMessage.
export const sitePreviewMessage = 'cg-site-previa';
export const sitePreviewReady = 'cg-site-previa-pronta';
let preview: State | undefined;
const previewListeners = new Set<(state: State) => void>();
const inPreview = () => window.parent !== window && new URLSearchParams(window.location.search).has('previa');
function listenPreview() {
  if ((window as { cgPreview?: boolean }).cgPreview) return;
  (window as { cgPreview?: boolean }).cgPreview = true;
  window.addEventListener('message', (event: MessageEvent<{ type?: string; content?: Partial<SiteContent>; company?: Partial<CompanyProfile> }>) => {
    if (event.origin !== window.location.origin || event.data?.type !== sitePreviewMessage) return;
    preview = { content: mergeSiteContent(event.data.content), company: mergeCompany(event.data.company) };
    previewListeners.forEach(listener => listener(preview!));
  });
  window.parent.postMessage({ type: sitePreviewReady }, window.location.origin);
}

export function useSiteContent() {
  const [state, setState] = useState(initial);
  useEffect(() => {
    if (inPreview()) { listenPreview(); if (preview) setState(preview); previewListeners.add(setState); return () => { previewListeners.delete(setState); }; }
    if (serverDataMode) { let alive = true; void fetchRemote().then(value => { if (alive) setState(value); }); return () => { alive = false; }; }
    if (!localDataMode) return;
    const load = () => setState(read());
    load();
    window.addEventListener(localChanged, load);
    window.addEventListener('storage', load);
    return () => { window.removeEventListener(localChanged, load); window.removeEventListener('storage', load); };
  }, []);
  return state;
}
