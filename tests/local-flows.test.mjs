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
const { enterDemo, normalizeParticipant, register, requestRecovery, resetPassword, signIn, signOutLocal, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { recoveryMarker } = require('../src/app/_shared/services/local/types.ts');
const { createEnrollmentOrder, createCartOrder, selectPayment, settleOrder, simulatePayment } = require('../src/app/_shared/services/local/commerce.ts');
const { saveEvent, saveTicketDeal } = require('../src/app/_shared/services/local/adminCatalog.ts');
const { issueGroupQuotas } = require('../src/app/_shared/services/local/course.ts');
const { accountEntitlementsFromState, quotaSummary, studentQuotaEnrollments } = require('../src/app/_shared/services/local/studentTickets.ts');
const { cancelEventTableReservation, reserveEventTable, saveEventTable } = require('../src/app/_shared/services/local/eventTables.ts');
const { trialCourse } = require('../src/app/_shared/services/local/seed.ts');
const { localKey, readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, signOutStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { changeLesson, checkIn, claimEnrollment, issueClaim, ownEnrollment, registerAttendance, requestQuota, requireStaff, updateQuotaRequest } = require('../src/app/_shared/services/local/workflow.ts');
const { signTerm } = require('../src/app/_shared/services/local/termSigning.ts');
const { deliverTickets } = require('../src/app/_shared/services/local/courseRules.ts');
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { termHash, termPreview } = require('../src/app/_shared/services/local/documents.ts');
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
// Assinatura de teste: um PNG em data URL (o servidor ainda confere o traço; aqui vale o formato).
const signaturePng = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(400, 7)]).toString('base64');
async function signInput(id, extra = {}) {
  const data = readLocal(), enrollment = data.enrollments.find(item => item.id === id);
  const preview = termPreview(data, enrollment);
  return { enrollmentId: id, version: data.terms.at(-1).version, contentHash: preview ? await termHash(preview.values) : '', accepted: true, signature: signaturePng, ...extra };
}
const sign = async (id, extra) => signTerm(await signInput(id, extra));

test('admin habilita cotas só para a turma selecionada; desabilitar bloqueia solicitação e preserva baixas', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  for (const groupId of [201, 202]) {
    const order = await createEnrollmentOrder(groupId, [person], 30, uid());
    await selectPayment(order, 'PIX', {});
    await settleOrder(order, 'PAGO', 'Piloto de teste');
  }
  const deal = { eventId: 100, quotaSize: 7, initialTickets: 10, courtesyEvery: 10, tableLimit: 2, quotaLesson: 4, minimumAttendances: 0, requireTerm: false, studentTicketsEnabled: false };
  await saveTicketDeal(201, deal);
  await saveTicketDeal(202, deal);
  assert.equal(studentQuotaEnrollments(readLocal()).length, 0);
  assert.equal(accountEntitlementsFromState(readLocal(), readLocal().session).tickets, false);
  await saveTicketDeal(201, { ...deal, studentTicketsEnabled: true });
  assert.deepEqual(studentQuotaEnrollments(readLocal()).map(item => item.groupId), [201], 'mostra antes da entrega');
  assert.equal(accountEntitlementsFromState(readLocal(), readLocal().session).tickets, true);
  assert.deepEqual(studentQuotaEnrollments(readLocal(), 'outra-conta'), []);
  assert.equal(accountEntitlementsFromState(readLocal(), 'outra-conta').tickets, false);
  await assert.rejects(saveTicketDeal(201, { ...deal, studentTicketsEnabled: 'false' }), /habilitados/);
  await setStaff('professor');
  await assert.rejects(saveTicketDeal(201, deal), /não tem acesso/);
  await setStaff('admin');
  await issueGroupQuotas(201);
  const enrollment = readLocal().enrollments.find(item => item.groupId === 201);
  const codes = readLocal().tickets.filter(item => item.enrollmentId === enrollment.id).slice(0, 2).map(item => item.code);
  await requestQuota(enrollment.id, codes);
  const request = readLocal().quotaRequests.at(-1);
  await updateQuotaRequest(request.id, 'LINK_ENVIADO');
  await updateQuotaRequest(request.id, 'PAGA', 'Pix fictício do piloto');
  await saveTicketDeal(201, deal);
  const before = readLocal();
  const open = before.tickets.find(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO');
  await assert.rejects(requestQuota(enrollment.id, [open.code]), /não estão habilitados/);
  assert.deepEqual(readLocal().tickets, before.tickets, 'não perde ingressos nem baixas');
  assert.equal(accountEntitlementsFromState(readLocal(), readLocal().session).tickets, false);
  await saveTicketDeal(201, { ...deal, studentTicketsEnabled: true });
  const data = readLocal();
  const summary = quotaSummary(data, enrollment, data.groups.find(item => item.id === 201));
  assert.equal(summary.paid.length, 2);
  assert.equal(summary.pending.length, 8);
  assert.equal(summary.balance, 240);
  assert.equal(summary.remaining, 5);
  assert.deepEqual(studentQuotaEnrollments({ ...data, enrollments: data.enrollments.map(item => ({ ...item, status: 'CANCELADA' })) }), []);
  assert.deepEqual(studentQuotaEnrollments({ ...data, session: null }), []);
  const legacy = structuredClone(data);
  delete legacy.groups.find(item => item.id === 201).rules.studentTicketsEnabled;
  assert.deepEqual(studentQuotaEnrollments(legacy), [], 'turmas antigas exigem habilitação explícita');
  const purchase = await createCartOrder([{ eventId: 100, quantity: 1 }], uid());
  await selectPayment(purchase.id, 'PIX', { '100': [{ name: person.name, cpf: person.cpf }] });
  await settleOrder(purchase.id, 'PAGO', 'Compra independente da cota');
  await saveTicketDeal(201, deal);
  assert.equal(accountEntitlementsFromState(readLocal(), readLocal().session).tickets, true, 'compras mantêm o atalho');
});

