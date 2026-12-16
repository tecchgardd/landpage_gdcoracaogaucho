import { NextResponse, type NextRequest } from 'next/server';
import { audit } from '@/app/_shared/services/local/audit';
import { requireMessage } from '@/app/_shared/services/local/automations';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { whatsappNumber } from '@/app/_shared/services/local/welcome';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { automaticEmailConfig, emailSendingDisabled } from '@/app/_shared/services/server/email';
import { automaticWhatsappConfig, evolutionConfig, evolutionConnect, evolutionReasonText, evolutionStatus, evolutionVersion, evolutionWebhook, sendEvolutionText, setEvolutionWebhook, webhookEvents, whatsappSendingDisabled } from '@/app/_shared/services/server/evolution';
import { instagramConfig } from '@/app/_shared/services/server/instagramClient';
import { sendGmailEmail, smtpConfig } from '@/app/_shared/services/server/smtp';
import { knownWhatsappState, rememberWhatsappState } from '@/app/_shared/services/server/whatsapp';
import { absoluteUrl } from '@/app/_shared/utils/hosts';

export const runtime = 'nodejs';

// Gestão de mensagens › Configurações técnicas (permissão "Integrações"): diagnóstico real das integrações, teste para
// contatos autorizados, configuração do webhook e reconexão por QR code. Chaves e tokens nunca saem do servidor.
async function staff(request: NextRequest, write: boolean, act?: (data: ReturnType<typeof readLocal>, actor: Parameters<typeof audit>[1]) => void, permission: 'integracoes' | 'teste' = 'integracoes') {
  if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
  const { result } = await withState(identity, () => {
    const data = readLocal();
    // Teste de uma automação ou disparo: quem cria automações ou disparos também testa (só para contatos autorizados).
    const actor = permission === 'teste' ? (['automacao-criar', 'campanha-criar', 'integracoes'] as const).map(item => { try { return requireMessage(data, item); } catch { return null; } }).find(Boolean) ?? requireMessage(data, 'integracoes') : requireMessage(data, 'integracoes');
    act?.(data, actor);
    return { testContacts: data.commSettings?.testContacts ?? [] };
  }, { write });
  return { ...result, setCookies };
}
const origin = () => (process.env.SITE_URL?.trim() || 'http://localhost:3000').replace(/\/$/, '');
const masked = (value: string) => value.replace(/^(.{2}).*(@.*)$/, '$1•••$2');

