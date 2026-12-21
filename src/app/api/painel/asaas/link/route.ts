import { NextResponse, type NextRequest } from 'next/server';
import { randomUUID } from 'node:crypto';
import { attachCharge, staffChargeRequest } from '@/app/_shared/services/local/gateway';
import { attachQuotaCharge, quotaChargeRequest } from '@/app/_shared/services/local/workflow';
import { attachTableCharge, tableChargeRequest } from '@/app/_shared/services/local/eventTables';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { guardCommand } from '@/app/_shared/services/server/access';
import { requireAsaas } from '@/app/_shared/services/server/asaasClient';
import { obtainCharge } from '@/app/_shared/services/server/asaasCharge';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';

export const runtime = 'nodejs';

type Input = { orderId?: unknown; kind?: unknown; enrollmentId?: unknown; codes?: unknown; eventId?: unknown; tableId?: unknown; reservationId?: unknown };
const id = (value: unknown, label: string) => { if (typeof value !== 'string' || !value || value.length > 80) throw new LocalError(`${label} inválido.`, 400); return value; };

// Link de pagamento do Asaas gerado pela equipe, com ou sem conta no site. A fatura do Asaas é pública: quem paga usa
// Pix ou cartão sem entrar na conta. A baixa vem só pelo webhook. Três tipos:
// - pedido pendente ({ orderId }): Inscrições e Financeiro;
// - ingressos do aluno ({ kind: 'ingressos', enrollmentId, codes }): baixa dos ingressos em aberto;
// - mesa reservada ({ kind: 'mesa', eventId, tableId, reservationId }): venda da mesa.
export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const config = requireAsaas();
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const input = await readJson(request, 8_000) as Input;
    if (input?.kind === 'ingressos') {
      const enrollmentId = id(input.enrollmentId, 'Inscrição');
      const codes = Array.isArray(input.codes) && input.codes.length <= 60 ? input.codes.map(code => id(code, 'Ingresso')) : [];
      if (!codes.length) throw new LocalError('Selecione os ingressos.', 400);
      const requestId = randomUUID();
      const { result: prepared } = await withState(identity, () => { const data = readLocal(); guardCommand('cotas/baixa-manual', data); return quotaChargeRequest(data, enrollmentId, codes, requestId); }, { write: false });
      const charge = await obtainCharge(config, prepared, '/pagamento-recebido');
      const { result: invoiceUrl, cookies } = await withState(identity, () => attachQuotaCharge(readLocal(), enrollmentId, codes, requestId, charge), { write: true });
      return withCookies(NextResponse.json({ data: { invoiceUrl } }), cookies, setCookies);
    }
    if (input?.kind === 'mesa') {
      const eventId = Number(input.eventId), tableId = id(input.tableId, 'Mesa'), reservationId = id(input.reservationId, 'Reserva');
      if (!Number.isInteger(eventId) || eventId <= 0) throw new LocalError('Evento inválido.', 400);
      const { result: prepared } = await withState(identity, () => { const data = readLocal(); guardCommand('mesas/pagar', data); return tableChargeRequest(data, eventId, tableId, reservationId); }, { write: false });
      const charge = await obtainCharge(config, prepared, '/pagamento-recebido');
      const { result: invoiceUrl, cookies } = await withState(identity, () => attachTableCharge(readLocal(), eventId, tableId, reservationId, charge), { write: true });
      return withCookies(NextResponse.json({ data: { invoiceUrl } }), cookies, setCookies);
    }
    const orderId = Number(input?.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) throw new LocalError('Pedido inválido.', 400);
    const { result: prepared } = await withState(identity, () => { const data = readLocal(); guardCommand('pagamentos/link', data); return staffChargeRequest(data, orderId); }, { write: false });
    const charge = await obtainCharge(config, prepared, '/pagamento-recebido');
    const { result: invoiceUrl, cookies } = await withState(identity, () => attachCharge(readLocal(), orderId, charge, true), { write: true });
    return withCookies(NextResponse.json({ data: { invoiceUrl } }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
