import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

// Regras de backend dos ingressos do curso: prazo das entregas novas, aviso da entrega, desfazer com a lista exibida,
// turmas do professor, auditoria e telefone dos avisos.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { deliverQuotas, dueDay } = require('../src/app/_shared/services/local/deadlines.ts');
const { answerMoreTickets, cancelQuotaDelivery, issueGroupQuotas, registerPaperQuota, requestMoreTickets } = require('../src/app/_shared/services/local/course.ts');
const { changeLesson, reconcileQuotas, registerAttendance, requestQuota, resolveIncident, settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const { deliverStudentTickets } = require('../src/app/_shared/services/local/pendencies.ts');
const { noticePhone } = require('../src/app/_shared/services/local/whatsappQueue.ts');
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
const at = n => `${day(n)}T23:00:00.000Z`;
const tickets = id => readLocal().tickets.filter(ticket => ticket.enrollmentId === id);
const live = id => tickets(id).filter(ticket => ticket.finance !== 'CANCELADO').map(ticket => ticket.code);
const quotaNotices = id => readLocal().notices.filter(item => item.key === `cota:${id}` || item.key.startsWith(`cota:${id}:`));
const forbidden = error => error.status === 403;
const conflict = error => error.status === 409;

// Turma 201 com 10 aulas a partir de amanhã (a última daqui a 64 dias), 3 ingressos por entrega.
test.beforeEach(async () => {
  values.clear();
  await updateLocal(data => {
    data.session = data.accounts[0].id;
    data.staff = { role: 'financeiro', expiresAt: Date.now() + 3600000 };
    const group = data.groups.find(item => item.id === 201);
    group.details = { initialTickets: 3, courtesyEvery: 10 };
    group.lessons.forEach((lesson, index) => Object.assign(lesson, { date: at(1 + index * 7), status: 'AGENDADA' }));
    data.enrollments = ['a', 'b'].map(id => ({
      id, groupId: 201, orderId: 1, accountId: id === 'a' ? data.session : undefined,
      participant: { ...data.accounts[0].profile, name: 'Aluno ' + id, cpf: id === 'a' ? data.accounts[0].profile.cpf : '11144477735' },
      status: 'ATIVA', terms: [], attendance: {}, joinedAt: new Date().toISOString(), quotaIssued: false
    }));
  });
});

const closeUntil = (lessons, position) => updateLocal(data => {
  const group = data.groups.find(item => item.id === 201);
  for (const lesson of group.lessons.slice(0, position)) lesson.status = 'ENCERRADA';
  reconcileQuotas(data);
});

test('entrega nova sem prazo escolhido ganha a data da última aula; prazo escolhido prevalece; sem data futura fica sem prazo', async () => {
  await closeUntil(readLocal().groups, 4);
  const auto = readLocal().enrollments.find(item => item.id === 'a');
  assert.equal(tickets('a').length, 3);
  assert.equal(dueDay(auto.quotaPlan), day(64));
  assert.deepEqual(auto.quotaPlan.reminders, [3, 1, 0]);
  assert.equal(auto.quotaPlan.quantity, 3);
  assert.equal(auto.quotaPlan.by, 'sistema');
  assert.ok(readLocal().notices.some(item => item.key.startsWith('cota-prazo:a:')), 'lembretes agendados');
  assert.match(readLocal().audit.find(item => item.action === 'Ingressos entregues ao aluno' && item.target === 'a').after, /prazo \d{2}\/\d{2}\/\d{4}/);

  // Prazo escolhido no modal prevalece sobre o padrão.
  await cancelQuotaDelivery('b', 'CANCELADO', 'Refazer com prazo', live('b'));
  await deliverQuotas(201, ['b'], { dueDate: day(10), reminders: [], alertStudent: false, alertTeam: false, quantity: 2, price: 25 });
  assert.equal(dueDay(readLocal().enrollments.find(item => item.id === 'b').quotaPlan), day(10));

  // Última aula já passou: a entrega nova fica sem prazo (e o registro existente não muda).
  const before = readLocal().enrollments.find(item => item.id === 'a').quotaPlan;
  await updateLocal(data => {
    data.groups.find(item => item.id === 201).lessons.forEach((lesson, index) => { lesson.date = at(-30 + index); });
    data.enrollments.push({ ...data.enrollments[1], id: 'c', quotaIssued: false, quotaPlan: undefined, quotaCanceled: undefined });
  });
  await issueGroupQuotas(201);
  assert.equal(tickets('c').length, 3);
  assert.equal(readLocal().enrollments.find(item => item.id === 'c').quotaPlan, undefined);
  assert.deepEqual(readLocal().enrollments.find(item => item.id === 'a').quotaPlan, before);
  assert.match(readLocal().audit.find(item => item.action === 'Ingressos entregues ao aluno' && item.target === 'c').after, /sem prazo/);
});

test('ficha do aluno e papel como primeira entrega também recebem prazo, aviso e auditoria; papel adicional não', async () => {
  await updateLocal(data => { data.staff.role = 'admin'; data.groups.find(item => item.id === 201).lessons[0].status = 'ABERTA'; });
  const lesson = readLocal().groups.find(item => item.id === 201).lessons[0].id;
  const result = await deliverStudentTickets('a', lesson, true);
  assert.equal(result.count, 3);
  assert.ok(result.prazo);
  const a = readLocal().enrollments.find(item => item.id === 'a');
  assert.equal(dueDay(a.quotaPlan), day(64));
  assert.match(readLocal().audit.find(item => item.action === 'Ingressos entregues ao aluno' && item.target === 'a').after, /3 ingressos .*prazo .*1ª aula, com presença/);

  await registerPaperQuota('b', '011-012', 20);
  const b = readLocal().enrollments.find(item => item.id === 'b');
  assert.equal(b.quotaPlan.quantity, 2);
  assert.equal(b.quotaPlan.price, 20);
  assert.equal(quotaNotices('b').length, 1);
  await registerPaperQuota('b', '013', 20);
  assert.equal(quotaNotices('b').length, 1, 'papel adicional não gera novo aviso de entrega');
  assert.deepEqual(readLocal().enrollments.find(item => item.id === 'b').quotaPlan, b.quotaPlan);
});

test('desfazer exige a lista exibida, cancela o aviso e a nova entrega avisa de novo sem duplicar', async () => {
  await closeUntil(null, 4);
  const shown = live('a');
  await assert.rejects(cancelQuotaDelivery('a', 'CANCELADO', 'Entrega errada'), error => error.status === 400);
  await assert.rejects(cancelQuotaDelivery('a', 'CANCELADO', 'Entrega errada', shown.slice(1)), conflict);
  await assert.rejects(cancelQuotaDelivery('a', 'CANCELADO', 'Entrega errada', [...shown, shown[0]]), conflict);
  assert.equal(tickets('a').filter(ticket => ticket.finance === 'CANCELADO').length, 0, 'nada muda com a lista desatualizada');
  assert.equal(await cancelQuotaDelivery('a', 'CANCELADO', 'Entrega errada', shown), 3);
  assert.ok(quotaNotices('a').every(item => item.status === 'CANCELADA'));
  await assert.rejects(cancelQuotaDelivery('a', 'CANCELADO', 'Entrega errada', []), conflict, 'repetir não desfaz de novo');

  await deliverQuotas(201, ['a'], { dueDate: day(15), reminders: [], alertStudent: false, alertTeam: false, quantity: 2, price: 30, expectedNewIds: ['a'] });
  await assert.rejects(deliverQuotas(201, ['a'], { dueDate: day(15), reminders: [], alertStudent: false, alertTeam: false, quantity: 2, price: 30, expectedNewIds: ['a'] }), conflict);
  const notices = quotaNotices('a');
  assert.deepEqual(notices.map(item => [item.key, item.status]).sort(), [['cota:a', 'CANCELADA'], ['cota:a:2', 'AGENDADA']]);
});

test('aviso da entrega não manda consultar a central quando a turma não mostra os ingressos ao aluno', async () => {
  await updateLocal(data => {
    const group = data.groups.find(item => item.id === 201);
    group.rules.studentTicketsEnabled = false;
    group.lessons.forEach((lesson, index) => { lesson.date = at(-30 + index); });
  });
  await closeUntil(null, 4);
  const notice = quotaNotices('a')[0];
  assert.ok(notice);
  assert.doesNotMatch(notice.text, /central/i);
});

test('professor só opera as aulas e as entregas das suas turmas', async () => {
  await updateLocal(data => {
    data.staffUsers = [{ id: 'prof', name: 'Professor de teste', email: 'prof@example.com', profileId: 'professor', active: true, groupIds: [202], password: { salt: '', digest: '' }, createdAt: new Date().toISOString() }];
    data.staff = { role: 'professor', userId: 'prof', expiresAt: Date.now() + 3600000 };
    data.groups.find(item => item.id === 201).lessons[0].status = 'ABERTA';
  });
  const lesson = readLocal().groups.find(item => item.id === 201).lessons[0].id;
  await assert.rejects(changeLesson(201, lesson, 'encerrar'), forbidden);
  await assert.rejects(registerAttendance(201, lesson, 'a', 'PRESENTE', 'Chamada manual'), forbidden);
  await assert.rejects(deliverStudentTickets('a', lesson, true), forbidden);
  assert.equal(readLocal().groups.find(item => item.id === 201).lessons[0].status, 'ABERTA');
  assert.equal(tickets('a').length, 0);
  await updateLocal(data => { data.staffUsers[0].groupIds = [201]; });
  assert.equal(await registerAttendance(201, lesson, 'a', 'PRESENTE', 'Chamada manual'), true);
});

test('entrega automática sem vagas registra uma única auditoria por matrícula', async () => {
  await updateLocal(data => { data.events.find(item => item.id === 100).capacity = 4; });
  await closeUntil(null, 4);
  await updateLocal(data => reconcileQuotas(data));
  const waiting = readLocal().audit.filter(item => item.action === 'Entrega automática aguardando vagas');
  assert.deepEqual(waiting.map(item => item.target), ['b']);
  assert.equal(tickets('b').length, 0);
});

test('auditoria da solicitação traz conta, quantidade e total; baixa manual aceita só texto', async () => {
  await closeUntil(null, 4);
  const codes = live('a').slice(0, 2);
  await requestQuota('a', codes);
  const entry = readLocal().audit.find(item => item.action === 'Baixa solicitada');
  assert.match(entry.after, new RegExp(`NOVA · 2 ingresso\\(s\\) · 60 · conta ${readLocal().session}`));
  await assert.rejects(settleQuotaManually('a', [live('a')[2]], 123), /Informe a forma de pagamento/);
  assert.equal(await settleQuotaManually('a', [live('a')[2]], ' PIX 123 '), 1);
  assert.equal(readLocal().audit.find(item => item.action === 'Baixa manual').reason, 'PIX 123');
});

test('aviso de matrícula usa só o telefone do aluno, nunca o do comprador do pedido', () => {
  const data = readLocal();
  data.accounts = [{ id: 'comprador', profile: { phone: '51999990000', cpf: '52998224725' } }];
  data.orders = [{ id: 9, accountId: 'comprador', participants: [{ phone: '51988887777', cpf: '52998224725' }, { phone: '51977776666', cpf: '11144477735' }] }];
  data.enrollments = [{ id: 'par', orderId: 9, participant: { name: 'Par', phone: '' } }];
  assert.equal(noticePhone(data, { key: 'cota:par', enrollmentId: 'par', orderId: 9 }), '');
  assert.match(noticePhone(data, { key: 'pedido:9', orderId: 9 }), /51999990000$/);
  data.accounts[0].profile.phone = '';
  assert.match(noticePhone(data, { key: 'pedido:9', orderId: 9 }), /51988887777$/, 'participante com o CPF do comprador');
});

test('abrir a aula da entrega libera os ingressos de quem tem o mínimo de presenças', async () => {
  await updateLocal(data => {
    data.staff.role = 'admin';
    const group = data.groups.find(item => item.id === 201);
    group.rules.minimumAttendances = 1;
    for (const lesson of group.lessons.slice(0, 3)) lesson.status = 'ENCERRADA';
    data.enrollments[0].attendance[group.lessons[0].id] = { state: 'PRESENTE' };
  });
  const group = readLocal().groups.find(item => item.id === 201);
  await changeLesson(201, group.lessons[3].id, 'abrir');
  assert.equal(tickets('a').length, 3);
  assert.equal(tickets('b').length, 0, 'sem o mínimo de presenças');
});

test('pedido de mais ingressos vira ocorrência e a resposta da equipe entrega ou recusa uma única vez', async () => {
  await closeUntil(null, 4);
  await assert.rejects(requestMoreTickets('b', 2), error => error.status === 404, 'só a própria matrícula');
  await assert.rejects(requestMoreTickets('a', 0), /1 a 30/);
  const { incidentId } = await requestMoreTickets('a', 2, 'Para a família');
  await assert.rejects(requestMoreTickets('a', 1), conflict, 'um pedido aberto por matrícula');
  const issue = readLocal().incidents.find(item => item.id === incidentId);
  assert.deepEqual([issue.kind, issue.quantity, issue.message, issue.decision], ['PEDIDO_INGRESSOS', 2, 'Para a família', undefined]);
  await updateLocal(data => { data.staff.role = 'admin'; });
  await assert.rejects(resolveIncident(incidentId, 'ARQUIVADA', 'Arquivar'), conflict, 'só fecha com a resposta');
  assert.equal(await answerMoreTickets(incidentId, true), 2);
  await assert.rejects(answerMoreTickets(incidentId, true), conflict);
  const answered = readLocal().incidents.find(item => item.id === incidentId);
  assert.equal(answered.decision, 'ENCAMINHADA');
  assert.ok(answered.answeredAt && answered.answeredBy);
  assert.equal(tickets('a').filter(item => item.kind === 'EXTRA').length, 2);
  assert.ok(readLocal().notices.some(item => item.key === `adicionais:${incidentId}` && /atendido/.test(item.title)));

  const second = await requestMoreTickets('a', 5);
  await assert.rejects(answerMoreTickets(second.incidentId, false), /motivo/);
  assert.equal(await answerMoreTickets(second.incidentId, false, 'Baile quase lotado'), 0);
  assert.equal(readLocal().incidents.find(item => item.id === second.incidentId).decision, 'ARQUIVADA');
  assert.equal(tickets('a').filter(item => item.kind === 'EXTRA').length, 2);
  assert.match(readLocal().notices.find(item => item.key === `adicionais:${second.incidentId}`).text, /Baile quase lotado/);
});

test('pedido de mais ingressos exige entrega feita, turma habilitada e financeiro para responder', async () => {
  await assert.rejects(requestMoreTickets('a', 1), conflict, 'antes da entrega');
  await closeUntil(null, 4);
  await updateLocal(data => { data.groups.find(item => item.id === 201).rules.studentTicketsEnabled = false; });
  await assert.rejects(requestMoreTickets('a', 1), error => error.status === 403);
  await updateLocal(data => { data.groups.find(item => item.id === 201).rules.studentTicketsEnabled = true; });
  const { incidentId } = await requestMoreTickets('a', 1);
  await updateLocal(data => { data.staff.role = 'professor'; });
  await assert.rejects(answerMoreTickets(incidentId, true), forbidden);
});
