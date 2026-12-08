import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { logMessage } from '@/app/_shared/services/local/course';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { prisma } from '@/app/_shared/services/server/db/prisma';
import { withState } from '@/app/_shared/services/server/db/state';
import { readStaffEmail, staffWhatsappRecipient } from '@/app/_shared/services/server/staffEmail';
import { requireWhatsapp, sendWhatsapp, whatsappConfig } from '@/app/_shared/services/server/whatsapp';

export const runtime = 'nodejs';

// Botões de WhatsApp do painel: com a API conectada (Z-API), a mensagem sai do número do grupo;
// sem ela, o painel abre o wa.me no aparelho da equipe.
async function staffOnly(request: NextRequest) {
  if (!serverDataMode) throw new LocalError('Envio disponível no modo servidor.', 404);
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId) throw new LocalError('Entre no painel para enviar WhatsApp.', 401);
  return { identity, setCookies };
}

export async function GET(request: NextRequest) {
  try {
    const { identity, setCookies } = await staffOnly(request);
    const { result: staff } = await withState(identity, () => Boolean(readLocal().staff), { write: false });
    if (!staff) throw new LocalError('Entre no painel para enviar WhatsApp.', 401);
    return withCookies(NextResponse.json({ data: { configured: Boolean(whatsappConfig()) } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}

async function reserveSend(userId: string, fingerprint: string) {
  const key = 'envios-whatsapp:' + userId;
  await prisma().$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(hashtext(${key}))::text`;
    const stored = (await tx.configuracao.findUnique({ where: { chave: key } }))?.dados;
    const now = Date.now();
    const recent = (Array.isArray(stored) ? stored as { fingerprint: string; at: number }[] : []).filter(entry => entry.at > now - 60_000);
    if (recent.some(entry => entry.fingerprint === fingerprint)) throw new LocalError('Esta mensagem acabou de ser enviada. Confira o histórico e aguarde um minuto.', 409, 'WHATSAPP_RECENTE');
    if (recent.length >= 20) throw new LocalError('Limite de envios por minuto atingido. Tente novamente em instantes.', 429, 'WHATSAPP_LIMITE');
    const dados = [...recent, { at: now, fingerprint }];
    await tx.configuracao.upsert({ where: { chave: key }, create: { chave: key, dados }, update: { dados } });
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const { identity, setCookies } = await staffOnly(request);
    const input = readStaffEmail(await readJson(request, 12_000));
    const config = requireWhatsapp();
    const { result: phone, cookies } = await withState(identity, () => staffWhatsappRecipient(readLocal(), input.target), { write: false });
    await reserveSend(identity.userId!, createHash('sha256').update(JSON.stringify([phone, input.text])).digest('hex'));
    await sendWhatsapp(config, phone, input.text);
    const registered = await withState(identity, () => logMessage(input.target, 'WHATSAPP', input.subject, input.text), { write: true }).then(() => true).catch(() => {
      console.warn('[whatsapp] a mensagem saiu, mas não foi possível gravar o histórico.');
      return false;
    });
    return withCookies(NextResponse.json({ data: { sent: true, registered } }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
