import { localDataMode, LocalError } from './mode';
import { refreshSampleCopy, seedLocalData } from './seed';
import { staffRoles, type LocalData } from './types';

export const localKey = 'cg-fluxos-funcionais-v1';
export const localChanged = 'cg-local-changed';
let initial: LocalData | undefined;

export function readLocal(): LocalData {
  if (!localDataMode || typeof window === 'undefined') throw new LocalError('A demonstração está disponível apenas no navegador.', 404);
  const value = localStorage.getItem(localKey);
  if (value) {
    try {
      const parsed = JSON.parse(value) as LocalData;
      if (parsed.version === 1) {
        refreshSampleCopy(parsed);
        // Os perfis selecionados no painel antigo não são sessões autenticadas.
        if (!parsed.staff || !staffRoles.includes(parsed.staff.role) || !Number.isFinite(parsed.staff.expiresAt) || parsed.staff.expiresAt <= Date.now()) {
          parsed.staff = null;
        }
        return parsed;
      }
    } catch { /* Estado inválido não deve substituir uma base existente. */ }
    throw new LocalError('Não foi possível ler os dados locais deste navegador.');
  }
  initial ??= seedLocalData();
  return structuredClone(initial);
}

// Uma gravação para todo o fluxo. Web Locks serializa abas do mesmo navegador.
export async function updateLocal<T>(action: (data: LocalData) => T): Promise<T> {
  const commit = () => {
    const data = readLocal();
    const result = action(data);
    localStorage.setItem(localKey, JSON.stringify(data));
    window.dispatchEvent(new Event(localChanged));
    return result;
  };
  return navigator.locks ? navigator.locks.request(localKey, commit) : commit();
}
