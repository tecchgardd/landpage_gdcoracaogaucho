import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// TASK 03 (RN12 a RN15): condições, automações sem envio retroativo, revalidação na hora do envio, disparos com
// prévia confirmada, pausa e cancelamento, atendimento (assumir em dobro), confirmações do WhatsApp só para frente,
// leitura do webhook (mídia, status, conexão) e o que a Minha Conta enxerga. Nada é enviado de verdade.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { noticeVisible } = require('../src/app/_shared/services/local/deadlines.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { receiveInbound, assumeConversation, applyMessageStatus, resendWhatsapp, resendEmail } = require('../src/app/_shared/services/local/inbox.ts');
const { excludeQueuedMessages, removableMessage, queuedMessage } = require('../src/app/_shared/services/local/messageQueue.ts');
const { claimWhatsapp } = require('../src/app/_shared/services/local/whatsappQueue.ts');
const { checkCondition, cleanConditions, canMessage, defaultMessagePermissions } = require('../src/app/_shared/services/local/messaging.ts');
const { checkTemplate, saveAutomation, setAutomationStatus, sweepAutomations } = require('../src/app/_shared/services/local/automations.ts');
const { campaignRecipients, saveCampaign, confirmCampaign, pauseCampaign, cancelCampaign } = require('../src/app/_shared/services/local/campaigns.ts');
const { emitDomainEvent } = require('../src/app/_shared/services/local/domainEvents.ts');
const { evolutionConfig, evolutionMessages, evolutionStatusUpdates, evolutionConnectionUpdate } = require('../src/app/_shared/services/server/evolution.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const commNotices = source => readLocal().notices.filter(item => item.source === source);
// Horário autorizado o dia inteiro (a janela do relógio não deve decidir o resultado dos testes).
const mine = (jobs, prefix) => jobs.filter(job => job.key.startsWith(prefix));
const allDay = data => { data.commSettings = { ...data.commSettings, hours: { start: '00:01', end: '00:00' } }; };

// Duas inscrições pagas na turma 201, com a equipe (administração) no painel.
async function enrolled() {
  values.clear();
  await enterDemo();
  const person = { ...normalizeParticipant(readLocal().accounts[0].profile), partner: '', sponsorOne: '', sponsorTwo: '' };
  const partner = { ...person, name: 'Bruna Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48988887777', partner: 'Fulano de Tal', sponsorOne: 'Padrinho Um', sponsorTwo: 'Madrinha Dois' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('admin');
  await settleOrder(order, 'PAGO', 'Teste da comunicação');
  await updateLocal(allDay);
  const [a, b] = readLocal().enrollments;
  return { order, a, b };
}

const automationInput = (extra = {}) => ({ name: 'Boas-vindas do curso', reason: 'Acolher o aluno', event: 'inscricao.confirmada', channels: ['WHATSAPP', 'CENTRAL'],
  conditions: { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }] }, timing: { mode: 'IMEDIATO' }, title: 'Bem-vindo', text: 'Olá, {primeiro_nome}! Sua turma: {turma}.', ...extra });

test('exclusão da fila: lote atômico, histórico preservado, idempotência e nenhum reenvio cancelado', async () => {
  const { a } = await enrolled();
  const make = (key, patch = {}) => ({ key, enrollmentId: a.id, title: 'Aviso de teste', text: 'Mensagem de teste', at: new Date().toISOString(), status: 'AGENDADA', central: false,
    whatsapp: { phone: '5548999999999', status: 'PENDENTE', attempts: 0 }, ...patch });
  await updateLocal(data => data.notices.push(make('fila:um'), make('fila:dois', { email: { to: 'teste@example.test', status: 'AGENDADA', attempts: 0, files: [] } }), make('fila:enviando', { whatsapp: { phone: '5548999999999', status: 'ENVIANDO', attempts: 0 } })));
  await assert.rejects(excludeQueuedMessages(['fila:um', 'fila:enviando']), /iniciou o envio/);
  assert.equal(readLocal().notices.find(item => item.key === 'fila:um').status, 'AGENDADA');
  assert.equal(await excludeQueuedMessages(['fila:um', 'fila:dois', 'fila:um']), 2);
  for (const key of ['fila:um', 'fila:dois']) {
    const notice = readLocal().notices.find(item => item.key === key);
    assert.equal(notice.status, 'CANCELADA');
    assert.equal(notice.whatsapp.status, 'DISPENSADA');
    assert.equal(queuedMessage(notice), false);
    assert.equal(notice.history.at(-1).status, 'CANCELADA');
    assert.equal(notice.text, 'Mensagem de teste');
    if (notice.email) assert.equal(notice.email.status, 'CANCELADA');
  }
  assert.equal(await excludeQueuedMessages(['fila:um']), 0);
  await assert.rejects(resendWhatsapp('fila:um'), /cancelada/);
  await updateLocal(data => { data.notices.find(item => item.key === 'fila:um').email = { to: 'teste@example.test', status: 'FALHOU', attempts: 1, files: [] }; });
  await assert.rejects(resendEmail('fila:um'), /cancelada/);
  assert.ok(readLocal().audit.some(item => item.action === 'Mensagem excluída da fila'));
});

