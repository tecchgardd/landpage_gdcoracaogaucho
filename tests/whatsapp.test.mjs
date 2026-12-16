import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// WhatsApp automático (Evolution API): gatilhos da inscrição e da loja, lembretes da cota com as pendências da
// inscrição, dispensa quando a pendência acaba, janela de 24 h, conversa na central e leitura do webhook.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { deliverQuotas } = require('../src/app/_shared/services/local/deadlines.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { queueStoreOrder, cleanNote } = require('../src/app/_shared/services/local/welcome.ts');
const { receiveInbound, resendWhatsapp } = require('../src/app/_shared/services/local/inbox.ts');
const { claimWhatsapp, dueWhatsapp, missingDetails, settleWhatsapp } = require('../src/app/_shared/services/local/whatsappQueue.ts');
const { evolutionConfig, evolutionMessages, validWebhookToken, automaticWhatsappConfig } = require('../src/app/_shared/services/server/evolution.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const due = () => new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);
const noticeOf = key => readLocal().notices.find(item => item.key === key);

// Inscrição de duas pessoas na turma 201 (baile 100), paga e com termo: pronta para a cota.
async function enrolled() {
  values.clear();
  await enterDemo();
  await updateLocal(data => { data.groups.find(item => item.id === 201).whatsappNote = 'Venha de calçado de sola lisa.'; });
  const person = { ...normalizeParticipant(readLocal().accounts[0].profile), partner: '', sponsorOne: '', sponsorTwo: '' };
  const partner = { ...person, name: 'Bruna Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48988887777', partner: 'Fulano de Tal', sponsorOne: 'Padrinho Um', sponsorTwo: 'Madrinha Dois' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  const reserved = noticeOf(`boas-vindas:whatsapp:inscricao:${order}`);
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste do WhatsApp');
  await updateLocal(data => { for (const enrollment of data.enrollments) enrollment.terms.push({ ...data.terms.at(-1), signer: enrollment.participant.name, signedAt: new Date().toISOString(), channel: 'PAPEL' }); });
  const [a, b] = readLocal().enrollments;
  return { order, reserved, a, b };
}

test('a reserva da inscrição entra na fila do WhatsApp com o link de pagamento e o texto extra da turma', async () => {
  const { order, reserved } = await enrolled();
  assert.ok(reserved, 'WhatsApp da reserva na fila');
  assert.equal(reserved.whatsapp.status, 'PENDENTE');
  assert.match(reserved.text, new RegExp(`CG-${String(order).padStart(4, '0')}`));
  assert.match(reserved.text, new RegExp(`/checkout/local/${order}`));
  assert.match(reserved.text, /Venha de calçado de sola lisa\.$/, 'texto extra no fim');
  const welcome = readLocal().notices.find(item => item.key.startsWith('boas-vindas:inscricao:'));
  assert.match(welcome.text, /sola lisa/, 'a ficha de boas-vindas também leva o texto extra');
});

test('a cota sai pelo WhatsApp com o baile, o valor em aberto e o que falta na inscrição; quem pagou é dispensado', async () => {
  const { a, b } = await enrolled();
  const day = due();
  await deliverQuotas(201, [a.id, b.id], { dueDate: day, reminders: [7, 3, 1, 0], alertStudent: true, alertTeam: true, quantity: 7, price: 30 });
  const keys = readLocal().notices.filter(item => item.enrollmentId === a.id && /^cota/.test(item.key)).map(item => item.key);
  assert.equal(keys.length, 6, 'entrega, 4 lembretes e prazo vencido');
  assert.doesNotMatch(noticeOf(`cota:${a.id}`).text, /\{nome\}|\{baile\}/, 'o aviso da Minha Conta não mostra campo cru');

  // Na hora da entrega: um WhatsApp por aluna.
  let jobs; await updateLocal(data => { jobs = claimWhatsapp(data); });
  const delivery = jobs.filter(item => item.key.startsWith('cota:'));
  assert.equal(delivery.length, 2);
  const forA = delivery.find(item => item.key === `cota:${a.id}`);
  assert.match(forA.text, /^\*Seus ingressos estão disponíveis\*/);
  assert.match(forA.text, /7 ingressos/);
  assert.match(forA.text, new RegExp(readLocal().events.find(item => item.id === 100).title));
  assert.match(forA.text, /o nome do seu par e o nome dos padrinhos/);
  assert.match(forA.text, /Responda esta mensagem com esses dados para os professores/);
  assert.doesNotMatch(delivery.find(item => item.key === `cota:${b.id}`).text, /ainda falta/, 'cadastro completo não recebe pendências');
  assert.deepEqual(missingDetails(readLocal().enrollments.find(item => item.id === b.id)), []);

  // 7 dias antes do prazo, às 9h.
  const seven = Date.parse(noticeOf(`cota-prazo:${a.id}:${day}:7`).at);
  await updateLocal(data => { jobs = claimWhatsapp(data, 10, seven + 1_000); });
  assert.deepEqual(jobs.map(item => item.key).sort(), [`cota-prazo:${a.id}:${day}:7`, `cota-prazo:${b.id}:${day}:7`].sort(), 'a entrega (13 dias antes) já saiu da janela');
  const reminder = jobs.find(item => item.key.startsWith(`cota-prazo:${a.id}`)).text;
  assert.match(reminder, /em 7 dias/);
  assert.match(reminder, /7 ingressos \(R\$\s?210,00\)/);

  // A aluna B paga tudo: o lembrete de 3 dias não sai para ela.
  await updateLocal(data => { for (const ticket of data.tickets.filter(item => item.enrollmentId === b.id)) ticket.finance = 'PAGO'; });
  const three = Date.parse(noticeOf(`cota-prazo:${a.id}:${day}:3`).at);
  await updateLocal(data => { jobs = claimWhatsapp(data, 10, three + 1_000); });
  assert.deepEqual(jobs.map(item => item.key), [`cota-prazo:${a.id}:${day}:3`]);
  assert.equal(noticeOf(`cota-prazo:${b.id}:${day}:3`).whatsapp.status, 'DISPENSADA');

  // Servidor parado por mais de 48 h: o prazo vencido não sai atrasado.
  const late = Date.parse(noticeOf(`cota-prazo:${a.id}:${day}:vencido`).at) + 49 * 3_600_000;
  assert.equal(dueWhatsapp(readLocal(), late).length, 0);
});

test('o envio confirmado vira conversa encerrada na central e a resposta do aluno reabre na fila', async () => {
  const { reserved } = await enrolled();
  await updateLocal(data => { const jobs = claimWhatsapp(data); assert.ok(jobs.some(item => item.key === reserved.key)); });
  const job = { key: reserved.key, phone: noticeOf(reserved.key).whatsapp.phone };
  await updateLocal(data => settleWhatsapp(data, [{ key: job.key, ok: true, externalId: 'MSG-1', text: '*Inscrição recebida*', phone: job.phone }]));
  assert.equal(noticeOf(reserved.key).whatsapp.status, 'ENVIADA');
  let conversation = readLocal().inbox.conversations.at(-1);
  assert.equal(conversation.status, 'ENCERRADA');
  assert.equal(conversation.messages.at(-1).author, 'Mensagem automática');
  // O eco do webhook (fromMe) com o mesmo id não duplica.
  await updateLocal(data => { assert.equal(receiveInbound(data, { channel: 'WHATSAPP', externalId: 'MSG-1', fromMe: true, text: 'eco', phone: job.phone }), false); });
  await updateLocal(data => { receiveInbound(data, { channel: 'WHATSAPP', externalId: 'MSG-2', text: 'Meu par é o João da Silva', phone: job.phone }); });
  conversation = readLocal().inbox.conversations.find(item => item.id === conversation.id);
  assert.equal(conversation.status, 'FILA');
  assert.equal(conversation.unread, 1);
  assert.ok(conversation.messages.some(item => item.text === 'O contato respondeu à mensagem automática.'));
});

test('falha temporária tenta de novo até 3 vezes; número sem WhatsApp falha na hora e pode ser reenviado', async () => {
  const { reserved } = await enrolled();
  const key = reserved.key;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    // Nova tentativa com intervalo progressivo (2, 4 minutos...): a fila é consultada depois do intervalo.
    await updateLocal(data => { claimWhatsapp(data, 10, Date.now() + attempt * 20 * 60_000); settleWhatsapp(data, [{ key, ok: false, error: 'O WhatsApp não respondeu.' }]); });
    assert.equal(noticeOf(key).whatsapp.status, attempt < 3 ? 'PENDENTE' : 'FALHOU');
  }
  // Aparelho desconectado (QR code ainda não lido): volta para a fila sem gastar tentativa.
  await updateLocal(data => { claimWhatsapp(data); settleWhatsapp(data, [{ key, ok: false, error: 'Desconectado.', hold: true }]); });
  assert.equal(noticeOf(key).whatsapp.status, 'FALHOU', 'quem já falhou não volta sozinho');
  await setStaff('admin');
  await resendWhatsapp(key);
  for (let hold = 0; hold < 5; hold += 1) await updateLocal(data => { claimWhatsapp(data); settleWhatsapp(data, [{ key, ok: false, error: 'Desconectado.', hold: true }]); });
  assert.equal(noticeOf(key).whatsapp.status, 'PENDENTE');
  assert.equal(noticeOf(key).whatsapp.attempts, 0, 'esperar a conexão não gasta tentativa');
  assert.equal(noticeOf(key).whatsapp.status, 'PENDENTE');
  assert.equal(noticeOf(key).whatsapp.attempts, 0);
  await updateLocal(data => { claimWhatsapp(data); settleWhatsapp(data, [{ key, ok: false, error: 'Este número não tem WhatsApp.', permanent: true }]); });
  assert.equal(noticeOf(key).whatsapp.status, 'FALHOU');
});

test('pedido da loja ou curso online pago vai para o WhatsApp com os itens e o texto extra do produto', async () => {
  values.clear();
  await enterDemo();
  const data = readLocal();
  const account = data.accounts[0];
  data.products = [{ id: 'p-1', slug: 'camiseta', title: 'Camiseta', category: '', description: '', images: [], price: 50, available: 3, variants: [], whatsappNote: 'Retirada nas aulas de quarta.' }];
  const order = { id: 77, accountId: account.id, requestKey: 'x', createdAt: '', expiresAt: '', status: 'PAGO', total: 100, items: [{ itemType: 'PRODUCT', productId: 'p-1', name: 'Camiseta (M)', quantity: 2 }, { itemType: 'ONLINE_COURSE', courseId: 'c-1', name: 'Curso de chamamé', quantity: 1 }] };
  assert.equal(queueStoreOrder(data, order), true);
  const notice = data.notices.find(item => item.key === 'boas-vindas:whatsapp:pedido:77');
  assert.match(notice.text, /CG-0077/);
  assert.match(notice.text, /• 2× Camiseta \(M\)\n• Curso de chamamé/);
  assert.match(notice.text, /Retirada nas aulas de quarta\.$/);
  assert.equal(queueStoreOrder(data, { ...order, id: 78, items: [{ itemType: 'EVENT', eventId: 100, name: 'Baile', quantity: 1 }] }), false, 'ingresso tem mensagem própria');
  assert.equal(cleanNote('  a\r\n\r\n\r\n\r\nb  '), 'a\n\nb');
  assert.equal(cleanNote('   '), undefined);
});

test('webhook da Evolution: conversa individual, endereço @lid, envio pelo celular; grupos e outra instância ficam de fora', () => {
  const env = { EVOLUTION_API_URL: 'https://evo.example.test/', EVOLUTION_API_KEY: 'k', EVOLUTION_INSTANCE: 'PLATAFORMA', EVOLUTION_WEBHOOK_TOKEN: 'segredo-do-webhook' };
  const config = evolutionConfig(env);
  assert.equal(config.url, 'https://evo.example.test');
  assert.equal(validWebhookToken('segredo-do-webhook', config), true);
  assert.equal(validWebhookToken('outro', config), false);
  assert.equal(validWebhookToken(null, config), false);
  assert.equal(automaticWhatsappConfig({ ...env, WHATSAPP_ENVIO: 'false' }), null);
  assert.equal(automaticWhatsappConfig({ ...env, DATABASE_SCHEMA: 'teste' }), null, 'o schema de testes nunca envia');
  assert.equal(evolutionConfig({ EVOLUTION_API_URL: 'https://x' }), null);
  const upsert = data => ({ event: 'messages.upsert', instance: 'PLATAFORMA', data });
  const [text] = evolutionMessages(upsert({ key: { remoteJid: '5548999990000@s.whatsapp.net', fromMe: false, id: 'A1' }, pushName: 'Maria', message: { conversation: 'Oi!' }, messageTimestamp: 1_765_000_000 }), config);
  assert.deepEqual({ ...text, at: undefined }, { channel: 'WHATSAPP', externalId: 'A1', at: undefined, fromMe: false, text: 'Oi!', phone: '5548999990000', name: 'Maria' });
  const [lid] = evolutionMessages(upsert({ key: { remoteJid: '1234@lid', remoteJidAlt: '5548988887777@s.whatsapp.net', fromMe: false, id: 'A2' }, message: { imageMessage: {} } }), config);
  assert.equal(lid.phone, '5548988887777');
  assert.equal(lid.text, '[foto]');
  const [mine] = evolutionMessages(upsert({ key: { remoteJid: '5548999990000@s.whatsapp.net', fromMe: true, id: 'A3' }, message: { extendedTextMessage: { text: 'Respondi pelo celular' } } }), config);
  assert.equal(mine.fromMe, true);
  assert.equal(evolutionMessages(upsert({ key: { remoteJid: '1203630@g.us', id: 'G1' }, message: { conversation: 'grupo' } }), config).length, 0);
  assert.equal(evolutionMessages(upsert({ key: { remoteJid: 'status@broadcast', id: 'S1' }, message: { conversation: 'status' } }), config).length, 0);
  assert.equal(evolutionMessages({ ...upsert({ key: { remoteJid: '5548999990000@s.whatsapp.net', id: 'X' }, message: { conversation: 'oi' } }), instance: 'OUTRA' }, config).length, 0);
  assert.equal(evolutionMessages({ event: 'connection.update', data: {} }, config).length, 0);
});
