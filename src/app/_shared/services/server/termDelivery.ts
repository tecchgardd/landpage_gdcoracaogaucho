import type { NextRequest } from 'next/server';
import { emailSendingDisabled } from './email';
import { sendGmailEmail, smtpConfig } from './smtp';
import { sendWhatsapp, whatsappConfig, whatsappSendingDisabled } from './whatsappClient';

// Envio das mensagens do termo (link de aceite, código de validação) pelos canais já integrados: Z-API e Gmail.
// O texto pode conter o link com o token ou o código: nunca vai para log nem para o banco.
export type TermMessage = { title: string; text: string; link?: string; button?: string };
export type DeliveryResult = { ok: boolean; error?: string };

const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
// E-mail responsivo com as cores do grupo; o link vira botão (o texto puro continua como alternativa).
export function termEmailHtml(message: TermMessage) {
  const body = escape(message.text).split(/\n{2,}/).map(part => part.trim() === escape(message.link ?? '\u0000') ? '' : `<p style="margin:0 0 14px;line-height:1.55">${part.replace(/\n/g, '<br>')}</p>`).join('');
  const button = message.link ? `<p style="margin:22px 0;text-align:center"><a href="${escape(message.link)}" style="display:inline-block;background:#005b25;color:#fff8ec;padding:14px 22px;border-radius:10px;font-weight:700;text-decoration:none">${escape(message.button ?? 'ACESSAR TERMO DE COMPROMETIMENTO')}</a></p>` : '';
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f4ecdc;font-family:Arial,Helvetica,sans-serif;color:#1d1d1b"><div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="height:6px;background:linear-gradient(90deg,#005b25 33%,#f6c545 33% 66%,#cf1616 66%);border-radius:6px 6px 0 0"></div>
<div style="background:#fff8ec;border-radius:0 0 12px 12px;padding:24px 20px"><p style="margin:0 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#005b25;font-weight:700">Grupo de Dança Coração Gaúcho</p>
<h1 style="margin:0 0 18px;font-size:20px">${escape(message.title)}</h1>${body.replace(escape(message.link ?? '\u0000'), '')}${button}</div></div></body></html>`;
}

export async function deliverTermMessage(channel: 'WHATSAPP' | 'EMAIL', target: { phone?: string; email?: string }, message: TermMessage): Promise<DeliveryResult> {
  try {
    if (channel === 'WHATSAPP') {
      if (whatsappSendingDisabled()) return { ok: false, error: 'Envio pelo WhatsApp desligado neste ambiente.' };
      const config = whatsappConfig();
      if (!config) return { ok: false, error: 'WhatsApp (Z-API) não configurado.' };
      if (!target.phone) return { ok: false, error: 'Sem telefone.' };
      await sendWhatsapp(config, target.phone, message.text);
      return { ok: true };
    }
    if (emailSendingDisabled()) return { ok: false, error: 'Envio de e-mail desligado neste ambiente.' };
    if (!target.email) return { ok: false, error: 'Sem e-mail.' };
    await sendGmailEmail(smtpConfig(), { to: target.email, subject: message.title, text: message.text, html: termEmailHtml(message) });
    return { ok: true };
  } catch (caught) {
    return { ok: false, error: caught instanceof Error ? caught.message.slice(0, 160) : 'Falha no envio.' };
  }
}

// Limite por IP da página pública de aceite (além dos limites do próprio código: tentativas e intervalo de reenvio).
const hits = new Map<string, number[]>();
export function publicLimit(request: NextRequest, bucket: string, max: number, windowMs = 60_000) {
  const ip = (request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local').slice(0, 64);
  const key = `${bucket}:${ip}`, now = Date.now(), list = (hits.get(key) ?? []).filter(at => now - at < windowMs);
  list.push(now); hits.set(key, list);
  if (hits.size > 5000) for (const [entry, values] of hits) if (!values.some(at => now - at < windowMs)) hits.delete(entry);
  return list.length <= max;
}
export const clientIp = (request: NextRequest) => (request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '').slice(0, 64) || null;
