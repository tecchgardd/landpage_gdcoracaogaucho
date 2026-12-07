import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { financialStatement, financeDay, financeRange, financeTotals, financeReceivable, financeSeries, selectFinanceLines, parseFinanceAmount, financeCsv } = require('../src/app/_shared/services/local/financeReporting.ts');
const { seedLocalData } = require('../src/app/_shared/services/local/seed.ts');
const { addLedgerEntry, removeLedgerEntry } = require('../src/app/_shared/services/local/finance.ts');
const { signInStaff } = require('../src/app/_shared/services/local/staffSession.ts');
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
delete require.extensions['.ts'];
const now = new Date('2026-12-07T15:00:00Z');
const item = (itemType, total, quantity = 1) => ({ itemType, total, quantity, unitPrice: total / quantity, name: itemType, eventId: itemType === 'DANCE' ? 201 : 100 });
const order = (id, paidAt, items, extra = {}) => ({ id, accountId: 'cliente', status: 'PAGO', paidAt, createdAt: paidAt, expiresAt: '2026-12-10T00:00:00Z', total: items.reduce((sum, item) => sum + item.total, 0), items, ...extra });
function fixture() {
  const data = seedLocalData();
  data.enrollments = [{ id: 'matricula', groupId: 201, participant: { name: 'Aluno Teste' } }];
  data.orders = [order(1, '2026-12-07T14:00:00Z', [item('DANCE', 200), item('EVENT', 100, 2), item('PRODUCT', 80)]), order(2, '2026-11-30T14:00:00Z', [item('DANCE', 100)], { status: 'ESTORNADO', refundedAt: '2026-12-05T14:00:00Z' }), order(3, '2026-12-07T14:00:00Z', [item('EVENT', 40), item('PRODUCT', 50)], { status: 'PENDENTE', paidAt: undefined }), order(4, '2026-12-01T14:00:00Z', [item('DANCE', 500)], { status: 'PENDENTE', paidAt: undefined, expiresAt: '2026-12-02T00:00:00Z' }), order(5, '2026-12-07T14:00:00Z', [item('DANCE', 0)], { payment: 'CORTESIA' })];
  data.tickets = [
    ...['A', 'B'].map(code => ({ code, enrollmentId: 'matricula', eventId: 100, price: 40, kind: 'COTA', finance: 'PAGO', paidAt: '2026-12-04T14:00:00Z' })),
    { code: 'C', enrollmentId: 'matricula', eventId: 100, price: 30, kind: 'EXTRA', finance: 'PAGO', paidAt: '2026-12-07T14:00:00Z' },
    { code: 'D', enrollmentId: 'matricula', eventId: 100, price: 40, kind: 'COTA', finance: 'ABERTO' },
    { code: 'E', enrollmentId: 'matricula', eventId: 100, price: 40, kind: 'COTA', finance: 'RESERVADO' },
    { code: 'F', enrollmentId: 'matricula', eventId: 100, price: 40, kind: 'COTA', finance: 'CANCELADO' },
    { code: 'G', enrollmentId: 'matricula', eventId: 100, price: 0, kind: 'CORTESIA', finance: 'PAGO' },
    { code: 'H', orderId: 1, eventId: 100, price: 50, finance: 'PAGO', paidAt: '2026-12-07T14:00:00Z' }
  ];
  data.quotaRequests = [{ id: 'solicitacao', enrollmentId: 'matricula', codes: ['A', 'B'], status: 'PAGA', total: 80, paidAt: '2026-12-04T14:00:00Z' }];
  data.ledger = [
    { id: 'despesa-curso', kind: 'SAIDA', amount: 80, date: '2026-12-06', groupId: 201, segment: 'INSCRICOES', category: 'Professores', description: 'Aula', method: 'PIX' },
    { id: 'despesa-loja', kind: 'SAIDA', amount: 20, date: '2026-12-06', segment: 'LOJA', category: 'Frete', description: 'Entrega', method: 'PIX' },
    { id: 'patrocinio', kind: 'ENTRADA', amount: 50, date: '2026-12-06', segment: 'GERAL', category: 'Patrocínio', description: 'Apoio', method: 'PIX' },
    { id: 'removido', kind: 'SAIDA', amount: 999, date: '2026-12-06', removed: { at: '2026-12-06T15:00:00Z' } }
  ];
  return data;
}

test('caixa soma pedidos, baixas manuais e solicitações uma vez; estorna na data da devolução', () => {
  const data = fixture();
  const { lines } = financialStatement(data);
  const month = financeRange('MES', now);
  const totals = financeTotals(selectFinanceLines(lines, month));
  assert.deepEqual(totals, { income: 540, expense: 200, sales: 490, refunds: 100, balance: 340, quantity: 7 });
  assert.equal(financeTotals(selectFinanceLines(lines, financeRange('HOJE', now))).sales, 410);
  assert.equal(financeTotals(selectFinanceLines(lines, financeRange('SEMANA', now))).sales, 410);
  assert.equal(financeTotals(selectFinanceLines(lines, financeRange('ANO', now))).sales, 590);
  const ticket = financeTotals(selectFinanceLines(lines, month, { segment: 'INGRESSOS' }));
  assert.equal(ticket.sales, 210);
  assert.equal(lines.filter(line => line.id.startsWith('cota-')).length, 3);
  assert.equal(financeTotals(selectFinanceLines(lines, month, { groupId: 201 })).balance, 130);
});

