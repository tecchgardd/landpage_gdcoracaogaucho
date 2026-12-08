import { NextResponse, type NextRequest } from 'next/server';
import { registerStaffRefund, refundTarget } from '@/app/_shared/services/local/gateway';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { requireStaff } from '@/app/_shared/services/local/workflow';
import { guardCommand } from '@/app/_shared/services/server/access';
import { refundAsaasCharge, requireAsaas } from '@/app/_shared/services/server/asaasClient';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

// Estorno de pedido pago pelo Asaas: devolve o dinheiro no gateway e estorna o pedido (mesma permissão da baixa).
export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const config = requireAsaas();
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const input = await readJson(request, 8_000) as { orderId?: unknown; reason?: unknown };
    const orderId = Number(input?.orderId);
    const reason = typeof input?.reason === 'string' ? input.reason.trim().slice(0, 200) : '';
    if (!Number.isInteger(orderId) || !reason) throw new LocalError('Informe o pedido e o motivo do estorno.', 400);
    const { result: paymentId } = await withState(identity, () => { const data = readLocal(); guardCommand('pagamentos/baixa', data); requireStaff(data, 'financeiro'); return refundTarget(data, orderId); }, { write: false });
    await refundAsaasCharge(config, paymentId, reason);
    const { result, cookies } = await withState(identity, () => {
      const data = readLocal();
      const actor = requireStaff(data, 'financeiro');
      return registerStaffRefund(data, data.orders.find(item => item.id === orderId)!, actor, reason);
    }, { write: true });
    return withCookies(NextResponse.json({ data: { refunded: true, registered: result } }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
