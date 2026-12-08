import { createHmac, timingSafeEqual } from 'node:crypto';
import { LocalError } from '../local/mode';
import type { InboundMessage } from '../local/inbox';

// Instagram do grupo pela API de mensagens da Meta (Instagram com login do Instagram). Credenciais só no servidor.
// Sem configuração, a central mostra o canal como desconectado. Nada de texto ou identificador de pessoa nos logs.
export type InstagramConfig = { token: string; appSecret: string; verifyToken: string; api: string };
const graph = 'https://graph.instagram.com/v23.0';

export function instagramConfig(env: NodeJS.ProcessEnv = process.env): InstagramConfig | null {
  const token = env.INSTAGRAM_ACCESS_TOKEN?.trim(), appSecret = env.INSTAGRAM_APP_SECRET?.trim(), verifyToken = env.INSTAGRAM_VERIFY_TOKEN?.trim();
  if (!token || !appSecret || !verifyToken) return null;
  return { token, appSecret, verifyToken, api: env.INSTAGRAM_API_URL?.trim() || graph };
}

export function requireInstagram() {
  const config = instagramConfig();
  if (!config) throw new LocalError('O Instagram ainda não foi conectado.', 503, 'INSTAGRAM_NAO_CONFIGURADO');
  return config;
}

const same = (a: string, b: string) => { const left = Buffer.from(a), right = Buffer.from(b); return left.length === right.length && timingSafeEqual(left, right); };

// A Meta assina o corpo cru com o segredo do app (cabeçalho X-Hub-Signature-256: sha256=<hex>).
export function validInstagramSignature(body: string, header: string | null, appSecret: string) {
  if (!header?.startsWith('sha256=')) return false;
  return same(header.slice(7), createHmac('sha256', appSecret).update(body).digest('hex'));
}

export const validVerifyToken = (token: string | null, expected: string) => Boolean(token) && same(token!, expected);

type Attachment = { type?: string };
type Messaging = { sender?: { id?: string }; recipient?: { id?: string }; timestamp?: number; message?: { mid?: string; text?: string; is_echo?: boolean; is_deleted?: boolean; is_unsupported?: boolean; attachments?: Attachment[] } };
type Payload = { object?: string; entry?: Array<{ id?: string; messaging?: Messaging[] }> };
const attachmentLabels: Record<string, string> = { image: '[foto]', video: '[vídeo]', audio: '[áudio]', file: '[arquivo]', share: '[publicação compartilhada]', story_mention: '[menção no story]', ig_reel: '[reel]', reel: '[reel]' };

// Converte o webhook em mensagens da central. Eco (is_echo) é o que saiu pela conta do grupo: o contato é o destinatário.
export function instagramMessages(payload: unknown): InboundMessage[] {
  const data = payload as Payload;
  if (data?.object !== 'instagram' || !Array.isArray(data.entry)) return [];
  const list: InboundMessage[] = [];
  for (const entry of data.entry) for (const event of entry.messaging ?? []) {
    const message = event.message;
    if (!message?.mid || message.is_deleted || message.is_unsupported) continue;
    const echo = Boolean(message.is_echo);
    const contact = echo ? event.recipient?.id : event.sender?.id;
    if (!contact || contact === entry.id) continue;
    const text = message.text?.trim() || (message.attachments ?? []).map(item => attachmentLabels[item.type ?? ''] ?? '[anexo]').join(' ');
    if (!text) continue;
    list.push({ channel: 'INSTAGRAM', externalId: message.mid, at: event.timestamp ? new Date(event.timestamp).toISOString() : undefined, fromMe: echo, text, instagramId: contact });
  }
  return list;
}

export async function instagramProfile(config: InstagramConfig, id: string, fetcher: typeof fetch = fetch) {
  try {
    const response = await fetcher(`${config.api}/${encodeURIComponent(id)}?fields=name,username`, { headers: { Authorization: `Bearer ${config.token}` }, signal: AbortSignal.timeout(5_000), cache: 'no-store' });
    if (!response.ok) return {};
    const payload = await response.json() as { name?: string; username?: string };
    return { name: payload.name?.trim() || undefined, username: payload.username?.trim() || undefined };
  } catch { return {}; }
}

export async function sendInstagram(config: InstagramConfig, recipient: string, text: string, fetcher: typeof fetch = fetch) {
  let response: Response;
  try {
    response = await fetcher(`${config.api}/me/messages`, { method: 'POST', headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { id: recipient }, message: { text } }), signal: AbortSignal.timeout(15_000), cache: 'no-store' });
  } catch {
    throw new LocalError('O Instagram não respondeu. Tente de novo em instantes.', 502, 'INSTAGRAM_SEM_RESPOSTA');
  }
  const payload = await response.json().catch(() => null) as { message_id?: unknown; error?: { code?: number; error_subcode?: number } } | null;
  if (payload?.error?.code === 10 || payload?.error?.error_subcode === 2534022) throw new LocalError('O Instagram só permite responder até 24 horas depois da última mensagem do contato.', 422, 'INSTAGRAM_JANELA');
  if (!response.ok || !payload?.message_id) throw new LocalError(`O Instagram não confirmou o envio (HTTP ${response.status}). Confira a conexão da conta.`, 502, 'INSTAGRAM_NAO_CONFIRMADO');
  return String(payload.message_id);
}