test('resumo da cota separa cortesias e cancelados, considera compromisso individual e ingressos reservados', () => {
  values.clear();
  const data = readLocal();
  const group = data.groups[0];
  const enrollment = { id: 'inscricao-teste', commitment: 3 };
  data.tickets = [
    { enrollmentId: enrollment.id, finance: 'PAGO', kind: 'COTA', price: 40 },
    { enrollmentId: enrollment.id, finance: 'PAGO', kind: 'EXTRA', price: 40 },
    { enrollmentId: enrollment.id, finance: 'PAGO', kind: 'CORTESIA', price: 0 },
    { enrollmentId: enrollment.id, finance: 'CANCELADO', kind: 'COTA', price: 40 },
    { enrollmentId: enrollment.id, finance: 'RESERVADO', kind: 'COTA', price: 40 },
    { enrollmentId: 'outra-inscricao', finance: 'PAGO', kind: 'COTA', price: 40 }
  ];
  const summary = quotaSummary(data, enrollment, group);
  assert.equal(summary.paid.length, 2);
  assert.equal(summary.pending.length, 1);
  assert.equal(summary.balance, 40);
  assert.equal(summary.settled, 1, 'como no combinado do painel, só o ingresso entregue (COTA) acerta o compromisso');
  assert.equal(summary.remaining, 2);
  assert.equal(quotaSummary(data, { ...enrollment, courtesy: { tickets: true } }, group).remaining, 0, 'ingressos isentos por cortesia não deixam saldo de compromisso');
});

test('eventos locais preservam os bailes antigos e publicam o tipo cadastrado', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const [sample] = readLocal().events;
  const eventId = await saveEvent({ ...sample, id: 0, title: 'Mostra de dança', type: 'EVENTO' });
  await assert.rejects(saveEvent({ ...sample, id: eventId, type: 'CURSO' }), /tipo do evento/);
  const events = await localRequest('GET', '/api/public/events?type=EVENTO');
  assert.deepEqual(events.map(event => event.id), [eventId]);
  assert.equal((await localRequest('GET', `/api/public/events/${sample.id}`)).type, 'BAILE');
  const order = await createCartOrder([{ eventId, quantity: 1 }], uid());
  assert.equal(order.items[0].type, 'EVENTO');
});