export async function GET(request: NextRequest) {
  try {
    const { setCookies } = await staff(request, false);
    const config = evolutionConfig();
    const [status, version, webhook] = config ? await Promise.all([evolutionStatus(config), evolutionVersion(config), evolutionWebhook(config)]) : [null, '', null];
    if (status) rememberWhatsappState(status);
    const expected = new URL(absoluteUrl('/api/webhooks/evolution', origin()));
    let smtp: ReturnType<typeof smtpConfig> | null = null;
    try { smtp = smtpConfig(); } catch { smtp = null; }
    return withCookies(NextResponse.json({ data: {
      whatsapp: config ? {
        configured: true, instance: config.instance, automatic: Boolean(automaticWhatsappConfig()), disabledByEnv: whatsappSendingDisabled(), version,
        status: status ? { ...status, text: evolutionReasonText(status.reason) } : null, lastKnown: knownWhatsappState(),
        webhook: webhook ? { ...webhook, expected: `${expected.origin}${expected.pathname}`, matches: webhook.url === `${expected.origin}${expected.pathname}`, missingEvents: webhookEvents.filter(event => !webhook.events.includes(event)) } : null,
        webhookTokenConfigured: Boolean(config.webhookToken)
      } : { configured: false },
      email: { configured: Boolean(smtp), provider: smtp ? `SMTP ${smtp.host}:${smtp.port}` : '', sender: smtp ? masked(smtp.auth.user) : '', automatic: Boolean(automaticEmailConfig()), disabledByEnv: emailSendingDisabled() },
      instagram: { configured: Boolean(instagramConfig()) }
    } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}

type Action = { action?: unknown; to?: unknown; title?: unknown; text?: unknown };
export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const input = await readJson(request, 20_000) as Action;
    const action = String(input?.action ?? '');
    if (action === 'testar-mensagem') {
      const raw = String(input?.to ?? '').trim().toLowerCase(), email = raw.includes('@');
      const to = email ? raw : whatsappNumber(raw);
      const title = String(input?.title ?? '').slice(0, 140), text = String(input?.text ?? '').slice(0, 4000);
      if (!text.trim()) throw new LocalError('Escreva a mensagem antes de testar.');
      const { testContacts } = await staff(request, false, undefined, 'teste');
      if (!to || !testContacts.includes(to)) throw new LocalError('Use um contato de teste autorizado em Configurações técnicas › Geral.', 403, 'CONTATO_NAO_AUTORIZADO');
      if (email) await sendGmailEmail(smtpConfig(), { to, subject: `[TESTE] ${title}`, text });
      else { const config = evolutionConfig(); if (!config) throw new LocalError('O WhatsApp ainda não foi conectado à plataforma.', 503); await sendEvolutionText(config, to, `*[TESTE] ${title}*\n\n${text}`); }
      const done = await staff(request, true, (data, actor) => audit(data, actor, 'Mensagem de teste enviada', email ? 'E-mail' : 'WhatsApp', { after: title }), 'teste');
      return withCookies(NextResponse.json({ data: { sent: true } }), [], done.setCookies);
    }
    if (action === 'testar-whatsapp' || action === 'testar-email') {
      const to = action === 'testar-whatsapp' ? whatsappNumber(String(input?.to ?? '')) : String(input?.to ?? '').trim().toLowerCase();
      const { testContacts, setCookies } = await staff(request, false);
      // Só contatos de teste autorizados (cadastrados em Configurações técnicas › Geral).
      if (!to || !testContacts.includes(to)) throw new LocalError('Use um contato de teste autorizado em Configurações técnicas › Geral.', 403, 'CONTATO_NAO_AUTORIZADO');
      const text = 'Mensagem de teste da Gestão de mensagens do GD Coração Gaúcho. Se você recebeu, o canal está funcionando.';
      if (action === 'testar-whatsapp') {
        const config = evolutionConfig();
        if (!config) throw new LocalError('O WhatsApp ainda não foi conectado à plataforma.', 503);
        await sendEvolutionText(config, to, text);
      } else await sendGmailEmail(smtpConfig(), { to, subject: 'Teste da Gestão de mensagens', text });
      const done = await staff(request, true, (data, actor) => audit(data, actor, 'Mensagem de teste enviada', action === 'testar-whatsapp' ? 'WhatsApp' : 'E-mail'));
      return withCookies(NextResponse.json({ data: { sent: true } }), [], done.setCookies ?? setCookies);
    }
    if (action === 'configurar-webhook') {
      const config = evolutionConfig();
      if (!config) throw new LocalError('O WhatsApp ainda não foi conectado à plataforma.', 503);
      if (!config.webhookToken) throw new LocalError('Defina EVOLUTION_WEBHOOK_TOKEN no servidor antes de configurar o webhook.', 409);
      await staff(request, false);
      const url = new URL(absoluteUrl('/api/webhooks/evolution', origin()));
      url.searchParams.set('token', config.webhookToken);
      await setEvolutionWebhook(config, url.toString());
      const done = await staff(request, true, (data, actor) => audit(data, actor, 'Webhook do WhatsApp configurado', config.instance, { after: webhookEvents.join(', ') }));
      return withCookies(NextResponse.json({ data: { configured: true } }), [], done.setCookies);
    }
    if (action === 'reconectar') {
      const config = evolutionConfig();
      if (!config) throw new LocalError('O WhatsApp ainda não foi conectado à plataforma.', 503);
      const done = await staff(request, true, (data, actor) => audit(data, actor, 'Reconexão do WhatsApp solicitada', config.instance));
      const result = await evolutionConnect(config);
      return withCookies(NextResponse.json({ data: result }), [], done.setCookies);
    }
    throw new LocalError('Ação desconhecida.', 400);
  } catch (caught) { return failure(caught); }
}
