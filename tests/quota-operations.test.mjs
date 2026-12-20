import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { deliverQuotas } = require('../src/app/_shared/services/local/deadlines.ts');
const { addExtraTickets, cancelQuotaDelivery, closeQuotaTickets, decideBenefit, issueGroupQuotas, registerPaperQuota } = require('../src/app/_shared/services/local/course.ts');
const { benefitEligible, reconcileQuotas, requestQuota, resolveIncident, settleQuotaManually, updateQuotaRequest, withExpiredQuotaRequests } = require('../src/app/_shared/services/local/workflow.ts');
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) {
  const next = lock.then(commit);
  lock = next.catch(() => {});
  return next;
} } } });

const day = n => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const plan = extra => ({ dueDate: day(20), reminders: [3, 1, 0], alertStudent: true, alertTeam: true, quantity: 3, price: 32, ...extra });
const tickets = id => readLocal().tickets.filter(ticket => ticket.enrollmentId === id);
const expired = () => updateLocal(data => { data.quotaRequests[0].expiresAt = new Date(Date.now() - 1000).toISOString(); });
const conflict = error => error.status === 409;
const forbidden = error => error.status === 403;

test.beforeEach(async () => {
  values.clear();
  await updateLocal(data => {
    data.session = data.accounts[0].id;
    data.staff = { role: 'financeiro', expiresAt: Date.now() + 3600000 };
    data.groups[0].details = { initialTickets: 3, courtesyEvery: 2 };
    data.enrollments = ['a', 'b'].map(id => ({
      id, groupId: 201, orderId: 1, accountId: id === 'a' ? data.session : undefined, participant: { ...data.accounts[0].profile, name: 'Aluno ' + id, cpf: id === 'a' ? data.accounts[0].profile.cpf : '11144477735' },
      status: 'ATIVA', terms: [], attendance: {}, joinedAt: new Date().toISOString(), quotaIssued: false
    }));
  });
});

test('entrega automática libera com a aula da turma aberta, respeita o mínimo, ignora termo e não cria entrega vazia', async () => {
  await updateLocal(data => {
    const group = data.groups[0];
    group.rules.minimumAttendances = 1;
    // Aluno com presenças, mas a aula 4 da turma ainda agendada: nada é emitido.
    for (const lesson of group.lessons.slice(0, 4)) data.enrollments[0].attendance[lesson.id] = { state: 'PRESENTE' };
    reconcileQuotas(data);
    assert.equal(data.tickets.length, 0);
    for (const lesson of group.lessons.slice(1, 4)) delete data.enrollments[0].attendance[lesson.id];
    group.lessons[3].status = 'ABERTA';
    group.details.initialTickets = 0;
    reconcileQuotas(data);
    assert.equal(data.enrollments[0].quotaIssued, false);
    group.details.initialTickets = 3;
    reconcileQuotas(data);
    reconcileQuotas(data);
  });
  assert.equal(tickets('a').length, 3);
  assert.equal(tickets('b').length, 0);
});

test('desistência e transferência impedem novas entregas, mas preservam a baixa dos ingressos entregues', async () => {
  await registerPaperQuota('a', '11');
  await updateLocal(data => {
    data.enrollments[0].situation = 'TRANSFERIDO';
    data.enrollments[1].situation = 'DESISTENTE';
    data.groups[0].lessons[3].status = 'ENCERRADA';
    reconcileQuotas(data);
  });
  await assert.rejects(addExtraTickets('a', 1, 'Pedido'), conflict);
  await assert.rejects(registerPaperQuota('b', '12'), conflict);
  await assert.rejects(deliverQuotas(201, ['b'], plan()), conflict);
  assert.equal((await issueGroupQuotas(201)).issued, 0);
  assert.equal(await settleQuotaManually('a', [tickets('a')[0].code], 'Pix'), 1);
  assert.equal(tickets('b').length, 0);
});

