import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Loja: catálogo, estoque com movimentos, reservas e vendas pelos pedidos, alertas, retirada e indicadores.
// Pagamento online pelo Asaas: cobrança anexada ao pedido e avisos do webhook (confirmação, valor, repetição, estorno).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createCartOrder, enrollByStaff, settleOrder, upsertCart } = require('../src/app/_shared/services/local/commerce.ts');
const store = require('../src/app/_shared/services/local/store.ts');
const gateway = require('../src/app/_shared/services/local/gateway.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { scopeState } = require('../src/app/_shared/services/server/db/scope.ts');
const { asaasConfig, validAsaasWebhook } = require('../src/app/_shared/services/server/asaasClient.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const boot = { title: 'Bota campeira', category: 'Calçados', description: 'Couro legítimo.', price: 200, cost: 120, minimum: 2, status: 'PUBLICADO', images: [],
  variants: [{ label: '38', sku: 'bt-38', initial: 5 }, { label: '40', initial: 1, price: 220 }] };
const variantOf = (id, label) => store.storeProducts(readLocal()).find(item => item.id === id).variants.find(item => item.label === label);
const stockOf = (id, label) => { const data = readLocal(); const product = store.storeProducts(data).find(item => item.id === id); return store.stockOf(product, store.productUsage(data)).find(item => item.label === label); };

test('cadastro valida preço, código e variações; a vitrine recebe só o livre para venda e nunca o custo', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const id = await store.saveStoreProduct(boot);
  const listed = store.publicProducts(readLocal());
  assert.deepEqual(listed.map(item => item.title).sort(), ['Bota campeira', 'Camiseta Coração Gaúcho']);
  const vitrine = listed.find(item => item.id === id);
  assert.equal(vitrine.cost, undefined);
  assert.deepEqual(vitrine.variants.map(item => [item.label, item.available, item.price]), [['38', 5, undefined], ['40', 1, 220]]);
  assert.equal(variantOf(id, '38').sku, 'BT-38');
  assert.equal(readLocal().stockMovements.filter(item => item.productId === id && item.kind === 'ENTRADA').length, 2);
  await assert.rejects(store.saveStoreProduct({ ...boot, title: 'Outra bota', variants: [{ label: 'Único', sku: 'BT-38', initial: 1 }] }), /BT-38 já está/);
  await assert.rejects(store.saveStoreProduct({ ...boot, compareAtPrice: 150 }), /preço "de"/);
  await assert.rejects(store.saveStoreProduct({ ...boot, variants: [{ label: 'P' }, { label: 'p' }] }), /mesmo nome/);
  // Editar não mexe no saldo das variações que já existem (só pelos movimentos de estoque).
  const v38 = variantOf(id, '38');
  await store.saveStoreProduct({ ...boot, id, title: 'Bota campeira couro', variants: [{ id: v38.id, label: '38', sku: 'BT-38', initial: 99 }, { id: variantOf(id, '40').id, label: '40', price: 220 }] });
  assert.equal(stockOf(id, '38').onHand, 5);
  assert.equal(store.storeProducts(readLocal()).find(item => item.id === id).slug, 'bota-campeira');
  await setStaff('financeiro');
  await assert.rejects(store.saveStoreProduct({ ...boot, title: 'Sem permissão' }), /não tem acesso/);
});

