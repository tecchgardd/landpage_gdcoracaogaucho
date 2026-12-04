import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Carrega as mesmas regras TypeScript utilizadas pelo frontend, sem um segundo runner.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, register, signIn, signOutLocal, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, createCartOrder, reconcilePaidOrders, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { localKey, readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, signOutStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { changeLesson, checkIn, claimEnrollment, deliverTickets, generateLot, issueClaim, ownEnrollment, processNotices, registerAttendance, requestQuota, requestSettlement, requireStaff, settleQuotaManually, signTerm, stockFor, updateQuotaRequest } = require('../src/app/_shared/services/local/workflow.ts');
const { dashboardOf } = require('../src/app/_shared/services/local/journey.ts');
const { localRequest } = require('../src/app/_shared/services/local/transport.ts');
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: {
  request(_name, commit) {
    const next = lock.then(commit);
    lock = next.catch(() => {});
    return next;
  }
} } });

const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);

test('login da equipe valida credenciais, restringe o perfil e expira sessões antigas', async () => {
  values.clear();
  await enterDemo();
  const legacy = readLocal();
  localStorage.setItem(localKey, JSON.stringify({ ...legacy, staff: 'admin' }));
  assert.equal(readLocal().staff, null);

  await assert.rejects(signInStaff(staffDemoEmails.admin, 'senha incorreta'), /senha incorretos/);
  assert.equal(readLocal().staff, null);
  assert.equal(await signInStaff(' FINANCEIRO@CORACAOGAUCHO.TEST ', staffDemoPassword), 'financeiro');
  const signedIn = readLocal();
  assert.equal(requireStaff(signedIn, 'financeiro'), 'financeiro');
  assert.throws(() => requireStaff(signedIn, 'frequencia'), /Seu perfil não tem acesso/);
  assert(!localStorage.getItem(localKey).includes(staffDemoPassword));

  localStorage.setItem(localKey, JSON.stringify({ ...signedIn, staff: { ...signedIn.staff, expiresAt: Date.now() - 1 } }));
  assert.equal(readLocal().staff, null);
  await setStaff('professor');
  await signOutStaff();
  assert.equal(readLocal().staff, null);
  assert.equal(readLocal().session, legacy.session);
});

test('admin/admin abre o painel e a conta de demonstração por qualquer tela de login', async () => {
  values.clear();
  await assert.rejects(signInStaff('admin', 'senha incorreta'), /senha incorretos/);
  assert.equal(readLocal().staff, null);
  assert.equal(readLocal().session, null);

  assert.equal(await signInStaff('admin', 'admin'), 'admin');
  assert.equal(requireStaff(readLocal(), 'auditoria'), 'admin');
  const studentSession = await localRequest('GET', '/api/auth/get-session');
  assert.equal(studentSession.user.id, 'aluno-demonstracao');
  assert.equal((await localRequest('GET', '/api/me/profile')).complete, true);

  await signOutStaff();
  await signOutLocal();
  const portalSession = await localRequest('POST', '/api/auth/sign-in/email', { email: 'admin', password: 'admin' });
  assert.equal(portalSession.user.id, studentSession.user.id);
  assert.equal(requireStaff(readLocal(), 'financeiro'), 'admin');
});

