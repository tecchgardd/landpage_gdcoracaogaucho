import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Editar inscrição (inscricoes/editar): troca de turma, valor da reserva, forma de pagamento e anotação, com as travas
// de presença/ingressos, Asaas, cortesia e permissão Financeiro.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { editEnrollment, enrollByStaff } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { accessOf } = require('../src/app/_shared/services/server/access.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const paid = { name: 'Aluna Paga Teste', cpf: '52998224725', phone: '48977775555', email: 'paga@example.test' };
const pending = { name: 'Aluno Reserva Teste', cpf: '11144477735', phone: '48988887777', email: 'reserva@example.test' };
const order = id => readLocal().orders.find(item => item.id === id);
const enrollmentOf = id => readLocal().enrollments.find(item => item.orderId === id);
const actions = () => readLocal().audit.map(item => item.action);

test('troca a turma de inscrição confirmada e de reserva, com motivo, vaga e lembretes da nova turma', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  assert.equal(accessOf('inscricoes/editar'), 'equipe');
  const { orderId } = await enrollByStaff(201, paid, 'PIX');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { groupId: 202 }), /motivo/);
  assert.deepEqual(await editEnrollment(orderId, paid.cpf, { groupId: 202, reason: 'Turma errada' }), ['turma']);
  assert.equal(enrollmentOf(orderId).groupId, 202);
  assert.equal(order(orderId).items[0].eventId, 202);
  assert.equal(order(orderId).items[0].name, readLocal().groups.find(item => item.id === 202).title);
  assert.ok(actions().includes('Turma da inscrição alterada'));
  const reminders = readLocal().notices.filter(item => item.enrollmentId === enrollmentOf(orderId).id && /^D(-1|0):/.test(item.key));
  assert.ok(reminders.every(item => item.status === 'CANCELADA' || item.text.includes('Pinheira')), 'só ficam agendados os lembretes da nova turma');

  const { orderId: reserva } = await enrollByStaff(201, pending, 'LINK');
  await editEnrollment(reserva, pending.cpf, { groupId: 202, reason: 'Pediu a outra cidade' });
  assert.equal(order(reserva).items[0].eventId, 202);
  await assert.rejects(editEnrollment(reserva, pending.cpf, { groupId: 201, reason: 'x' }), /motivo/);
  await assert.rejects(editEnrollment(orderId, paid.cpf, { groupId: 999, reason: 'Turma inexistente' }), /não encontrada/);
});

test('turma não muda depois de presença ou ingressos, nem para turma onde o CPF já está', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const { orderId } = await enrollByStaff(201, paid, 'DINHEIRO');
  await enrollByStaff(202, paid, 'DINHEIRO');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { groupId: 202, reason: 'Duplicada' }), /já tem inscrição/);
  const { orderId: other } = await enrollByStaff(201, pending, 'DINHEIRO');
  await updateLocal(data => { data.enrollments.find(item => item.orderId === other).attendance.x = { state: 'PRESENTE', at: new Date().toISOString(), actor: 'admin', reason: '' }; });
  await assert.rejects(editEnrollment(other, pending.cpf, { groupId: 202, reason: 'Mudou de cidade' }), /Transferido/);
});

test('valor só muda na reserva sem Asaas; forma só na baixa da equipe, sem cortesia; ambos exigem Financeiro', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const { orderId: reserva } = await enrollByStaff(201, pending, 'LINK');
  assert.deepEqual(await editEnrollment(reserva, pending.cpf, { price: 25, reason: 'Desconto combinado' }), ['valor']);
  assert.equal(order(reserva).total, 25);
  assert.equal(order(reserva).items[0].unitPrice, 25);
  await assert.rejects(editEnrollment(reserva, pending.cpf, { price: 0, reason: 'Grátis' }), /maior que zero/);
  await updateLocal(data => { data.orders.find(item => item.id === reserva).gateway = { provider: 'ASAAS', id: 'pay_1', invoiceUrl: 'https://asaas.test/i/1' }; });
  await assert.rejects(editEnrollment(reserva, pending.cpf, { price: 20, reason: 'Outro desconto' }), /Asaas/);

  const { orderId } = await enrollByStaff(201, paid, 'PIX');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { price: 10, reason: 'Desconto depois' }), /aguarda pagamento/);
  assert.deepEqual(await editEnrollment(orderId, paid.cpf, { payment: 'DINHEIRO', reason: 'Foi em espécie' }), ['forma de pagamento']);
  assert.equal(order(orderId).payment, 'DINHEIRO');
  assert.equal(order(orderId).method, undefined);
  await editEnrollment(orderId, paid.cpf, { payment: 'CREDITO', reason: 'Foi no cartão' });
  assert.equal(order(orderId).method, 'CARTAO');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { payment: 'CORTESIA', reason: 'Bolsa' }), /Cortesia/);
  await assert.rejects(editEnrollment(reserva, pending.cpf, { payment: 'PIX', reason: 'Pagou' }), /registrada pela equipe/);

  await setStaff('suporte');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { payment: 'PIX', reason: 'Foi Pix' }), /não tem acesso/);
  assert.deepEqual(await editEnrollment(orderId, paid.cpf, { note: 'Combinou pagar a camiseta depois.' }), ['anotação']);
  assert.equal(enrollmentOf(orderId).notes[0].text, 'Combinou pagar a camiseta depois.');
  await assert.rejects(editEnrollment(orderId, paid.cpf, {}), /Nenhuma alteração/);
  await setStaff('professor');
  await assert.rejects(editEnrollment(orderId, paid.cpf, { note: 'Sem permissão' }), /não tem acesso/);
});

test('anotação da reserva fica no pedido e inscrição cancelada não é editada', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const { orderId } = await enrollByStaff(201, pending, 'LINK');
  await editEnrollment(orderId, pending.cpf, { note: 'Paga na próxima aula' });
  assert.equal(order(orderId).note.text, 'Paga na próxima aula');
  await assert.rejects(editEnrollment(orderId, pending.cpf, { note: 'Paga na próxima aula' }), /Nenhuma alteração/);
  await updateLocal(data => { data.orders.find(item => item.id === orderId).status = 'CANCELADO'; });
  await assert.rejects(editEnrollment(orderId, pending.cpf, { note: 'Outra' }), /confirmadas ou aguardando/);
  await assert.rejects(editEnrollment(orderId, '00000000000', { note: 'Outra' }), /não encontrada/);
});