test('movimentos de estoque, reservas, venda, retirada e estorno mantêm saldo, alertas e indicadores', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const id = await store.saveStoreProduct(boot);
  const v38 = variantOf(id, '38').id, v40 = variantOf(id, '40').id;
  assert.equal(await store.moveStock({ productId: id, variantId: v38, kind: 'ENTRADA', quantity: 3, reason: '' }), 8);
  await assert.rejects(store.moveStock({ productId: id, variantId: v38, kind: 'SAIDA', quantity: 9, reason: 'Brinde' }), /saldo de 38 é 8/);
  await assert.rejects(store.moveStock({ productId: id, variantId: v38, kind: 'PERDA', quantity: 1, reason: '' }), /motivo/);
  assert.equal(await store.moveStock({ productId: id, variantId: v38, kind: 'AJUSTE', quantity: 6, reason: 'Inventário' }), 6);
  assert.deepEqual(store.stockAlerts(readLocal()).filter(item => item.product.id === id).map(item => [item.variant.label, item.variant.level]), [['40', 'BAIXO']]);

  const order = await createCartOrder([{ productId: id, variantId: v38, quantity: 2 }, { productId: id, variantId: v40, quantity: 1 }], uid());
  assert.equal(order.total, 620);
  assert.deepEqual([stockOf(id, '38').reserved, stockOf(id, '38').forSale, stockOf(id, '40').level], [2, 4, 'ESGOTADO']);
  await assert.rejects(upsertCart({ productId: id, variantId: v38, quantity: 5 }), /acima da disponibilidade/);
  await assert.rejects(store.moveStock({ productId: id, variantId: v38, kind: 'SAIDA', quantity: 5, reason: 'Brinde' }), /2 estão reservados/);
  await assert.rejects(store.updateDelivery(order.id, 'PRONTO'), /Só pedidos pagos/);

  await settleOrder(order.id, 'PAGO', 'Pix 08/12', 'PIX');
  assert.deepEqual([stockOf(id, '38').onHand, stockOf(id, '38').awaiting, stockOf(id, '38').reserved], [4, 2, 0]);
  await assert.rejects(store.moveStock({ productId: id, variantId: v38, kind: 'AJUSTE', quantity: 1, reason: 'Contagem' }), /2 peças pagas/);
  assert.equal(await store.moveStock({ productId: id, variantId: v38, kind: 'AJUSTE', quantity: 5, reason: 'Contagem' }), 3);
  await store.updateDelivery(order.id, 'PRONTO');
  assert.ok(readLocal().notices.some(item => item.key === `pedido-pronto:${order.id}` && item.orderId === order.id));
  await store.updateDelivery(order.id, 'ENTREGUE', 'Retirou no ensaio');
  assert.equal(stockOf(id, '38').awaiting, 0);
  assert.equal(readLocal().orders.find(item => item.id === order.id).delivery.history.length, 2);

  const range = { from: Date.now() - 86_400_000, to: Date.now() + 1000 };
  let report = store.storeDashboard(readLocal(), range);
  assert.deepEqual([report.revenue, report.orders, report.units, report.ticket], [620, 1, 3, 620]);
  assert.equal(report.top[0].productId, id);
  assert.equal(report.categories[0].name, 'Calçados');
  assert.equal(report.stockCost, 3 * 120);

  await settleOrder(order.id, 'ESTORNADO', 'Devolução');
  assert.deepEqual([stockOf(id, '38').onHand, stockOf(id, '40').onHand], [5, 1]);
  report = store.storeDashboard(readLocal(), range);
  assert.equal(report.revenue, 0);

  await store.archiveStoreProduct(id, true);
  assert.equal(store.findPublicProduct(readLocal(), id), undefined);
  await assert.rejects(upsertCart({ productId: id, variantId: v38, quantity: 1 }), /indisponível/);
});

