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
const { accessProfiles, changeLesson, registerAttendance } = require('../src/app/_shared/services/local/workflow.ts');
const { absenceRun, issueBadges, openPendency, reactivate, regularize, releaseStudent, releaseStudents, restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { situationOf } = require('../src/app/_shared/services/local/adminPeople.ts');
const { saveBadgeReminder, resolveBadgeReminder } = require('../src/app/_shared/services/local/badgeReminders.ts');
const { scopeState } = require('../src/app/_shared/services/server/db/scope.ts');
const { guardCommand } = require('../src/app/_shared/services/server/access.ts');
const { deliverTickets, grantException, legacyAbsenceBlocks, reviewAbsenceBlocks } = require('../src/app/_shared/services/local/courseRules.ts');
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
const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 1)]).toString('base64');
// Bloqueio antigo por faltas seguidas, como ficou gravado antes da TASK 02.
const legacyBlock = id => updateLocal(data => { const at = new Date().toISOString(); data.enrollments.find(item => item.id === id).pendencies = [{ id: 'faltas-antigas', type: 'FALTAS_CONSECUTIVAS', description: '2 faltas seguidas', level: 'SUSPENSAO', openedAt: at, origin: 'AUTOMATICA', openedBy: 'sistema', status: 'ABERTA', lessons: [data.groups.find(group => group.id === 201).lessons[1].id], history: [] }]; });
async function lesson(group, index, mark) {
  await setStaff('professor');
  const target = group.lessons[index];
  await changeLesson(group.id, target.id, 'abrir');
  if (mark) await registerAttendance(group.id, target.id, mark.id, mark.state, 'Chamada do teste');
  await changeLesson(group.id, target.id, 'encerrar');
}

test('nova inscrição sem termo fica PENDENTE para o aluno; a equipe imprime o crachá mesmo assim (padrão da turma)', async () => {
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
  const [badge] = await issueBadges([id]);
  assert.equal(badge.qr, enrollmentOf(id).qr, 'pendência do aluno não barra a equipe');
  assert.equal(enrollmentOf(id).badges.length, 1);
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

test('matriz de bloqueio: faltas nas aulas 1 a 3 não bloqueiam; a 4ª aula aberta não bloqueia; encerrada sem entrega bloqueia só a inscrição', async () => {
  const { id, group } = await student();
  await lesson(group, 0);
  await lesson(group, 1);
  await lesson(group, 2);
  assert.equal(info(id).status, 'ATIVO', 'três faltas não bloqueiam mais');
  assert.equal(enrollmentOf(id).pendencies?.some(item => item.type === 'FALTAS_CONSECUTIVAS') ?? false, false);
  await setStaff('professor');
  const fourth = group.lessons[3];
  await changeLesson(group.id, fourth.id, 'abrir');
  assert.equal(info(id).status, 'ATIVO', 'aula de entrega em andamento: sem bloqueio antecipado');
  assert.equal(await registerAttendance(group.id, fourth.id, enrollmentOf(id).qr, 'PRESENTE'), true);
  await changeLesson(group.id, fourth.id, 'encerrar');
  const state = info(id);
  assert.equal(state.status, 'BLOQUEADO', 'presente sem receber: bloqueio por ingressos não recebidos');
  assert.deepEqual(state.blocking.map(item => item.type), ['INGRESSOS_NAO_RECEBIDOS']);
  assert.match(state.blocking[0].description, /presente, sem a entrega/);
  assert.equal(state.suspended, false, 'o bloqueio é da inscrição: não fecha compras nem a Área do Aluno');
  assert.equal(state.blocked, true);
  assert.ok(readLocal().notices.some(item => item.key === `boas-vindas:bloqueio:${id}:entrega:${fourth.id}`), 'avisa pelo WhatsApp');
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === id).length, 0, 'a presença não confirma a entrega');
  const [badge] = await issueBadges([id]);
  assert.equal(badge.enrollmentId, id, 'a equipe identifica e imprime o crachá do aluno bloqueado');
  const person = normalizeParticipant({ ...readLocal().accounts[0].profile, name: 'Outra Pessoa da Família', cpf: '39053344705' });
  assert.ok(await createEnrollmentOrder(201, [person], 30, uid()), 'pagamentos e inscrições seguem permitidos');
  await setStaff('professor');
  await assert.rejects(reactivate(id, 'Tentando reativar sem entregar', []), /entrega assinada/);
  await changeLesson(group.id, group.lessons[4].id, 'abrir');
  const result = await deliverTickets(id, { lessonId: group.lessons[4].id, markPresent: true, signature: png });
  assert.equal(result.count, group.details?.initialTickets ?? 10);
  assert.equal(info(id).status, 'ATIVO', 'a entrega regularizada remove o bloqueio');
  assert.equal(enrollmentOf(id).pendencies.find(item => item.type === 'INGRESSOS_NAO_RECEBIDOS').status, 'RESOLVIDA');
  await changeLesson(group.id, group.lessons[4].id, 'encerrar');
  await lesson(group, 5);
  assert.equal(info(id).status, 'ATIVO', 'falta depois de receber não bloqueia');
});

