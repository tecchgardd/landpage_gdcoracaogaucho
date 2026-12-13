import { NextResponse, type NextRequest } from 'next/server';
import { outboundTarget, recordOutbound } from '@/app/_shared/services/local/inbox';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { guardCommand } from '@/app/_shared/services/server/access';
import { instagramConfig, requireInstagram, sendInstagram } from '@/app/_shared/services/server/instagramClient';
import { evolutionConfig, evolutionState, requireEvolution, sendEvolutionText } from '@/app/_shared/services/server/evolution';

export const runtime = 'nodejs';

// Central de atendimento: a resposta sai primeiro pelo Instagram ou pelo WhatsApp (Evolution API) e só depois entra na conversa,
// com o id externo da mensagem (o eco do webhook é reconhecido por ele e não duplica).
async function staffOnly(request: NextRequest) {
  if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
  return { identity, setCookies };
}

export async function GET(request: NextRequest) {
  try {
    const { identity, setCookies } = await staffOnly(request);
    const { result: staff } = await withState(identity, () => Boolean(readLocal().staff), { write: false });
    if (!staff) throw new LocalError('Entre no painel para continuar.', 401);
    const evolution = evolutionConfig();
    const whatsapp = evolution ? await evolutionState(evolution) === 'open' : false;
    return withCookies(NextResponse.json({ data: { whatsapp, whatsappConfigured: Boolean(evolution), instagram: Boolean(instagramConfig()) } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}

export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const { identity, setCookies } = await staffOnly(request);
    const input = await readJson(request, 20_000) as { conversationId?: unknown; text?: unknown };
    if (typeof input?.conversationId !== 'string' || typeof input.text !== 'string') throw new LocalError('Informe a conversa e a mensagem.', 400);
    const conversationId = input.conversationId, body = input.text;
    const { result: target } = await withState(identity, () => { const data = readLocal(); guardCommand('mensagens/enviar', data); return outboundTarget(data, conversationId, body); }, { write: false });
    const externalId = target.channel === 'WHATSAPP' ? await sendEvolutionText(requireEvolution(), target.phone, target.text) : await sendInstagram(requireInstagram(), target.recipient, target.text);
    const saved = await withState(identity, () => recordOutbound(readLocal(), conversationId, target.text, externalId), { write: true }).then(result => result).catch(() => {
      console.warn('[mensagens] a resposta saiu, mas não foi possível gravar na conversa.');
      return null;
    });
    return withCookies(NextResponse.json({ data: { sent: true, registered: Boolean(saved) } }), saved?.cookies ?? [], setCookies);
  } catch (caught) { return failure(caught); }
}