test('a receber respeita vencimento e atividade, sem somar a solicitação à dívida dos mesmos ingressos', () => {
  const data = fixture();
  assert.equal(financeReceivable(data, {}, now).total, 170);
  assert.equal(financeReceivable(data, { segment: 'INGRESSOS' }, now).total, 120);
  assert.equal(financeReceivable(data, { segment: 'LOJA' }, now).total, 50);
  assert.equal(financeReceivable(data, { groupId: 201 }, now).total, 80);
});

test('janelas usam Brasília, semana de segunda-feira, 90 dias inclusivos e comparação equivalente', () => {
  assert.equal(financeDay('2026-12-08T02:59:59Z'), '2026-12-07');
  assert.equal(financeDay('2026-12-08T03:00:00Z'), '2026-12-08');
  assert.equal(financeRange('SEMANA', now).start, '2026-12-07');
  const range = financeRange('DIAS90', now);
  assert.equal(range.start, '2026-09-09');
  assert.equal(range.previous.end, '2026-09-08');
  assert.equal(financeRange('MES', new Date('2026-03-31T15:00Z')).previous.end, '2026-02-28');
  assert.equal(financeRange('ANO', new Date('2024-02-29T15:00Z')).previous.end, '2023-02-28');
  assert.equal(financeRange('PERSONALIZADO', now, { start: '2026-02-30', end: '2026-12-07' }), null);
  assert.equal(financeRange('PERSONALIZADO', now, { start: '2026-12-07', end: '2026-12-08' }), null);
});

test('pedidos mistos rateiam centavos sem perder o total e gráficos conservam valores', () => {
  const data = fixture();
  data.orders = [order(9, '2026-12-07T14:00Z', [item('DANCE', 10), item('PRODUCT', 30)], { total: 100.01 })];
  data.tickets = []; data.ledger = [];
  const { lines } = financialStatement(data);
  assert.equal(financeTotals(lines).income, 100.01);
  assert.equal(financeTotals(lines.filter(line => line.segment === 'INSCRICOES')).income, 25);
  const series = financeSeries(lines, financeRange('DIAS90', now));
  assert.equal(series.length, 13);
  assert.equal(series.at(-1).cumulative, 100.01);
  assert.equal(financeTotals([{ kind: 'ENTRADA', sale: true, amount: .1, quantity: 1 }, { kind: 'ENTRADA', sale: true, amount: .2, quantity: 1 }]).income, .3);
});

test('histórico antigo usa data da solicitação/auditoria e identifica recebimentos sem data', () => {
  const data = fixture();
  delete data.tickets[0].paidAt; delete data.tickets[2].paidAt;
  data.audit = [{ action: 'Baixa manual', target: 'C', at: '2026-12-07T14:00Z' }];
  assert.equal(financialStatement(data).undatedTickets, 0);
  data.audit = [];
  assert.equal(financialStatement(data).undatedTickets, 1);
  delete data.orders[1].refundedAt;
  assert.ok(financialStatement(data).lines.find(line => line.origin === 'Estorno').estimatedDate);
});

test('CSV respeita o extrato filtrado e neutraliza fórmulas em descrições sem alterar valores negativos', () => {
  const lines = financialStatement(fixture()).lines.filter(line => line.segment === 'LOJA');
  lines[0].description = '=HYPERLINK("teste")';
  const csv = financeCsv(lines);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes('"-20,00"'));
  assert.ok(!csv.includes('Cotas de ingressos'));
});

test('lançamentos validam datas e atividade, aceitam decimal brasileiro e ponto, e preservam histórico ao excluir', async () => {
  const values = new Map();
  globalThis.window = new EventTarget();
  globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request: (_name, commit) => Promise.resolve().then(commit) } } });
  await signInStaff('admin', 'admin');
  const base = { kind: 'SAIDA', category: 'Frete', description: 'Frete de teste', amount: 10.5, date: financeDay(), method: 'PIX', segment: 'LOJA' };
  for (const patch of [{ date: '2026-02-30' }, { segment: 'INVALIDO' }, { groupId: 201, eventId: 100 }, { amount: -5 }]) await assert.rejects(addLedgerEntry({ ...base, ...patch }));
  const id = await addLedgerEntry(base);
  assert.equal(readLocal().ledger.find(entry => entry.id === id).segment, 'LOJA');
  assert.equal(await removeLedgerEntry(id, 'Registro duplicado'), true);
  assert.ok(readLocal().ledger.find(entry => entry.id === id).removed);
  assert.equal(financialStatement(readLocal()).lines.length, 0);
  assert.equal(parseFinanceAmount('10.50'), 10.5);
  assert.equal(parseFinanceAmount('10,50'), 10.5);
  assert.equal(parseFinanceAmount('1.234,56'), 1234.56);
  assert.ok(Number.isNaN(parseFinanceAmount('1,2,3')));
});
