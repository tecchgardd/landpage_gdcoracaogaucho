import { NextResponse, type NextRequest } from 'next/server';
import { attachCharge, staffChargeRequest } from '@/app/_shared/services/local/gateway';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { guardCommand } from '@/app/_shared/services/server/access';
import { requireAsaas } from '@/app/_shared/services/server/asaasClient';
import { obtainCharge } from '@/app/_shared/services/server/asaasCharge';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

// Link de pagamento do Asaas gerado pela equipe (Inscrições, Financeiro) para um pedido pendente, com ou sem conta no
// site. A fatura do Asaas é pública: o aluno paga por Pix ou cartão sem entrar na conta. A baixa vem só pelo webhook.
export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const config = requireAsaas();
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const input = await readJson(request, 4_000) as { orderId?: unknown };
    const orderId = Number(input?.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) throw new LocalError('Pedido inválido.', 400);
    const { result: prepared } = await withState(identity, () => { const data = readLocal(); guardCommand('pagamentos/link', data); return staffChargeRequest(data, orderId); }, { write: false });
    const charge = await obtainCharge(config, prepared, '/pagamento-recebido');
    const { result: invoiceUrl, cookies } = await withState(identity, () => attachCharge(readLocal(), orderId, charge, true), { write: true });
    return withCookies(NextResponse.json({ data: { invoiceUrl } }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
