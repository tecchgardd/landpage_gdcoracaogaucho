import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// TASK 02: condições aceitas na inscrição, cortesia e indicação, transferência, auditoria dos vínculos de ingressos,
// crachá na confirmação e autorizações excepcionais (sem dar o termo como assinado).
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
const { currentAcceptance, settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const { quotaSituation } = require('../src/app/_shared/services/local/termAcceptance.ts');
const { issueBadges, restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { emitTickets, repeat } = require('../src/app/_shared/services/local/tickets.ts');
const { dealSummary, deliverTickets, grantException, revokeException, ticketLinkAudit, unlinkTickets } = require('../src/app/_shared/services/local/courseRules.ts');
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
const person = (seed, name = `Pessoa Teste ${seed}`) => ({ name, cpf: cpf(seed), phone: `5199${String(1000000 + seed).slice(-7)}`, email: `p${seed}@example.test` });
async function fresh() { values.clear(); await enterDemo(); await setStaff('admin'); }
const sign = id => updateLocal(data => { data.enrollments.find(item => item.id === id).terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });

test('confirmação grava as condições da turma, o compromisso e o crachá; mudar a turma depois não muda o combinado aceito', async () => {
  await fresh();
  const group = readLocal().groups.find(item => item.id === 201);
  const { enrollmentId } = await enrollByStaff(201, person(1), 'PIX');
  const enrollment = enrollmentOf(enrollmentId);
  assert.equal(enrollment.conditions.delivery, group.details?.initialTickets ?? 10);
  assert.equal(enrollment.conditions.commitment, group.rules.quotaSize);
  assert.equal(enrollment.commitment, group.rules.quotaSize);
  assert.equal(enrollment.conditions.deliveryLesson, group.rules.quotaLesson || 4);
  assert.match(enrollment.badge.id, /CRA/, 'crachá registrado na confirmação');
  assert.equal(enrollment.quotaIssued, false, 'confirmar não vincula ingressos');
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === enrollmentId).length, 0);
  await updateLocal(data => { const item = data.groups.find(entry => entry.id === 201); item.rules.quotaSize = 3; item.details = { ...item.details, initialTickets: 4 }; });
  assert.deepEqual(enrollmentOf(enrollmentId).conditions, enrollment.conditions, 'condições aceitas não mudam');
  await sign(enrollmentId);
  const result = await deliverTickets(enrollmentId, { signature: png });
  assert.equal(result.count, enrollment.conditions.delivery, 'entrega segue o combinado aceito, não o atual');
  assert.equal(enrollmentOf(enrollmentId).commitment, enrollment.conditions.commitment);
});

test('transferência é forma de pagamento da equipe e confirma na hora', async () => {
  await fresh();
  const { orderId, enrollmentId } = await enrollByStaff(201, person(2), 'TRANSFERENCIA');
  const order = readLocal().orders.find(item => item.id === orderId);
  assert.equal(order.payment, 'TRANSFERENCIA');
  assert.equal(order.status, 'PAGO');
  assert.ok(enrollmentOf(enrollmentId));
});

test('cortesia exige motivo; indicação guarda quem indicou (pendente de vínculo), valor original e operador, sem tirar o compromisso', async () => {
  await fresh();
  const group = readLocal().groups.find(item => item.id === 201);
  await assert.rejects(enrollByStaff(201, person(3), 'CORTESIA', undefined, { reason: 'OUTRO' }), /Descreva o motivo/);
  await assert.rejects(enrollByStaff(201, person(3), 'CORTESIA', undefined, { reason: 'INDICACAO' }), /quem fez a indicação/);
  const { orderId, enrollmentId } = await enrollByStaff(201, person(3), 'CORTESIA', undefined, { reason: 'INDICACAO', referrerName: 'Maria Indicadora' });
  const order = readLocal().orders.find(item => item.id === orderId);
  assert.equal(order.total, 0);
  assert.equal(order.courtesy.reason, 'INDICACAO');
  assert.equal(order.courtesy.originalValue, group.price);
  assert.ok(order.courtesy.by);
  assert.deepEqual(order.courtesy.referrer, { name: 'Maria Indicadora', pending: true });
  assert.equal(enrollmentOf(enrollmentId).commitment, group.rules.quotaSize, 'cortesia não tira o compromisso dos ingressos');
  assert.ok(readLocal().audit.some(item => item.action === 'Cortesia autorizada' && item.target === String(orderId)));
  const self = readLocal().students.find(item => item.cpf === person(3).cpf);
  await assert.rejects(enrollByStaff(202, self.id, 'CORTESIA', undefined, { reason: 'INDICACAO', referrerStudentId: self.id }), /si mesma/);
  const { orderId: second } = await enrollByStaff(202, person(4), 'CORTESIA', undefined, { reason: 'INDICACAO', referrerStudentId: self.id });
  const referrer = readLocal().orders.find(item => item.id === second).courtesy.referrer;
  assert.equal(referrer.studentId, self.id);
  assert.equal(referrer.enrollmentId, enrollmentId);
  assert.equal(referrer.pending, undefined);
});