test('reservas são exclusivas por mesa, respeitam a capacidade e liberam o lugar ao cancelar', async () => {
  values.clear();
  await enterDemo();
  const [event] = readLocal().events;
  await setStaff('evento');
  await assert.rejects(saveEventTable(event.id, { number: 1, seats: 4 }), /não tem acesso/);
  await setStaff('admin');
  const id = await saveEventTable(event.id, { number: 1, seats: 4 });
  await assert.rejects(saveEventTable(event.id, { number: 1, seats: 6 }), /esse número/);
  await assert.rejects(reserveEventTable(event.id, id, { name: 'Pessoa de teste', guests: 5 }), /caber na mesa/);
  const first = { name: 'Pessoa de teste', guests: 4 };
  const second = { name: 'Outra pessoa', guests: 2 };
  const attempts = await Promise.allSettled([reserveEventTable(event.id, id, first), reserveEventTable(event.id, id, second)]);
  assert.equal(attempts.filter(item => item.status === 'fulfilled').length, 1);
  const [table] = readLocal().eventTables;
  assert.equal(table.reservation.name, first.name);
  await assert.rejects(saveEventTable(event.id, { id, number: 1, seats: 3 }), /reserva atual/);
  const firstReservation = table.reservation.id;
  await cancelEventTableReservation(event.id, id, firstReservation);
  await reserveEventTable(event.id, id, second);
  await assert.rejects(cancelEventTableReservation(event.id, id, firstReservation), /reserva mudou/);
  assert.equal(readLocal().eventTables[0].reservation.name, second.name);
});

test('reserva vinculada aplica o limite da matrícula no evento da turma', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const data = readLocal();
  const [group] = data.groups;
  const holder = normalizeParticipant(data.accounts[0].profile);
  const order = await createEnrollmentOrder(group.id, [holder], group.price, uid());
  await selectPayment(order, 'PIX', {});
  await settleOrder(order, 'PAGO', 'Simulação de matrícula');
  const [enrollment] = readLocal().enrollments;
  const eventId = group.rules.eventId;
  const reservation = { name: '', guests: 2, enrollmentId: enrollment.id };
  for (const number of [1, 2]) {
    const table = await saveEventTable(eventId, { number, seats: 4 });
    await reserveEventTable(eventId, table, reservation);
  }
  const third = await saveEventTable(eventId, { number: 3, seats: 4 });
  await assert.rejects(reserveEventTable(eventId, third, reservation), /limite de mesas/);
  const [first] = readLocal().eventTables;
  assert.equal(first.reservation.name, holder.name);
  await cancelEventTableReservation(eventId, first.id, first.reservation.id);
  await reserveEventTable(eventId, third, reservation);
  assert.equal(readLocal().eventTables.filter(table => table.reservation?.enrollmentId === enrollment.id).length, 2);
});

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
  assert.deepEqual(readLocal().audit.filter(item => item.action === 'Matrícula criada').map(item => item.target).sort(), [mine.id, other.id].sort());
  assert.notEqual(mine.qr, other.qr);
  assert.equal(ownEnrollment(readLocal(), mine.id).id, mine.id);
  assert.throws(() => ownEnrollment(readLocal(), other.id), /não encontrada/);
  await assert.rejects(sign(mine.id), /primeira aula/);

  await setStaff('professor');
  const group = readLocal().groups[0];
  await changeLesson(group.id, group.lessons[0].id, 'abrir');
  await assert.rejects(registerAttendance(202, group.lessons[0].id, mine.qr, 'PRESENTE'), /desta turma/);
  // Termo pendente é restrição do aluno: a equipe lê o QR normalmente.
  assert.equal(await registerAttendance(group.id, group.lessons[0].id, mine.qr, 'PRESENTE'), true);
  assert.equal(await registerAttendance(group.id, group.lessons[0].id, mine.qr, 'PRESENTE'), false);
  await changeLesson(group.id, group.lessons[0].id, 'encerrar');
  await sign(mine.id);
  assert.equal(readLocal().tickets.length, 0);
  for (const lesson of group.lessons.slice(1, 4)) {
    await changeLesson(group.id, lesson.id, 'abrir');
    await changeLesson(group.id, lesson.id, 'encerrar');
  }
  await sign(mine.id);
  // TASK 02: encerrar a aula de entrega não liga ingresso a ninguém; quem não recebeu fica bloqueado só por isso.
  assert.equal(readLocal().tickets.length, 0, 'nada de entrega automática');
  assert.deepEqual(restrictionsOf(readLocal(), readLocal().enrollments.find(item => item.id === mine.id)).blocking.map(item => item.type), ['INGRESSOS_NAO_RECEBIDOS']);
  const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 1)]).toString('base64');
  await deliverTickets(mine.id, { signature: png, signer: mine.participant.name });
  assert.equal(restrictionsOf(readLocal(), readLocal().enrollments.find(item => item.id === mine.id)).regular, true, 'a entrega assinada desfaz o bloqueio');
  const tickets = readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id);
  assert.equal(tickets.length, group.details?.initialTickets ?? 10, 'entrega 10 ingressos para o compromisso de 7');
  assert.equal(readLocal().enrollments.find(item => item.id === mine.id).commitment ?? group.rules.quotaSize, group.rules.quotaSize);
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
  const issued = readLocal().audit.filter(item => item.action === 'Ingressos emitidos');
  assert.deepEqual(issued.map(({ actor, target, after }) => ({ actor, target, after })), [
    { actor: 'financeiro', target: String(order.id), after: '2 ingressos' }
  ]);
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
  const state = readLocal();
  assert.deepEqual(state.audit.filter(item => item.action === 'Conta cadastrada').map(item => item.target), [state.session]);
  await signOutLocal();
  const session = await signIn('111.444.777-35', 'segredo-ficticio');
  assert(!JSON.stringify(readLocal()).includes('segredo-ficticio'));
  assert.equal(await claimEnrollment(code), enrollment.id);
  assert.equal(ownEnrollment(readLocal(), enrollment.id).accountId, session.user.id);
  await assert.rejects(claimEnrollment(code), /inválido/);
});

