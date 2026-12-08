import { NextResponse, type NextRequest } from 'next/server';
import { asaasReference, attachCharge, chargeRequest } from '@/app/_shared/services/local/gateway';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { siteUrl } from '@/app/_shared/services/server/auth';
import { asaasCharge, asaasConfig, asaasCustomer, createAsaasCharge, requireAsaas } from '@/app/_shared/services/server/asaasClient';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

// Pagamento online do pedido pelo Asaas. GET informa se está ligado; POST devolve o link da fatura (Pix ou cartão).
// A confirmação vem só pelo webhook (/api/webhooks/asaas); a volta do navegador não altera o pedido.
export async function GET() {
  return NextResponse.json({ data: { configured: serverDataMode && Boolean(asaasConfig()) } });
}

const reusable = ['PENDING', 'AWAITING_RISK_ANALYSIS'];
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
    // Mesma cobrança enquanto ela ainda puder ser paga; senão, uma nova (a antiga continua reconhecida pelo webhook).
    let charge = prepared.reuse && Date.now() - Date.parse(prepared.reuse.createdAt) < 60_000 ? { id: prepared.reuse.paymentId, invoiceUrl: prepared.reuse.invoiceUrl, status: prepared.reuse.status ?? 'PENDING' } : undefined;
    if (!charge && prepared.reuse) {
      const current = await asaasCharge(config, prepared.reuse.paymentId).catch(() => null);
      if (current && reusable.includes(current.status)) charge = { id: current.id, invoiceUrl: current.invoiceUrl, status: current.status };
      if (current && ['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH'].includes(current.status)) throw new LocalError('O pagamento deste pedido já foi recebido e está sendo confirmado. Atualize a página em instantes.', 409, 'PAGAMENTO_EM_CONFIRMACAO');
    }
    if (!charge) {
      const customer = await asaasCustomer(config, prepared.customer);
      charge = await createAsaasCharge(config, { customer, value: prepared.total, dueDate: prepared.dueDate, description: prepared.description, reference: asaasReference(orderId), successUrl: `${siteUrl}/checkout/sucesso?orderId=${orderId}` });
    }
    const created = charge;
    const { result: invoiceUrl, cookies: more } = await withState(identity, () => attachCharge(readLocal(), orderId, created), { write: true });
    return withCookies(NextResponse.json({ data: { invoiceUrl } }), [...cookies, ...more], setCookies);
  } catch (caught) { return failure(caught); }
}
