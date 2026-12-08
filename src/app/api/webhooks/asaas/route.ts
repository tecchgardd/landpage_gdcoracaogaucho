import { NextResponse, type NextRequest } from 'next/server';
import { applyAsaasEvent, type AsaasEvent } from '@/app/_shared/services/local/gateway';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { validAsaasWebhook } from '@/app/_shared/services/server/asaasClient';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

// Asaas › Integrações › Webhooks: URL https://<site>/api/webhooks/asaas, token de autenticação = ASAAS_WEBHOOK_TOKEN
// (chega em asaas-access-token). O Asaas reenvia o que não receber 200: eventos repetidos e desconhecidos respondem 200.
export async function POST(request: NextRequest) {
  if (!serverDataMode) return NextResponse.json({ message: 'Indisponível.' }, { status: 404 });
  if (!validAsaasWebhook(request.headers.get('asaas-access-token'))) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 });
  const body = await request.text();
  if (body.length > 256_000) return NextResponse.json({ message: 'Grande demais.' }, { status: 413 });
  let event: AsaasEvent;
  try { event = JSON.parse(body) as AsaasEvent; } catch { return NextResponse.json({ received: true, result: 'ignorado' }); }
  try {
    const { result } = await withState({}, () => applyAsaasEvent(readLocal(), event), { write: true });
    return NextResponse.json({ received: true, result });
  } catch {
    console.error('[webhook asaas] não foi possível aplicar o aviso.');
    return NextResponse.json({ message: 'Falha ao gravar.' }, { status: 500 });
  }
}