test('ausente na aula de entrega: bloqueia depois do encerramento; autorização de entrega adiada é respeitada', async () => {
  const { id, group } = await student();
  for (const index of [0, 1, 2]) await lesson(group, index, { id, state: 'PRESENTE' });
  await lesson(group, 3);
  assert.match(info(id).blocking[0].description, /ausente/);
  await setStaff('admin');
  await assert.rejects(grantException(id, 'ENTREGA_PENDENTE', 'curto'), /justificativa/);
  await grantException(id, 'ENTREGA_PENDENTE', 'Acabaram os ingressos do bloco na aula 4', new Date(Date.now() + 7 * 86_400_000).toISOString());
  assert.equal(info(id).status, 'ATIVO', 'exceção administrativa válida: sem bloqueio');
  assert.equal(enrollmentOf(id).terms.length, 1, 'a autorização não mexe no termo');
  await setStaff('professor');
  await assert.rejects(grantException(id, 'CRACHA', 'Professor tentando autorizar sozinho'), /acesso a esta operação|administração/);
});

test('não contam: aulas antes do ingresso, abertas sem encerrar e faltas justificadas', async () => {
  const { id, group } = await student();
  const enrollment = enrollmentOf(id);
  const fake = { ...group, lessons: group.lessons.map((lesson, index) => ({ ...lesson, status: index < 4 ? 'ENCERRADA' : index === 4 ? 'ABERTA' : 'AGENDADA', closedAt: new Date(Date.now() + index * 1000).toISOString() })) };
  const marks = { [group.lessons[1].id]: { state: 'FALTA' }, [group.lessons[2].id]: { state: 'JUSTIFICADA' }, [group.lessons[3].id]: { state: 'FALTA' }, [group.lessons[4].id]: { state: 'FALTA' } };
  assert.deepEqual(absenceRun(fake, { ...enrollment, attendance: marks }), [group.lessons[3].id], 'justificada quebra a sequência; a aula aberta não conta');
  assert.deepEqual(absenceRun(fake, { ...enrollment, attendance: { [group.lessons[3].id]: { state: 'FALTA' } } }), [group.lessons[3].id], 'antes do ingresso não há registro');
});

test('bloqueios antigos por faltas: prévia, reavaliação só dos escolhidos e justificativa; os demais ficam', async () => {
  const { id } = await student({ signed: false });
  await legacyBlock(id);
  await setStaff('professor');
  const blockId = await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Bloqueio administrativo paralelo' });
  const preview = legacyAbsenceBlocks(readLocal());
  assert.equal(preview.length, 1);
  assert.deepEqual(preview[0].others, ['Bloqueio administrativo']);
  await setStaff('admin');
  await assert.rejects(reviewAbsenceBlocks(['faltas-antigas'], 'curto'), /justificativa/);
  assert.equal(await reviewAbsenceBlocks(['faltas-antigas'], 'Regra de faltas seguidas eliminada na TASK 02'), 1);
  assert.equal(enrollmentOf(id).pendencies.find(item => item.id === 'faltas-antigas').status, 'RESOLVIDA');
  assert.equal(info(id).status, 'BLOQUEADO', 'o bloqueio administrativo continua');
  assert.ok(info(id).pendencies.some(item => item.id === blockId));
  assert.equal(legacyAbsenceBlocks(readLocal()).length, 0);
  await assert.rejects(reviewAbsenceBlocks(['faltas-antigas'], 'Repetindo a reavaliação de novo'), /ainda abertos/);
  await setStaff('professor');
  const term = info(id).pendencies.find(item => item.type === 'TERMO_NAO_ASSINADO');
  await assert.rejects(regularize(id, term.id, 'RESOLVER', 'Disse que vai assinar depois'), /sai sozinha/, 'termo não sai por justificativa');
  await assert.rejects(reactivate(id, 'ok', [blockId]), /justificativa/);
  await assert.rejects(reactivate(id, 'Conversamos e está tudo certo agora', []), /Confirme/);
  const result = await reactivate(id, 'Conversamos e está tudo certo agora', [blockId]);
  assert.equal(result.status, 'PENDENTE', 'o termo pendente segue segurando o aluno');
  assert.deepEqual(result.remaining, ['Termo não assinado']);
  assert.ok(readLocal().notices.some(item => item.key.startsWith(`boas-vindas:reativacao:${id}:`)), 'avisa a reativação pelo WhatsApp');
  assert.ok(readLocal().audit.some(item => item.action === 'Bloqueio por faltas reavaliado' && item.target === id && item.reason));
});

