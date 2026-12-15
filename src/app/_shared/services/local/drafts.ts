import { serverDataMode } from './mode';

// Rascunho de formulário do painel (RN01.07). No servidor: arquivo privado por operador e contexto (/api/painel/rascunhos);
// sem armazenamento configurado, a sessão da aba (sobrevive a atualizar a página, some ao fechar). Na demonstração, o
// navegador (dados fictícios). Nunca guarda senha nem token: só textos e marcações do formulário.
export type Draft = { at: string; data: Record<string, string | boolean> };
const sessionKey = (operator: string, context: string) => `cg-rascunho:${operator}:${context}`;
const clean = (data: Record<string, unknown>) => Object.fromEntries(Object.entries(data).filter(([name, value]) => !/senha|password|token/i.test(name) && (typeof value === 'string' || typeof value === 'boolean'))) as Draft['data'];

let serverStore = serverDataMode;
const local = (operator: string) => serverDataMode ? sessionStorage : localStorage;

export async function loadDraft(operator: string, context: string): Promise<Draft | null> {
  if (serverStore) {
    const response = await fetch(`/api/painel/rascunhos?contexto=${encodeURIComponent(context)}`, { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
    if (response?.ok) return await response.json() as Draft;
    if (response?.status === 404) return null;
    if (response?.status !== 503) return null;
    serverStore = false;
  }
  try { const raw = local(operator).getItem(sessionKey(operator, context)); return raw ? JSON.parse(raw) as Draft : null; } catch { return null; }
}

export async function saveDraft(operator: string, context: string, data: Record<string, unknown>) {
  const value = clean(data);
  if (serverStore) {
    const response = await fetch('/api/painel/rascunhos', { method: 'PUT', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contexto: context, data: value }) }).catch(() => null);
    if (response?.ok) return;
    if (response?.status !== 503) return;
    serverStore = false;
  }
  try { local(operator).setItem(sessionKey(operator, context), JSON.stringify({ at: new Date().toISOString(), data: value })); } catch { /* armazenamento cheio ou bloqueado */ }
}

export async function clearDraft(operator: string, context: string) {
  try { local(operator).removeItem(sessionKey(operator, context)); } catch { /* sem armazenamento */ }
  if (serverStore) await fetch(`/api/painel/rascunhos?contexto=${encodeURIComponent(context)}`, { method: 'DELETE', credentials: 'same-origin', cache: 'no-store' }).catch(() => undefined);
}
