import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Forma de pagamento na baixa dos ingressos e na venda das mesas (Pix, dinheiro, cartão de débito ou crédito,
// transferência) e link de pagamento do Asaas para os dois, confirmado pelo webhook (ingressos-<id>, mesa-<id>).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { enrollByStaff } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { attachQuotaCharge, quotaChargeRequest, settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const mesas = require('../src/app/_shared/services/local/eventTables.ts');
const { applyAsaasEvent } = require('../src/app/_shared/services/local/gateway.ts');
const { financialStatement } = require('../src/app/_shared/services/local/financeReporting.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const aluna = { name: 'Aluna Link Teste', cpf: '52998224725', phone: '48977775555', email: 'link@example.test' };
const ticket = code => readLocal().tickets.find(item => item.code === code);

async function withTickets(count) {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
  const { enrollmentId } = await enrollByStaff(201, aluna, 'PIX');
  const codes = Array.from({ length: count }, (_, index) => `TESTE-LINK-${index + 1}`);
  await updateLocal(data => {
    const group = data.groups.find(item => item.id === 201);
    for (const code of codes) data.tickets.push({ code, eventId: group.rules.eventId, enrollmentId, price: 40, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' });
  });
  return { enrollmentId, codes };
}
const paidEvent = (reference, paymentId, value, billingType = 'PIX', id = `evt-${paymentId}`) => ({ id, event: 'PAYMENT_RECEIVED', payment: { id: paymentId, status: 'RECEIVED', value, externalReference: reference, billingType } });

test('baixa manual com a forma de pagamento: referência opcional, forma no ingresso e no financeiro', async () => {
  const { enrollmentId, codes } = await withTickets(3);
  await assert.rejects(settleQuotaManually(enrollmentId, [codes[0]], ''), /forma de pagamento/);
  await assert.rejects(settleQuotaManually(enrollmentId, [codes[0]], '', 'BOLETO'), /forma de pagamento/);
  assert.equal(await settleQuotaManually(enrollmentId, [codes[0]], '', 'DEBITO'), 1);
  assert.equal(ticket(codes[0]).paidWith, 'Cartão de débito');
  assert.equal(await settleQuotaManually(enrollmentId, [codes[1]], 'comprovante 06/12', 'PIX'), 1);
  assert.equal(readLocal().audit.filter(item => item.action === 'Baixa manual' && item.target === codes[1]).at(-1).reason, 'Pix · comprovante 06/12');
  assert.equal(await settleQuotaManually(enrollmentId, [codes[2]], 'Dinheiro na aula'), 1, 'chamada antiga, só com a referência, continua valendo');
  const lines = financialStatement(readLocal()).lines.filter(line => line.id.startsWith('cota-TESTE-LINK'));
  assert.ok(lines.some(line => line.method === 'Cartão de débito'));
  assert.ok(lines.some(line => line.method === 'Baixa manual'));
});

test('link dos ingressos reserva os escolhidos e o webhook dá a baixa uma vez só', async () => {
  const { enrollmentId, codes } = await withTickets(3);
  const prepared = await updateLocal(data => quotaChargeRequest(data, enrollmentId, codes.slice(0, 2), 'req-1'));
  assert.deepEqual([prepared.reference, prepared.total, prepared.customer.cpf], ['ingressos-req-1', 80, aluna.cpf]);
  await updateLocal(data => attachQuotaCharge(data, enrollmentId, codes.slice(0, 2), 'req-1', { id: 'pay_1', invoiceUrl: 'https://asaas.test/i/1' }));
  assert.deepEqual(codes.map(code => ticket(code).finance), ['RESERVADO', 'RESERVADO', 'ABERTO']);
  assert.equal(readLocal().quotaRequests.find(item => item.id === 'req-1').status, 'LINK_ENVIADO');
  await assert.rejects(updateLocal(data => quotaChargeRequest(data, enrollmentId, [codes[0]], 'req-2')), /em aberto/);

  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent('ingressos-req-1', 'pay_outro', 80))), 'ignorado');
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent('ingressos-req-1', 'pay_1', 40, 'PIX', 'evt-baixo'))), 'registrado', 'valor menor não dá baixa');
  assert.equal(ticket(codes[0]).finance, 'RESERVADO');
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent('ingressos-req-1', 'pay_1', 80, 'CREDIT_CARD'))), 'pago');
  assert.deepEqual(codes.map(code => ticket(code).finance), ['PAGO', 'PAGO', 'ABERTO']);
  assert.equal(ticket(codes[0]).paidWith, 'Asaas · Cartão de crédito');
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent('ingressos-req-1', 'pay_1', 80, 'CREDIT_CARD'))), 'repetido');
});

test('cobrança dos ingressos cancelada no Asaas devolve os ingressos para em aberto', async () => {
  const { enrollmentId, codes } = await withTickets(1);
  await updateLocal(data => attachQuotaCharge(data, enrollmentId, codes, 'req-x', { id: 'pay_x', invoiceUrl: 'https://asaas.test/i/x' }));
  assert.equal(await updateLocal(data => applyAsaasEvent(data, { id: 'evt-del', event: 'PAYMENT_DELETED', payment: { id: 'pay_x', externalReference: 'ingressos-req-x' } })), 'cancelado');
  assert.equal(ticket(codes[0]).finance, 'ABERTO');
});

test('mesa: venda com cartão de débito vira Cartão no financeiro e link confirmado pelo webhook', async () => {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
  const eventId = readLocal().events[0].id;
  await mesas.createEventTables(eventId, { from: 301, count: 2, seats: 8, price: 200 });
  const [a, b] = readLocal().eventTables.filter(item => item.eventId === eventId && item.number >= 301).sort((x, y) => x.number - y.number);
  await mesas.reserveEventTable(eventId, a.id, { name: 'Cliente Débito', guests: 4, payment: 'DEBITO' });
  const sold = readLocal().eventTables.find(item => item.id === a.id).reservation;
  assert.deepEqual([sold.status, sold.payment.method, sold.payment.detail], ['PAGA', 'CARTAO', 'Cartão de débito']);

  const reservationId = await mesas.reserveEventTable(eventId, b.id, { name: 'Cliente Link', guests: 6 });
  await assert.rejects(updateLocal(data => mesas.tableChargeRequest(data, eventId, b.id, reservationId)), /CPF/);
  await updateLocal(data => { data.eventTables.find(item => item.id === b.id).reservation.cpf = aluna.cpf; });
  const prepared = await updateLocal(data => mesas.tableChargeRequest(data, eventId, b.id, reservationId));
  assert.deepEqual([prepared.reference, prepared.total], [`mesa-${reservationId}`, 200]);
  await updateLocal(data => mesas.attachTableCharge(data, eventId, b.id, reservationId, { id: 'pay_m', invoiceUrl: 'https://asaas.test/i/m' }));
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent(`mesa-${reservationId}`, 'pay_m', 200))), 'pago');
  const paid = readLocal().eventTables.find(item => item.id === b.id).reservation;
  assert.deepEqual([paid.status, paid.payment.method, paid.payment.detail], ['PAGA', 'PIX', 'Asaas · Pix']);
  assert.equal(readLocal().ledger.filter(item => item.eventId === eventId && item.category === 'Venda de mesas').length, 2);
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent(`mesa-${reservationId}`, 'pay_m', 200))), 'repetido');
  assert.equal(await updateLocal(data => applyAsaasEvent(data, paidEvent('mesa-inexistente', 'pay_z', 200))), 'registrado');
});
