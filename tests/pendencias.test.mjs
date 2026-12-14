import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Central de pendências: termo, pagamento, faltas seguidas, regularização, reativação e crachás validados no servidor.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { changeLesson, registerAttendance } = require('../src/app/_shared/services/local/workflow.ts');
const { absenceRun, issueBadges, openPendency, reactivate, regularize, restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const enrollmentOf = id => readLocal().enrollments.find(item => item.id === id);
const info = id => restrictionsOf(readLocal(), enrollmentOf(id));

// Aluno pago na turma 201, com o termo já assinado (para isolar a regra de cada teste).
async function student({ signed = true } = {}) {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const order = await createEnrollmentOrder(201, [person], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste de pendências');
  const enrollment = readLocal().enrollments.find(item => item.orderId === order);
  if (signed) await updateLocal(data => { const item = data.enrollments.find(entry => entry.id === enrollment.id); item.terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
  return { id: enrollment.id, group: readLocal().groups.find(item => item.id === 201) };
}
async function lesson(group, index, mark) {
  await setStaff('professor');
  const target = group.lessons[index];
  await changeLesson(group.id, target.id, 'abrir');
  if (mark) await registerAttendance(group.id, target.id, mark.id, mark.state, 'Chamada do teste');
  await changeLesson(group.id, target.id, 'encerrar');
}

test('nova inscrição sem termo fica PENDENTE: crachá e QR bloqueados, pendência gravada com histórico', async () => {
  const { id } = await student({ signed: false });
  const state = info(id);
  assert.equal(state.status, 'PENDENTE');
  assert.equal(state.regular, false);
  assert.deepEqual(state.reasons, ['Termo não assinado']);
  const stored = enrollmentOf(id).pendencies.find(item => item.type === 'TERMO_NAO_ASSINADO');
  assert.equal(stored.origin, 'AUTOMATICA');
  assert.equal(stored.status, 'ABERTA');
  assert.ok(readLocal().audit.some(item => item.action === 'Pendência aberta' && item.target === id));
  await setStaff('professor');
  await assert.rejects(issueBadges([id]), error => error.code === 'ALUNO_IRREGULAR', 'a API recusa o crachá mesmo sem a tela');
  assert.equal(enrollmentOf(id).badges, undefined);
});

test('assinar o termo resolve a pendência sozinho e libera o crachá, registrado na inscrição e na auditoria', async () => {
  const { id } = await student({ signed: false });
  await updateLocal(data => { const item = data.enrollments.find(entry => entry.id === id); item.terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
  const term = enrollmentOf(id).pendencies.find(item => item.type === 'TERMO_NAO_ASSINADO');
  assert.equal(term.status, 'RESOLVIDA');
  assert.equal(term.justification, 'Termo de compromisso aceito');
  assert.equal(info(id).status, 'ATIVO');
  await setStaff('professor');
  const [badge] = await issueBadges([id]);
  assert.equal(badge.qr, enrollmentOf(id).qr);
  assert.equal(enrollmentOf(id).badges.length, 1);
  assert.ok(readLocal().audit.some(item => item.action === 'Crachá gerado' && item.target === id));
});

test('duas faltas seguidas em aulas encerradas suspendem; voltar à aula não libera; QR recusado, presença manual aceita', async () => {
  const { id, group } = await student();
  await lesson(group, 0, { id, state: 'PRESENTE' });
  await lesson(group, 1);
  assert.equal(info(id).status, 'ATIVO', 'uma falta só não suspende');
  await lesson(group, 2);
  const state = info(id);
  assert.equal(state.status, 'BLOQUEADO');
  assert.equal(state.suspended, true);
  const pendency = state.pendencies.find(item => item.type === 'FALTAS_CONSECUTIVAS');
  assert.deepEqual(pendency.lessons, [group.lessons[1].id, group.lessons[2].id]);
  assert.ok(readLocal().notices.some(item => item.key === `boas-vindas:bloqueio:${id}:${pendency.id}` && item.whatsapp?.status === 'PENDENTE'), 'avisa pelo WhatsApp');
  await setStaff('professor');
  const next = group.lessons[3];
  await changeLesson(group.id, next.id, 'abrir');
  await assert.rejects(registerAttendance(group.id, next.id, enrollmentOf(id).qr, 'PRESENTE'), error => error.code === 'ALUNO_IRREGULAR');
  assert.equal(await registerAttendance(group.id, next.id, id, 'PRESENTE', 'Compareceu para regularizar'), true);
  await changeLesson(group.id, next.id, 'encerrar');
  assert.equal(info(id).status, 'BLOQUEADO', 'comparecer não remove a suspensão');
  assert.equal(enrollmentOf(id).quotaIssued, false, 'suspenso não recebe os ingressos da 4ª aula');
});

test('não contam: aulas antes do ingresso, abertas sem encerrar e faltas justificadas', async () => {
  const { id, group } = await student();
  const enrollment = enrollmentOf(id);
  const fake = { ...group, lessons: group.lessons.map((lesson, index) => ({ ...lesson, status: index < 4 ? 'ENCERRADA' : index === 4 ? 'ABERTA' : 'AGENDADA', closedAt: new Date(Date.now() + index * 1000).toISOString() })) };
  const marks = { [group.lessons[1].id]: { state: 'FALTA' }, [group.lessons[2].id]: { state: 'JUSTIFICADA' }, [group.lessons[3].id]: { state: 'FALTA' }, [group.lessons[4].id]: { state: 'FALTA' } };
  assert.deepEqual(absenceRun(fake, { ...enrollment, attendance: marks }), [group.lessons[3].id], 'justificada quebra a sequência; a aula aberta não conta');
  assert.deepEqual(absenceRun(fake, { ...enrollment, attendance: { [group.lessons[3].id]: { state: 'FALTA' } } }), [group.lessons[3].id], 'antes do ingresso não há registro');
});

test('regularização e reativação: justificativa obrigatória, confirmação, permissões e pendências que continuam', async () => {
  const { id, group } = await student({ signed: false });
  await updateLocal(data => { data.groups.find(item => item.id === group.id).rules.consecutiveAbsenceLimit = 2; });
  await lesson(group, 0, { id, state: 'PRESENTE' });
  await lesson(group, 1);
  await lesson(group, 2);
  const suspension = info(id).pendencies.find(item => item.type === 'FALTAS_CONSECUTIVAS');
  await setStaff('professor');
  await assert.rejects(reactivate(id, 'curta', [suspension.id]), /justificativa/);
  await assert.rejects(reactivate(id, 'Aluno compareceu presencialmente e justificou as faltas', []), /Confirme/);
  const term = info(id).pendencies.find(item => item.type === 'TERMO_NAO_ASSINADO');
  await assert.rejects(regularize(id, term.id, 'RESOLVER', 'Disse que vai assinar depois'), /sai sozinha/, 'termo não sai por justificativa');
  await regularize(id, suspension.id, 'JUSTIFICAR_FALTAS', 'Atestado médico apresentado na aula', 'Atestado de 10/03');
  assert.equal(enrollmentOf(id).attendance[group.lessons[1].id].state, 'JUSTIFICADA');
  assert.equal(info(id).status, 'EM_REGULARIZACAO');
  assert.equal(info(id).suspended, true, 'a suspensão continua até a reativação');
  assert.equal(info(id).regular, false);
  assert.equal(info(id).pendencies.find(item => item.id === suspension.id).status, 'EM_REGULARIZACAO');
  const result = await reactivate(id, 'Aluno compareceu presencialmente e justificou as faltas', [suspension.id]);
  assert.equal(result.status, 'PENDENTE', 'o termo pendente segue segurando o aluno');
  assert.deepEqual(result.remaining, ['Termo não assinado']);
  const resolved = enrollmentOf(id).pendencies.find(item => item.id === suspension.id);
  assert.equal(resolved.status, 'RESOLVIDA');
  assert.ok(resolved.resolvedBy);
  assert.ok(resolved.history.some(item => item.action === 'Reativação'));
  assert.ok(readLocal().notices.some(item => item.key.startsWith(`boas-vindas:reativacao:${id}:`)), 'avisa a reativação pelo WhatsApp');
  assert.ok(readLocal().audit.some(item => item.action === 'Aluno reativado' && item.target === id && item.reason));
});

test('bloqueio administrativo: só a coordenação aplica e resolve; o professor pede autorização', async () => {
  const { id } = await student();
  await setStaff('professor');
  await assert.rejects(openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Conduta em aula' }), error => error.status === 403);
  await setStaff('admin');
  const blockId = await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Conduta em aula, aguardando conversa' });
  assert.equal(info(id).status, 'BLOQUEADO');
  await setStaff('professor');
  await assert.rejects(reactivate(id, 'Conversamos e está tudo certo agora', [blockId]), error => error.status === 403);
  await regularize(id, blockId, 'SOLICITAR_AUTORIZACAO', 'Aluno pediu desculpas, peço o retorno');
  assert.ok(readLocal().incidents.some(item => item.enrollmentId === id && /Autorização da coordenação/.test(item.reason)));
  await setStaff('admin');
  await reactivate(id, 'Coordenação autorizou o retorno após conversa', [blockId]);
  assert.equal(info(id).status, 'ATIVO');
});

test('pagamento da inscrição pendente bloqueia; a confirmação resolve só a pendência financeira', async () => {
  const { id } = await student();
  await updateLocal(data => { const enrollment = data.enrollments.find(item => item.id === id); data.orders.find(item => item.id === enrollment.orderId).status = 'PENDENTE'; });
  assert.equal(info(id).status, 'PENDENTE');
  assert.ok(info(id).reasons.includes('Pagamento da inscrição pendente'));
  await setStaff('admin');
  const blockId = await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Bloqueio paralelo do teste' });
  await updateLocal(data => { const enrollment = data.enrollments.find(item => item.id === id); data.orders.find(item => item.id === enrollment.orderId).status = 'PAGO'; });
  const pay = enrollmentOf(id).pendencies.find(item => item.type === 'PAGAMENTO_INSCRICAO_PENDENTE');
  assert.equal(pay.status, 'RESOLVIDA');
  assert.equal(info(id).status, 'BLOQUEADO', 'o pagamento não remove o bloqueio administrativo');
  assert.ok(info(id).pendencies.some(item => item.id === blockId));
});
