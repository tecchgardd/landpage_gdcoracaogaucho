import { acceptInviteCommand, inviteClient, openInvite } from '../local/clients';
import { LocalError, serverDataMode } from '../local/mode';

// Convite de acesso do cliente nos dois modos: no servidor, POST /api/clientes/convite (o token nunca passa pelos
// comandos do painel nem pelo banco); na demonstração, as mesmas regras direto no navegador, sem envio de e-mail.
async function post<T>(body: unknown): Promise<T> {
  const response = await fetch('/api/clientes/convite', { method: 'POST', credentials: 'same-origin', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({})) as T & { message?: string; code?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível concluir. Tente de novo.', response.status, payload.code);
  window.dispatchEvent(new Event('cg-local-changed'));
  return payload;
}

export type InviteOutcome = { clientId: string; email: string; expiresAt: string; delivered: boolean; error?: string; link?: string; message?: { title: string; text: string } };
// share: devolve o link mesmo com o e-mail enviado, para a equipe repassar pelo WhatsApp.
export async function sendClientInvite(clientId: string, options: { share?: boolean } = {}): Promise<InviteOutcome> {
  if (serverDataMode) return post({ action: 'enviar', clientId, ...(options.share ? { share: true } : {}) });
  const plan = await inviteClient(clientId);
  return { clientId: plan.clientId, email: plan.email, expiresAt: plan.expiresAt, delivered: false, error: 'Demonstração: o e-mail não é enviado.', link: plan.link, message: plan.message };
}

export type InviteView = { name: string; email: string; reset: boolean; expiresAt: string };
export const openClientInvite = (token: string): Promise<InviteView> => serverDataMode ? post({ action: 'abrir', token }) : openInvite(token);
export const acceptClientInvite = (token: string, password: string): Promise<{ email: string }> => serverDataMode ? post({ action: 'aceitar', token, password }) : acceptInviteCommand(token, password);