test('pedido com duas pessoas emite duas matrículas únicas e protege vínculo, presença e baixa parcial', async () => {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const guest = { ...person, name: 'Pessoa Convidada', cpf: '11144477735', email: 'convidado@example.test' };
  const request = uid();
  const order = await createEnrollmentOrder(201, [person, guest], 30, request);
  assert.equal(await createEnrollmentOrder(201, [person, guest], 30, request), order);
  assert.equal(readLocal().enrollments.length, 0);
  await assert.rejects(createEnrollmentOrder(201, [guest], 30, uid()), /inscrição ou reserva/);
  await selectPayment(order, 'PIX', {});
  await assert.rejects(settleOrder(order, 'PAGO', 'Evento de teste'), /não tem acesso/);
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Evento de teste');
  await settleOrder(order, 'PAGO', 'Evento de teste repetido');
  const [mine, other] = readLocal().enrollments;
  assert.equal(readLocal().enrollments.length, 2);
  assert.notEqual(mine.qr, other.qr);
  assert.equal(ownEnrollment(readLocal(), mine.id).id, mine.id);
  assert.throws(() => ownEnrollment(readLocal(), other.id), /não encontrada/);
  await assert.rejects(signTerm(mine.id, 1), /primeira aula/);

  await setStaff('professor');
  const group = readLocal().groups[0];
  await changeLesson(group.id, group.lessons[0].id, 'abrir');
  await assert.rejects(registerAttendance(202, group.lessons[0].id, mine.qr, 'PRESENTE'), /esta turma/);
  assert.equal(await registerAttendance(group.id, group.lessons[0].id, mine.qr, 'PRESENTE'), true);
  assert.equal(await registerAttendance(group.id, group.lessons[0].id, mine.qr, 'PRESENTE'), false);
  await changeLesson(group.id, group.lessons[0].id, 'encerrar');
  await signTerm(mine.id, 1);
  assert.equal(readLocal().tickets.length, 0);
  for (const lesson of group.lessons.slice(1, 4)) {
    await changeLesson(group.id, lesson.id, 'abrir');
    await changeLesson(group.id, lesson.id, 'encerrar');
  }
  await signTerm(mine.id, 1);
  assert.equal(readLocal().tickets.length, 0, 'a quarta aula não libera ingressos automaticamente');
  await setStaff('admin');
  await generateLot(100, 10, 'Lote formatura 1');
  await setStaff('professor');
  const stock = stockFor(readLocal(), 100).map(ticket => ticket.code);
  await assert.rejects(deliverTickets(other.id, stock.slice(0, 1)), /termo/);
  await assert.rejects(deliverTickets(mine.id, [stock[0], stock[0]]), /repetição/);
  assert.equal(await deliverTickets(mine.id, stock.slice(0, group.rules.quotaSize)), group.rules.quotaSize);
  await assert.rejects(deliverTickets(mine.id, stock.slice(group.rules.quotaSize, group.rules.quotaSize + 1)), /já foram entregues/);
  const tickets = readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id);
  assert.equal(tickets.length, group.rules.quotaSize);
  assert(tickets.every(ticket => ticket.finance === 'ABERTO' && ticket.deliveredBy === staffDemoEmails.professor));
  const codes = tickets.slice(0, 2).map(ticket => ticket.code);
  const outcomes = await Promise.allSettled([requestQuota(mine.id, codes), requestQuota(mine.id, codes)]);
  assert.equal(outcomes.filter(outcome => outcome.status === 'fulfilled').length, 1);
  const quotaRequest = readLocal().quotaRequests[0];
  await setStaff('financeiro');
  await updateQuotaRequest(quotaRequest.id, 'LINK_ENVIADO');
  await updateQuotaRequest(quotaRequest.id, 'PAGA', 'Confirmação fictícia');
  assert.equal(readLocal().tickets.filter(ticket => ticket.finance === 'PAGO').length, 2);
  assert.equal(readLocal().notices.filter(notice => notice.key === `faltas:${mine.id}:3`).length, 1);
});

test('venda avulsa emite por unidade, check-in é único e estorno invalida os ingressos restantes', async () => {
  values.clear();
  await enterDemo();
  const order = await createCartOrder([{ eventId: 100, quantity: 2 }], uid());
  await selectPayment(order.id, 'CARTAO', { '100': ['Convidado A', 'Convidado B'] });
  const waiting = await localRequest('GET', '/api/me/tickets');
  assert.equal(waiting.data.length, 0);
  await setStaff('financeiro');
  await settleOrder(order.id, 'PAGO', 'Simulação');
  const [first, second] = readLocal().tickets;
  assert.notEqual(first.code, second.code);
  assert.equal(first.holder, 'Convidado A');
  await setStaff('evento');
  await checkIn(100, first.code);
  await assert.rejects(checkIn(100, first.code), /já foi utilizado/);
  await setStaff('financeiro');
  await settleOrder(order.id, 'ESTORNADO', 'Simulação de estorno');
  await setStaff('evento');
  await assert.rejects(checkIn(100, second.code), /inválido/);
  assert.equal(readLocal().tickets[0].access, 'UTILIZADO');
});

