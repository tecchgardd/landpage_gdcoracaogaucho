import { commandChanged } from './command';
import { LocalError, serverDataMode } from './mode';
import { signTerm, type TermSignInput } from './termSigning';

// Envio da assinatura do termo. No servidor vai por POST /api/termos/assinar (gera o PDF e grava em área privada);
// na demonstração, o mesmo conjunto de regras roda no navegador.
export async function submitTermSignature(input: TermSignInput): Promise<{ code: string; created: boolean }> {
  if (!serverDataMode) return { code: await signTerm(input), created: true };
  const response = await fetch('/api/termos/assinar', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const payload = await response.json().catch(() => ({})) as { code?: string; created?: boolean; message?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível registrar a assinatura. Tente de novo.', response.status, payload.code);
  window.dispatchEvent(new Event(commandChanged));
  return { code: payload.code ?? '', created: Boolean(payload.created) };
}
