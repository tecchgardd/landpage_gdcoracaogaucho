import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Cancelamento da inscrição pela equipe: sai da turma e libera a vaga; cliente, aluno e histórico ficam.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { enrollByStaff } = require('../src/app/_shared/services/local/commerce.ts');
const { groupAvailability, orderStatus } = require('../src/app/_shared/services/local/catalog.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { deliverTickets } = require('../src/app/_shared/services/local/courseRules.ts');
const { cancelEnrollment } = require('../src/app/_shared/services/local/enrollmentCancel.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const enrollmentOf = id => readLocal().enrollments.find(item => item.id === id);
const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 1)]).toString('base64');
function cpf(seed) {
  const base = String(100000000 + seed * 7919).slice(0, 9).split('').map(Number);
  const digit = list => { const sum = list.reduce((total, value, index) => total + value * (list.length + 1 - index), 0) % 11; return sum < 2 ? 0 : 11 - sum; };
  const first = digit(base); return [...base, first, digit([...base, first])].join('');
}
const person = seed => ({ name: `Pessoa Cancela ${seed}`, cpf: cpf(seed), phone: `5199${String(1000000 + seed).slice(-7)}`, email: `c${seed}@example.test` });
async function fresh() { values.clear(); await enterDemo(); await setStaff('admin'); }
const sign = id => updateLocal(data => { data.enrollments.find(item => item.id === id).terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
const group = () => readLocal().groups.find(item => item.id === 201);

test('cancela a inscrição, libera a vaga e mantém cliente, aluno e histórico', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(1), 'PIX');
  const before = groupAvailability(readLocal(), group());
  const { studentId } = enrollmentOf(enrollmentId);
  const counts = { accounts: readLocal().accounts.length, students: readLocal().students.length, client: readLocal().students.find(item => item.id === studentId)?.clientId };
  await assert.rejects(cancelEnrollment({ enrollmentId }, { motive: 'DESISTENCIA', reason: 'x' }), /motivo do cancelamento/);
  await assert.rejects(cancelEnrollment({ enrollmentId }, { motive: 'OUTRO', reason: 'Mudou de cidade' }), /Escolha o motivo/);
  await cancelEnrollment({ enrollmentId }, { motive: 'DESISTENCIA', reason: 'Mudou de cidade' });
  const data = readLocal();
  const enrollment = enrollmentOf(enrollmentId);
  assert.equal(enrollment.status, 'CANCELADA');
  assert.equal(enrollment.situation, 'DESISTENTE');
  assert.equal(enrollment.canceled.motive, 'DESISTENCIA');
  assert.equal(groupAvailability(data, group()), before + 1, 'a vaga volta');
  assert.ok(studentId && data.students.some(item => item.id === studentId), 'registro de aluno continua');
  assert.deepEqual({ accounts: data.accounts.length, students: data.students.length, client: data.students.find(item => item.id === studentId)?.clientId }, counts, 'nenhum cliente ou aluno some; o vínculo do aluno com o cliente continua');
  assert.equal(restrictionsOf(data, enrollment).status, 'DESISTENTE');
  assert.ok(data.audit.some(item => item.action === 'Inscrição cancelada' && item.target === enrollmentId));
  assert.ok(!data.notices.some(item => item.enrollmentId === enrollmentId && item.status === 'AGENDADA'));
  await assert.rejects(cancelEnrollment({ enrollmentId }, { motive: 'DESISTENCIA', reason: 'De novo aqui' }), /já está cancelada/);
});

test('ingressos: em aberto voltam, pagos ficam com o aluno (ou voltam como estorno), baixa em análise segura', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(2), 'PIX');
  await sign(enrollmentId);
  await deliverTickets(enrollmentId, { signature: png, quantity: 4 });
  const codes = readLocal().tickets.filter(item => item.enrollmentId === enrollmentId).map(item => item.code);
  await settleQuotaManually(enrollmentId, codes.slice(0, 1), 'Pix na aula');
  await updateLocal(data => { data.tickets.find(item => item.code === codes[1]).finance = 'RESERVADO'; });
  await assert.rejects(cancelEnrollment({ enrollmentId }, { motive: 'COORDENACAO', reason: 'Decisão da coordenação' }), /baixa de ingressos em análise/);
  await updateLocal(data => { data.tickets.find(item => item.code === codes[1]).finance = 'ABERTO'; });
  const result = await cancelEnrollment({ enrollmentId }, { motive: 'COORDENACAO', reason: 'Decisão da coordenação' });
  assert.equal(result.returned, 3);
  assert.equal(result.keptPaid, 1);
  const tickets = readLocal().tickets.filter(item => item.enrollmentId === enrollmentId);
  assert.equal(tickets.find(item => item.code === codes[0]).finance, 'PAGO', 'pago fica válido com o aluno');
  assert.ok(tickets.filter(item => item.code !== codes[0]).every(item => item.finance === 'CANCELADO' && item.closed?.as === 'DEVOLVIDO'));

  const second = (await enrollByStaff(201, person(3), 'PIX')).enrollmentId;
  await sign(second);
  await deliverTickets(second, { signature: png, quantity: 2 });
  const paid = readLocal().tickets.filter(item => item.enrollmentId === second).map(item => item.code);
  await settleQuotaManually(second, paid, 'Pix');
  await cancelEnrollment({ enrollmentId: second }, { motive: 'TRANSFERENCIA', reason: 'Foi para outra turma', returnPaid: true });
  const closed = readLocal().tickets.filter(item => item.enrollmentId === second);
  assert.ok(closed.every(item => item.closed?.previous === 'PAGO'), 'pago devolvido vira estorno');
  assert.equal(enrollmentOf(second).situation, 'TRANSFERIDO');
});

test('reserva sem pagamento: cancela o pedido de uma pessoa', async () => {
  await fresh();
  const { orderId } = await enrollByStaff(201, person(4), 'LINK');
  await cancelEnrollment({ orderId }, { motive: 'DESISTENCIA', reason: 'Desistiu antes de pagar' });
  assert.equal(orderStatus(readLocal().orders.find(item => item.id === orderId)), 'CANCELADO');
  assert.ok(readLocal().audit.some(item => item.action === 'Reserva de inscrição cancelada'));
});

test('sem a permissão Alunos não cancela', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(5), 'PIX');
  await setStaff('financeiro');
  await assert.rejects(cancelEnrollment({ enrollmentId }, { motive: 'DESISTENCIA', reason: 'Mudou de cidade' }), /não tem acesso/);
});
