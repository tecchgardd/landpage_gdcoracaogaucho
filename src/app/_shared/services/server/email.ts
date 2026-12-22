import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after } from 'next/server';
import { backgroundFile, type Background } from '../documents/layout';
import { renderPdf } from '../documents/pdf';
import { LocalError } from '../local/mode';
import { termLinkMarker } from '../local/messaging';
import { recoveryMarker, type Notice } from '../local/types';
import { absoluteUrl } from '../../utils/hosts';
import { prisma, qualified } from './db/prisma';
import { sendGmailEmail, smtpConfig, type EmailAttachment } from './smtp';

const maxAttempts = 3;
const maxAge = 48 * 60 * 60_000;
type Delivery = NonNullable<Notice['email']>;

// EMAIL_ENVIO=false desliga o envio automático sem apagar a senha de app; o schema de testes nunca envia.
export const emailSendingDisabled = (env: NodeJS.ProcessEnv = process.env) => env.EMAIL_ENVIO?.trim().toLowerCase() === 'false' || env.DATABASE_SCHEMA?.trim() === 'teste';
export function automaticEmailConfig(env: NodeJS.ProcessEnv = process.env) {
  if (emailSendingDisabled(env)) return null;
  try { return smtpConfig(env); } catch { return null; }
}

// Arte dos documentos: do disco (incluída no build pelo next.config) ou, se faltar, do próprio site.
const origin = () => (process.env.SITE_URL?.trim() || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
export async function loadArt(background: Background) {
  try { return new Uint8Array(await readFile(join(process.cwd(), 'public', 'docs', 'modelos', `${background}.jpg`))); }
  catch {
    const response = await fetch(`${origin()}${backgroundFile(background)}`);
    if (!response.ok) throw new Error('Arte do documento indisponível.');
    return new Uint8Array(await response.arrayBuffer());
  }
}

export async function emailAttachments(delivery: Pick<Delivery, 'documents'>): Promise<EmailAttachment[]> {
  return Promise.all((delivery.documents ?? []).map(async doc => ({ filename: doc.fileName, content: Buffer.from(await renderPdf(doc, loadArt, undefined, { subject: doc.title })), contentType: 'application/pdf' })));
}

// Fila: reserva os e-mails PENDENTES (sem esperar por linhas travadas), envia fora da transação e grava o resultado.
// Falha temporária volta a PENDENTE até 3 tentativas; aviso parado há mais de 48 h não é mais enviado.
// Depois de enviado, os documentos saem do registro (os PDFs podem ser baixados de novo pelo painel e pela Minha Conta).
export async function dispatchEmails(config = automaticEmailConfig(), limit = 5, send: typeof sendGmailEmail = sendGmailEmail) {
  if (!config) return 0;
  const table = qualified('avisos');
  const db = prisma();
  const claimed = await db.$transaction(async tx => {
    // A reserva compartilha a trava das escritas do painel, inclusive a exclusão da fila.
    await tx.$queryRawUnsafe('select pg_advisory_xact_lock(7141)::text');
    return tx.$queryRawUnsafe<Array<{ id: string; dados: Notice }>>(
    `update ${table} set dados = jsonb_set(dados, '{email,status}', '"ENVIANDO"'), atualizado_em = now()
     where id in (select id from ${table} where dados->'email'->>'status' = 'PENDENTE' order by seq limit ${Math.max(1, Math.min(20, limit))} for update skip locked)
     returning id, dados`);
  }, { timeout: 60_000, maxWait: 20_000 });
  let sent = 0;
  for (const row of claimed) {
    const delivery = row.dados.email as Delivery;
    let next: Delivery;
    if (Date.now() - Date.parse(row.dados.at) > maxAge) next = { ...delivery, status: 'FALHOU', error: 'Expirou sem envio (e-mail não configurado).' };
    else if (delivery.secret && Date.now() - Date.parse(row.dados.at) > 30 * 60_000) next = { ...delivery, status: 'FALHOU', error: 'O código de recuperação expirou antes do envio.' };
    else {
      try {
        await send(config, { to: delivery.to, subject: row.dados.title, text: row.dados.text.split(termLinkMarker).join(absoluteUrl('/minha-conta', origin())).split(recoveryMarker).join(delivery.secret ?? ''), attachments: await emailAttachments(delivery) });
        next = { ...delivery, status: 'ENVIADA', attempts: delivery.attempts + 1, sentAt: new Date().toISOString() };
        delete next.error;
        delete next.documents;
        delete next.secret;
        sent += 1;
      } catch (caught) {
        const attempts = delivery.attempts + 1;
        next = { ...delivery, attempts, status: attempts >= maxAttempts ? 'FALHOU' : 'PENDENTE', error: caught instanceof LocalError ? caught.message : 'Falha ao montar ou enviar o e-mail.' };
      }
    }
    if (next.status === 'FALHOU') delete next.secret;
    await db.$executeRawUnsafe(`update ${table} set dados = jsonb_set(dados, '{email}', $1::jsonb), atualizado_em = now() where id = $2`, JSON.stringify(next), row.id);
  }
  if (claimed.length) console.info(`[email] fila: ${sent} de ${claimed.length} enviado(s).`);
  return sent;
}

// Depois de uma gravação com e-mail pendente: roda depois da resposta (after), sem atrasar quem se inscreveu ou pagou.
export function scheduleEmails() {
  if (!automaticEmailConfig()) return;
  const run = () => dispatchEmails().then(() => undefined, () => console.warn('[email] não foi possível processar a fila.'));
  try { after(run); } catch { void run(); }
}
