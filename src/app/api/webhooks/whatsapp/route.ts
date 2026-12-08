import { NextResponse, type NextRequest } from 'next/server';
import { receiveInbound } from '@/app/_shared/services/local/inbox';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { withState } from '@/app/_shared/services/server/db/state';
import { validZapiWebhook, zapiMessage } from '@/app/_shared/services/server/whatsappClient';

export const runtime = 'nodejs';

// Z-API › Webhooks › "Ao receber": https://<site>/api/webhooks/whatsapp?token=<ZAPI_WEBHOOK_TOKEN>.
// Responde 200 para o que não interessa (grupos, status, reações), para a Z-API não reenviar.
export async function POST(request: NextRequest) {
  if (!serverDataMode) return NextResponse.json({ message: 'Indisponível.' }, { status: 404 });
  if (!validZapiWebhook(request.nextUrl.searchParams.get('token'))) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 });
  const size = Number(request.headers.get('content-length') ?? 0);
  if (size > 256_000) return NextResponse.json({ message: 'Grande demais.' }, { status: 413 });
  const message = zapiMessage(await request.json().catch(() => null));
  if (!message) return NextResponse.json({ data: { recorded: false } });
  try {
    const { result } = await withState({}, () => receiveInbound(readLocal(), message), { write: true });
    return NextResponse.json({ data: { recorded: result } });
  } catch {
    console.error('[webhook whatsapp] não foi possível gravar a mensagem recebida.');
    return NextResponse.json({ message: 'Falha ao gravar.' }, { status: 500 });
  }
}