test('exclusão da fila: recusa mensagens enviadas, reserva de e-mail, permissão e turma alheia', async () => {
  const { a } = await enrolled();
  const base = { key: 'fila:protegida', enrollmentId: a.id, title: 'Teste', text: 'Texto', at: new Date().toISOString(), status: 'REGISTRADA', whatsapp: { phone: '5548999999999', status: 'PENDENTE', attempts: 0 } };
  assert.equal(removableMessage(base), true);
  for (const patch of [{ whatsapp: { ...base.whatsapp, status: 'ENVIANDO' } }, { whatsapp: { ...base.whatsapp, status: 'ENVIADA' } }, { email: { to: 'teste@example.test', status: 'ENVIANDO', attempts: 0, files: [] } }, { whatsapp: { ...base.whatsapp, sentAt: base.at } }, { whatsapp: { ...base.whatsapp, externalId: 'aceita' } }]) assert.equal(removableMessage({ ...base, ...patch }), false);
  await updateLocal(data => data.notices.push(base));
  await assert.rejects(excludeQueuedMessages([]), /Selecione/);
  await assert.rejects(excludeQueuedMessages(['inexistente']), /não encontrada/);
  await setStaff('professor');
  await assert.rejects(excludeQueuedMessages([base.key]), /acesso/);
  await setStaff('admin');
  await updateLocal(data => { data.staff.userId = 'fila-professor'; data.staffUsers = [{ id: 'fila-professor', name: 'Equipe Teste', email: 'equipe@example.test', active: true, groupIds: [999] }]; });
  await assert.rejects(excludeQueuedMessages([base.key]), /suas turmas/);
  await updateLocal(data => { data.staff = null; });
  await assert.rejects(excludeQueuedMessages([base.key]), /Entre no painel/);
});

test('condições: catálogo fechado, operadores por campo e comparação numérica', () => {
  assert.equal(checkCondition(3, { field: 'saldo_compromisso', op: 'gt', value: 0 }), true);
  assert.equal(checkCondition(0, { field: 'saldo_compromisso', op: 'gt', value: 0 }), false);
  assert.equal(checkCondition('ATIVA', { field: 'situacao', op: 'eq', value: 'ATIVA' }), true);
  assert.throws(() => cleanConditions({ items: [{ field: 'process.exit', op: 'eq', value: 1 }] }, 'INSCRICAO'), /Condição desconhecida/);
  assert.throws(() => cleanConditions({ items: [{ field: 'acesso', op: 'eq', value: 'ATIVO' }] }, 'INSCRICAO'), /Condição desconhecida/, 'campo de cliente não vale para inscrição');
  assert.throws(() => cleanConditions({ items: [{ field: 'situacao', op: 'gt', value: 1 }] }, 'INSCRICAO'), /Operador inválido/);
  assert.throws(() => cleanConditions({ items: [{ field: 'situacao', op: 'eq', value: 'QUALQUER' }] }, 'INSCRICAO'), /Valor inválido/);
  assert.deepEqual(cleanConditions({ mode: 'OU', items: [{ field: 'faltas', op: 'gte', value: '2' }] }, 'INSCRICAO'), { mode: 'OU', items: [{ field: 'faltas', op: 'gte', value: 2 }] });
});

