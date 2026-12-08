import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Boas-vindas pelo WhatsApp: fila no cadastro e na matrícula, um envio automático por registro e o cliente da Z-API.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, register, saveProfile, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { noticeVisible } = require('../src/app/_shared/services/local/deadlines.ts');
const { whatsappNumber, pendingWhatsapp } = require('../src/app/_shared/services/local/welcome.ts');
const { sendWhatsapp, whatsappConfig } = require('../src/app/_shared/services/server/whatsappClient.ts');
const { staffWhatsappRecipient } = require('../src/app/_shared/services/server/staffEmail.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const welcomes = () => readLocal().notices.filter(item => item.key.startsWith('boas-vindas:'));

test('o telefone vira o número internacional do WhatsApp', () => {
  assert.equal(whatsappNumber('(48) 99221-0952'), '5548992210952');
  assert.equal(whatsappNumber('4832210952'), '554832210952');
  assert.equal(whatsappNumber('55 48 99221-0952'), '5548992210952');
  assert.equal(whatsappNumber('992210952'), '');
  assert.equal(whatsappNumber(''), '');
});

test('o cadastro no site entra na fila de boas-vindas uma única vez', async () => {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  await register({ ...person, name: 'Pessoa Nova Teste', cpf: '11144477735', email: 'nova@example.test', phone: '(48) 99999-1234', password: 'segredo-ficticio' });
  const [notice] = welcomes();
  assert.ok(notice.key.startsWith('boas-vindas:conta:'));
  assert.match(notice.text, /Pessoa/);
  assert.deepEqual(notice.whatsapp, { phone: '5548999991234', status: 'PENDENTE', attempts: 0 });
  assert.equal(pendingWhatsapp(readLocal()), true);
  // Salvar o perfil já completo não repete a mensagem.
  await saveProfile({ ...readLocal().accounts.at(-1).profile, birthDate: '1990-01-01', gender: 'OUTRO' });
  assert.equal(welcomes().length, 1);
});

test('a conta criada pelo login social recebe as boas-vindas ao completar o perfil', async () => {
  values.clear();
  await enterDemo();
  await updateLocal(data => { data.accounts[0].profile.complete = false; data.notices = []; });
  const profile = readLocal().accounts[0].profile;
  await saveProfile({ ...profile, phone: '48988887777', birthDate: '1990-01-01', gender: 'FEMININO' });
  assert.equal(welcomes().length, 1);
  assert.equal(welcomes()[0].whatsapp.phone, '5548988887777');
  await saveProfile({ ...profile, phone: '48988887777', birthDate: '1990-01-01', gender: 'FEMININO' });
  assert.equal(welcomes().length, 1);
});

test('a matrícula confirmada envia as boas-vindas a cada inscrito, sem aparecer duplicada na central', async () => {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const partner = { ...person, name: 'Pessoa Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48977776666' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  await selectPayment(order, 'PIX', {});
  await signInStaff(staffDemoEmails.financeiro, staffDemoPassword);
  await settleOrder(order, 'PAGO', 'Teste de boas-vindas');
  const data = readLocal();
  const enrollments = data.enrollments.filter(item => item.orderId === order);
  for (const enrollment of enrollments) {
    const notice = data.notices.find(item => item.key === `boas-vindas:inscricao:${enrollment.id}`);
    assert.ok(notice, enrollment.participant.name);
    assert.equal(notice.whatsapp.status, 'PENDENTE');
    assert.equal(notice.whatsapp.phone, whatsappNumber(enrollment.participant.phone));
    assert.match(notice.text, new RegExp(enrollment.qr));
    assert.equal(noticeVisible(data, notice), false);
  }
  assert.ok(data.notices.some(item => item.key === `inscricao:${enrollments[0].id}` && noticeVisible(data, item)));
});

test('a configuração da Z-API exige instância e token', () => {
  assert.equal(whatsappConfig({}), null);
  assert.equal(whatsappConfig({ ZAPI_INSTANCE_ID: 'inst' }), null);
  assert.deepEqual(whatsappConfig({ ZAPI_INSTANCE_ID: 'inst', ZAPI_TOKEN: 'tok', ZAPI_CLIENT_TOKEN: 'seg' }),
    { url: 'https://api.z-api.io/instances/inst/token/tok/send-text', clientToken: 'seg' });
});

test('o envio pela Z-API manda telefone e texto e só confirma com o id da mensagem', async () => {
  const calls = [];
  const fetcher = reply => async (url, init) => { calls.push({ url, headers: init.headers, body: JSON.parse(init.body) }); return new Response(JSON.stringify(reply), { status: 200 }); };
  const zapi = whatsappConfig({ ZAPI_INSTANCE_ID: 'inst', ZAPI_TOKEN: 'tok', ZAPI_CLIENT_TOKEN: 'seg' });
  assert.equal(await sendWhatsapp(zapi, '5548999991234', 'Olá!', fetcher({ zaapId: 'z', messageId: 'm1' })), 'm1');
  assert.deepEqual(calls[0].body, { phone: '5548999991234', message: 'Olá!' });
  assert.equal(calls[0].headers['Client-Token'], 'seg');
  await assert.rejects(sendWhatsapp(zapi, '5548999991234', 'Olá!', fetcher({ error: 'desconectado' })), { code: 'WHATSAPP_NAO_CONFIRMADO' });
  await assert.rejects(sendWhatsapp(zapi, '48999991234', 'Olá!', fetcher({ messageId: 'x' })), { code: 'WHATSAPP_TELEFONE_INVALIDO' });
  await assert.rejects(sendWhatsapp(zapi, '5548999991234', 'Olá!', async () => { throw new Error('rede'); }), { code: 'WHATSAPP_SEM_RESPOSTA' });
  assert.equal(calls.length, 2);
});

test('o botão da equipe usa o telefone do cadastro e respeita o perfil de acesso', () => {
  const state = {
    staff: { role: 'admin' },
    accounts: [{ id: 'cliente', profile: { phone: '(48) 99999-1234' } }],
    orders: [], enrollments: [{ id: 'inscricao-1', participant: { phone: '48977776666' } }]
  };
  assert.equal(staffWhatsappRecipient(state, { clientId: 'cliente' }), '5548999991234');
  assert.equal(staffWhatsappRecipient(state, { enrollmentId: 'inscricao-1' }), '5548977776666');
  state.accounts[0].profile.phone = '';
  assert.throws(() => staffWhatsappRecipient(state, { clientId: 'cliente' }), { code: 'WHATSAPP_TELEFONE_INVALIDO' });
  state.staff = null;
  assert.throws(() => staffWhatsappRecipient(state, { clientId: 'cliente' }), { status: 401 });
});
