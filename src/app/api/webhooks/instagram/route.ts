import { NextResponse, type NextRequest } from 'next/server';
import { receiveInbound } from '@/app/_shared/services/local/inbox';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { withState } from '@/app/_shared/services/server/db/state';
import { instagramConfig, instagramMessages, instagramProfile, validInstagramSignature, validVerifyToken } from '@/app/_shared/services/server/instagramClient';

export const runtime = 'nodejs';

// App da Meta › Instagram › Webhooks: URL https://<site>/api/webhooks/instagram, campo "messages",
// token de verificação = INSTAGRAM_VERIFY_TOKEN. A Meta confirma a URL por GET e assina cada POST.
export async function GET(request: NextRequest) {
  const config = instagramConfig();
  const params = request.nextUrl.searchParams;
  if (!serverDataMode || !config || params.get('hub.mode') !== 'subscribe' || !validVerifyToken(params.get('hub.verify_token'), config.verifyToken)) return new NextResponse('Não autorizado.', { status: 403 });
  return new NextResponse(params.get('hub.challenge') ?? '', { headers: { 'Content-Type': 'text/plain' } });
}

export async function POST(request: NextRequest) {
  const config = instagramConfig();
  if (!serverDataMode || !config) return NextResponse.json({ message: 'Indisponível.' }, { status: 404 });
  const body = await request.text();
  if (body.length > 512_000) return NextResponse.json({ message: 'Grande demais.' }, { status: 413 });
  if (!validInstagramSignature(body, request.headers.get('x-hub-signature-256'), config.appSecret)) return NextResponse.json({ message: 'Assinatura inválida.' }, { status: 401 });
  let payload: unknown = null;
  try { payload = JSON.parse(body); } catch { return NextResponse.json({ data: { recorded: 0 } }); }
  const messages = instagramMessages(payload);
  if (!messages.length) return NextResponse.json({ data: { recorded: 0 } });
  try {
    const { result: known } = await withState({}, () => new Set((readLocal().inbox?.contacts ?? []).map(item => item.instagramId).filter(Boolean)), { write: false });
    for (const message of messages) {
      if (known.has(message.instagramId)) continue;
      const profile = await instagramProfile(config, message.instagramId!);
      message.name = profile.name; message.instagramUser = profile.username;
      known.add(message.instagramId);
    }
    const { result } = await withState({}, () => messages.filter(message => receiveInbound(readLocal(), message)).length, { write: true });
    return NextResponse.json({ data: { recorded: result } });
  } catch {
    console.error('[webhook instagram] não foi possível gravar as mensagens recebidas.');
    return NextResponse.json({ message: 'Falha ao gravar.' }, { status: 500 });
  }
}
