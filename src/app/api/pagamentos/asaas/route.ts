import { NextResponse, type NextRequest } from 'next/server';
import { attachCharge, chargeRequest } from '@/app/_shared/services/local/gateway';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { asaasConfig, requireAsaas } from '@/app/_shared/services/server/asaasClient';
import { obtainCharge } from '@/app/_shared/services/server/asaasCharge';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

// Pagamento online do pedido pelo Asaas. GET informa se está ligado; POST devolve o link da fatura (Pix ou cartão).
// A confirmação vem só pelo webhook (/api/webhooks/asaas); a volta do navegador não altera o pedido.
export async function GET() {
  return NextResponse.json({ data: { configured: serverDataMode && Boolean(asaasConfig()) } });
}

export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const config = requireAsaas();
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre na sua conta para continuar.', 401);
    const input = await readJson(request, 64_000) as { orderId?: unknown; holders?: unknown };
    const orderId = Number(input?.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) throw new LocalError('Pedido inválido.', 400);
    const holders = input.holders && typeof input.holders === 'object' ? input.holders as Parameters<typeof chargeRequest>[2] : undefined;
    const { result: prepared, cookies } = await withState(identity, () => chargeRequest(readLocal(), orderId, holders), { write: true });
    const charge = await obtainCharge(config, prepared);
    const created = charge;
    const { result: invoiceUrl, cookies: more } = await withState(identity, () => attachCharge(readLocal(), orderId, created), { write: true });
    return withCookies(NextResponse.json({ data: { invoiceUrl } }), [...cookies, ...more], setCookies);
  } catch (caught) { return failure(caught); }
}
