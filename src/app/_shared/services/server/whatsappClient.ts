import { timingSafeEqual } from 'node:crypto';
import { LocalError } from '../local/mode';
import type { InboundMessage } from '../local/inbox';

// WhatsApp do grupo conectado por QR code na Z-API. Credenciais só no servidor. Sem configuração, os avisos ficam
// PENDENTES e o painel cai no wa.me. Nada de telefone ou texto nos logs.
export type WhatsappConfig = { url: string; clientToken?: string };

// Testes nunca mandam mensagem de verdade: o schema `teste` (npm run test:api) e WHATSAPP_ENVIO=false desligam o envio,
// e os avisos ficam PENDENTES como se a Z-API não estivesse conectada.
export const whatsappSendingDisabled = (env: NodeJS.ProcessEnv = process.env) => env.WHATSAPP_ENVIO?.trim().toLowerCase() === 'false' || env.DATABASE_SCHEMA?.trim() === 'teste';

export function whatsappConfig(env: NodeJS.ProcessEnv = process.env): WhatsappConfig | null {
  if (whatsappSendingDisabled(env)) return null;
  const instance = env.ZAPI_INSTANCE_ID?.trim(), token = env.ZAPI_TOKEN?.trim();
  if (!instance || !token) return null;
  return { url: `https://api.z-api.io/instances/${encodeURIComponent(instance)}/token/${encodeURIComponent(token)}/send-text`, clientToken: env.ZAPI_CLIENT_TOKEN?.trim() || undefined };
}

export function requireWhatsapp() {
  const config = whatsappConfig();
  if (!config) throw new LocalError('O WhatsApp automático ainda não foi conectado.', 503, 'WHATSAPP_NAO_CONFIGURADO');
  return config;
}

export async function sendWhatsapp(config: WhatsappConfig, phone: string, text: string, fetcher: typeof fetch = fetch) {
  if (!/^55\d{10,11}$/.test(phone)) throw new LocalError('Cadastre um celular válido com DDD.', 422, 'WHATSAPP_TELEFONE_INVALIDO');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.clientToken) headers['Client-Token'] = config.clientToken;
  let response: Response;
  try {
    response = await fetcher(config.url, { method: 'POST', headers, body: JSON.stringify({ phone, message: text }), signal: AbortSignal.timeout(15_000), cache: 'no-store' });
  } catch {
    throw new LocalError('O WhatsApp não respondeu. Tente de novo em instantes.', 502, 'WHATSAPP_SEM_RESPOSTA');
  }
  const payload = await response.json().catch(() => null) as { messageId?: unknown; id?: unknown } | null;
  const id = payload?.messageId ?? payload?.id;
  if (!response.ok || !id) throw new LocalError(`O WhatsApp não confirmou o envio (HTTP ${response.status}). Confira se o aparelho está conectado na Z-API.`, 502, 'WHATSAPP_NAO_CONFIRMADO');
  return String(id);
}

type ZapiPayload = {
  type?: string; messageId?: string; phone?: string; fromMe?: boolean; momment?: number; isGroup?: boolean; isNewsletter?: boolean; broadcast?: boolean; isStatusReply?: boolean;
  chatName?: string; senderName?: string; text?: { message?: string }; image?: { caption?: string }; video?: { caption?: string }; document?: { caption?: string; fileName?: string };
  audio?: object; sticker?: object; location?: object; contact?: { displayName?: string }; reaction?: object;
};

// Webhook "ao receber" da Z-API: só conversas individuais. Mídias viram um rótulo com a legenda, quando houver.
export function zapiMessage(payload: unknown): InboundMessage | null {
  const data = payload as ZapiPayload;
  if (data?.type !== 'ReceivedCallback' || !data.messageId || !data.phone || data.isGroup || data.isNewsletter || data.broadcast || data.isStatusReply || data.reaction) return null;
  if (!/^\d{10,15}$/.test(data.phone)) return null;
  const caption = (label: string, value?: string) => [label, value?.trim()].filter(Boolean).join(' ');
  const text = data.text?.message?.trim() || (data.image ? caption('[foto]', data.image.caption) : data.video ? caption('[vídeo]', data.video.caption) : data.audio ? '[áudio]'
    : data.document ? caption('[arquivo]', data.document.caption || data.document.fileName) : data.sticker ? '[figurinha]' : data.location ? '[localização]' : data.contact ? caption('[contato]', data.contact.displayName) : '');
  if (!text) return null;
  return { channel: 'WHATSAPP', externalId: data.messageId, at: data.momment ? new Date(data.momment).toISOString() : undefined, fromMe: Boolean(data.fromMe), text, phone: data.phone, name: data.fromMe ? undefined : data.senderName || data.chatName };
}

export function validZapiWebhook(token: string | null, env: NodeJS.ProcessEnv = process.env) {
  const expected = env.ZAPI_WEBHOOK_TOKEN?.trim();
  if (!expected || !token) return false;
  const left = Buffer.from(token), right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