test('auditoria dos vínculos: só desvincula o que não tem pagamento, uso ou recibo; os códigos ficam cancelados', async () => {
  await fresh();
  const a = (await enrollByStaff(201, person(5), 'PIX')).enrollmentId;
  const b = (await enrollByStaff(201, person(6), 'PIX')).enrollmentId;
  await updateLocal(data => {
    const event = data.events.find(item => item.id === data.groups.find(group => group.id === 201).rules.eventId);
    for (const id of [a, b]) { emitTickets(data, event, repeat(3, { enrollmentId: id, price: 20, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' }), { prefix: 'COTA' }); data.enrollments.find(item => item.id === id).quotaIssued = true; }
    data.tickets.find(item => item.enrollmentId === b).finance = 'PAGO';
  });
  const rows = new Map(ticketLinkAudit(readLocal(), 201).map(row => [row.enrollmentId, row]));
  assert.equal(rows.get(a).unlinkable, true);
  assert.match(rows.get(a).evidence, /sem confirmação/);
  assert.equal(rows.get(b).unlinkable, false, 'com pagamento fica');
  const codes = readLocal().tickets.filter(item => item.enrollmentId === a).map(item => item.code);
  await setStaff('financeiro');
  await assert.rejects(unlinkTickets([b], 'Confirmado com o professor da turma'), error => error.status === 409);
  await assert.rejects(unlinkTickets([a], 'curto'), /justificativa/);
  const result = await unlinkTickets([a], 'Confirmado com o professor que não houve entrega');
  assert.deepEqual(result, { students: 1, tickets: 3 });
  const after = readLocal().tickets.filter(item => item.enrollmentId === a);
  assert.deepEqual(after.map(item => item.code), codes, 'nenhum código apagado');
  assert.ok(after.every(item => item.finance === 'CANCELADO'));
  assert.equal(enrollmentOf(a).quotaIssued, false, 'volta a aguardar a entrega com assinatura');
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === b && item.finance !== 'CANCELADO').length, 3, 'o outro aluno não muda');
  assert.ok(readLocal().audit.some(item => item.action === 'Ingressos desvinculados na auditoria' && item.target === a));
});

test('crachá com o termo pendente: liberado por padrão; quando a turma exige, só com autorização de uso único', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(7), 'PIX');
  await setStaff('professor');
  await issueBadges([enrollmentId]);
  await setStaff('admin');
  await updateLocal(data => { data.groups.find(item => item.id === 201).rules.termGates = { badge: true }; });
  await assert.rejects(issueBadges([enrollmentId]), error => error.status === 409);
  await setStaff('professor');
  await assert.rejects(grantException(enrollmentId, 'CRACHA', 'Professor tentando autorizar'), error => error.status === 403);
  await setStaff('admin');
  await assert.rejects(grantException(enrollmentId, 'CRACHA', 'curto'), /justificativa/i);
  await grantException(enrollmentId, 'CRACHA', 'Coordenação autorizou para a chamada de hoje');
  await issueBadges([enrollmentId]);
  await assert.rejects(issueBadges([enrollmentId]), error => error.status === 409, 'autorização sem validade vale uma vez');
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(enrollmentId)), undefined, 'o termo continua pendente');
  assert.ok(readLocal().audit.some(item => item.action === 'Autorização excepcional concedida' && item.target === enrollmentId));
});

test('área do aluno liberada com termo pendente: a pendência fica informativa até a validade ou a revogação', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(8), 'PIX');
  const term = () => restrictionsOf(readLocal(), enrollmentOf(enrollmentId)).pendencies.find(item => item.type === 'TERMO_NAO_ASSINADO');
  assert.equal(term().level, 'RESTRITIVA');
  await grantException(enrollmentId, 'AREA_ALUNO', 'Aluno viajando, assina na próxima aula', new Date(Date.now() + 7 * 86_400_000).toISOString());
  assert.equal(term().level, 'INFORMATIVA');
  assert.equal(restrictionsOf(readLocal(), enrollmentOf(enrollmentId)).regular, true);
  const grant = enrollmentOf(enrollmentId).exceptions[0];
  await assert.rejects(grantException(enrollmentId, 'AREA_ALUNO', 'Segunda autorização igual'), error => error.status === 409);
  await revokeException(enrollmentId, grant.id, 'Prazo combinado venceu');
  assert.equal(term().level, 'RESTRITIVA');
  assert.equal(enrollmentOf(enrollmentId).exceptions[0].revokedBy !== undefined, true);
});

