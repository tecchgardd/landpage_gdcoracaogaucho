import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { applyTermDelivery, newTokens, planTermRequests } from '@/app/_shared/services/local/termAcceptance';
import type { TermRequestChannel } from '@/app/_shared/services/local/types';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { deliverTermMessage } from '@/app/_shared/services/server/termDelivery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Solicitação de aceite do termo (equipe): cria os links individuais, envia pelo WhatsApp (Z-API) ou e-mail (Gmail)
// e registra o resultado. O token só existe nesta requisição: o banco guarda o hash. Se o canal não está
// configurado, o link volta para a equipe enviar manualmente (wa.me / e-mail) e registrar o envio.
export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const body = await readJson(request, 50_000) as { enrollmentIds?: unknown; channel?: unknown } | undefined;
    const ids = [...new Set((Array.isArray(body?.enrollmentIds) ? body.enrollmentIds : []).map(String))].slice(0, 300);
    const channel = String(body?.channel ?? '') as TermRequestChannel;
    if (!ids.length) throw new LocalError('Selecione ao menos um aluno.');
    const tokens = await newTokens(ids.length);
    const { result: plan } = await withState(identity, () => planTermRequests(readLocal(), ids, channel, tokens, request.nextUrl.origin), { write: true });
    const deliveries = await Promise.all(plan.created.map(async item => {
      if (item.channel !== 'WHATSAPP' && item.channel !== 'EMAIL') return { item, ok: false, manual: true };
      const sent = await deliverTermMessage(item.channel, item, { ...item.message, link: item.link });
      return { item, ok: sent.ok, error: sent.error, manual: false };
    }));
    const delivered = deliveries.filter(entry => !entry.manual).map(entry => ({ requestId: entry.item.requestId, enrollmentId: entry.item.enrollmentId, ok: entry.ok, error: entry.error }));
    if (delivered.length) await withState(identity, () => applyTermDelivery(readLocal(), delivered), { write: true });
    // Link e mensagem só voltam quando a equipe precisa enviar à mão (copiar link, aula, canal não configurado ou falha).
    const created = deliveries.map(({ item, ok, error, manual }) => ({ requestId: item.requestId, enrollmentId: item.enrollmentId, name: item.name, channel: item.channel, delivered: ok, error,
      ...(ok ? {} : { link: item.link, message: item.message, phone: item.phone, email: item.email, manual }) }));
    return withCookies(NextResponse.json({ created, skipped: plan.skipped }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
