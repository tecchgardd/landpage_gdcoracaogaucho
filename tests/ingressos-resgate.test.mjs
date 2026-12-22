import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Consulta, resgate e transferência de ingressos (tela de Ingressos).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createCartOrder, createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { saveEvent } = require('../src/app/_shared/services/local/adminCatalog.ts');
const { addExtraTickets } = require('../src/app/_shared/services/local/course.ts');
const { deliverQuotas } = require('../src/app/_shared/services/local/deadlines.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { checkIn } = require('../src/app/_shared/services/local/workflow.ts');
const { emitTickets, lastTicketNumber, repeat, ticketDiagnosis, ticketLabel, ticketNumberLabel } = require('../src/app/_shared/services/local/tickets.ts');
const { accountMatches, matchesQuery, personMatches, ticketMatches } = require('../src/app/_shared/services/local/search.ts');
const { enrollmentWelcome, pendingWhatsapp } = require('../src/app/_shared/services/local/welcome.ts');
const { resendWhatsapp } = require('../src/app/_shared/services/local/inbox.ts');
const { saveClient } = require('../src/app/_shared/services/local/clients.ts');
const { ticketsOf } = require('../src/app/_shared/services/local/studentTickets.ts');
const course = require('../src/app/_shared/services/local/course.ts');
const { lookupTickets, rescueTicket, transferTicket, rescueBlock, transferBlock } = require('../src/app/_shared/services/local/ticketRescue.ts');
const { ticketRecords } = require('../src/app/_shared/services/local/ticketExport.ts');
const { commandNames } = require('../src/app/_shared/services/local/registry.ts');
const { scopeState } = require('../src/app/_shared/services/server/db/scope.ts');
const { tableSpecs } = require('../src/app/_shared/services/server/db/tables.ts');
const { holdsNumber } = require('../src/app/_shared/services/local/tickets.ts');
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const due = () => new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);
const numbers = list => list.map(item => ticketNumberLabel(item.number));
// CPF válido para os portadores (o pagamento exige nome completo e CPF de cada um).
function cpf(seed) {
  const base = String(100000000 + seed * 7919).slice(0, 9).split('').map(Number);
  const digit = list => { const rest = list.reduce((sum, value, index) => sum + value * (list.length + 1 - index), 0) % 11; return rest < 2 ? 0 : 11 - rest; };
  const first = digit(base), second = digit([...base, first]);
  return [...base, first, second].join('');
}
const holders = count => Array.from({ length: count }, (_, index) => ({ name: `Convidado Teste ${String.fromCharCode(65 + index)}`, cpf: cpf(index + 1) }));
async function buy(quantity) {
  const order = await createCartOrder([{ eventId: 100, quantity }], uid());
  await selectPayment(order.id, 'PIX', { '100': holders(quantity) });
  await setStaff('financeiro');
  await settleOrder(order.id, 'PAGO', 'Avulso');
  return order;
}

// Duas alunas na turma 201 (baile 100), com termo assinado: prontas para receber a cota.
async function twoStudents() {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const partner = { ...person, name: 'Bruna Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48988887777' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste da numeração');
  await updateLocal(data => { for (const enrollment of data.enrollments) enrollment.terms.push({ ...data.terms.at(-1), signer: enrollment.participant.name, signedAt: new Date().toISOString(), channel: 'PAPEL' }); });
  const [a, b] = readLocal().enrollments;
  return { a, b };
}
const deliver = (ids, quantity = 7) => deliverQuotas(201, ids, { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity, price: 30 });


const of = id => readLocal().tickets.filter(item => item.enrollmentId === id).sort((x, y) => x.number - y.number);
const byNumber = n => readLocal().tickets.filter(item => item.eventId === 100 && item.number === n);

test('consulta pelo número mostra o válido primeiro e o histórico do número; pelo código, o próprio ingresso', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 2);
  const [t1] = of(a.id);
  assert.deepEqual(lookupTickets(readLocal(), 100, 'Nº 001').map(item => item.ticket.code), [t1.code]);
  assert.equal(lookupTickets(readLocal(), 100, t1.code.toLowerCase())[0].ticket.code, t1.code, 'código sem diferenciar maiúsculas');
  assert.deepEqual(lookupTickets(readLocal(), 100, '999'), [], 'número sem ingresso');
  assert.deepEqual(lookupTickets(readLocal(), 999, '1'), [], 'outro baile');
  await transferTicket(t1.code, b.id, 'Aluna passou para a colega');
  const found = lookupTickets(readLocal(), 100, '1');
  assert.equal(found.length, 2);
  assert.equal(found[0].enrollment.id, b.id, 'o válido vem primeiro');
  assert.equal(found[1].link, 'DEVOLVIDO');
  assert.deepEqual(found.flatMap(item => item.divergences).filter(text => /repetido/.test(text)), [], 'número reaproveitado não é divergência');
});