test('Asaas: cobrança única por pedido, confirmação só com o valor certo, aviso repetido e estorno', async () => {
  values.clear();
  await enterDemo();
  const order = await createCartOrder([{ productId: 'camiseta-cg', variantId: 'M', quantity: 2 }], uid());
  const prepared = await updateLocal(data => gateway.chargeRequest(data, order.id));
  assert.equal(prepared.total, 130);
  assert.equal(prepared.customer.cpf, '52998224725');
  assert.match(prepared.dueDate, /^\d{4}-\d{2}-\d{2}$/);
  await updateLocal(data => gateway.attachCharge(data, order.id, { id: 'pay_1', invoiceUrl: 'https://sandbox.asaas.com/i/1', status: 'PENDING' }));
  let saved = readLocal().orders.find(item => item.id === order.id);
  assert.equal(saved.gateway.paymentId, 'pay_1');
  assert.ok(Date.parse(saved.expiresAt) - Date.now() > 100 * 60_000);
  await updateLocal(data => gateway.attachCharge(data, order.id, { id: 'pay_2', invoiceUrl: 'https://sandbox.asaas.com/i/2', status: 'PENDING' }));
  assert.deepEqual(readLocal().orders.find(item => item.id === order.id).gateway.previous, ['pay_1']);

  const event = (id, kind, extra = {}) => ({ id, event: kind, payment: { id: 'pay_2', status: 'RECEIVED', value: 130, billingType: 'PIX', externalReference: gateway.asaasReference(order.id), ...extra } });
  const apply = item => updateLocal(data => gateway.applyAsaasEvent(data, item));
  assert.equal(await apply(event('evt_0', 'PAYMENT_RECEIVED', { externalReference: 'pedido-999' })), 'ignorado');
  assert.equal(await apply(event('evt_1', 'PAYMENT_RECEIVED', { id: 'pay_x' })), 'ignorado');
  assert.equal(await apply(event('evt_2', 'PAYMENT_RECEIVED', { value: 10 })), 'registrado');
  assert.equal(readLocal().orders.find(item => item.id === order.id).status, 'PENDENTE');
  assert.equal(await apply(event('evt_3', 'PAYMENT_RECEIVED', { id: 'pay_1' })), 'pago');
  saved = readLocal().orders.find(item => item.id === order.id);
  assert.deepEqual([saved.status, saved.method], ['PAGO', 'PIX']);
  assert.equal(await apply(event('evt_3', 'PAYMENT_RECEIVED')), 'repetido');
  assert.equal(await apply(event('evt_4', 'PAYMENT_CONFIRMED')), 'repetido');
  assert.ok(readLocal().audit.some(item => item.action === 'Pagamento confirmado pelo Asaas' && item.target === String(order.id)));
  assert.equal(await apply(event('evt_5', 'PAYMENT_REFUNDED')), 'estornado');
  assert.equal(readLocal().orders.find(item => item.id === order.id).status, 'ESTORNADO');
  await assert.rejects(updateLocal(data => gateway.chargeRequest(data, order.id)), /não está aguardando/);

  // Pagamento depois do fim da reserva: o pedido é liberado e a equipe é avisada no histórico.
  const late = await createCartOrder([{ productId: 'camiseta-cg', variantId: 'G', quantity: 1 }], uid());
  await updateLocal(data => { gateway.attachCharge(data, late.id, { id: 'pay_9', invoiceUrl: 'https://x', status: 'PENDING' }); data.orders.find(item => item.id === late.id).expiresAt = new Date(Date.now() - 1000).toISOString(); });
  assert.equal(await apply({ id: 'evt_9', event: 'PAYMENT_CONFIRMED', payment: { id: 'pay_9', value: 65, billingType: 'CREDIT_CARD', externalReference: gateway.asaasReference(late.id) } }), 'pago');
  assert.equal(readLocal().orders.find(item => item.id === late.id).method, 'CARTAO');
  assert.match(readLocal().audit.find(item => item.action === 'Pagamento confirmado pelo Asaas' && item.target === String(late.id)).reason, /fim da reserva/);
});