test('confere o estado anterior e distingue um reenvio de outra entrega intencional', async () => {
  await assert.rejects(addExtraTickets('a', 1, 'Pedido'), conflict);
  const deliver = () => deliverQuotas(201, ['a'], plan({ expectedNewIds: ['a'] }));
  const results = await Promise.allSettled([deliver(), deliver()]);
  assert.deepEqual(results.map(item => item.status), ['fulfilled', 'rejected']);
  assert.equal(results[1].reason.status, 409);
  const before = tickets('a').map(item => item.code);
  await addExtraTickets('a', 1, 'Pedido', 3);
  await assert.rejects(addExtraTickets('a', 1, 'Pedido', 3), conflict);
  await addExtraTickets('a', 1, 'Pedido', 4);
  assert.equal(tickets('a').length, 5);
  await assert.rejects(cancelQuotaDelivery('a', 'CANCELADO', 'Entrega equivocada', before), conflict);
  assert.ok(tickets('a').every(item => item.finance === 'ABERTO'));
  await cancelQuotaDelivery('a', 'CANCELADO', 'Entrega equivocada', tickets('a').map(item => item.code));
  await assert.rejects(deliverQuotas(201, ['a'], plan({ expectedNewIds: [] })), conflict);
  assert.equal(tickets('a').length, 5);
  assert.ok(tickets('a').every(item => item.finance === 'CANCELADO'));
});

test('atualizar o prazo preserva o preço, mantém lembretes únicos e só alcança alunos com saldo em aberto', async () => {
  await assert.rejects(deliverQuotas(201, ['a'], plan({ dueDate: '2027-02-30' })), /válida/);
  await deliverQuotas(201, ['a'], plan());
  const update = extra => deliverQuotas(201, ['a'], plan({ quantity: 8, price: 50, expectedNewIds: [], ...extra }));
  const reminders = () => readLocal().notices.filter(item => item.key.startsWith('cota-prazo:a:') && item.status === 'AGENDADA');
  await update();
  assert.equal(reminders().length, 4);
  await update({ reminders: [1], alertStudent: false });
  assert.equal(reminders().length, 1);
  await update();
  assert.equal(reminders().length, 4);
  assert.equal(tickets('a').length, 3);
  assert.equal(readLocal().enrollments[0].quotaPlan.price, 32);
  assert.doesNotMatch(readLocal().audit.find(item => item.action === 'Ingressos entregues com prazo').after, /8 ingressos de 50/);
  await settleQuotaManually('a', tickets('a').map(item => item.code), 'Pix');
  await assert.rejects(update(), conflict);
});

test('baixa exige financeiro, matrícula ativa, evidência e seleção íntegra, sem repetir a operação', async () => {
  await issueGroupQuotas(201);
  const [first, second] = tickets('a').map(item => item.code);
  const other = tickets('b')[0].code;
  await assert.rejects(requestQuota('b', [other]), error => error.status === 404);
  await assert.rejects(settleQuotaManually('a', [first, other], 'Pix'), conflict);
  await assert.rejects(settleQuotaManually('a', [first], null), error => error.status === 400);
  await assert.rejects(settleQuotaManually('a', null, 'Pix'), error => error.status === 400);
  await updateLocal(data => { data.staff.role = 'professor'; });
  await assert.rejects(settleQuotaManually('a', [first], 'Pix'), forbidden);
  await updateLocal(data => { data.staff.role = 'financeiro'; data.enrollments[1].status = 'CANCELADA'; });
  await assert.rejects(settleQuotaManually('b', [other], 'Pix'), error => error.status === 404);
  assert.ok(readLocal().tickets.every(ticket => ticket.finance === 'ABERTO'));
  assert.equal(await settleQuotaManually('a', [first, first], 'Pix'), 1);
  await assert.rejects(settleQuotaManually('a', [first, second], 'Pix'), conflict);
  assert.equal(readLocal().audit.filter(item => item.action === 'Baixa manual').length, 1);
  assert.equal(tickets('a')[1].finance, 'ABERTO');
});

test('solicitação em análise bloqueia a baixa manual e aguarda confirmação com comprovante', async () => {
  await issueGroupQuotas(201);
  const [ticket] = tickets('a');
  await requestQuota('a', [ticket.code]);
  const { id } = readLocal().quotaRequests[0];
  await assert.rejects(settleQuotaManually('a', [ticket.code], 'Pix'), conflict);
  await assert.rejects(updateQuotaRequest(id, 'PAGA', 'Pix'), conflict);
  await updateQuotaRequest(id, 'LINK_ENVIADO');
  assert.equal(tickets('a')[0].finance, 'RESERVADO');
  await assert.rejects(updateQuotaRequest(id, 'PAGA', ' '), /referência/);
  await assert.rejects(updateQuotaRequest(id, 'PAGA', { invalid: true }), error => error.status === 400);
  await updateQuotaRequest(id, 'PAGA', 'Pix');
  await updateQuotaRequest(id, 'PAGA', 'Pix');
  assert.equal(tickets('a')[0].finance, 'PAGO');
  assert.equal(readLocal().notices.filter(item => item.key === 'cota-paga:' + id).length, 1);
  assert.equal(readLocal().audit.filter(item => item.target === id && item.after === 'PAGA').length, 1);
});

