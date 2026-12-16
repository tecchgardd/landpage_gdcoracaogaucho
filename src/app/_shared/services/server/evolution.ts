import { timingSafeEqual } from 'node:crypto';
import { LocalError } from '../local/mode';
import type { InboundMessage } from '../local/inbox';
import type { InboxMedia } from '../local/types';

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

// Estado da instância. connectionState devolve state vazio quando a instância não está carregada na memória da
// Evolution; nesse caso vale o connectionStatus de fetchInstances. Erro de rede ou tempo esgotado: 'unknown' (nunca 'open').
export async function evolutionState(config: EvolutionConfig, fetcher: typeof fetch = fetch) {
  return (await evolutionStatus(config, fetcher, false)).state;
}

export type EvolutionStatus = { state: 'open' | 'connecting' | 'close' | 'unknown'; reason: 'OK' | 'QR_PENDENTE' | 'DESCONECTADO' | 'INSTANCIA_INEXISTENTE' | 'CHAVE_INVALIDA' | 'SEM_RESPOSTA' | 'RESPOSTA_INVALIDA';
  latencyMs: number; number?: string; profileName?: string; checkedAt: string };
const reasonText: Record<EvolutionStatus['reason'], string> = { OK: 'Conectado ao WhatsApp.', QR_PENDENTE: 'Aguardando a leitura do QR code no celular.', DESCONECTADO: 'O celular desconectou a instância (QR code não lido ou sessão encerrada).',
  INSTANCIA_INEXISTENTE: 'A instância configurada não existe na Evolution.', CHAVE_INVALIDA: 'A Evolution recusou a chave de acesso.', SEM_RESPOSTA: 'A Evolution não respondeu a tempo.', RESPOSTA_INVALIDA: 'A Evolution respondeu num formato inesperado.' };
export const evolutionReasonText = (reason: EvolutionStatus['reason']) => reasonText[reason];
type InstanceInfo = { name?: string; ownerJid?: string; profileName?: string; connectionStatus?: string; number?: string };
const normalState = (value?: string): EvolutionStatus['state'] => value === 'open' || value === 'connecting' || value === 'close' ? value : 'unknown';

export async function evolutionStatus(config: EvolutionConfig, fetcher: typeof fetch = fetch, detail = true): Promise<EvolutionStatus> {
  const started = Date.now();
  const done = (state: EvolutionStatus['state'], reason: EvolutionStatus['reason'], info: InstanceInfo = {}): EvolutionStatus => ({ state, reason, latencyMs: Date.now() - started, checkedAt: new Date().toISOString(),
    ...(info.ownerJid || info.number ? { number: String(info.number || info.ownerJid).split('@')[0].split(':')[0] } : {}), ...(info.profileName ? { profileName: info.profileName } : {}) });
  let response: Response;
  try { response = await fetcher(endpoint(config, 'instance/connectionState'), { headers: { apikey: config.key }, signal: AbortSignal.timeout(8_000), cache: 'no-store' }); }
  catch { return done('unknown', 'SEM_RESPOSTA'); }
  if (response.status === 401 || response.status === 403) return done('unknown', 'CHAVE_INVALIDA');
  if (response.status === 404) return done('close', 'INSTANCIA_INEXISTENTE');
  const payload = await response.json().catch(() => null) as { instance?: { state?: string } } | null;
  let info: InstanceInfo = {};
  if (detail || !payload?.instance?.state) try {
    const list = await fetcher(`${config.url}/instance/fetchInstances?instanceName=${encodeURIComponent(config.instance)}`, { headers: { apikey: config.key }, signal: AbortSignal.timeout(8_000), cache: 'no-store' });
    const rows = await list.json().catch(() => null) as InstanceInfo[] | null;
    info = (Array.isArray(rows) ? rows.find(item => item?.name === config.instance) ?? rows[0] : null) ?? {};
  } catch { info = {}; }
  const state = normalState(payload?.instance?.state ?? info.connectionStatus);
  if (!payload && !info.connectionStatus) return done('unknown', 'RESPOSTA_INVALIDA');
  return done(state, state === 'open' ? 'OK' : state === 'connecting' ? 'QR_PENDENTE' : state === 'close' ? 'DESCONECTADO' : 'RESPOSTA_INVALIDA', info);
}

