import { NextResponse, type NextRequest } from 'next/server';
import { receiveInbound } from '@/app/_shared/services/local/inbox';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { withState } from '@/app/_shared/services/server/db/state';
import { evolutionConfig, evolutionMessages, validWebhookToken } from '@/app/_shared/services/server/evolution';

export const runtime = 'nodejs';

// Evolution API › instância › Webhook: URL https://<loja>/api/webhooks/evolution?token=<EVOLUTION_WEBHOOK_TOKEN>,
// evento MESSAGES_UPSERT. Mensagens recebidas entram na central; as enviadas pelo celular também (a fila sai do atendimento).
export async function POST(request: NextRequest) {
  const config = evolutionConfig();
  if (!serverDataMode || !config) return NextResponse.json({ message: 'Indisponível.' }, { status: 404 });
  const token = request.nextUrl.searchParams.get('token') ?? request.headers.get('x-webhook-token');
  if (!validWebhookToken(token, config)) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 });
  const body = await request.text();
  if (body.length > 512_000) return NextResponse.json({ message: 'Grande demais.' }, { status: 413 });
  let payload: unknown = null;
  try { payload = JSON.parse(body); } catch { return NextResponse.json({ data: { recorded: 0 } }); }
  const messages = evolutionMessages(payload, config);
  if (!messages.length) return NextResponse.json({ data: { recorded: 0 } });
  try {
    const { result } = await withState({}, () => messages.filter(message => receiveInbound(readLocal(), message)).length, { write: true });
    return NextResponse.json({ data: { recorded: result } });
  } catch {
    console.error('[webhook whatsapp] não foi possível gravar as mensagens recebidas.');
    return NextResponse.json({ message: 'Falha ao gravar.' }, { status: 500 });
  }
}