test('bloqueio administrativo: o professor também aplica e resolve, sem depender da coordenação', async () => {
  const { id } = await student();
  await setStaff('professor');
  const blockId = await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Conduta em aula, aguardando conversa' });
  assert.equal(info(id).status, 'BLOQUEADO');
  await reactivate(id, 'Conversamos e está tudo certo agora', [blockId]);
  assert.equal(info(id).status, 'ATIVO');
});

test('LIBERAR ALUNO: o professor tira suspensão e restrições de termo e pagamento de uma vez; o aluno suspenso não compra nem se inscreve', async () => {
  const { id } = await student({ signed: false });
  await setStaff('professor');
  await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Conduta em aula, aguardando conversa' });
  assert.equal(info(id).status, 'BLOQUEADO');
  const person = normalizeParticipant({ ...readLocal().accounts[0].profile, name: 'Outra Pessoa da Família', cpf: '39053344705' });
  await assert.rejects(createEnrollmentOrder(201, [person], 30, uid()), error => error.code === 'ALUNO_BLOQUEADO', 'suspenso não se inscreve em outra turma');
  await setStaff('professor');
  await assert.rejects(releaseStudent(id, 'ok'), /motivo/);
  const result = await releaseStudent(id, 'Professor liberou o aluno em aula');
  assert.equal(result.status, 'ATIVO');
  const state = info(id);
  assert.equal(state.regular, true, 'termo pendente não restringe mais');
  assert.ok(state.pendencies.some(item => item.type === 'TERMO_NAO_ASSINADO' && item.level === 'INFORMATIVA'), 'o termo continua visível');
  assert.ok(readLocal().audit.some(item => item.action === 'Aluno reativado' && item.target === id && /liberou/.test(item.reason)));
  assert.ok(await createEnrollmentOrder(201, [person], 30, uid()), 'liberado, volta a se inscrever');
});

test('pagamento da inscrição pendente bloqueia; a confirmação resolve só a pendência financeira', async () => {
  const { id } = await student();
  await updateLocal(data => { const enrollment = data.enrollments.find(item => item.id === id); data.orders.find(item => item.id === enrollment.orderId).status = 'PENDENTE'; });
  assert.equal(info(id).status, 'PENDENTE');
  assert.ok(info(id).reasons.includes('Pagamento da inscrição pendente'));
  await setStaff('professor');
  const blockId = await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Bloqueio paralelo do teste' });
  await updateLocal(data => { const enrollment = data.enrollments.find(item => item.id === id); data.orders.find(item => item.id === enrollment.orderId).status = 'PAGO'; });
  const pay = enrollmentOf(id).pendencies.find(item => item.type === 'PAGAMENTO_INSCRICAO_PENDENTE');
  assert.equal(pay.status, 'RESOLVIDA');
  assert.equal(info(id).status, 'BLOQUEADO', 'o pagamento não remove o bloqueio administrativo');
  assert.ok(info(id).pendencies.some(item => item.id === blockId));
});