test('duas inscrições simultâneas do mesmo CPF na mesma turma: só uma é criada', async () => {
  await fresh();
  const results = await Promise.allSettled([enrollByStaff(201, person(9), 'PIX'), enrollByStaff(201, person(9), 'DINHEIRO')]);
  assert.equal(results.filter(item => item.status === 'fulfilled').length, 1);
  assert.equal(results.find(item => item.status === 'rejected').reason.status, 409);
  assert.equal(readLocal().enrollments.filter(item => item.groupId === 201 && item.participant.cpf === person(9).cpf).length, 1);
});

test('combinado: recebido só com recibo; percentual pelo compromisso; sem baixa separado do saldo mínimo; mesma fonte nas telas', async () => {
  await fresh();
  const { enrollmentId } = await enrollByStaff(201, person(10), 'PIX');
  const deal = () => dealSummary(readLocal(), enrollmentOf(enrollmentId));
  let summary = deal();
  assert.equal(summary.delivery, 'AGUARDANDO_AULA');
  assert.equal(summary.settlement, 'NAO_INICIADO');
  assert.deepEqual([summary.linked, summary.received, summary.settled, summary.percent], [0, 0, 0, 0]);
  const { commitment, expected, unitPrice } = summary;
  // Vínculo antigo sem recibo não conta como recebido.
  await updateLocal(data => {
    const event = data.events.find(item => item.id === data.groups.find(group => group.id === 201).rules.eventId);
    emitTickets(data, event, repeat(2, { enrollmentId, price: unitPrice, finance: 'RESERVADO', access: 'DISPONIVEL', kind: 'COTA' }), { prefix: 'COTA' });
    data.enrollments.find(item => item.id === enrollmentId).quotaIssued = true;
  });
  summary = deal();
  assert.equal(summary.delivery, 'SEM_RECIBO');
  assert.equal(summary.received, 0, 'vinculado ou reservado não é recebido');
  assert.equal(quotaSituation(readLocal(), enrollmentOf(enrollmentId)), summary.delivery, 'termos e ingressos usam a mesma fonte');
  await updateLocal(data => { for (const item of data.tickets) if (item.enrollmentId === enrollmentId) item.finance = 'CANCELADO'; data.enrollments.find(item => item.id === enrollmentId).quotaIssued = false; });
  await setStaff('admin');
  await sign(enrollmentId);
  await deliverTickets(enrollmentId, { signature: png, signer: 'Pessoa Teste 10' });
  summary = deal();
  assert.equal(summary.delivery, 'ENTREGUE');
  assert.equal(summary.received, expected);
  assert.equal(summary.signer, 'Pessoa Teste 10');
  assert.ok(summary.deliveredAt && summary.dueAt);
  assert.equal(summary.settlement, 'PENDENTE');
  assert.equal(summary.open, expected);
  assert.equal(summary.balance, commitment * unitPrice, 'saldo mínimo = compromisso');
  assert.equal(summary.openValue, expected * unitPrice, 'sem baixa = tudo em aberto');
  assert.equal(summary.tickets.filter(item => item.finance === 'CANCELADO').length, 2, 'cancelados continuam listados');
  await setStaff('financeiro');
  const open = () => readLocal().tickets.filter(item => item.enrollmentId === enrollmentId && item.finance === 'ABERTO').map(item => item.code);
  await settleQuotaManually(enrollmentId, open().slice(0, 3), 'Pix parcial');
  summary = deal();
  assert.equal(summary.settlement, 'PARCIAL');
  assert.equal(summary.percent, Math.round(3 / commitment * 100));
  await settleQuotaManually(enrollmentId, open().slice(0, commitment - 3), 'Pix do restante do compromisso');
  summary = deal();
  assert.equal(summary.settlement, 'CONCLUIDO');
  assert.equal(summary.percent, 100);
  assert.equal(summary.pendingCommitment, 0);
  assert.equal(summary.balance, 0);
  assert.equal(summary.open, expected - commitment, 'ainda há ingressos sem baixa além do compromisso');
  assert.ok(summary.history.some(item => item.action === 'Ingressos entregues ao aluno'));
});

test('combinado com prazo vencido e duas inscrições da mesma pessoa, cada uma com o seu', async () => {
  await fresh();
  const first = (await enrollByStaff(201, person(11), 'PIX')).enrollmentId;
  const student = readLocal().students.find(item => item.cpf === person(11).cpf);
  const second = (await enrollByStaff(202, student.id, 'PIX')).enrollmentId;
  await sign(first);
  await deliverTickets(first, { signature: png });
  await updateLocal(data => { data.enrollments.find(item => item.id === first).quotaPlan.dueAt = new Date(Date.now() - 86_400_000).toISOString(); });
  assert.equal(dealSummary(readLocal(), enrollmentOf(first)).settlement, 'VENCIDO');
  const other = dealSummary(readLocal(), enrollmentOf(second));
  assert.equal(other.linked, 0, 'a outra turma não herda os ingressos');
  assert.notEqual(other.settlement, 'VENCIDO');
});