// Versão da Evolution (GET /): só para o diagnóstico.
export async function evolutionVersion(config: EvolutionConfig, fetcher: typeof fetch = fetch) {
  try { const response = await fetcher(`${config.url}/`, { headers: { apikey: config.key }, signal: AbortSignal.timeout(6_000), cache: 'no-store' }); const payload = await response.json().catch(() => null) as { version?: string } | null; return payload?.version ?? ''; }
  catch { return ''; }
}

// Webhook configurado na instância (URL sem o token, eventos). A URL com o token nunca volta para o navegador.
export async function evolutionWebhook(config: EvolutionConfig, fetcher: typeof fetch = fetch) {
  try {
    const response = await fetcher(endpoint(config, 'webhook/find'), { headers: { apikey: config.key }, signal: AbortSignal.timeout(8_000), cache: 'no-store' });
    if (!response.ok) return null;
    const payload = await response.json().catch(() => null) as { enabled?: boolean; url?: string; events?: string[] } | null;
    if (!payload) return { enabled: false, url: '', events: [] as string[], tokenOk: false };
    const url = String(payload.url ?? '');
    let tokenOk = false, clean = url;
    try { const parsed = new URL(url); tokenOk = validWebhookToken(parsed.searchParams.get('token'), config); parsed.search = ''; clean = parsed.toString(); } catch { clean = ''; }
    return { enabled: Boolean(payload.enabled), url: clean, events: Array.isArray(payload.events) ? payload.events.map(String) : [], tokenOk };
  } catch { return null; }
}
export const webhookEvents = ['MESSAGES_UPSERT', 'MESSAGES_UPDATE', 'CONNECTION_UPDATE'];
export async function setEvolutionWebhook(config: EvolutionConfig, url: string, fetcher: typeof fetch = fetch) {
  const response = await fetcher(endpoint(config, 'webhook/set'), { method: 'POST', headers: { apikey: config.key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10_000), cache: 'no-store',
    body: JSON.stringify({ webhook: { enabled: true, url, byEvents: false, base64: false, events: webhookEvents } }) }).catch(() => null);
  if (!response?.ok) throw new LocalError('A Evolution não aceitou a configuração do webhook.', 502, 'WEBHOOK_RECUSADO');
  return true;
}

// Reconexão autorizada: devolve o QR code (imagem) ou o estado, se já estiver conectado. Não desconecta nada.
export async function evolutionConnect(config: EvolutionConfig, fetcher: typeof fetch = fetch) {
  const response = await fetcher(endpoint(config, 'instance/connect'), { headers: { apikey: config.key }, signal: AbortSignal.timeout(15_000), cache: 'no-store' }).catch(() => null);
  if (!response?.ok) throw new LocalError('A Evolution não gerou o QR code agora. Tente de novo em instantes.', 502, 'QR_INDISPONIVEL');
  const payload = await response.json().catch(() => null) as { base64?: string; pairingCode?: string; instance?: { state?: string }; qrcode?: { base64?: string; pairingCode?: string } } | null;
  const base64 = payload?.base64 ?? payload?.qrcode?.base64;
  if (base64 && /^data:image\/(png|jpeg);base64,/.test(base64)) return { qr: base64, pairingCode: payload?.pairingCode ?? payload?.qrcode?.pairingCode ?? '' };
  return { state: normalState(payload?.instance?.state) };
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
  return confirmed(response);
}

