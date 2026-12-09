import { asaasReference, type chargeRequest } from '../local/gateway';
import { LocalError } from '../local/mode';
import { asaasCharge, asaasCustomer, createAsaasCharge, type AsaasConfig } from './asaasClient';
import { absoluteUrl } from '../../utils/hosts';
import { siteUrl } from './auth';

const reusable = ['PENDING', 'AWAITING_RISK_ANALYSIS'];
const received = ['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH'];

// Mesma cobrança enquanto ela puder ser paga, com o mesmo valor (o link enviado continua valendo); vencida ou com
// outro valor, uma nova. A antiga continua
// reconhecida pelo webhook (gateway.previous). Paga e ainda sem o aviso: não cria outra.
// returnPath: volta do Asaas. Site: /checkout/sucesso (acompanha o pedido); link da equipe: /pagamento-recebido.
export async function obtainCharge(config: AsaasConfig, prepared: ReturnType<typeof chargeRequest>, returnPath = `/checkout/sucesso?orderId=${prepared.orderId}`) {
  const reuse = prepared.reuse;
  if (reuse && Date.now() - Date.parse(reuse.createdAt) < 60_000) return { id: reuse.paymentId, invoiceUrl: reuse.invoiceUrl, status: reuse.status ?? 'PENDING' };
  if (reuse) {
    const current = await asaasCharge(config, reuse.paymentId).catch(() => null);
    if (current && received.includes(current.status)) throw new LocalError('O pagamento deste pedido já foi recebido e está sendo confirmado. Atualize a página em instantes.', 409, 'PAGAMENTO_EM_CONFIRMACAO');
    if (current && reusable.includes(current.status) && Math.abs(((current as { value?: number }).value ?? prepared.total) - prepared.total) < 0.01) return { id: current.id, invoiceUrl: current.invoiceUrl, status: current.status };
  }
  const customer = await asaasCustomer(config, prepared.customer);
  return createAsaasCharge(config, { customer, value: prepared.total, dueDate: prepared.dueDate, description: prepared.description, reference: asaasReference(prepared.orderId), successUrl: absoluteUrl(returnPath, siteUrl) });
}
