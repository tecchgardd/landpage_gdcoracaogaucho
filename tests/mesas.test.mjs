import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Mapa e venda das mesas pelo painel: cadastro em lote com valor, posições, reserva a pagar, venda paga com lançamento
// no Financeiro, pagamento posterior e cancelamento com ou sem devolução.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const mesas = require('../src/app/_shared/services/local/eventTables.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
async function fresh() { values.clear(); await enterDemo(); await setStaff('admin'); return readLocal().events[0].id; }
const tablesOf = eventId => (readLocal().eventTables ?? []).filter(item => item.eventId === eventId).sort((a, b) => a.number - b.number);
const ledgerOf = eventId => (readLocal().ledger ?? []).filter(item => item.eventId === eventId && /mesa/i.test(item.category));

test('cria várias mesas com valor, em grade no mapa, sem repetir número', async () => {
  const eventId = await fresh();
  const before = tablesOf(eventId).length;
  assert.equal(await mesas.createEventTables(eventId, { from: 101, count: 12, seats: 8, price: '150', shape: 'QUADRADA' }), 12);
  const created = tablesOf(eventId).filter(item => item.number >= 101);
  assert.equal(tablesOf(eventId).length, before + 12);
  assert.ok(created.every(item => item.price === 150 && item.seats === 8 && item.shape === 'QUADRADA' && item.x >= 0 && item.x <= 100 && item.y >= 0 && item.y <= 100));
  assert.equal(new Set(created.map(item => `${item.x}:${item.y}`)).size, 12, 'cada mesa numa posição');
  await assert.rejects(mesas.createEventTables(eventId, { from: 110, count: 3, seats: 8 }), /Já existem as mesas 110, 111/);
});

test('posições do mapa ficam em % e limitadas à planta', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 201, count: 2, seats: 6 });
  const [a, b] = tablesOf(eventId).filter(item => item.number >= 201);
  await mesas.placeEventTables(eventId, [{ id: a.id, x: 25.5, y: 40 }, { id: b.id, x: 140, y: -3 }]);
  const [x, y] = tablesOf(eventId).filter(item => item.number >= 201);
  assert.deepEqual([x.x, x.y, y.x, y.y], [25.5, 40, 100, 0]);
  await assert.rejects(mesas.placeEventTables(eventId, [{ id: 'nao-existe', x: 1, y: 1 }]), /Mesa não encontrada/);
});

test('reserva a pagar, pagamento depois e venda paga na hora lançam a entrada no Financeiro', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 301, count: 2, seats: 8, price: 200 });
  const [first, second] = tablesOf(eventId).filter(item => item.number >= 301);
  const reservationId = await mesas.reserveEventTable(eventId, first.id, { name: 'Família Souza', guests: 8, phone: '(48) 99999-0000' });
  assert.equal(mesas.tableState(tablesOf(eventId).find(item => item.id === first.id)), 'RESERVADA');
  assert.equal(ledgerOf(eventId).length, 0, 'reserva a pagar não lança nada');
  await assert.rejects(mesas.reserveEventTable(eventId, first.id, { name: 'Outro', guests: 2 }), /já está reservada ou vendida/);
  await mesas.payEventTable(eventId, first.id, reservationId, 'PIX');
  await mesas.reserveEventTable(eventId, second.id, { name: 'Grupo Amigos', guests: 6, payment: 'DINHEIRO' });
  const entries = ledgerOf(eventId);
  assert.deepEqual(entries.map(item => [item.kind, item.category, item.amount, item.method]), [['ENTRADA', 'Venda de mesas', 200, 'PIX'], ['ENTRADA', 'Venda de mesas', 200, 'DINHEIRO']]);
  const summary = mesas.tableSummary(tablesOf(eventId).filter(item => item.number >= 301));
  assert.deepEqual([summary.sold, summary.received, summary.free], [2, 400, 0]);
});

test('mudar o valor da mesa não muda a venda feita; cancelar com devolução lança a saída', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 401, count: 2, seats: 8, price: 150 });
  const [first, second] = tablesOf(eventId).filter(item => item.number >= 401);
  const sale = await mesas.reserveEventTable(eventId, first.id, { name: 'Venda Um', guests: 4, payment: 'PIX' });
  await mesas.saveEventTable(eventId, { id: first.id, number: 401, seats: 8, price: 180 });
  assert.equal(tablesOf(eventId).find(item => item.id === first.id).reservation.price, 150);
  await assert.rejects(mesas.removeEventTable(eventId, first.id), /Cancele antes de excluir/);
  await assert.rejects(mesas.cancelEventTableReservation(eventId, first.id, sale, {}), /motivo do cancelamento da venda/);
  await mesas.cancelEventTableReservation(eventId, first.id, sale, { reason: 'Desistiu', refund: true, method: 'PIX' });
  const other = await mesas.reserveEventTable(eventId, second.id, { name: 'Venda Dois', guests: 4, payment: 'PIX' });
  await mesas.cancelEventTableReservation(eventId, second.id, other, { reason: 'Trocou de mesa', refund: false });
  assert.deepEqual(ledgerOf(eventId).map(item => [item.kind, item.amount]), [['ENTRADA', 150], ['SAIDA', 150], ['ENTRADA', 150]], 'sem devolução o valor fica no caixa');
  assert.ok(tablesOf(eventId).filter(item => item.number >= 401).every(item => !item.reservation));
  await mesas.removeEventTable(eventId, first.id);
  assert.ok(!tablesOf(eventId).some(item => item.id === first.id));
});

