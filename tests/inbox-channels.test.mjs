import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Central de atendimento com WhatsApp (Z-API) e Instagram (Meta): webhooks, contatos, duplicidade, janela de 24 h e envio.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff } = require('../src/app/_shared/services/local/staffSession.ts');
const { receiveInbound, outboundTarget, recordOutbound, instagramWindowOpen, phoneKey } = require('../src/app/_shared/services/local/inbox.ts');
const { zapiMessage, validZapiWebhook } = require('../src/app/_shared/services/server/whatsappClient.ts');
const { instagramConfig, instagramMessages, sendInstagram, validInstagramSignature, validVerifyToken } = require('../src/app/_shared/services/server/instagramClient.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const fresh = async () => { values.clear(); await signInStaff('admin', 'admin'); await updateLocal(data => { data.inbox = { contacts: [], conversations: [] }; }); };
const receive = message => updateLocal(data => receiveInbound(data, message));

test('webhook da Z-API: texto e mídias viram mensagem; grupos, reações e status são ignorados; token confere', () => {
  const base = { type: 'ReceivedCallback', messageId: 'M1', phone: '5548999887766', momment: 1_765_000_000_000, senderName: 'Maria' };
  assert.deepEqual(zapiMessage({ ...base, text: { message: ' Oi! ' } }), { channel: 'WHATSAPP', externalId: 'M1', at: new Date(1_765_000_000_000).toISOString(), fromMe: false, text: 'Oi!', phone: '5548999887766', name: 'Maria' });
  assert.equal(zapiMessage({ ...base, image: { caption: 'comprovante' } }).text, '[foto] comprovante');
  assert.equal(zapiMessage({ ...base, audio: {} }).text, '[áudio]');
  assert.equal(zapiMessage({ ...base, isGroup: true, text: { message: 'oi' } }), null);
  assert.equal(zapiMessage({ ...base, reaction: { value: '❤️' } }), null);
  assert.equal(zapiMessage({ ...base, type: 'MessageStatusCallback' }), null);
  assert.equal(zapiMessage({ ...base, fromMe: true, text: { message: 'ok' } }).name, undefined);
  assert.equal(validZapiWebhook('segredo-123', { ZAPI_WEBHOOK_TOKEN: 'segredo-123' }), true);
  assert.equal(validZapiWebhook('outro', { ZAPI_WEBHOOK_TOKEN: 'segredo-123' }), false);
  assert.equal(validZapiWebhook('segredo-123', {}), false);
});

test('webhook do Instagram: assinatura da Meta, verificação e eco das mensagens enviadas pela conta do grupo', () => {
  const body = JSON.stringify({ object: 'instagram', entry: [{ id: 'GRUPO', messaging: [
    { sender: { id: 'IG1' }, recipient: { id: 'GRUPO' }, timestamp: 1_765_000_000_000, message: { mid: 'A1', text: 'Tem baile sábado?' } },
    { sender: { id: 'GRUPO' }, recipient: { id: 'IG1' }, timestamp: 1_765_000_100_000, message: { mid: 'A2', text: 'Tem sim!', is_echo: true } },
    { sender: { id: 'IG2' }, recipient: { id: 'GRUPO' }, message: { mid: 'A3', attachments: [{ type: 'image' }] } },
    { sender: { id: 'IG3' }, recipient: { id: 'GRUPO' }, message: { mid: 'A4', is_deleted: true } }
  ] }] });
  const signature = 'sha256=' + createHmac('sha256', 'app-secret').update(body).digest('hex');
  assert.equal(validInstagramSignature(body, signature, 'app-secret'), true);
  assert.equal(validInstagramSignature(body + ' ', signature, 'app-secret'), false);
  assert.equal(validInstagramSignature(body, null, 'app-secret'), false);
  assert.equal(validVerifyToken('abc', 'abc'), true);
  assert.equal(validVerifyToken(null, 'abc'), false);
  const list = instagramMessages(JSON.parse(body));
  assert.deepEqual(list.map(item => [item.externalId, item.instagramId, item.fromMe, item.text]), [['A1', 'IG1', false, 'Tem baile sábado?'], ['A2', 'IG1', true, 'Tem sim!'], ['A3', 'IG2', false, '[foto]']]);
  assert.deepEqual(instagramMessages({ object: 'page', entry: [] }), []);
  assert.equal(instagramConfig({ INSTAGRAM_ACCESS_TOKEN: 't' }), null);
});

test('mensagem recebida cria contato e conversa na fila, reconhece o mesmo número com ou sem o nono dígito e não duplica', async () => {
  await fresh();
  assert.equal(phoneKey('5548999887766'), phoneKey('(48) 9988-7766'));
  assert.equal(await receive({ channel: 'WHATSAPP', externalId: 'W1', text: 'Oi, quando começa a turma?', phone: '5548999887766', name: 'Mari' }), true);
  assert.equal(await receive({ channel: 'WHATSAPP', externalId: 'W1', text: 'Oi, quando começa a turma?', phone: '5548999887766' }), false);
  assert.equal(await receive({ channel: 'WHATSAPP', externalId: 'W2', text: 'Sem o nove', phone: '554899887766' }), true);
  const { contacts, conversations } = readLocal().inbox;
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].name, 'Mari');
  assert.equal(contacts[0].phone, '48999887766');
  assert.equal(conversations.length, 1);
  assert.equal(conversations[0].status, 'FILA');
  assert.equal(conversations[0].unread, 2);
  await updateLocal(data => { data.inbox.conversations[0].status = 'ENCERRADA'; });
  await receive({ channel: 'WHATSAPP', externalId: 'W3', text: 'Voltei', phone: '5548999887766' });
  assert.equal(readLocal().inbox.conversations.length, 2, 'conversa encerrada não recebe mensagem nova: abre outro atendimento');
  assert.equal(await receive({ channel: 'WHATSAPP', externalId: 'W4', text: 'x', phone: '123' }), false);
});

