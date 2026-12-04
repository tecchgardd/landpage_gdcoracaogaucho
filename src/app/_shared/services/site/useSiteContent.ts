'use client';

import { useEffect, useState } from 'react';
import { setWhatsappNumber } from '../../components/site/whatsapp';
import { localDataMode } from '../local/mode';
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

export function useSiteContent() {
  const [state, setState] = useState(initial);
  useEffect(() => {
    if (!localDataMode) return;
    const load = () => setState(read());
    load();
    window.addEventListener(localChanged, load);
    window.addEventListener('storage', load);
    return () => { window.removeEventListener(localChanged, load); window.removeEventListener('storage', load); };
  }, []);
  return state;
}