test('permissões: reservar exige Eventos (catálogo); registrar pagamento exige Financeiro', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 501, count: 1, seats: 4, price: 100 });
  const [table] = tablesOf(eventId).filter(item => item.number === 501);
  const id = await mesas.reserveEventTable(eventId, table.id, { name: 'Reserva da equipe', guests: 2 });
  await setStaff('evento');
  await assert.rejects(mesas.reserveEventTable(eventId, table.id, { name: 'Portaria', guests: 2 }), /não tem acesso/);
  await setStaff('professor');
  await assert.rejects(mesas.payEventTable(eventId, table.id, id, 'PIX'), /não tem acesso/);
  await setStaff('financeiro');
  await mesas.payEventTable(eventId, table.id, id, 'PIX');
  assert.equal(mesas.tableState(tablesOf(eventId).find(item => item.number === 501)), 'VENDIDA');
});

test('planta: aceita a imagem do upload e retira a planta', async () => {
  const eventId = await fresh();
  const image = 'data:image/png;base64,' + Buffer.from('planta').toString('base64');
  await mesas.saveTableMap(eventId, image);
  assert.equal(readLocal().events.find(item => item.id === eventId).tableMap, image);
  await assert.rejects(mesas.saveTableMap(eventId, 'https://exemplo.com/planta.png'), /botão de upload/);
  await mesas.saveTableMap(eventId, null);
  assert.equal(readLocal().events.find(item => item.id === eventId).tableMap, undefined);
});

test('grade dos quadradinhos cobre a planta para qualquer quantidade, sem repetir posição', () => {
  for (const total of [1, 10, 40, 120, 300]) {
    const spots = mesas.gridSpots(0, total);
    assert.equal(spots.length, total);
    assert.ok(spots.every(item => item.x > 0 && item.x < 100 && item.y > 0 && item.y < 100), `${total} mesas dentro da planta`);
    assert.equal(new Set(spots.map(item => `${item.x}:${item.y}`)).size, total);
  }
});

test('reserva sem pagamento no dia do evento pode ser retirada e a mesa vendida de novo', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 601, count: 3, seats: 8, price: 120 });
  const [a, b, c] = tablesOf(eventId).filter(item => item.number >= 601);
  await mesas.reserveEventTable(eventId, a.id, { name: 'Não pagou', guests: 4 });
  await mesas.reserveEventTable(eventId, b.id, { name: 'Pagou', guests: 4, payment: 'PIX' });
  const event = readLocal().events.find(item => item.id === eventId);
  const table = tablesOf(eventId).find(item => item.id === a.id);
  assert.equal(mesas.tableOverdue(table, event, '2000-01-01'), false, 'antes do dia do evento não vence');
  assert.equal(mesas.tableOverdue(table, { date: '2026-01-10T23:00:00.000Z' }, '2026-01-10'), true, 'no dia do evento (Brasília) vence');
  assert.equal(mesas.tableOverdue(tablesOf(eventId).find(item => item.id === b.id), { date: '2026-01-10T23:00:00.000Z' }, '2026-01-10'), false, 'paga não vence');
  if (!mesas.tableOverdue(table, event)) await assert.rejects(mesas.releaseOverdueTables(eventId), /a partir do dia do evento/);
  // Leva o evento para hoje e retira as reservas vencidas.
  const state = JSON.parse(values.get('cg-fluxos-funcionais-v1'));
  state.events.find(item => item.id === eventId).date = new Date().toISOString();
  values.set('cg-fluxos-funcionais-v1', JSON.stringify(state));
  assert.equal(await mesas.releaseOverdueTables(eventId), 1);
  const after = tablesOf(eventId);
  assert.equal(mesas.tableState(after.find(item => item.id === a.id)), 'LIVRE');
  assert.equal(mesas.tableState(after.find(item => item.id === b.id)), 'VENDIDA', 'a paga continua');
  await mesas.reserveEventTable(eventId, a.id, { name: 'Venda na hora', guests: 8, payment: 'DINHEIRO' });
  assert.equal(mesas.tableState(tablesOf(eventId).find(item => item.id === a.id)), 'VENDIDA');
  assert.equal(c.shape, 'QUADRADA', 'lote novo nasce quadrado');
});

test('editar todas as mesas: lugares, valor e formato de uma vez, sem mudar a venda feita', async () => {
  const eventId = await fresh();
  await mesas.createEventTables(eventId, { from: 701, count: 3, seats: 8, price: 100 });
  const [a] = tablesOf(eventId).filter(item => item.number >= 701);
  await mesas.reserveEventTable(eventId, a.id, { name: 'Família', guests: 6, payment: 'PIX' });
  await assert.rejects(mesas.updateEventTables(eventId, { seats: 4 }), /701 têm reserva com mais de 4 pessoas/);
  assert.equal(await mesas.updateEventTables(eventId, { seats: 10, price: '180', shape: 'REDONDA' }), tablesOf(eventId).length);
  const after = tablesOf(eventId).filter(item => item.number >= 701);
  assert.ok(after.every(item => item.seats === 10 && item.price === 180 && item.shape === 'REDONDA'));
  assert.equal(after[0].reservation.price, 100, 'a venda mantém o valor combinado');
});
