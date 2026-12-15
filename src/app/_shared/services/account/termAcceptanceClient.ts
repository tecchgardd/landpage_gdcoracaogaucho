import { LocalError, serverDataMode } from '../local/mode';
import { attachPhysicalTerm, confirmTermAcceptance, createTermRequests, openTermRequest, refuseTermByLink, sendTermCode, type AcceptanceView } from '../local/termAcceptance';
import type { TermRequestChannel } from '../local/types';

// Chamadas do aceite do termo nos dois modos: no servidor, as rotas de /api/termos/* (o token e o código nunca passam
// pelos comandos do painel); na demonstração, as mesmas regras direto no navegador.
async function post<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, { method: 'POST', credentials: 'same-origin', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({})) as T & { message?: string; code?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível concluir. Tente de novo.', response.status, payload.code);
  window.dispatchEvent(new Event('cg-local-changed'));
  return payload;
}

export type CodeSent = { channel: 'WHATSAPP' | 'EMAIL'; to: string; expiresAt: string; demoCode?: string };
export const termLink = {
  open: (token: string): Promise<AcceptanceView> => serverDataMode ? post('/api/termos/aceite', { action: 'abrir', token }) : openTermRequest(token),
  code: (token: string): Promise<CodeSent> => serverDataMode ? post('/api/termos/aceite', { action: 'codigo', token }) : sendTermCode(token),
  confirm: (input: { token: string; code: string; read: boolean; agree: boolean; version: number; contentHash: string }): Promise<string> =>
    serverDataMode ? post<{ code: string }>('/api/termos/aceite', { action: 'confirmar', ...input }).then(result => result.code) : confirmTermAcceptance(input),
  refuse: (token: string, reason: string): Promise<unknown> => serverDataMode ? post('/api/termos/aceite', { action: 'recusar', token, reason, confirm: true }) : refuseTermByLink(token, reason)
};

export type RequestOutcome = {
  created: Array<{ requestId: string; enrollmentId: string; name: string; channel: TermRequestChannel; delivered: boolean; error?: string; link?: string; message?: { title: string; text: string }; phone?: string; email?: string; manual?: boolean }>;
  skipped: Array<{ enrollmentId: string; name: string; reason: string }>;
};
// Equipe: cria as solicitações. No servidor já envia pela Z-API/Gmail; o que não saiu volta com o link para envio manual.
export async function requestTermAcceptance(enrollmentIds: string[], channel: TermRequestChannel): Promise<RequestOutcome> {
  if (serverDataMode) return post('/api/termos/solicitacoes', { enrollmentIds, channel });
  const plan = await createTermRequests({ enrollmentIds, channel });
  return { created: plan.created.map(item => ({ ...item, delivered: false, manual: true })), skipped: plan.skipped };
}

const readDataUrl = (file: File) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new LocalError('Não foi possível ler o arquivo.')); reader.readAsDataURL(file); });
export async function uploadPhysicalTerm(input: { enrollmentId: string; signedOn: string; note: string; file: File }) {
  if (!serverDataMode) return attachPhysicalTerm({ enrollmentId: input.enrollmentId, signedOn: input.signedOn, note: input.note, name: input.file.name, dataUrl: await readDataUrl(input.file) });
  const form = new FormData();
  form.set('enrollmentId', input.enrollmentId); form.set('signedOn', input.signedOn); form.set('note', input.note); form.set('arquivo', input.file);
  const response = await fetch('/api/termos/fisico', { method: 'POST', credentials: 'same-origin', body: form });
  const payload = await response.json().catch(() => ({})) as { id?: string; message?: string; code?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível anexar o termo.', response.status, payload.code);
  window.dispatchEvent(new Event('cg-local-changed'));
  return payload.id ?? '';
}
