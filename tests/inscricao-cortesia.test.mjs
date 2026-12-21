import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Cortesia do aluno inscrito (inscricoes/cortesia e inscricoes/cortesia-retirar): o aluno ou o casal que indicou outro
// casal fica isento da inscrição, da venda dos ingressos ou dos dois, com a regra escrita na observação. Também confere
// que a baixa dos ingressos aparece no histórico do combinado.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { enrollByStaff, grantEnrollmentCourtesy, revokeEnrollmentCourtesy } = require('../src/app/_shared/services/local/commerce.ts');
const { dealSummary } = require('../src/app/_shared/services/local/courseRules.ts');
const { activePendencies } = require('../src/app/_shared/services/local/pendencies.ts');
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { accessOf } = require('../src/app/_shared/services/server/access.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const ana = { name: 'Ana Cortesia Teste', cpf: '52998224725', phone: '48977775555', email: 'ana@example.test', partner: 'Beto Cortesia Teste' };
const beto = { name: 'Beto Cortesia Teste', cpf: '11144477735', phone: '48988887777', email: 'beto@example.test', partner: 'Ana Cortesia Teste' };
const enrollment = id => readLocal().enrollments.find(item => item.id === id);
const rule = 'Indicaram um casal que se inscreveu e pagou a inscrição.';

test('casal que indicou outro casal fica isento da venda de ingressos, com regra, histórico e retirada', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  assert.equal(accessOf('inscricoes/cortesia'), 'equipe');
  assert.equal(accessOf('inscricoes/cortesia-retirar'), 'equipe');
  const { enrollmentId: a } = await enrollByStaff(201, ana, 'PIX');
  const { enrollmentId: b } = await enrollByStaff(201, beto, 'PIX');
  const before = dealSummary(readLocal(), enrollment(a)).commitment;
  assert.ok(before > 0);

  await assert.rejects(grantEnrollmentCourtesy([a, b], { registration: false, tickets: false, reason: 'INDICACAO', note: rule, referred: 'Casal Silva' }), /isenção/);
  await assert.rejects(grantEnrollmentCourtesy([a, b], { registration: false, tickets: true, reason: 'INDICACAO', note: 'curta', referred: 'Casal Silva' }), /10 a 500/);
  await assert.rejects(grantEnrollmentCourtesy([a, b], { registration: false, tickets: true, reason: 'INDICACAO', note: rule }), /quem foi indicado/);
  await setStaff('professor');
  await assert.rejects(grantEnrollmentCourtesy([a], { registration: false, tickets: true, reason: 'INDICACAO', note: rule, referred: 'Casal Silva' }), /acesso/);
  await setStaff('admin');

  assert.equal(await grantEnrollmentCourtesy([a, b], { registration: false, tickets: true, reason: 'INDICACAO', note: rule, referred: 'Casal Silva' }), 2);
  for (const id of [a, b]) {
    const item = enrollment(id);
    assert.equal(item.commitment, 0);
    assert.deepEqual([item.courtesy.registration, item.courtesy.tickets, item.courtesy.referred, item.courtesy.originalCommitment], [false, true, 'Casal Silva', before]);
    assert.deepEqual(item.courtesy.beneficiaries.sort(), [a, b].sort());
    assert.equal(dealSummary(readLocal(), item).settlement, 'SEM_COMPROMISSO');
    assert.ok(item.notes.some(note => note.text.includes('indicou Casal Silva')));
  }

  // Um segundo registro soma: agora a inscrição também fica isenta, sem perder a isenção dos ingressos.
  await grantEnrollmentCourtesy([a], { registration: true, tickets: false, reason: 'INDICACAO', note: 'O casal indicado trouxe mais um casal.', referred: 'Casal Souza' });
  assert.deepEqual([enrollment(a).courtesy.registration, enrollment(a).courtesy.tickets], [true, true]);

  await assert.rejects(revokeEnrollmentCourtesy(a, 'x'), /motivo/);
  assert.equal(await revokeEnrollmentCourtesy(a, 'O casal indicado desistiu'), 1);
  assert.equal(enrollment(a).courtesy, undefined);
  assert.equal(enrollment(a).commitment, before);
  assert.ok(enrollment(a).courtesyHistory.at(-1).revokedAt);
  await assert.rejects(revokeEnrollmentCourtesy(a, 'De novo'), /não tem cortesia/);
  const actions = readLocal().audit.map(item => item.action);
  assert.ok(actions.includes('Cortesia do aluno autorizada'));
  assert.ok(actions.includes('Cortesia do aluno retirada'));
});

test('inscrição em cortesia pode já isentar a venda de ingressos, e o atraso dos ingressos não bloqueia quem é isento', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  await assert.rejects(enrollByStaff(201, ana, 'CORTESIA', undefined, { reason: 'PROMOCAO', note: 'curta', exemptTickets: true }), /pelo menos 10/);
  const { enrollmentId } = await enrollByStaff(201, ana, 'CORTESIA', undefined, { reason: 'PROMOCAO', note: 'Promoção de inauguração da turma.', exemptTickets: true });
  const item = enrollment(enrollmentId);
  assert.deepEqual([item.courtesy.registration, item.courtesy.tickets, item.commitment], [true, true, 0]);

  const data = readLocal();
  const live = data.enrollments.find(entry => entry.id === enrollmentId);
  live.quotaPlan = { dueAt: new Date(Date.now() - 86_400_000).toISOString(), reminders: [], alertStudent: false, alertTeam: false, at: new Date(Date.now() - 5 * 86_400_000).toISOString(), by: 'admin', quantity: 10, price: 40 };
  const unpaid = new Map([[enrollmentId, 3]]);
  assert.ok(!activePendencies(data, live, unpaid).some(entry => entry.type === 'PAGAMENTO_EM_ATRASO'));
  delete live.courtesy;
  assert.ok(activePendencies(data, live, unpaid).some(entry => entry.type === 'PAGAMENTO_EM_ATRASO'));
});

test('a baixa manual dos ingressos aparece no histórico e na linha do ingresso do combinado', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const { enrollmentId } = await enrollByStaff(201, ana, 'PIX');
  const data = readLocal();
  const live = data.enrollments.find(entry => entry.id === enrollmentId);
  const group = data.groups.find(entry => entry.id === live.groupId);
  const at = new Date().toISOString();
  data.tickets.push({ code: 'TESTE-BAIXA-1', eventId: group.rules.eventId, enrollmentId, price: 40, finance: 'PAGO', access: 'DISPONIVEL', kind: 'COTA', paidAt: at });
  data.audit.push({ id: 'aud-baixa', at, actor: 'admin', by: 'Equipe', action: 'Baixa manual', target: 'TESTE-BAIXA-1', before: 'ABERTO', after: 'PAGO', reason: 'Pix · comprovante de 06/12' });
  const summary = dealSummary(data, live);
  assert.ok(summary.history.some(entry => entry.action === 'Baixa manual'), 'a baixa entra nas movimentações do aluno');
  assert.match(summary.tickets.find(entry => entry.code === 'TESTE-BAIXA-1').paidRef, /Pix · comprovante de 06\/12/);
});
