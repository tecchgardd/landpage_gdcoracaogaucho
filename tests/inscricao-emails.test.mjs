import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// E-mails da inscrição: ficha "aguardando pagamento" na reserva e comprovante + ficha confirmada no pagamento.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, enrollByStaff, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { noticeVisible } = require('../src/app/_shared/services/local/deadlines.ts');
const { pendingEmail } = require('../src/app/_shared/services/local/emails.ts');
const { resendEmail } = require('../src/app/_shared/services/local/inbox.ts');
const { updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { renderPdf } = require('../src/app/_shared/services/documents/pdf.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const art = background => readFile(new URL(`../public/docs/modelos/${background}.jpg`, import.meta.url)).then(file => new Uint8Array(file));
const noticeOf = key => readLocal().notices.find(item => item.key === key);
// Situação da inscrição na ficha (linha acima do quadro da assinatura): "aguardando pagamento" ou "confirmada".
const statusMark = doc => doc.pages[0].items.find(item => item.kind === 'text' && item.runs[0]?.text.startsWith('Inscrição '))?.runs[1]?.text;

test('a reserva da inscrição manda a ficha aguardando pagamento e o pagamento manda o comprovante e a ficha confirmada', async () => {
  values.clear();
  await enterDemo();
  const payer = readLocal().accounts[0].profile;
  const person = normalizeParticipant(payer);
  const partner = { ...person, name: 'Pessoa Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48977776666' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());

  const received = noticeOf(`boas-vindas:email:inscricao:${order}`);
  assert.ok(received, 'e-mail da reserva na fila');
  assert.equal(received.email.to, payer.email);
  assert.equal(received.email.status, 'PENDENTE');
  assert.match(received.title, /Inscrição recebida/);
  assert.match(received.text, /aguardando o pagamento/);
  assert.match(received.text, new RegExp(`CG-${String(order).padStart(4, '0')}`));
  assert.match(received.text, new RegExp(`/checkout/local/${order}`), 'link para pagar no site');
  assert.deepEqual(received.email.documents.map(item => item.kind), ['ficha', 'ficha'], 'uma ficha por pessoa');
  assert.equal(received.email.files.length, 2);
  assert.ok(received.email.documents.every(doc => statusMark(doc) === 'aguardando pagamento'), 'ficha marcada como aguardando pagamento');
  assert.equal(noticeVisible(readLocal(), received), false, 'não aparece duplicado na central do aluno');
  assert.equal(pendingEmail(readLocal()), true);
  assert.equal(readLocal().enrollments.filter(item => item.orderId === order).length, 0, 'a matrícula só nasce com o pagamento');

  await selectPayment(order, 'PIX', {});
  await signInStaff(staffDemoEmails.financeiro, staffDemoPassword);
  await settleOrder(order, 'PAGO', 'Teste dos e-mails');
  const enrollments = readLocal().enrollments.filter(item => item.orderId === order);
  const confirmed = noticeOf(`boas-vindas:email:confirmacao:${order}`);
  assert.ok(confirmed, 'e-mail da confirmação na fila');
  assert.match(confirmed.title, /Inscrição confirmada/);
  assert.match(confirmed.text, /Pix/);
  for (const enrollment of enrollments) assert.match(confirmed.text, new RegExp(enrollment.qr));
  assert.deepEqual(confirmed.email.documents.map(item => item.kind), ['comprovante', 'ficha', 'ficha']);
  assert.ok(confirmed.email.documents.slice(1).every(doc => statusMark(doc) === 'confirmada'), 'ficha marcada como confirmada');
  assert.equal(noticeVisible(readLocal(), confirmed), false);
  assert.equal(readLocal().notices.filter(item => item.key.startsWith('boas-vindas:email:')).length, 2, 'um e-mail por etapa');

  // Os anexos viram PDFs de verdade com a arte oficial.
  for (const doc of confirmed.email.documents) {
    const pdf = await renderPdf(doc, art);
    assert.equal(Buffer.from(pdf.slice(0, 5)).toString(), '%PDF-');
  }
});

test('reserva da equipe sem conta vai para o e-mail do aluno; e-mail que falhou volta para a fila', async () => {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
  const { orderId } = await enrollByStaff(201, { name: 'Aluno Sem Conta Teste', cpf: '111.444.777-35', phone: '48988887777', email: 'aluno@example.test' }, 'LINK');
  const key = `boas-vindas:email:inscricao:${orderId}`;
  const notice = noticeOf(key);
  assert.equal(notice.email.to, 'aluno@example.test');
  assert.match(notice.text, /link que a equipe/);
  await assert.rejects(() => resendEmail(key), /fila de envio/);
  await updateLocal(data => { const item = data.notices.find(entry => entry.key === key); item.email = { ...item.email, status: 'FALHOU', attempts: 3, error: 'Falha no envio.' }; });
  await resendEmail(key);
  assert.equal(noticeOf(key).email.status, 'PENDENTE');
  assert.equal(noticeOf(key).email.attempts, 0);
  assert.equal(noticeOf(key).email.documents.length, 1, 'os anexos continuam para o reenvio');

  // Pago na hora (sem link): só a confirmação, sem a reserva.
  const { orderId: paid } = await enrollByStaff(201, { name: 'Aluna Paga Teste', cpf: '529.982.247-25', phone: '48977775555', email: 'paga@example.test' }, 'DINHEIRO');
  assert.equal(noticeOf(`boas-vindas:email:inscricao:${paid}`), undefined);
  assert.deepEqual(noticeOf(`boas-vindas:email:confirmacao:${paid}`).email.documents.map(item => item.kind), ['comprovante', 'ficha']);
});