test('auditoria registra a liberação e a revogação de um curso por pedido', async () => {
  values.clear();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const session = await register({ ...person, name: 'Pessoa Convidada', cpf: '11144477735', email: 'curso@example.test', password: 'segredo-ficticio' });
  const order = await createCartOrder([{ courseId: trialCourse.id, quantity: 1 }], uid());
  await simulatePayment(order.id, 'PIX', {});
  const data = readLocal();
  assert.equal(data.onlineAccess.filter(item => item.accountId === session.user.id).length, 1);
  const granted = data.audit.filter(item => item.action === 'Acesso ao curso liberado');
  assert.deepEqual(granted.map(({ actor, target }) => ({ actor, target })), [{ actor: 'aluno', target: String(order.id) }]);

  await setStaff('financeiro');
  await settleOrder(order.id, 'ESTORNADO', 'Estorno fictício');
  await settleOrder(order.id, 'ESTORNADO', 'Estorno fictício repetido');
  const refunded = readLocal();
  assert.equal(refunded.onlineAccess.filter(item => item.accountId === session.user.id).length, 0);
  const revoked = refunded.audit.filter(item => item.action === 'Acesso ao curso revogado');
  assert.deepEqual(revoked.map(({ actor, target }) => ({ actor, target })), [{ actor: 'financeiro', target: String(order.id) }]);
});

test('recuperação de senha manda o código só no e-mail, troca o código a cada pedido e permite entrar com a nova senha', async () => {
  values.clear();
  await register({ name: 'Rita Ficticia', email: 'rita@example.test', cpf: '390.533.447-05', phone: '48991112233', cep: '88000000', address: 'Rua A', number: '1', neighborhood: 'Centro', city: 'Florianópolis', state: 'SC', password: 'Antiga2026' });
  await signOutLocal();
  await requestRecovery('rita@example.test');
  const first = readLocal();
  const notice = first.notices.find(item => item.key.startsWith('senha:'));
  const code = first.recovery[0].code;
  assert.ok(notice && notice.email.to === 'rita@example.test' && notice.email.status === 'PENDENTE' && notice.central === false);
  assert.equal(notice.email.secret, code, 'o código vai no campo do envio');
  assert.ok(!notice.text.includes(code) && notice.text.includes(recoveryMarker), 'o texto gravado no histórico não tem o código');
  await requestRecovery('390.533.447-05');
  assert.equal(readLocal().notices.filter(item => item.key.startsWith('senha:')).length, 1, 'um pedido por minuto');
  await assert.rejects(resetPassword('REC-INVALIDO', 'Nova2026x'), /inválido/);
  await resetPassword(code, 'Nova2026x');
  assert.equal(readLocal().recovery.length, 0);
  await assert.rejects(signIn('rita@example.test', 'Antiga2026'));
  assert.ok(await signIn('rita@example.test', 'Nova2026x'));
});