test('resgatar: o ingresso sai do aluno com motivo e o número fica livre para nova entrega', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 3);
  const [, t2] = of(a.id);
  await assert.rejects(rescueTicket(t2.code, 'oi'), /motivo/);
  assert.equal(await rescueTicket(t2.code, 'Entregue por engano'), 'Nº 002');
  const closed = readLocal().tickets.find(item => item.code === t2.code);
  assert.deepEqual([closed.finance, closed.access, closed.closed.as], ['CANCELADO', 'INVALIDO', 'DEVOLVIDO']);
  assert.match(closed.closed.reason, /Resgatado: Entregue por engano/);
  assert.equal(readLocal().audit.find(item => item.target === t2.code)?.action, 'Ingresso resgatado');
  await assert.rejects(rescueTicket(t2.code, 'De novo, por engano'), /já está devolvido/i);
  await deliver([b.id], 1);
  assert.deepEqual(numbers(of(b.id)), ['002'], 'a próxima entrega usa o número resgatado');
});

test('resgatar: pago vira estorno; usado, em análise e venda pelo site não saem; só o Financeiro', async () => {
  const { a } = await twoStudents();
  await deliver([a.id], 3);
  const [t1, t2, t3] = of(a.id);
  await updateLocal(data => {
    const paid = data.tickets.find(item => item.code === t1.code); paid.finance = 'PAGO'; paid.paidAt = new Date().toISOString();
    data.tickets.find(item => item.code === t2.code).finance = 'RESERVADO';
  });
  await rescueTicket(t1.code, 'Aluno devolveu o pago');
  assert.equal(readLocal().tickets.find(item => item.code === t1.code).closed.previous, 'PAGO', 'entra como estorno');
  await assert.rejects(rescueTicket(t2.code, 'Em análise ainda'), /baixa em análise/);
  await updateLocal(data => { const used = data.tickets.find(item => item.code === t3.code); used.finance = 'PAGO'; used.access = 'UTILIZADO'; });
  await assert.rejects(rescueTicket(t3.code, 'Usado na portaria'), /portaria/);
  const order = await buy(1);
  const sale = readLocal().tickets.find(item => item.orderId === order.id);
  assert.match(rescueBlock(sale), /estorno do pedido/);
  await assert.rejects(rescueTicket(sale.code, 'Venda do site'), /estorno do pedido/);
  await assert.rejects(rescueTicket('NAO-EXISTE', 'Código inválido'), error => error.status === 404);
  await setStaff('evento');
  await assert.rejects(rescueTicket(t2.code, 'Portaria tentando'), error => error.status === 403 || /permiss|acesso|perfil/i.test(error.message));
});

test('resgatar avulso em papel: o número volta para o bloco e pode ser registrado para outra pessoa', async () => {
  await twoStudents();
  await setStaff('financeiro');
  await course.registerPaperSale(100, '050', { holder: 'Comprador Do Papel', price: 40 });
  const [paper] = byNumber(50);
  await rescueTicket(paper.code, 'Comprador desistiu');
  const closed = readLocal().tickets.find(item => item.code === paper.code);
  assert.equal(closed.closed.previous, 'PAGO', 'avulso pago entra como estorno');
  assert.equal(await course.registerPaperSale(100, '050', { holder: 'Outra Pessoa Teste', price: 40 }), 1);
  assert.equal(byNumber(50).filter(item => item.finance !== 'CANCELADO').length, 1);
});