test('solicitação aberta há mais de 24 h continua reservada até a confirmação, que fecha a ocorrência', async () => {
  await issueGroupQuotas(201);
  await updateLocal(data => { data.staff.role = 'admin'; });
  const [a, b, c] = tickets('a').map(item => item.code);
  await requestQuota('a', [a, b]);
  await expired();
  const source = readLocal();
  const request = source.quotaRequests[0];
  const incident = source.incidents.find(item => item.quotaRequestId === request.id);
  assert.equal(incident.kind, 'SOLICITACAO_BAIXA');
  assert.equal(incident.decision, undefined);
  // A consulta e as operações não expiram a solicitação: os ingressos seguem reservados.
  assert.equal(withExpiredQuotaRequests(source), source);
  await assert.rejects(closeQuotaTickets('a', [a], 'DEVOLVIDO'), /análise/);
  await assert.rejects(settleQuotaManually('a', [b], 'Pix'), conflict);
  await assert.rejects(resolveIncident(incident.id, 'ARQUIVADA', 'Arquivar sem responder'), conflict, 'arquivar não deixa a reserva sem resposta');
  assert.deepEqual(tickets('a').map(item => item.finance), ['RESERVADO', 'RESERVADO', 'ABERTO']);
  await updateQuotaRequest(request.id, 'LINK_ENVIADO');
  await updateQuotaRequest(request.id, 'PAGA', 'Pix 123');
  assert.deepEqual(tickets('a').map(item => item.finance), ['PAGO', 'PAGO', 'ABERTO']);
  const closed = readLocal().incidents.find(item => item.id === incident.id);
  assert.equal(closed.decision, 'ENCAMINHADA');
  assert.match(closed.resolution, /Baixa confirmada de 2/);
  assert.ok(closed.answeredAt);
  // Devolver também fecha a ocorrência e libera os ingressos.
  await requestQuota('a', [c]);
  const second = readLocal().quotaRequests.at(-1);
  await updateQuotaRequest(second.id, 'REJEITADA', 'Comprovante ilegível');
  assert.equal(tickets('a')[2].finance, 'ABERTO');
  assert.equal(readLocal().incidents.find(item => item.quotaRequestId === second.id).decision, 'ARQUIVADA');
});

test('desistente ou desligado não tem direito a cortesia, e o benefício pendente deixa de ser elegível', async () => {
  await issueGroupQuotas(201);
  const [a, b] = tickets('a').map(item => item.code);
  await settleQuotaManually('a', [a, b], 'Pix');
  const benefit = readLocal().benefits[0];
  assert.equal(benefitEligible(readLocal(), benefit), true);
  await updateLocal(data => { data.enrollments[0].situation = 'DESISTENTE'; });
  assert.equal(benefitEligible(readLocal(), benefit), false);
  await assert.rejects(decideBenefit(benefit.id, 'CORTESIA'), conflict);
  await updateLocal(data => { data.enrollments[0].situation = undefined; data.enrollments[0].status = 'CANCELADA'; });
  assert.equal(benefitEligible(readLocal(), benefit), false);
  // Desligado não ganha benefício novo.
  await updateLocal(data => {
    const enrollment = data.enrollments[1];
    for (const ticket of data.tickets.filter(item => item.enrollmentId === enrollment.id)) ticket.finance = 'PAGO';
    enrollment.situation = 'DESISTENTE';
    reconcileQuotas(data);
  });
  assert.equal(readLocal().benefits.filter(item => item.enrollmentId === 'b').length, 0);
});

test('estorno reduz as vendas válidas e o benefício pendente volta somente ao atingir a meta', async () => {
  await issueGroupQuotas(201);
  const [a, b, c] = tickets('a').map(item => item.code);
  await settleQuotaManually('a', [a, b], 'Pix');
  const benefit = readLocal().benefits[0];
  await closeQuotaTickets('a', [a], 'CANCELADO', 'Correção de registro');
  assert.equal(benefitEligible(readLocal(), benefit), false);
  await assert.rejects(decideBenefit(benefit.id, 'CORTESIA'), conflict);
  await settleQuotaManually('a', [c], 'Pix');
  assert.equal(benefitEligible(readLocal(), benefit), true);
  await decideBenefit(benefit.id, 'CORTESIA');
  await assert.rejects(decideBenefit(benefit.id, 'CORTESIA'), conflict);
  assert.equal(readLocal().benefits.length, 1);
  assert.equal(tickets('a').filter(item => item.kind === 'CORTESIA').length, 1);
});
