import { LocalError } from '../local/mode';

// WhatsApp do grupo conectado por QR code na Z-API. Credenciais só no servidor. Sem configuração, os avisos ficam
// PENDENTES e o painel cai no wa.me. Nada de telefone ou texto nos logs.
export type WhatsappConfig = { url: string; clientToken?: string };

export function whatsappConfig(env: NodeJS.ProcessEnv = process.env): WhatsappConfig | null {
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