test('entrega individual: termo pendente segura (salvo autorização), assinatura obrigatória, presença junto e sem entrega dupla', async () => {
  const { id, group } = await student({ signed: false });
  for (const index of [0, 1, 2, 3]) await lesson(group, index, { id, state: 'PRESENTE' });
  assert.equal(enrollmentOf(id).quotaIssued, false, 'nada sai sozinho na 4ª aula');
  await setStaff('professor');
  const fifth = group.lessons[4];
  await assert.rejects(deliverTickets(id, { lessonId: fifth.id, markPresent: true, signature: png }), /aberta ou encerrada|termo/);
  await changeLesson(group.id, fifth.id, 'abrir');
  await assert.rejects(deliverTickets(id, { lessonId: fifth.id, markPresent: true, signature: png }), error => error.code === 'TERMO_PENDENTE');
  await setStaff('admin');
  await grantException(id, 'ENTREGA_INGRESSOS', 'Termo será assinado na próxima aula, combinado com a coordenação');
  await setStaff('professor');
  await assert.rejects(deliverTickets(id, { lessonId: fifth.id, markPresent: true, signature: 'data:image/png;base64,AAAA' }), /assinatura/);
  const result = await deliverTickets(id, { lessonId: fifth.id, markPresent: true, signature: png, signer: 'Responsável do aluno' });
  assert.equal(result.count, group.details?.initialTickets ?? 10);
  const enrollment = enrollmentOf(id);
  assert.equal(enrollment.quotaIssued, true);
  assert.equal(enrollment.attendance[fifth.id].state, 'PRESENTE', 'presença registrada na aula da entrega');
  assert.equal(enrollment.quotaLesson.number, 5);
  assert.equal(enrollment.ticketReceipts.at(-1).codes.length, result.count, 'recibo assinado com os códigos entregues');
  assert.equal(enrollment.ticketReceipts.at(-1).signer, 'Responsável do aluno');
  assert.ok(enrollment.exceptions[0].usedAt, 'autorização de uma operação fica consumida');
  assert.equal(enrollment.terms.length, 0, 'a autorização não dá o termo como assinado');
  const event = readLocal().events.find(item => item.id === group.rules.eventId);
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(event.date));
  assert.equal(enrollment.quotaPlan.dueAt, new Date(`${day}T17:00:00-03:00`).toISOString(), 'prazo de acerto: dia do baile, 17h de Brasília');
  const outcomes = await Promise.allSettled([deliverTickets(id, { signature: png }), deliverTickets(id, { signature: png })]);
  assert.equal(outcomes.filter(item => item.status === 'fulfilled').length, 0, 'entrega dupla recusada, inclusive simultânea');
  const codes = readLocal().tickets.filter(item => item.enrollmentId === id).map(item => item.code);
  assert.equal(new Set(codes).size, codes.length);
});

