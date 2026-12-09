import { timingSafeEqual } from 'node:crypto';
import { LocalError } from '../local/mode';

// Asaas (gateway de pagamento), só no servidor. A chave da API nunca vai ao navegador.
// Ambiente: o prefixo da chave manda ($aact_prod_ = produção, $aact_hmlg_ = sandbox), porque o Asaas recusa a chave no
// outro ambiente (invalid_environment). ASAAS_AMBIENTE=producao|sandbox só vale para chave sem prefixo conhecido.
export type AsaasConfig = { apiKey: string; baseUrl: string; production: boolean };
const urls = { producao: 'https://api.asaas.com/v3', sandbox: 'https://api-sandbox.asaas.com/v3' };

export function asaasConfig(env: Record<string, string | undefined> = process.env): AsaasConfig | null {
  const apiKey = env.ASAAS_API_KEY?.trim();
  if (!apiKey) return null;
  const choice = env.ASAAS_AMBIENTE?.trim().toLowerCase();
  const production = apiKey.startsWith('$aact_prod_') ? true : apiKey.startsWith('$aact_hmlg_') ? false : choice === 'producao' || choice === 'production';
  if (choice && (choice === 'sandbox') === production) console.warn(`[asaas] ASAAS_AMBIENTE=${choice} ignorado: a chave é de ${production ? 'produção' : 'sandbox'}.`);
  return { apiKey, production, baseUrl: (env.ASAAS_API_URL?.trim() || (production ? urls.producao : urls.sandbox)).replace(/\/$/, '') };
}

export function requireAsaas() {
  const config = asaasConfig();
  if (!config) throw new LocalError('O pagamento online ainda não está configurado. Fale com a equipe do Coração Gaúcho.', 503, 'ASAAS_NAO_CONFIGURADO');
  return config;
}

type Raw = Record<string, unknown>;
async function call<T = Raw>(config: AsaasConfig, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}${path}`, {
      method: init.method ?? 'GET', cache: 'no-store', signal: AbortSignal.timeout(15_000),
      headers: { access_token: config.apiKey, 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'CoracaoGaucho/1.0' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body)
    });
  } catch {
    throw new LocalError('O Asaas não respondeu. Tente novamente em instantes.', 502, 'ASAAS_INDISPONIVEL');
  }
  const payload = await response.json().catch(() => ({})) as Raw & { errors?: Array<{ description?: string }> };
  if (!response.ok) {
    const detail = payload.errors?.map(item => item.description).filter(Boolean).join(' ').slice(0, 300);
    console.warn(`[asaas] ${init.method ?? 'GET'} ${path.split('?')[0].replace(/\/(pay|cus)_[\w]+/g, '/:id')} respondeu ${response.status}`);
    if (response.status === 401) throw new LocalError('O pagamento online está com a chave do Asaas inválida. Fale com a equipe do Coração Gaúcho.', 503, 'ASAAS_CHAVE');
    throw new LocalError(detail ? `O Asaas recusou a operação: ${detail}` : 'O Asaas recusou a operação.', 502, 'ASAAS_ERRO');
  }
  return payload as T;
}

export type AsaasCustomer = { name: string; cpf: string; email?: string; phone?: string; reference: string };
export async function asaasCustomer(config: AsaasConfig, customer: AsaasCustomer) {
  const found = await call<{ data?: Array<{ id: string; deleted?: boolean }> }>(config, `/customers?cpfCnpj=${encodeURIComponent(customer.cpf)}&limit=5`);
  const existing = found.data?.find(item => !item.deleted);
  if (existing) return existing.id;
  const created = await call<{ id: string }>(config, '/customers', { method: 'POST', body: {
    name: customer.name, cpfCnpj: customer.cpf, ...(customer.email ? { email: customer.email } : {}), ...(customer.phone ? { mobilePhone: customer.phone } : {}),
    externalReference: customer.reference, notificationDisabled: true
  } });
  return created.id;
}

export type AsaasCharge = { id: string; invoiceUrl: string; status: string };
export async function createAsaasCharge(config: AsaasConfig, input: { customer: string; value: number; dueDate: string; description: string; reference: string; successUrl: string }) {
  const charge = await call<AsaasCharge>(config, '/payments', { method: 'POST', body: {
    customer: input.customer, billingType: 'UNDEFINED', value: input.value, dueDate: input.dueDate, description: input.description.slice(0, 500),
    externalReference: input.reference, callback: { successUrl: input.successUrl, autoRedirect: true }
  } });
  if (!charge.id || !charge.invoiceUrl) throw new LocalError('O Asaas não devolveu o link de pagamento.', 502, 'ASAAS_ERRO');
  return charge;
}
export const asaasCharge = (config: AsaasConfig, id: string) => call<AsaasCharge>(config, `/payments/${encodeURIComponent(id)}`);
export const refundAsaasCharge = (config: AsaasConfig, id: string, description: string) => call<AsaasCharge>(config, `/payments/${encodeURIComponent(id)}/refund`, { method: 'POST', body: { description: description.slice(0, 200) } });
export const deleteAsaasCharge = (config: AsaasConfig, id: string) => call(config, `/payments/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => null);

// Webhook: o token configurado no painel do Asaas chega no cabeçalho asaas-access-token.
export function validAsaasWebhook(token: string | null, env: Record<string, string | undefined> = process.env) {
  const expected = env.ASAAS_WEBHOOK_TOKEN?.trim();
  if (!expected || !token) return false;
  const a = Buffer.from(token), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