test('modelos: só variáveis conhecidas e do assunto certo (nada de código ou expressão)', () => {
  assert.doesNotThrow(() => checkTemplate('Aviso', 'Olá, {primeiro_nome}, turma {turma}.', 'INSCRICAO'));
  assert.throws(() => checkTemplate('Aviso', 'Olá {constructor}', 'INSCRICAO'), /Variável desconhecida/);
  assert.throws(() => checkTemplate('Aviso', 'Valor: {senha_admin}', 'INSCRICAO'), /Variável desconhecida/);
  assert.throws(() => checkTemplate('Aviso', 'Sua turma {turma}', 'CLIENTE'), /não existem para este assunto/);
});

test('permissões de mensagens: padrão por página e administração com todas', async () => {
  assert.deepEqual(defaultMessagePermissions(['automacoes']), ['ver', 'responder', 'assumir', 'transferir', 'academico', 'historico']);
  assert.equal(defaultMessagePermissions(['configuracoes']).includes('integracoes'), true);
  assert.deepEqual(defaultMessagePermissions(['alunos']), []);
  await enrolled();
  assert.equal(canMessage(readLocal(), 'campanha-aprovar'), true);
});

test('automação nasce em rascunho, ativar não envia nada para trás e o evento seguinte gera a mensagem', async () => {
  const { a } = await enrolled();
  const id = await saveAutomation(automationInput());
  assert.equal(readLocal().automations.find(item => item.id === id).status, 'RASCUNHO');
  await updateLocal(data => { emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: a.id }); });
  assert.equal(commNotices('AUTOMACAO').length, 0, 'rascunho não gera mensagem');
  await setAutomationStatus(id, 'ATIVA');
  assert.equal(commNotices('AUTOMACAO').length, 0, 'ativar não percorre as inscrições já confirmadas');
  await updateLocal(data => { assert.equal(sweepAutomations(data), 0, 'evento imediato não entra na varredura da agenda'); });
  await updateLocal(data => { emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: a.id }); });
  const [notice] = commNotices('AUTOMACAO');
  assert.ok(notice, 'o evento depois da ativação gera o aviso');
  assert.equal(notice.status, 'AGENDADA');
  assert.equal(notice.automationId, id);
  assert.match(notice.text, /Sua turma: /);
  await updateLocal(data => { emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: a.id }); });
  assert.equal(commNotices('AUTOMACAO').length, 1, 'o mesmo evento não duplica a mensagem');
  assert.equal(noticeVisible(readLocal(), notice), false, 'antes de liberado, o aviso não aparece na Minha Conta');
});

test('revalidação: automação pausada segura; condição que deixou de valer cancela; liberado aparece na central', async () => {
  const { a, b } = await enrolled();
  const id = await saveAutomation(automationInput());
  await setAutomationStatus(id, 'ATIVA');
  await updateLocal(data => { emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: a.id }); emitDomainEvent(data, 'inscricao.confirmada', { enrollmentId: b.id }); });
  assert.equal(commNotices('AUTOMACAO').length, 2);
  await setAutomationStatus(id, 'PAUSADA', 'Revisão do texto');
  await updateLocal(data => { assert.equal(mine(claimWhatsapp(data, 10, Date.now(), { whatsapp: true }), 'auto:').length, 0); });
  assert.ok(commNotices('AUTOMACAO').every(item => item.status === 'AGENDADA'), 'pausada: segue aguardando, sem cancelar');
  await setAutomationStatus(id, 'ATIVA');
  await updateLocal(data => { data.enrollments.find(item => item.id === b.id).status = 'CANCELADA'; });
  const jobs = await updateLocal(data => claimWhatsapp(data, 10, Date.now(), { whatsapp: true }));
  const ofA = commNotices('AUTOMACAO').find(item => item.enrollmentId === a.id), ofB = commNotices('AUTOMACAO').find(item => item.enrollmentId === b.id);
  assert.equal(ofB.status, 'CANCELADA', 'inscrição cancelada não recebe');
  assert.match(ofB.history.at(-1).note ?? '', /Não elegível/);
  assert.equal(ofA.status, 'REGISTRADA');
  assert.equal(jobs.filter(job => job.key === ofA.key).length, ofA.whatsapp?.status === 'ENVIANDO' ? 1 : 0);
  assert.equal(noticeVisible(readLocal(), ofA), true, 'liberado com o canal Central: aparece na Minha Conta');
});