test('matrícula de terceiro exige convite do suporte com CPF correspondente e de uso único', async () => {
  values.clear();
  await enterDemo();
  const payer = normalizeParticipant(readLocal().accounts[0].profile);
  const guest = { ...payer, name: 'Pessoa Convidada', cpf: '11144477735', email: 'convidado@example.test' };
  const order = await createEnrollmentOrder(201, [guest], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Confirmação fictícia');
  const [enrollment] = readLocal().enrollments;
  await assert.rejects(issueClaim(enrollment.id), /não tem acesso/);
  await setStaff('suporte');
  const code = await issueClaim(enrollment.id);
  await assert.rejects(claimEnrollment(code), /incompatível/);
  await register({ ...guest, password: 'segredo-ficticio' });
  await assert.rejects(register({ ...guest, email: 'outro@example.test', password: 'segredo-ficticio' }), /Já existe/);
  await signOutLocal();
  const session = await signIn('111.444.777-35', 'segredo-ficticio');
  assert(!JSON.stringify(readLocal()).includes('segredo-ficticio'));
  assert.equal(await claimEnrollment(code), enrollment.id);
  assert.equal(ownEnrollment(readLocal(), enrollment.id).accountId, session.user.id);
  await assert.rejects(claimEnrollment(code), /inválido/);
});

async function paidEnrollment(people = 1) {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const guests = [{ ...person, name: 'Pessoa Convidada', cpf: '11144477735', email: 'convidado@example.test' }];
  const order = await createEnrollmentOrder(201, [person, ...guests].slice(0, people), 30, uid());
  await selectPayment(order, 'PIX', {});
  return order;
}
const due = () => {
  const state = readLocal();
  for (const notice of state.notices) notice.at = new Date(Date.now() - 1000).toISOString();
  localStorage.setItem(localKey, JSON.stringify(state));
};

test('Minha Conta mostra o pedido pendente e, após o pagamento, curso, primeira aula, QR e termo', async () => {
  const order = await paidEnrollment();
  let board = dashboardOf(readLocal());
  assert.equal(board.enrollments.length, 0);
  assert.equal(board.pendingOrders.length, 1);
  assert.equal(board.hasAcquisitions, false);
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Confirmação fictícia');
  board = dashboardOf(readLocal());
  const [view] = board.enrollments;
  assert.equal(board.pendingOrders.length, 0);
  assert.equal(view.group.id, 201);
  assert.equal(view.first.id, view.group.lessons[0].id);
  assert.equal(view.walk.next.number, 1);
  assert.match(view.enrollment.qr, /^MAT-[0-9A-F]{32}$/);
  assert(!view.enrollment.qr.includes(view.enrollment.participant.cpf));
  assert.match(view.number, /^CG\d{4}-\d{5}$/);
  assert.equal(view.details.professor, 'Professor de demonstração');
  assert.equal(view.term, 'AGUARDANDO_DISPONIBILIZACAO');
  assert.equal(readLocal().notices.filter(item => item.key === `inscricao:${view.enrollment.id}`).length, 1);

  await setStaff('professor');
  const lesson = view.group.lessons[0];
  await changeLesson(201, lesson.id, 'abrir');
  await registerAttendance(201, lesson.id, view.enrollment.qr, 'PRESENTE');
  await changeLesson(201, lesson.id, 'encerrar');
  let next = dashboardOf(readLocal()).enrollments[0];
  assert.equal(next.term, 'AGUARDANDO_ASSINATURA');
  assert.equal(next.walk.steps[0].state, 'PRESENTE');
  assert.equal(next.walk.progress, 10);
  assert.equal(next.walk.frequency, 100);
  assert.equal(next.walk.next.number, 2);
  await signTerm(view.enrollment.id, 1);
  next = dashboardOf(readLocal()).enrollments[0];
  assert.equal(next.term, 'ASSINADO');
  assert.match(next.enrollment.terms[0].evidence.digest, /^[0-9a-f]{64}$/);
});

test('professor só atua nas próprias turmas e não entrega antes da etapa', async () => {
  const order = await paidEnrollment();
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Confirmação fictícia');
  const [mine] = readLocal().enrollments;
  await setStaff('admin');
  await generateLot(100, 3, 'Lote A');
  await setStaff('professor');
  const other = readLocal().groups[1];
  await assert.rejects(changeLesson(other.id, other.lessons[0].id, 'abrir'), /não tem acesso a esta turma/);
  await assert.rejects(deliverTickets(mine.id, stockFor(readLocal(), 100).slice(0, 1).map(item => item.code)), /aula 4/);
  await assert.rejects(generateLot(100, 1, 'Lote B'), /não tem acesso/);
  const group = readLocal().groups[0];
  await assert.rejects(changeLesson(group.id, group.lessons[1].id, 'cancelar'), /justificativa/);
  await changeLesson(group.id, group.lessons[0].id, 'cancelar', 'Chuva forte');
  await changeLesson(group.id, group.lessons[1].id, 'abrir');
  assert.equal(dashboardOf(readLocal()).enrollments[0].walk.steps[0].state, 'CANCELADA');
});

test('reconciliação recria matrículas ausentes de pedidos pagos sem duplicar', async () => {
  const order = await paidEnrollment(2);
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Confirmação fictícia');
  const state = readLocal();
  state.enrollments = state.enrollments.slice(1);
  localStorage.setItem(localKey, JSON.stringify(state));
  assert.deepEqual(await reconcilePaidOrders(), { created: 1, linked: 0 });
  assert.deepEqual(await reconcilePaidOrders(), { created: 0, linked: 0 });
  assert.equal(readLocal().enrollments.length, 2);
  assert.equal(dashboardOf(readLocal()).enrollments.length, 1);
  assert.equal(dashboardOf(readLocal()).sponsored.length, 1);
});

test('régua não cobra sem saldo, quitação integral é única e baixa só os ingressos da cobrança', async () => {
  const order = await paidEnrollment();
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Confirmação fictícia');
  const [mine] = readLocal().enrollments;
  await setStaff('admin');
  due();
  await processNotices();
  const financial = readLocal().notices.filter(item => item.template === 'aula-7-financeiro');
  assert.equal(financial.length, 1);
  assert.equal(financial[0].status, 'CANCELADA');
  assert.equal(financial[0].skipReason, 'Sem saldo em aberto.');
  assert.equal(readLocal().notices.find(item => item.key === `inscricao:${mine.id}`).status, 'REGISTRADA');

  const group = readLocal().groups[0];
  for (const lesson of group.lessons.slice(0, 4)) {
    await changeLesson(group.id, lesson.id, 'abrir');
    if (lesson === group.lessons[0]) await changeLesson(group.id, lesson.id, 'encerrar');
    if (lesson === group.lessons[0]) await signTerm(mine.id, 1);
    else if (lesson !== group.lessons[3]) await changeLesson(group.id, lesson.id, 'encerrar');
  }
  await generateLot(100, 4, 'Lote C');
  const codes = stockFor(readLocal(), 100).map(item => item.code);
  await deliverTickets(mine.id, codes);
  await settleQuotaManually(mine.id, codes.slice(0, 1), 'Dinheiro · recibo 1');
  const total = await requestSettlement(mine.id);
  assert.equal(total, 90);
  await assert.rejects(requestSettlement(mine.id), /em andamento/);
  await assert.rejects(requestQuota(mine.id, codes.slice(1, 2)), /em aberto/);
  const request = readLocal().quotaRequests[0];
  await updateQuotaRequest(request.id, 'LINK_ENVIADO');
  await updateQuotaRequest(request.id, 'PAGA', 'Webhook simulado');
  await updateQuotaRequest(request.id, 'PAGA', 'Webhook duplicado');
  const finance = dashboardOf(readLocal()).enrollments[0].finance;
  assert.equal(finance.balance, 0);
  assert.equal(finance.settled, 4);
  assert.equal(finance.percent, 100);
  assert.equal(readLocal().notices.filter(item => item.key === `cota-paga:${request.id}`).length, 1);
});
