import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Lista de espera: quem sai da turma (desistência, transferência, trancamento, não formado) e volta depois, ligado à inscrição antiga.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { enrollByStaff, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { groupAvailability, orderStatus } = require('../src/app/_shared/services/local/catalog.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { deliverTickets } = require('../src/app/_shared/services/local/courseRules.ts');
const { cancelEnrollment } = require('../src/app/_shared/services/local/enrollmentCancel.ts');
const { addToWaitlist, reintegrate, removeFromWaitlist, waitState, waitlistOf, resumedEnrollment } = require('../src/app/_shared/services/local/waitlist.ts');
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
const person = seed => ({ name: `Pessoa Espera ${seed}`, cpf: cpf(seed), phone: `5199${String(1000000 + seed).slice(-7)}`, email: `c${seed}@example.test` });
async function fresh() { values.clear(); await enterDemo(); await setStaff('admin'); }
const sign = id => updateLocal(data => { data.enrollments.find(item => item.id === id).terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
const group = () => readLocal().groups.find(item => item.id === 201);


test('desistência com lista de espera: sai da turma, fica na lista e volta aproveitando a inscrição paga', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(1), 'PIX');
  const before = groupAvailability(readLocal(), group());
  const result = await cancelEnrollment({ enrollmentId }, { motive: 'DESISTENCIA', reason: 'Viagem a trabalho', waitlist: true });
  assert.equal(result.waitlist, true);
  const old = enrollmentOf(enrollmentId);
  assert.equal(old.status, 'CANCELADA');
  assert.equal(old.situation, 'DESISTENTE');
  assert.equal(waitState(readLocal(), old), 'ESPERA');
  assert.equal(groupAvailability(readLocal(), group()), before + 1, 'a vaga volta');
  assert.deepEqual(waitlistOf(readLocal()).map(item => item.id), [enrollmentId]);
  await assert.rejects(reintegrate(enrollmentId, 202, 'CORTESIA'), /Aproveitar a inscrição anterior/);
  const back = await reintegrate(enrollmentId, 202, 'APROVEITAR');
  const data = readLocal();
  const created = data.enrollments.find(item => item.id === back.enrollmentId);
  const order = data.orders.find(item => item.id === back.orderId);
  assert.equal(created.groupId, 202);
  assert.equal(created.status, 'ATIVA');
  assert.equal(created.studentId, old.studentId, 'mesmo aluno');
  assert.deepEqual(created.resumedFrom, { enrollmentId, groupId: 201, reused: true });
  assert.equal(order.total, 0);
  assert.equal(order.courtesy, undefined, 'aproveitar não é cortesia');
  assert.deepEqual(order.reused, { enrollmentId, groupId: 201, paid: true });
  assert.ok(created.notes?.some(note => /inscrição aproveitada/.test(note.text)));
  assert.equal(waitState(data, enrollmentOf(enrollmentId)), 'REINTEGRADO');
  assert.equal(resumedEnrollment(data, enrollmentOf(enrollmentId)).id, created.id);
  await assert.rejects(reintegrate(enrollmentId, 201, 'PIX'), /não está aguardando/);
});

test('trancamento e não formado; aproveitar inscrição não paga exige Financeiro; volta por link expirado devolve à lista', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(2), 'CORTESIA', undefined, { reason: 'PROMOCAO' });
  await cancelEnrollment({ enrollmentId }, { motive: 'TRANCAMENTO', reason: 'Cirurgia no joelho', waitlist: true });
  assert.equal(enrollmentOf(enrollmentId).situation, 'TRANCADO');
  await setStaff('professor');
  await assert.rejects(reintegrate(enrollmentId, 202, 'APROVEITAR'));
  await setStaff('admin');
  const link = await reintegrate(enrollmentId, 202, 'LINK');
  assert.equal(link.enrollmentId, null);
  assert.equal(waitState(readLocal(), enrollmentOf(enrollmentId)), 'AGUARDANDO_PAGAMENTO');
  await settleOrder(link.orderId, 'CANCELADO', 'Não pagou o link');
  assert.equal(waitState(readLocal(), enrollmentOf(enrollmentId)), 'ESPERA', 'link cancelado: volta para a lista');
  await removeFromWaitlist(enrollmentId, 'Desistiu de vez');
  assert.equal(waitState(readLocal(), enrollmentOf(enrollmentId)), 'RETIRADO');

  const other = await enrollByStaff(201, person(3), 'PIX');
  await cancelEnrollment({ enrollmentId: other.enrollmentId }, { motive: 'NAO_FORMADO', reason: 'Faltou ao baile de formatura' });
  assert.equal(enrollmentOf(other.enrollmentId).waitlist, undefined, 'sem marcar, não entra na lista');
  assert.equal(enrollmentOf(other.enrollmentId).situation, 'NAO_FORMADO');
  await addToWaitlist(other.enrollmentId, 'NAO_FORMADO', 'Quer se formar na próxima turma');
  assert.equal(waitState(readLocal(), enrollmentOf(other.enrollmentId)), 'ESPERA');
  await assert.rejects(addToWaitlist(other.enrollmentId, 'NAO_FORMADO', 'De novo na lista'), /já está na lista/);
  const active = await enrollByStaff(201, person(4), 'PIX');
  await assert.rejects(addToWaitlist(active.enrollmentId, 'DESISTENCIA', 'Ainda ativo aqui'), /ainda está ativa/);
  assert.ok(readLocal().audit.some(item => item.action === 'Aluno reintegrado da lista de espera' && item.target === enrollmentId));
});
