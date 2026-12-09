import nodemailer from 'nodemailer';
import { LocalError } from '../local/mode';

export function smtpConfig(env: NodeJS.ProcessEnv = process.env) {
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_APP_PASSWORD?.replace(/\s/g, '');
  if (!user || !pass) throw new LocalError('O envio de e-mails ainda não foi configurado.', 503, 'EMAIL_NAO_CONFIGURADO');
  const host = env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT?.trim() || '465');
  if (port !== 465 && port !== 587) throw new LocalError('Configure a porta SMTP como 465 ou 587.', 503, 'EMAIL_CONFIGURACAO_INVALIDA');
  return { host, port, secure: port === 465, requireTLS: port === 587, auth: { user, pass } };
}

export type EmailAttachment = { filename: string; content: Buffer; contentType: string };

export async function sendGmailEmail(config: ReturnType<typeof smtpConfig>, message: { to: string; subject: string; text: string; html?: string; attachments?: EmailAttachment[] }) {
  const transport = nodemailer.createTransport({
    ...config,
    connectionTimeout: 5_000, greetingTimeout: 5_000, socketTimeout: 10_000,
    disableFileAccess: true, disableUrlAccess: true
  });
  try {
    const result = await transport.sendMail({
      from: { name: 'Grupo de Danças Coração Gaúcho', address: config.auth.user },
      to: { name: '', address: message.to }, subject: message.subject, text: message.text, ...(message.html ? { html: message.html } : {}),
      ...(message.attachments?.length ? { attachments: message.attachments } : {})
    });
    if (!result.accepted.length) throw new Error('Destinatário recusado');
  } catch {
    throw new LocalError('O Gmail não confirmou o envio. Confira o histórico antes de tentar novamente.', 502, 'EMAIL_NAO_CONFIRMADO');
  }
}