test('disparo manual: prévia confirmada no servidor, lista alterada pede revisão, pausa segura e cancelamento encerra', async () => {
  const { a, b } = await enrolled();
  const id = await saveCampaign({ name: 'Aviso da turma', category: 'CURSOS', reason: 'Mudança de sala', channels: ['WHATSAPP', 'CENTRAL'], title: 'Aviso', text: 'Olá, {primeiro_nome}. A aula muda de sala.',
    audience: { subject: 'INSCRICAO', groupIds: [201], conditions: { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }] } } });
  const campaign = readLocal().campaigns.find(item => item.id === id);
  assert.equal(campaign.status, 'RASCUNHO');
  const eligible = campaignRecipients(readLocal(), campaign).filter(item => item.eligible);
  assert.ok(eligible.some(item => item.id === `i:${a.id}`) && eligible.some(item => item.id === `i:${b.id}`));
  assert.equal(commNotices('CAMPANHA').length, 0, 'rascunho não cria envio');
  await assert.rejects(confirmCampaign(id, { expected: eligible.length + 1 }), error => error.code === 'PREVIA_DESATUALIZADA');
  assert.equal(await confirmCampaign(id, { expected: eligible.length }), eligible.length);
  assert.equal(commNotices('CAMPANHA').length, eligible.length);
  await pauseCampaign(id);
  await updateLocal(data => { assert.equal(mine(claimWhatsapp(data, 10, Date.now(), { whatsapp: true }), 'camp:').length, 0, 'pausado: nada sai'); });
  assert.ok(commNotices('CAMPANHA').every(item => item.status === 'AGENDADA'));
  await cancelCampaign(id, 'Aula mantida na sala antiga');
  assert.equal(readLocal().campaigns.find(item => item.id === id).status, 'CANCELADA');
  assert.ok(commNotices('CAMPANHA').every(item => item.status === 'CANCELADA' || item.whatsapp?.status === 'DISPENSADA'), 'pendentes não saem depois do cancelamento');
  await updateLocal(data => { assert.equal(mine(claimWhatsapp(data, 10, Date.now(), { whatsapp: true }), 'camp:').length, 0); });
});

test('disparo exige motivo, público válido e não aceita variável desconhecida', async () => {
  await enrolled();
  const base = { name: 'Aviso', category: 'CURSOS', reason: 'Teste', channels: ['WHATSAPP'], title: 'Aviso', text: 'Mensagem de teste.', audience: { subject: 'INSCRICAO', groupIds: [201], conditions: { mode: 'E', items: [] } } };
  await assert.rejects(saveCampaign({ ...base, reason: '' }), /motivo/);
  await assert.rejects(saveCampaign({ ...base, text: 'Olá {saldo_secreto}' }), /Variável desconhecida/);
  await assert.rejects(saveCampaign({ ...base, audience: { ...base.audience, groupIds: [] } }), /Selecione ao menos uma turma/);
  await assert.rejects(saveCampaign({ ...base, channels: ['CENTRAL'], audience: { subject: 'CLIENTE', groupIds: [], conditions: { mode: 'E', items: [] } } }), /central do aluno só vale para alunos/);
});

test('atendimento: quem tenta assumir conversa já assumida por outra pessoa recebe JA_ASSUMIDO', async () => {
  await enrolled();
  await updateLocal(data => { receiveInbound(data, { channel: 'WHATSAPP', externalId: 'IN-1', text: 'Oi, tenho uma dúvida', phone: '5548977776666', name: 'Contato' }); });
  const conversation = readLocal().inbox.conversations.find(item => item.messages.some(message => message.externalId === 'IN-1'));
  await updateLocal(data => { const item = data.inbox.conversations.find(entry => entry.id === conversation.id); item.status = 'ATENDIMENTO'; item.assignee = 'Outra Pessoa da Equipe'; });
  await assert.rejects(assumeConversation(conversation.id), error => error.code === 'JA_ASSUMIDO');
});

test('confirmações do WhatsApp só andam para frente e não duplicam', async () => {
  await enrolled();
  await updateLocal(data => { receiveInbound(data, { channel: 'WHATSAPP', externalId: 'OUT-1', fromMe: true, text: 'Resposta', phone: '5548977776666' }); });
  const statusOf = () => readLocal().inbox.conversations.flatMap(item => item.messages).find(message => message.externalId === 'OUT-1').status;
  assert.equal(await updateLocal(data => applyMessageStatus(data, [{ externalId: 'OUT-1', status: 'LIDA' }])), 1);
  assert.equal(statusOf(), 'LIDA');
  assert.equal(await updateLocal(data => applyMessageStatus(data, [{ externalId: 'OUT-1', status: 'ENTREGUE' }, { externalId: 'OUT-1', status: 'FALHOU' }])), 0, 'evento atrasado não volta o estado');
  assert.equal(statusOf(), 'LIDA');
  assert.equal(await updateLocal(data => applyMessageStatus(data, [{ externalId: 'DESCONHECIDO', status: 'LIDA' }])), 0);
});

