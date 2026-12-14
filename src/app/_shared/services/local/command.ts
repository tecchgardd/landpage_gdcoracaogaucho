import { LocalError, serverDataMode } from './mode';

// Cada operação que grava dados tem um nome estável ("turmas/salvar"). No servidor, o nome aponta para a regra;
// no navegador em modo servidor, a mesma função vira uma chamada a POST /api/painel/comandos/<nome>.
type Impl = (...args: never[]) => unknown;
const registry = new Map<string, Impl>();
export const commandChanged = 'cg-local-changed';

async function remote(name: string, args: unknown[]) {
  const response = await fetch(`/api/painel/comandos/${name}`, {
    method: 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ args })
  }).catch(() => { throw new LocalError('Sem conexão com a internet. Esta operação precisa estar online; a chamada da aula pode ser feita no modo offline.', 0, 'OFFLINE'); });
  const payload = await response.json().catch(() => ({})) as { data?: unknown; message?: string; code?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível concluir a operação.', response.status, payload.code);
  window.dispatchEvent(new Event(commandChanged));
  return payload.data;
}

export function command<A extends unknown[], R>(name: string, impl: (...args: A) => R): (...args: A) => R {
  // No `next dev`, a edição de um arquivo reavalia o módulo e registra a regra de novo: vale a versão nova.
  if (registry.has(name) && registry.get(name) !== impl && process.env.NODE_ENV !== 'development') throw new Error(`Comando duplicado: ${name}`);
  registry.set(name, impl as Impl);
  if (serverDataMode && typeof window !== 'undefined') return ((...args: A) => remote(name, args)) as unknown as (...args: A) => R;
  return impl;
}

export const commandNamed = (name: string) => registry.get(name) as ((...args: unknown[]) => unknown) | undefined;
export const commandNames = () => [...registry.keys()].sort();
