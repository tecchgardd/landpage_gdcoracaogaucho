import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { logMessage } from '@/app/_shared/services/local/course';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { prisma } from '@/app/_shared/services/server/db/prisma';
import { withState } from '@/app/_shared/services/server/db/state';
import { sendGmailEmail, smtpConfig } from '@/app/_shared/services/server/smtp';
import { readStaffEmail, staffEmailRecipient } from '@/app/_shared/services/server/staffEmail';

export const runtime = 'nodejs';

async function reserveSend(userId: string, fingerprint: string) {
  const key = 'envios-email:' + userId;
  await prisma().$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(hashtext(${key}))::text`;
    const stored = (await tx.configuracao.findUnique({ where: { chave: key } }))?.dados;
    const now = Date.now();
    const recent = (Array.isArray(stored) ? stored as { fingerprint: string; at: number }[] : []).filter(entry => entry.at > now - 60_000);
    if (recent.some(entry => entry.fingerprint === fingerprint)) throw new LocalError('Já houve uma tentativa para esta mensagem. Confira o histórico e aguarde um minuto.', 409, 'EMAIL_RECENTE');
    if (recent.length >= 20) throw new LocalError('Limite de envios por minuto atingido. Tente novamente em instantes.', 429, 'EMAIL_LIMITE');
    const dados = [...recent, { at: now, fingerprint }];
    await tx.configuracao.upsert({ where: { chave: key }, create: { chave: key, dados }, update: { dados } });
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Envio disponível no modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para enviar e-mail.', 401);
    const input = readStaffEmail(await readJson(request, 12_000));
    const { result: to, cookies } = await withState(identity, () => staffEmailRecipient(readLocal(), input.target), { write: false });
    const config = smtpConfig();
    const fingerprint = createHash('sha256').update(JSON.stringify([to, input.subject, input.text])).digest('hex');
    await reserveSend(identity.userId, fingerprint);
    await sendGmailEmail(config, { to, subject: input.subject, text: input.text });
    const registered = await withState(identity, () => logMessage(input.target, 'EMAIL', input.subject, input.text), { write: true }).then(() => true).catch(() => {
      console.warn('[email] Gmail aceitou a mensagem, mas não foi possível gravar o histórico.');
      return false;
    });
    return withCookies(NextResponse.json({ data: { sent: true, registered } }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
