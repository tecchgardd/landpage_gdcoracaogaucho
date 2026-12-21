import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Cortesia de ingressos ao aluno (cotas/cortesia): ingressos novos grátis pela plataforma ou em papel, ou adicionais em aberto
// isentados (e a volta deles para em aberto). Pagos com valor zero, fora das vendas e do financeiro.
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
const { addExtraTickets, closeQuotaTickets, grantTicketCourtesy, revokeTicketCourtesy } = require('../src/app/_shared/services/local/course.ts');
const { dealSummary } = require('../src/app/_shared/services/local/courseRules.ts');
const { financialStatement } = require('../src/app/_shared/services/local/financeReporting.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const aluna = { name: 'Aluna Cortesia Teste', cpf: '52998224725', phone: '48977775555', email: 'cortesia@example.test' };
const ticket = code => readLocal().tickets.find(item => item.code === code);
const mine = id => readLocal().tickets.filter(item => item.enrollmentId === id);
async function enrolled() {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
  const { enrollmentId } = await enrollByStaff(201, aluna, 'PIX');
  return enrollmentId;
}

test('lança ingressos novos de cortesia: pagos com valor zero, válidos e fora do financeiro', async () => {
  const id = await enrolled();
  await assert.rejects(grantTicketCourtesy(id, { quantity: 2, note: 'oi' }), /motivo/);
  assert.equal(await grantTicketCourtesy(id, { quantity: 2, note: 'Vendeu os 10 e pegou mais 2' }), 2);
  const given = mine(id).filter(item => item.kind === 'CORTESIA');
  assert.equal(given.length, 2);
  assert.ok(given.every(item => item.price === 0 && item.finance === 'PAGO' && item.access === 'DISPONIVEL' && item.courtesy?.note === 'Vendeu os 10 e pegou mais 2'));
  assert.ok(!financialStatement(readLocal()).lines.some(line => given.some(item => line.id.endsWith(item.code))));
  assert.ok(readLocal().audit.some(item => item.action === 'Ingressos de cortesia lançados' && item.target === id));
  await assert.rejects(revokeTicketCourtesy(id, [given[0].code], 'teste de volta'), /isentados/);
  assert.equal(await closeQuotaTickets(id, [given[0].code], 'CANCELADO', 'lançada a mais'), 1, 'cortesia nova sai pelo cancelamento');
});

test('cortesia em papel usa os números do bloco', async () => {
  const id = await enrolled();
  assert.equal(await grantTicketCourtesy(id, { numbers: '119-120', note: 'Cortesia da coordenação' }), 2);
  assert.deepEqual(mine(id).filter(item => item.kind === 'CORTESIA').map(item => [item.number, item.origin]).sort(), [[119, 'PAPEL'], [120, 'PAPEL']]);
});

test('isenta adicionais em aberto e desfaz voltando ao valor anterior; compromisso não muda', async () => {
  const id = await enrolled();
  await addExtraTickets(id, 2, 'pediu na aula');
  const extras = mine(id).filter(item => item.kind === 'EXTRA');
  const price = extras[0].price;
  const before = dealSummary(readLocal(), readLocal().enrollments.find(item => item.id === id));
  assert.equal(await grantTicketCourtesy(id, { codes: [extras[0].code], note: 'Coordenação liberou como cortesia' }), 1);
  const ticket = mine(id).find(item => item.code === extras[0].code);
  assert.deepEqual([ticket.kind, ticket.price, ticket.finance, ticket.courtesy.price], ['CORTESIA', 0, 'PAGO', price]);
  const after = dealSummary(readLocal(), readLocal().enrollments.find(item => item.id === id));
  assert.deepEqual([after.commitment, after.settled], [before.commitment, before.settled]);
  await assert.rejects(grantTicketCourtesy(id, { codes: [extras[0].code], note: 'de novo, não pode' }), /adicionais/);
  await assert.rejects(revokeTicketCourtesy(id, [extras[0].code], 'oi'), /motivo/);
  assert.equal(await revokeTicketCourtesy(id, [extras[0].code], 'Lançada por engano'), 1);
  const back = mine(id).find(item => item.code === extras[0].code);
  assert.deepEqual([back.kind, back.price, back.finance, back.courtesy], ['EXTRA', price, 'ABERTO', undefined]);
});

