import { timingSafeEqual } from 'node:crypto';
import { LocalError } from '../local/mode';
import type { InboundMessage } from '../local/inbox';

// WhatsApp do grupo pela Evolution API (instância conectada ao número do grupo). Credenciais só no servidor.
// Sem configuração, os avisos continuam na fila para o envio manual (wa.me). Nada de texto ou telefone nos logs.
export type EvolutionConfig = { url: string; key: string; instance: string; webhookToken: string };

export function evolutionConfig(env: NodeJS.ProcessEnv = process.env): EvolutionConfig | null {
  const url = env.EVOLUTION_API_URL?.trim().replace(/\/+$/, ''), key = env.EVOLUTION_API_KEY?.trim(), instance = env.EVOLUTION_INSTANCE?.trim();
  if (!url || !key || !instance || !/^https?:\/\//.test(url)) return null;
  return { url, key, instance, webhookToken: env.EVOLUTION_WEBHOOK_TOKEN?.trim() ?? '' };
}

// WHATSAPP_ENVIO=false desliga só os envios automáticos (a central continua respondendo); o schema de testes nunca envia.
export const whatsappSendingDisabled = (env: NodeJS.ProcessEnv = process.env) => env.WHATSAPP_ENVIO?.trim().toLowerCase() === 'false' || env.DATABASE_SCHEMA?.trim() === 'teste';
export const automaticWhatsappConfig = (env: NodeJS.ProcessEnv = process.env) => whatsappSendingDisabled(env) ? null : evolutionConfig(env);

export function requireEvolution() {
  const config = evolutionConfig();
  if (!config) throw new LocalError('O WhatsApp ainda não foi conectado à plataforma.', 503, 'WHATSAPP_NAO_CONFIGURADO');
  return config;
}

const endpoint = (config: EvolutionConfig, path: string) => `${config.url}/${path}/${encodeURIComponent(config.instance)}`;

export async function evolutionState(config: EvolutionConfig, fetcher: typeof fetch = fetch) {
  try {
    const response = await fetcher(endpoint(config, 'instance/connectionState'), { headers: { apikey: config.key }, signal: AbortSignal.timeout(4_000), cache: 'no-store' });
    const payload = await response.json().catch(() => null) as { instance?: { state?: string } } | null;
    return payload?.instance?.state ?? 'unknown';
  } catch { return 'unknown'; }
}

// Envia um texto e devolve o id da mensagem no WhatsApp (o eco do webhook é reconhecido por ele e não duplica).
// Número sem WhatsApp é falha definitiva; aparelho desconectado ou Evolution fora do ar, nova tentativa depois.
export async function sendEvolutionText(config: EvolutionConfig, phone: string, text: string, fetcher: typeof fetch = fetch) {
  let response: Response;
  try {
    response = await fetcher(endpoint(config, 'message/sendText'), { method: 'POST', headers: { apikey: config.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ number: phone, text, linkPreview: false }), signal: AbortSignal.timeout(20_000), cache: 'no-store' });
  } catch {
    throw new LocalError('O WhatsApp não respondeu. Tente de novo em instantes.', 502, 'WHATSAPP_SEM_RESPOSTA');
  }
  const payload = await response.json().catch(() => null) as { key?: { id?: unknown }; response?: { message?: unknown } } | null;
  const id = payload?.key?.id;
  if (response.ok && typeof id === 'string' && id) return id;
  const detail = JSON.stringify(payload?.response?.message ?? '');
  if (response.status === 400 && /"exists":false/.test(detail)) throw new LocalError('Este número não tem WhatsApp.', 422, 'WHATSAPP_NUMERO_INVALIDO');
  if (/connection closed|not connected|close/i.test(detail) || response.status === 404) throw new LocalError('O WhatsApp da plataforma está desconectado. Leia o QR code na Evolution.', 503, 'WHATSAPP_DESCONECTADO');
  throw new LocalError(`O WhatsApp não confirmou o envio (HTTP ${response.status}).`, 502, 'WHATSAPP_NAO_CONFIRMADO');
}

const same = (a: string, b: string) => { const left = Buffer.from(a), right = Buffer.from(b); return left.length === right.length && timingSafeEqual(left, right); };
export const validWebhookToken = (token: string | null, config: EvolutionConfig) => Boolean(config.webhookToken && token) && same(token!, config.webhookToken);

type Key = { remoteJid?: string; remoteJidAlt?: string; senderPn?: string; fromMe?: boolean; id?: string };
type Content = { conversation?: string; extendedTextMessage?: { text?: string }; imageMessage?: { caption?: string }; videoMessage?: { caption?: string }; documentMessage?: { caption?: string; fileName?: string }; audioMessage?: unknown; stickerMessage?: unknown; locationMessage?: unknown; contactMessage?: unknown; reactionMessage?: unknown; protocolMessage?: unknown };
type Upsert = { key?: Key; pushName?: string; message?: Content; messageTimestamp?: number | string };
type Payload = { event?: string; instance?: string; data?: Upsert | Upsert[] };

// Telefone do contato: conversas individuais (@s.whatsapp.net); no endereçamento @lid, o número vem em remoteJidAlt/senderPn.
const phoneOf = (key: Key) => [key.remoteJid, key.remoteJidAlt, key.senderPn].map(jid => jid ?? '').find(jid => jid.endsWith('@s.whatsapp.net'))?.split('@')[0].split(':')[0] ?? '';

function textOf(message?: Content) {
  if (!message || message.reactionMessage || message.protocolMessage) return '';
  const caption = message.conversation ?? message.extendedTextMessage?.text ?? message.imageMessage?.caption ?? message.videoMessage?.caption ?? message.documentMessage?.caption;
  if (caption?.trim()) return caption.trim();
  if (message.imageMessage) return '[foto]';
  if (message.videoMessage) return '[vídeo]';
  if (message.audioMessage) return '[áudio]';
  if (message.documentMessage) return `[arquivo${message.documentMessage.fileName ? `: ${message.documentMessage.fileName}` : ''}]`;
  if (message.stickerMessage) return '[figurinha]';
  if (message.locationMessage) return '[localização]';
  if (message.contactMessage) return '[contato]';
  return '';
}

// Converte o webhook (evento messages.upsert) em mensagens da central. Grupos, status e reações ficam de fora.
export function evolutionMessages(payload: unknown, config: EvolutionConfig): InboundMessage[] {
  const data = payload as Payload;
  if (String(data?.event ?? '').toLowerCase().replace(/_/g, '.') !== 'messages.upsert') return [];
  if (data.instance && data.instance !== config.instance) return [];
  const list: InboundMessage[] = [];
  for (const item of Array.isArray(data.data) ? data.data : data.data ? [data.data] : []) {
    const key = item.key;
    const phone = key ? phoneOf(key) : '';
    const text = textOf(item.message);
    if (!key?.id || !phone || !text) continue;
    const seconds = Number(item.messageTimestamp);
    list.push({ channel: 'WHATSAPP', externalId: key.id, at: Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000).toISOString() : undefined, fromMe: Boolean(key.fromMe), text, phone, name: key.fromMe ? undefined : item.pushName?.trim() || undefined });
  }
  return list;
}