// Arquivo (foto, vídeo, documento) ou áudio. base64 sem o prefixo data:. Devolve o id da mensagem, como o texto.
export type EvolutionMedia = { mediatype: 'image' | 'video' | 'document' | 'audio'; mimetype: string; fileName: string; caption?: string; base64: string };
export async function sendEvolutionMedia(config: EvolutionConfig, phone: string, media: EvolutionMedia, fetcher: typeof fetch = fetch) {
  const audio = media.mediatype === 'audio';
  let response: Response;
  try {
    response = await fetcher(endpoint(config, audio ? 'message/sendWhatsAppAudio' : 'message/sendMedia'), { method: 'POST', headers: { apikey: config.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(audio ? { number: phone, audio: media.base64 } : { number: phone, mediatype: media.mediatype, mimetype: media.mimetype, fileName: media.fileName, caption: media.caption ?? '', media: media.base64 }),
      signal: AbortSignal.timeout(60_000), cache: 'no-store' });
  } catch {
    throw new LocalError('O WhatsApp não respondeu ao envio do arquivo. Tente de novo em instantes.', 502, 'WHATSAPP_SEM_RESPOSTA');
  }
  return confirmed(response);
}

async function confirmed(response: Response) {
  const payload = await response.json().catch(() => null) as { key?: { id?: unknown }; response?: { message?: unknown } } | null;
  const id = payload?.key?.id;
  if (response.ok && typeof id === 'string' && id) return id;
  const detail = JSON.stringify(payload?.response?.message ?? '');
  if (response.status === 400 && /"exists":false/.test(detail)) throw new LocalError('Este número não tem WhatsApp.', 422, 'WHATSAPP_NUMERO_INVALIDO');
  if (/connection closed|not connected|close/i.test(detail) || response.status === 404) throw new LocalError('O WhatsApp da plataforma está desconectado. Leia o QR code na Evolution.', 503, 'WHATSAPP_DESCONECTADO');
  throw new LocalError(`O WhatsApp não confirmou o envio (HTTP ${response.status}).`, 502, 'WHATSAPP_NAO_CONFIRMADO');
}

// Anexo recebido: baixado sob demanda pela equipe (não fica guardado na plataforma).
export async function evolutionMediaBase64(config: EvolutionConfig, messageId: string, fetcher: typeof fetch = fetch) {
  const response = await fetcher(endpoint(config, 'chat/getBase64FromMediaMessage'), { method: 'POST', headers: { apikey: config.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { key: { id: messageId } }, convertToMp4: false }), signal: AbortSignal.timeout(30_000), cache: 'no-store' }).catch(() => null);
  const payload = await response?.json().catch(() => null) as { base64?: string; mimetype?: string; fileName?: string } | null;
  if (!response?.ok || !payload?.base64) throw new LocalError('Não foi possível baixar o arquivo do WhatsApp (ele pode ter expirado no aparelho).', 502, 'MIDIA_INDISPONIVEL');
  return { base64: payload.base64.replace(/^data:[^,]+,/, ''), mimetype: payload.mimetype || 'application/octet-stream', fileName: payload.fileName || '' };
}

const same = (a: string, b: string) => { const left = Buffer.from(a), right = Buffer.from(b); return left.length === right.length && timingSafeEqual(left, right); };
export const validWebhookToken = (token: string | null, config: EvolutionConfig) => Boolean(config.webhookToken && token) && same(token!, config.webhookToken);

type Key = { remoteJid?: string; remoteJidAlt?: string; senderPn?: string; fromMe?: boolean; id?: string };
type Media = { caption?: string; mimetype?: string; fileName?: string };
type Content = { conversation?: string; extendedTextMessage?: { text?: string }; imageMessage?: Media; videoMessage?: Media; documentMessage?: Media; documentWithCaptionMessage?: { message?: { documentMessage?: Media } }; audioMessage?: Media; stickerMessage?: unknown; locationMessage?: unknown; contactMessage?: unknown; reactionMessage?: unknown; protocolMessage?: unknown };
type Upsert = { key?: Key; pushName?: string; message?: Content; messageTimestamp?: number | string };
type Payload = { event?: string; instance?: string; data?: Upsert | Upsert[] };

// Telefone do contato: conversas individuais (@s.whatsapp.net); no endereçamento @lid, o número vem em remoteJidAlt/senderPn.
const phoneOf = (key: Key) => [key.remoteJid, key.remoteJidAlt, key.senderPn].map(jid => jid ?? '').find(jid => jid.endsWith('@s.whatsapp.net'))?.split('@')[0].split(':')[0] ?? '';