test('Asaas: link da equipe para inscrição sem conta, vencimento da reserva, permissão e confirmação pelo webhook', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const person = { name: 'Aluno Sem Conta Teste', cpf: '111.444.777-35', phone: '48988887777', email: 'aluno@example.test' };
  const { orderId } = await enrollByStaff(201, person, 'LINK');
  const order = readLocal().orders.find(item => item.id === orderId);
  assert.match(order.accountId, /^equipe:/, 'pedido aberto pela equipe, sem conta');
  const prepared = await updateLocal(data => gateway.staffChargeRequest(data, orderId));
  assert.equal(prepared.customer.cpf, '11144477735', 'quem paga é o participante');
  assert.equal(prepared.customer.email, 'aluno@example.test');
  assert.equal(prepared.total, order.total);
  const days = (Date.parse(prepared.dueDate) - Date.now()) / 86_400_000;
  assert.ok(days > 5 && days < 8, 'a fatura vence com a reserva de 7 dias');
  await assert.rejects(updateLocal(data => gateway.chargeRequest(data, orderId)), /não encontrado/, 'o cliente logado não gera link de pedido alheio');
  await setStaff('evento');
  await assert.rejects(updateLocal(data => gateway.staffChargeRequest(data, orderId)), error => error.status === 403);
  await setStaff('financeiro');
  await updateLocal(data => gateway.attachCharge(data, orderId, { id: 'pay_link', invoiceUrl: 'https://sandbox.asaas.com/i/link', status: 'PENDING' }, true));
  const saved = readLocal().orders.find(item => item.id === orderId);
  assert.equal(saved.gateway.invoiceUrl, 'https://sandbox.asaas.com/i/link');
  assert.ok(Date.parse(saved.expiresAt) - Date.now() > 6 * 86_400_000, 'o link não encurta a reserva');
  assert.ok(readLocal().audit.some(item => item.action === 'Link de pagamento gerado no Asaas' && item.target === String(orderId)));
  assert.equal(await updateLocal(data => gateway.applyAsaasEvent(data, { id: 'evt_link', event: 'PAYMENT_RECEIVED', payment: { id: 'pay_link', value: saved.total, billingType: 'PIX', externalReference: gateway.asaasReference(orderId) } })), 'pago');
  assert.equal(readLocal().orders.find(item => item.id === orderId).status, 'PAGO');
  assert.ok(readLocal().enrollments.some(item => item.orderId === orderId && item.participant.cpf === '11144477735' && item.status === 'ATIVA'), 'a matrícula nasce na confirmação');
  await assert.rejects(updateLocal(data => gateway.staffChargeRequest(data, orderId)), /não está aguardando/);
});

test('cliente não recebe custo, movimentos nem a cobrança de pedido alheio; configuração do Asaas pelo ambiente', async () => {
  values.clear();
  await enterDemo();
  const order = await createCartOrder([{ productId: 'camiseta-cg', variantId: 'P', quantity: 1 }], uid());
  await updateLocal(data => { gateway.attachCharge(data, order.id, { id: 'pay_s', invoiceUrl: 'https://x', status: 'PENDING' }); data.orders.push({ ...data.orders.at(-1), id: 9999, accountId: 'outra-conta' }); });
  const scoped = scopeState(readLocal());
  assert.equal(scoped.orders.find(item => item.id === order.id).gateway.paymentId, 'pay_s');
  assert.equal(scoped.orders.find(item => item.id === 9999).gateway, undefined);
  assert.deepEqual([scoped.products, scoped.stockMovements], [[], []]);

  assert.equal(asaasConfig({}), null);
  assert.deepEqual(asaasConfig({ ASAAS_API_KEY: '$aact_prod_abc' }), { apiKey: '$aact_prod_abc', production: true, baseUrl: 'https://api.asaas.com/v3' });
  assert.equal(asaasConfig({ ASAAS_API_KEY: '$aact_hmlg_abc' }).baseUrl, 'https://api-sandbox.asaas.com/v3');
  assert.equal(asaasConfig({ ASAAS_API_KEY: '$aact_prod_abc', ASAAS_AMBIENTE: 'sandbox' }).production, true);
  assert.equal(asaasConfig({ ASAAS_API_KEY: 'chave-sem-prefixo', ASAAS_AMBIENTE: 'producao' }).production, true);
  assert.equal(asaasConfig({ ASAAS_API_KEY: 'chave-sem-prefixo' }).production, false);
  assert.equal(validAsaasWebhook('token-certo', { ASAAS_WEBHOOK_TOKEN: 'token-certo' }), true);
  assert.equal(validAsaasWebhook('token-errad', { ASAAS_WEBHOOK_TOKEN: 'token-certo' }), false);
  assert.equal(validAsaasWebhook('qualquer', {}), false);
  assert.equal(validAsaasWebhook(null, { ASAAS_WEBHOOK_TOKEN: 'x' }), false);
});