test('transferir: o mesmo número vai para outro aluno do baile, com código novo e registro de onde veio', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 2);
  const [t1, t2] = of(a.id);
  assert.ok(!readLocal().enrollments.find(item => item.id === b.id).quotaIssued, 'quem recebe ainda não tinha cota');
  const code = await transferTicket(t1.code, b.id, 'Aluna passou para a colega');
  const fresh = readLocal().tickets.find(item => item.code === code);
  assert.notEqual(code, t1.code, 'código novo (o QR antigo não vale mais)');
  assert.deepEqual([fresh.number, fresh.enrollmentId, fresh.finance, fresh.access, fresh.kind, fresh.price], [1, b.id, 'ABERTO', 'DISPONIVEL', 'EXTRA', t1.price]);
  assert.deepEqual([fresh.transfer.from, fresh.transfer.fromName], [t1.code, readLocal().enrollments.find(item => item.id === a.id).participant.name]);
  const old = readLocal().tickets.find(item => item.code === t1.code);
  assert.equal(old.closed.as, 'DEVOLVIDO');
  assert.equal(old.closed.reason, 'Transferido: Aluna passou para a colega', 'o motivo de saída não leva o nome de quem recebeu');
  assert.ok(!readLocal().enrollments.find(item => item.id === b.id).quotaIssued, 'a cota de quem recebe continua para a entrega com assinatura');
  await deliver([b.id], 2);
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === b.id && item.kind === 'COTA').length, 2, 'a cota sai normalmente depois da transferência');
  await transferTicket(t2.code, b.id, 'Segundo também para a colega');
  assert.equal(readLocal().tickets.find(item => item.enrollmentId === b.id && item.number === 2).kind, 'EXTRA');
  const records = ticketRecords(readLocal()).filter(item => item.ticket.number === 1);
  assert.deepEqual(records.flatMap(item => item.divergences).filter(text => /repetido/.test(text)), []);
  assert.deepEqual(ticketDiagnosis(readLocal()).duplicatedNumbers, []);
});

test('transferir: só em aberto, para outro aluno ativo do mesmo baile', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 2);
  const [t1, t2] = of(a.id);
  await assert.rejects(transferTicket(t1.code, a.id, 'Para ela mesma'), /já está com este aluno/);
  await assert.rejects(transferTicket(t1.code, 'NAO-EXISTE', 'Aluno inválido'), error => error.status === 404);
  await assert.rejects(transferTicket(t1.code, b.id, 'oi'), /motivo/);
  await updateLocal(data => { const paid = data.tickets.find(item => item.code === t2.code); paid.finance = 'PAGO'; paid.paidAt = new Date().toISOString(); });
  assert.match(transferBlock(readLocal().tickets.find(item => item.code === t2.code)), /Só ingresso em aberto/);
  await assert.rejects(transferTicket(t2.code, b.id, 'Pago não transfere'), /Só ingresso em aberto/);
  await updateLocal(data => { data.events.push({ ...data.events.find(item => item.id === 100), id: 101, slug: 'outro-baile' }); data.enrollments.find(item => item.id === b.id).conditions = { ...(data.enrollments.find(item => item.id === b.id).conditions ?? {}), eventId: 101 }; });
  await assert.rejects(transferTicket(t1.code, b.id, 'Outro baile não'), /outro baile/);
  await updateLocal(data => { const target = data.enrollments.find(item => item.id === b.id); delete target.conditions.eventId; target.status = 'CANCELADA'; });
  await assert.rejects(transferTicket(t1.code, b.id, 'Inscrição cancelada'), error => error.status === 404);
});

test('os comandos de resgate e transferência estão registrados para o servidor', () => {
  for (const name of ['ingressos/resgatar', 'ingressos/transferir']) assert.ok(commandNames().includes(name), name);
});

test('LGPD: cliente não recebe nome nem motivo da transferência ou do resgate de ingressos', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 2);
  const [t1, t2] = of(a.id);
  await transferTicket(t1.code, b.id, 'Motivo interno da equipe');
  await rescueTicket(t2.code, 'Outro motivo interno');
  await updateLocal(data => { data.staff = null; data.session = 'cliente-de-fora'; });
  const outsider = scopeState(readLocal()).tickets.filter(item => item.eventId === 100);
  assert.ok(outsider.length >= 3);
  for (const ticket of outsider) {
    assert.match(ticket.code, /^oculto-/);
    for (const field of ['transfer', 'closed', 'holder', 'holderCpf', 'accountId', 'courtesy', 'paidWith']) assert.equal(ticket[field], undefined, field);
  }
  const owner = readLocal().enrollments.find(item => item.id === b.id).accountId;
  await updateLocal(data => { data.session = owner; });
  const own = scopeState(readLocal()).tickets.find(item => item.enrollmentId === b.id && item.number === 1);
  assert.ok(own && !own.code.startsWith('oculto-'), 'o próprio ingresso vem inteiro');
  assert.equal(own.transfer, undefined, 'sem o nome de quem passou nem o motivo interno');
});

test('a coluna numero do banco segue a mesma regra de holdsNumber', () => {
  const spec = tableSpecs.find(item => item.table === 'ingressos');
  for (const finance of ['ABERTO', 'RESERVADO', 'PAGO', 'CANCELADO']) for (const access of ['DISPONIVEL', 'UTILIZADO', 'INVALIDO']) {
    const ticket = { code: `${finance}-${access}`, eventId: 100, number: 7, price: 0, finance, access };
    assert.equal(spec.read({ tickets: [ticket] })[0].columns.numero, holdsNumber(ticket) ? 7 : null, `${finance}/${access}`);
  }
});