test('resposta da equipe: destino conferido, eco do webhook não duplica e o Instagram respeita as 24 horas', async () => {
  await fresh();
  await receive({ channel: 'WHATSAPP', externalId: 'W1', text: 'Oi', phone: '5548999887766' });
  const whatsapp = readLocal().inbox.conversations[0];
  assert.deepEqual(outboundTarget(readLocal(), whatsapp.id, ' Olá! '), { channel: 'WHATSAPP', phone: '5548999887766', text: 'Olá!' });
  assert.throws(() => outboundTarget(readLocal(), whatsapp.id, '  '), /Escreva/);
  await receive({ channel: 'WHATSAPP', externalId: 'Z9', fromMe: true, text: 'Olá!', phone: '5548999887766' });
  await updateLocal(data => recordOutbound(data, whatsapp.id, 'Olá!', 'Z9'));
  const replies = readLocal().inbox.conversations[0].messages.filter(item => item.from === 'EQUIPE');
  assert.equal(replies.length, 1);
  assert.equal(replies[0].author, 'Administração');
  assert.equal(readLocal().inbox.conversations[0].status, 'ATENDIMENTO');

  const old = new Date(Date.now() - 25 * 60 * 60_000).toISOString();
  await receive({ channel: 'INSTAGRAM', externalId: 'I1', at: old, text: 'Oi', instagramId: 'IG1', instagramUser: 'pedro.rs', name: 'Pedro' });
  const instagram = readLocal().inbox.conversations.find(item => item.channel === 'INSTAGRAM');
  assert.equal(readLocal().inbox.contacts.find(item => item.instagramId === 'IG1').instagram, '@pedro.rs');
  assert.equal(instagramWindowOpen(instagram), false);
  assert.throws(() => outboundTarget(readLocal(), instagram.id, 'Oi'), /24 horas/);
  await receive({ channel: 'INSTAGRAM', externalId: 'I2', text: 'Ainda tem ingresso?', instagramId: 'IG1' });
  assert.deepEqual(outboundTarget(readLocal(), instagram.id, 'Tem sim'), { channel: 'INSTAGRAM', recipient: 'IG1', text: 'Tem sim' });
});

test('envio pelo Instagram confirma o id da mensagem e traduz o erro de prazo da Meta', async () => {
  const config = { token: 't', appSecret: 's', verifyToken: 'v', api: 'https://graph.test' };
  let call;
  const ok = async (url, init) => { call = { url, init }; return new Response(JSON.stringify({ recipient_id: 'IG1', message_id: 'mid.1' }), { status: 200 }); };
  assert.equal(await sendInstagram(config, 'IG1', 'Oi', ok), 'mid.1');
  assert.equal(call.url, 'https://graph.test/me/messages');
  assert.deepEqual(JSON.parse(call.init.body), { recipient: { id: 'IG1' }, message: { text: 'Oi' } });
  const late = async () => new Response(JSON.stringify({ error: { code: 10, error_subcode: 2534022 } }), { status: 400 });
  await assert.rejects(sendInstagram(config, 'IG1', 'Oi', late), /24 horas/);
  const down = async () => { throw new Error('rede'); };
  await assert.rejects(sendInstagram(config, 'IG1', 'Oi', down), /não respondeu/);
});