function textOf(message?: Content) {
  if (!message || message.reactionMessage || message.protocolMessage) return '';
  const document = message.documentMessage ?? message.documentWithCaptionMessage?.message?.documentMessage;
  const caption = message.conversation ?? message.extendedTextMessage?.text ?? message.imageMessage?.caption ?? message.videoMessage?.caption ?? document?.caption;
  if (caption?.trim()) return caption.trim();
  if (message.imageMessage) return '[foto]';
  if (message.videoMessage) return '[vídeo]';
  if (message.audioMessage) return '[áudio]';
  if (document) return `[arquivo${document.fileName ? `: ${document.fileName}` : ''}]`;
  if (message.stickerMessage) return '[figurinha]';
  if (message.locationMessage) return '[localização]';
  if (message.contactMessage) return '[contato]';
  return '';
}

function mediaOf(message?: Content): InboxMedia | undefined {
  const document = message?.documentMessage ?? message?.documentWithCaptionMessage?.message?.documentMessage;
  const pick = message?.imageMessage ? { kind: 'image' as const, item: message.imageMessage } : message?.videoMessage ? { kind: 'video' as const, item: message.videoMessage }
    : message?.audioMessage ? { kind: 'audio' as const, item: message.audioMessage } : document ? { kind: 'document' as const, item: document } : message?.stickerMessage ? { kind: 'sticker' as const, item: {} as Media } : null;
  if (!pick) return undefined;
  return { kind: pick.kind, ...(pick.item.mimetype ? { mimetype: String(pick.item.mimetype).slice(0, 100) } : {}), ...(pick.item.fileName ? { fileName: String(pick.item.fileName).slice(0, 160) } : {}) };
}

const eventName = (payload: unknown) => String((payload as Payload)?.event ?? '').toLowerCase().replace(/_/g, '.');
const sameInstance = (payload: unknown, config: EvolutionConfig) => { const instance = (payload as Payload)?.instance; return !instance || instance === config.instance; };

// messages.update: confirmação do aparelho (entregue, lida, ouvida, erro). PENDING e SERVER_ACK não mudam nada:
// "aceita pelo provedor" não é "entregue".
const statusMap: Record<string, 'ENTREGUE' | 'LIDA' | 'FALHOU'> = { DELIVERY_ACK: 'ENTREGUE', READ: 'LIDA', PLAYED: 'LIDA', ERROR: 'FALHOU', '3': 'ENTREGUE', '4': 'LIDA', '5': 'LIDA', '0': 'FALHOU' };
export function evolutionStatusUpdates(payload: unknown, config: EvolutionConfig) {
  if (eventName(payload) !== 'messages.update' || !sameInstance(payload, config)) return [];
  const data = (payload as { data?: unknown }).data;
  const list: Array<{ externalId: string; status: 'ENTREGUE' | 'LIDA' | 'FALHOU'; at?: string }> = [];
  for (const item of (Array.isArray(data) ? data : data ? [data] : []) as Array<{ keyId?: string; key?: { id?: string }; status?: string | number; update?: { status?: string | number }; fromMe?: boolean }>) {
    const id = item?.keyId ?? item?.key?.id;
    const status = statusMap[String(item?.status ?? item?.update?.status ?? '').toUpperCase()];
    if (typeof id === 'string' && id && status) list.push({ externalId: id, status });
  }
  return list;
}

// connection.update: estado novo da instância (aberta, conectando, fechada), guardado para o painel.
export function evolutionConnectionUpdate(payload: unknown, config: EvolutionConfig) {
  if (eventName(payload) !== 'connection.update' || !sameInstance(payload, config)) return null;
  const data = (payload as { data?: { state?: string; statusReason?: number } }).data;
  const state = normalState(data?.state);
  return state === 'unknown' ? null : { state, statusReason: Number(data?.statusReason) || undefined };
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
    const media = mediaOf(item.message);
    list.push({ channel: 'WHATSAPP', externalId: key.id, ...(media ? { media } : {}), at: Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000).toISOString() : undefined, fromMe: Boolean(key.fromMe), text, phone, name: key.fromMe ? undefined : item.pushName?.trim() || undefined });
  }
  return list;
}
