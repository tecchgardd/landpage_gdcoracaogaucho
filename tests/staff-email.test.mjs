import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
const { staffEmailRecipient, readStaffEmail } = require('../src/app/_shared/services/server/staffEmail.ts');
const { smtpConfig, sendGmailEmail } = require('../src/app/_shared/services/server/smtp.ts');
const nodemailer = require('nodemailer');
delete require.extensions['.ts'];

test('o e-mail do pedido vai ao comprador e o da inscrição vai ao inscrito', () => {
  const state = {
    staff: { role: 'admin' },
    accounts: [{ id: 'comprador', profile: { email: 'comprador@example.test' } }],
    orders: [{ id: 1, accountId: 'comprador', participants: [{ email: 'inscrito@example.test' }], items: [{ itemType: 'DANCE' }] }],
    enrollments: [{ id: 'inscricao-1', participant: { email: 'inscrito@example.test' } }]
  };
  assert.equal(staffEmailRecipient(state, { orderId: 1 }), 'comprador@example.test');
  assert.equal(staffEmailRecipient(state, { enrollmentId: 'inscricao-1' }), 'inscrito@example.test');
  assert.equal(staffEmailRecipient(state, { clientId: 'comprador' }), 'comprador@example.test');
  state.staff = { role: 'financeiro' };
  state.accessProfiles = [{ id: 'financeiro', grants: ['financeiro'], sections: ['financeiro/resumo'] }];
  assert.throws(() => staffEmailRecipient(state, { orderId: 1 }), { status: 403 });
  state.staff = null;
  assert.throws(() => staffEmailRecipient(state, { orderId: 1 }), { status: 401 });
});

test('o pedido de envio aceita um único registro e não usa destinatário informado no corpo', () => {
  const body = { subject: 'Resumo', text: 'Segue o resumo.', target: { orderId: 1 }, to: 'fora@example.test' };
  assert.equal(readStaffEmail(body).to, undefined);
  assert.equal(readStaffEmail(body).target.orderId, 1);
  assert.throws(() => readStaffEmail({ ...body, target: { orderId: 1, clientId: 'outro' } }), { status: 400 });
  assert.throws(() => readStaffEmail({ ...body, subject: 'Resumo\r\nCc: terceiro@example.test' }), { status: 400 });
});

test('o transporte usa Gmail por TLS, valida a resposta e omite detalhes privados nas falhas', async t => {
  assert.throws(() => smtpConfig({}), { code: 'EMAIL_NAO_CONFIGURADO' });
  const env = { SMTP_USER: 'remetente@example.test', SMTP_APP_PASSWORD: 'exemplo senha' };
  const config = smtpConfig(env);
  assert.equal(config.auth.pass, 'exemplosenha');
  const starttls = smtpConfig({ ...env, SMTP_HOST: 'smtp.example.test', SMTP_PORT: '587' });
  assert.equal(starttls.host, 'smtp.example.test');
  assert.equal(starttls.port, 587);
  assert.equal(starttls.secure, false);
  assert.equal(starttls.requireTLS, true);
  assert.throws(() => smtpConfig({ ...env, SMTP_PORT: '25' }), { code: 'EMAIL_CONFIGURACAO_INVALIDA' });
  const message = { to: 'destinatario@example.test', subject: 'Confirmação', text: 'Tudo certo.' };
  let reject = false;
  t.mock.method(nodemailer, 'createTransport', options => {
    assert.equal(options.host, 'smtp.gmail.com');
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.equal(options.auth.user, config.auth.user);
    return {
      async sendMail(payload) {
        assert.equal(payload.to.address, message.to);
        if (reject) throw new Error(config.auth.pass);
        return { accepted: [message.to] };
      }
    };
  });
  await sendGmailEmail(config, message);
  reject = true;
  await assert.rejects(sendGmailEmail(config, message), error => error.status === 502 && !error.message.includes(config.auth.pass));
});
