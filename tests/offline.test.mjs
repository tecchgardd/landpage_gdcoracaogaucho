import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Chamada offline: retrato mínimo da turma, fila com reenvio seguro e revalidação no servidor.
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
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { applyQueue, buildSnapshot, canOpenOffline, processQueue, studentByQr } = require('../src/app/_shared/services/offline/model.ts');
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


const minutesAgo = minutes => new Date(Date.now() - minutes * 60_000).toISOString();

test('o retrato offline guarda só nome, QR e aulas: sem CPF, telefone, e-mail ou valores', async () => {
  const { id } = await student();
  const regular = buildSnapshot(readLocal(), 201, 'prof-1');
  assert.equal(studentByQr(regular, enrollmentOf(id).qr.toLowerCase())?.enrollmentId, id, 'aluno regular é achado pelo QR');
  const pending = await student({ signed: false });
  const snapshot = buildSnapshot(readLocal(), 201, 'prof-1');
  const text = JSON.stringify(snapshot);
  const enrollment = enrollmentOf(pending.id);
  assert.doesNotMatch(text, /cpf|phone|email|price|total|password/i);
  assert.ok(!text.includes(enrollment.participant.cpf));
  const blocked = snapshot.students.find(item => item.enrollmentId === pending.id);
  assert.equal(blocked.qr, enrollment.qr, 'a equipe lê o QR mesmo com pendência do aluno');
  assert.match(blocked.blocked, /Termo/, 'a pendência aparece só como aviso');
  assert.equal(studentByQr(snapshot, enrollment.qr)?.enrollmentId, pending.id);
  assert.ok(new Date(snapshot.expiresAt) > new Date(), 'o retrato expira');
});

test('a fila mostra a aula aberta e a presença no aparelho antes do envio', async () => {
  const { id, group } = await student();
  const snapshot = buildSnapshot(readLocal(), 201, 'prof-1');
  const first = group.lessons[0].id;
  assert.equal(canOpenOffline(snapshot.lessons, first), true);
  assert.equal(canOpenOffline(snapshot.lessons, group.lessons[1].id), false);
  const ops = [
    { id: 'op-abrir-1', kind: 'abrir-aula', groupId: 201, lessonId: first, at: minutesAgo(5), staffUserId: 'prof-1', status: 'PENDENTE', attempts: 0 },
    { id: 'op-presenca-1', kind: 'presenca', groupId: 201, lessonId: first, enrollmentId: id, state: 'PRESENTE', at: minutesAgo(4), staffUserId: 'prof-1', status: 'PENDENTE', attempts: 0 }
  ];
  const view = applyQueue(snapshot, ops);
  assert.equal(view.lessons[0].status, 'ABERTA');
  assert.equal(view.attendance[id][first], 'PRESENTE');
  assert.equal(snapshot.lessons[0].status, 'AGENDADA', 'o retrato guardado não muda');
});

test('envio da fila: aceito vira ENVIADA, recusa da regra vira conflito, sem conexão para e guarda para depois', async () => {
  const op = (id, minutes, extra = {}) => ({ id, kind: 'presenca', groupId: 201, lessonId: 'a', at: minutesAgo(minutes), staffUserId: 'prof-1', status: 'PENDENTE', attempts: 0, ...extra });
  const ops = [op('later-55555', 1), op('ok-1', 5), op('rule-22', 4), op('other-333', 3, { staffUserId: 'outro' }), op('net-4444', 2)];
  const result = await processQueue(ops, 'prof-1', async item => {
    if (item.id.startsWith('rule')) throw Object.assign(new Error('Recusado pela regra.'), { status: 409 });
    if (item.id.startsWith('net')) throw Object.assign(new Error('Sem conexão.'), { status: 0 });
    return true;
  });
  const by = Object.fromEntries(result.changed.map(item => [item.id, item]));
  assert.equal(by['ok-1'].status, 'ENVIADA');
  assert.equal(by['rule-22'].status, 'CONFLITO');
  assert.equal(by['rule-22'].message, 'Recusado pela regra.');
  assert.equal(by['other-333'].status, 'CONFLITO', 'registro de outro usuário não vai com esta sessão');
  assert.equal(by['net-4444'].status, 'PENDENTE');
  assert.equal(by['net-4444'].attempts, 1);
  assert.equal(by['later-55555'], undefined, 'depois da falha de rede o resto espera');
  assert.equal(result.stopped, true);
});

test('servidor: presença offline grava a hora da leitura, repetir o envio não duplica e pendência do aluno não barra a equipe', async () => {
  const { id, group } = await student();
  await setStaff('professor');
  const first = group.lessons[0].id;
  await changeLesson(201, first, 'abrir');
  await changeLesson(201, first, 'abrir');
  const at = minutesAgo(3);
  const qr = enrollmentOf(id).qr;
  assert.equal(await registerAttendance(201, first, qr, 'PRESENTE', '', { at, id: 'offline-op-0001' }), true);
  assert.equal(await registerAttendance(201, first, qr, 'PRESENTE', '', { at, id: 'offline-op-0001' }), false, 'reenvio é idempotente');
  const record = enrollmentOf(id).attendance[first];
  assert.equal(record.at, at);
  assert.match(record.reason, /Leitura do QR · registro offline offline-op-0001/);
  await updateLocal(data => { data.enrollments.find(item => item.id === id).terms = []; });
  assert.equal(await registerAttendance(201, first, qr, 'FALTA', 'Correção', { at: minutesAgo(1), id: 'offline-op-0002' }), true, 'pendência do aluno não barra a equipe no envio offline');
  await assert.rejects(registerAttendance(201, first, qr, 'FALTA', 'x', { at: minutesAgo(60 * 24 * 8), id: 'offline-op-0003' }), error => error.code === 'OFFLINE_INVALIDO');
});

test('servidor: registro offline mais antigo que a última alteração vira conflito e não sobrescreve', async () => {
  const { id, group } = await student();
  await setStaff('professor');
  const first = group.lessons[0].id;
  await changeLesson(201, first, 'abrir');
  await registerAttendance(201, first, id, 'JUSTIFICADA', 'Atestado entregue na secretaria');
  await assert.rejects(registerAttendance(201, first, enrollmentOf(id).qr, 'PRESENTE', '', { at: minutesAgo(30), id: 'offline-op-0004' }), error => error.code === 'CONFLITO_OFFLINE');
  assert.equal(enrollmentOf(id).attendance[first].state, 'JUSTIFICADA');
  assert.equal(info(id).status === 'ATIVO' || info(id).status === 'PENDENTE', true);
});

test('service worker: não intercepta /api nem escritas e guarda só estáticos e a casca do painel', () => {
  const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.match(sw, /if \(request\.method !== 'GET'\) return;/);
  assert.match(sw, /url\.pathname\.startsWith\('\/api\/'\)\) return;/);
  assert.doesNotMatch(sw, /cache\.put\(request, response\.clone\(\)\);[\s\S]*\/api\//, 'nenhum put depois de liberar /api');
  const manifest = JSON.parse(readFileSync(new URL('../public/painel.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'pt-BR');
});