test('reativar vários de uma vez: todos os bloqueados selecionados voltam a ficar ativos', async () => {
  const { id } = await student();
  await setStaff('professor');
  await openPendency(id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Bloqueio do teste em lote' });
  assert.equal(info(id).status, 'BLOQUEADO');
  await assert.rejects(releaseStudents([], 'Reativação em lote'), /Selecione/);
  assert.equal(await releaseStudents([id], 'Reativação em lote da turma'), 1);
  assert.equal(info(id).status, 'ATIVO');
});

test('lembrete de crachá é manual, persiste após imprimir e só a resolução remove o aviso', async () => {
  const { id } = await student();
  await setStaff('admin');
  await updateLocal(data => { data.staff.name = 'Admin Teste'; });
  const original = enrollmentOf(id);
  const status = info(id).status;
  const reminder = await saveBadgeReminder(id, { reason: 'CORRECAO', note: '  Corrigir o sobrenome  ' });
  assert.equal(enrollmentOf(id).badgeReminder.note, 'Corrigir o sobrenome');
  assert.ok(reminder.at);
  assert.equal(reminder.by, readLocal().staff.name);
  assert.equal(info(id).status, status, 'não cria restrição para o aluno');
  assert.equal(enrollmentOf(id).qr, original.qr);
  assert.deepEqual(enrollmentOf(id).participant, original.participant, 'não muda os dados do beneficiário');
  assert.equal(enrollmentOf(id).accountId, original.accountId, 'não muda o comprador/vínculo');
  await issueBadges([id]);
  assert.deepEqual(enrollmentOf(id).badgeReminder, reminder, 'imprimir não resolve automaticamente');
  const auditCount = readLocal().audit.length;
  await saveBadgeReminder(id, { reason: 'CORRECAO', note: 'Corrigir o sobrenome' });
  assert.equal(readLocal().audit.length, auditCount, 'reenvio idêntico não duplica o histórico');
  await saveBadgeReminder(id, { reason: 'REIMPRESSAO' });
  assert.equal(enrollmentOf(id).badgeReminder.reason, 'REIMPRESSAO');
  assert.equal(enrollmentOf(id).badgeReminder.note, '');
  await resolveBadgeReminder(id);
  assert.equal(enrollmentOf(id).badgeReminder, undefined);
  const resolved = readLocal().audit.find(item => item.action === 'Lembrete de crachá resolvido' && item.target === id);
  assert.equal(JSON.parse(resolved.before).reason, 'REIMPRESSAO');
  assert.equal(resolved.by, readLocal().staff.name);
  const resolvedCount = readLocal().audit.length;
  await resolveBadgeReminder(id);
  assert.equal(readLocal().audit.length, resolvedCount);
});

test('lembrete de crachá valida motivo, tamanho, inscrição e turmas autorizadas', async () => {
  const { id } = await student();
  await setStaff('admin');
  await assert.rejects(saveBadgeReminder(id, null), /Escolha correção/);
  await assert.rejects(saveBadgeReminder(id, { reason: 'OUTRO' }), /Escolha correção/);
  await assert.rejects(saveBadgeReminder(id, { reason: 'CORRECAO', note: 123 }), /texto/);
  await assert.rejects(saveBadgeReminder(id, { reason: 'CORRECAO', note: 'a'.repeat(501) }), /500 caracteres/);
  await assert.rejects(saveBadgeReminder('inexistente', { reason: 'CORRECAO' }), error => error.status === 404);
  await assert.rejects(resolveBadgeReminder('inexistente'), error => error.status === 404);
  await saveBadgeReminder(id, { reason: 'CORRECAO', note: 'a'.repeat(500) });
  await updateLocal(data => {
    data.staff.userId = 'admin-lembrete';
    data.staffUsers = [{ id: 'admin-lembrete', active: true, profileId: 'admin', name: 'Admin Teste', groupIds: [999] }];
  });
  await assert.rejects(saveBadgeReminder(id, { reason: 'REIMPRESSAO' }), /responsabilidade/);
  await assert.rejects(resolveBadgeReminder(id), /responsabilidade/);
  assert.equal(enrollmentOf(id).badgeReminder.reason, 'CORRECAO');
  await updateLocal(data => {
    data.staffUsers.find(user => user.id === data.staff.userId).groupIds = [];
    data.enrollments.find(item => item.id === id).status = 'CANCELADA';
  });
  await assert.rejects(saveBadgeReminder(id, { reason: 'CORRECAO' }), /inscrição ativa/);
  await resolveBadgeReminder(id);
});

test('lembrete de crachá exige gestão de alunos e acesso ao menu; nota interna nunca sai para o cliente', async () => {
  const { id } = await student();
  await setStaff('admin');
  await saveBadgeReminder(id, { reason: 'REIMPRESSAO', note: 'Nota interna da equipe' });
  const staffData = readLocal();
  guardCommand('crachas/salvar-lembrete', staffData);
  assert.ok(scopeState(staffData).enrollments.find(item => item.id === id).badgeReminder);
  const customerData = { ...staffData, staff: null, session: enrollmentOf(id).accountId };
  assert.equal(scopeState(customerData).enrollments.find(item => item.id === id).badgeReminder, undefined);
  assert.equal(scopeState({ ...customerData, session: null }).enrollments.find(item => item.id === id).badgeReminder, undefined);
  assert.throws(() => guardCommand('crachas/salvar-lembrete', customerData), error => error.status === 403);
  assert.throws(() => guardCommand('crachas/resolver-lembrete', { ...customerData, session: null }), error => error.status === 401);
  const restricted = structuredClone(staffData);
  restricted.accessProfiles = accessProfiles(restricted);
  restricted.accessProfiles.find(profile => profile.id === 'admin').sections = ['alunos'];
  assert.throws(() => guardCommand('crachas/salvar-lembrete', restricted), error => error.status === 403);
  assert.throws(() => guardCommand('crachas/resolver-lembrete', restricted), error => error.status === 403);
  for (const role of ['professor', 'financeiro']) {
    await setStaff(role);
    await assert.rejects(saveBadgeReminder(id, { reason: 'CORRECAO' }), /acesso a esta operação/);
    await assert.rejects(resolveBadgeReminder(id), /acesso a esta operação/);
  }
  await updateLocal(data => { data.staff = null; });
  await assert.rejects(saveBadgeReminder(id, { reason: 'CORRECAO' }), /acesso a esta operação/);
  await assert.rejects(resolveBadgeReminder(id), /acesso a esta operação/);
  assert.equal(enrollmentOf(id).badgeReminder.reason, 'REIMPRESSAO');
});

test('formado automático quando todas as aulas da turma são encerradas; a situação escolhida pela equipe prevalece', () => {
  const enrollment = { status: 'ATIVA', attendance: { a1: { state: 'PRESENTE' } } };
  const lessons = status => [{ id: 'a1', status: 'ENCERRADA' }, { id: 'a2', status }];
  assert.equal(situationOf(enrollment, { lessons: lessons('ABERTA') }), 'ATIVO');
  assert.equal(situationOf(enrollment, { lessons: lessons('ENCERRADA') }), 'FORMADO');
  assert.equal(situationOf({ ...enrollment, situation: 'DESISTENTE' }, { lessons: lessons('ENCERRADA') }), 'DESISTENTE');
  assert.equal(situationOf({ ...enrollment, status: 'CANCELADA' }, { lessons: lessons('ENCERRADA') }), 'DESISTENTE');
  assert.equal(situationOf(enrollment, { lessons: [] }), 'ATIVO');
});