test('webhook da Evolution: status, conexão e mídia (sem baixar o arquivo no webhook)', () => {
  const config = evolutionConfig({ EVOLUTION_API_URL: 'https://evo.example.test', EVOLUTION_API_KEY: 'k', EVOLUTION_INSTANCE: 'PLATAFORMA', EVOLUTION_WEBHOOK_TOKEN: 't' });
  const updates = evolutionStatusUpdates({ event: 'messages.update', instance: 'PLATAFORMA', data: [{ keyId: 'M1', status: 'DELIVERY_ACK' }, { key: { id: 'M2' }, status: 'READ' }, { keyId: 'M3', status: 'SERVER_ACK' }, { keyId: 'M4', status: 'ERROR' }] }, config);
  assert.deepEqual(updates, [{ externalId: 'M1', status: 'ENTREGUE' }, { externalId: 'M2', status: 'LIDA' }, { externalId: 'M4', status: 'FALHOU' }], 'aceita pelo servidor não é entregue');
  assert.deepEqual(evolutionStatusUpdates({ event: 'MESSAGES_UPDATE', instance: 'OUTRA', data: [{ keyId: 'M1', status: 'READ' }] }, config), [], 'outra instância fica de fora');
  assert.deepEqual(evolutionConnectionUpdate({ event: 'connection.update', instance: 'PLATAFORMA', data: { state: 'close', statusReason: 401 } }, config), { state: 'close', statusReason: 401 });
  assert.equal(evolutionConnectionUpdate({ event: 'connection.update', instance: 'PLATAFORMA', data: { state: 'estranho' } }, config), null);
  const [doc] = evolutionMessages({ event: 'messages.upsert', instance: 'PLATAFORMA', data: { key: { remoteJid: '5548999990000@s.whatsapp.net', fromMe: false, id: 'D1' },
    message: { documentWithCaptionMessage: { message: { documentMessage: { fileName: 'comprovante.pdf', mimetype: 'application/pdf', caption: 'Segue o comprovante' } } } } } }, config);
  assert.equal(doc.text, 'Segue o comprovante');
  assert.deepEqual(doc.media, { kind: 'document', mimetype: 'application/pdf', fileName: 'comprovante.pdf' });
  const [audio] = evolutionMessages({ event: 'messages.upsert', instance: 'PLATAFORMA', data: { key: { remoteJid: '5548999990000@s.whatsapp.net', id: 'D2' }, message: { audioMessage: { mimetype: 'audio/ogg' } } } }, config);
  assert.equal(audio.text, '[áudio]');
  assert.equal(audio.media.kind, 'audio');
});

test('equipe limitada às suas turmas: disparo só para alunos delas', async () => {
  const { a } = await enrolled();
  await updateLocal(data => { data.staff.userId = 'teste-turmas'; data.staffUsers = [...(data.staffUsers ?? []), { id: 'teste-turmas', name: 'Professor Teste', email: 'prof@example.test', active: true, groupIds: [201] }]; });
  const base = { name: 'Aviso', category: 'CURSOS', reason: 'Teste', channels: ['WHATSAPP'], title: 'Aviso', text: 'Mensagem de teste.' };
  const other = readLocal().groups.find(item => item.id !== 201);
  if (other) await assert.rejects(saveCampaign({ ...base, audience: { subject: 'INSCRICAO', groupIds: [other.id], conditions: { mode: 'E', items: [] } } }), error => error.status === 403);
  await assert.rejects(saveCampaign({ ...base, audience: { subject: 'CLIENTE', groupIds: [], conditions: { mode: 'E', items: [] } } }), error => error.status === 403);
  await assert.rejects(saveCampaign({ ...base, audience: { subject: 'INSCRICAO', groupIds: [201], conditions: { mode: 'E', items: [] }, include: ['i:fora-da-turma'] } }), error => error.status === 403);
  assert.ok(await saveCampaign({ ...base, audience: { subject: 'INSCRICAO', groupIds: [201], conditions: { mode: 'E', items: [] }, include: [`i:${a.id}`] } }));
});
