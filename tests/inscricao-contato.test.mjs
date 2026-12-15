import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Inscrição: e-mail opcional (validado só quando informado) e WhatsApp obrigatório, normalizado para +55.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { normalizeParticipant, validateParticipant } = require('../src/app/_shared/services/local/accounts.ts');
const { internationalPhone, maskPhoneInput, nationalPhone, phoneLabel } = require('../src/app/_shared/utils/validators.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const person = extra => normalizeParticipant({ name: 'Maria da Silva', cpf: '529.982.247-25', phone: '(51) 99876-5432', cep: '90000-000', address: 'Rua A', number: '10', neighborhood: 'Centro', city: 'Porto Alegre', state: 'RS', ...extra });

test('inscrição sem e-mail é aceita e nenhum e-mail é inventado', () => {
  const participant = person({ email: '' });
  assert.doesNotThrow(() => validateParticipant(participant));
  assert.equal(participant.email, '');
});

test('e-mail informado precisa ter formato válido', () => {
  assert.throws(() => validateParticipant(person({ email: 'maria@' })), /e-mail/);
  assert.doesNotThrow(() => validateParticipant(person({ email: 'maria@exemplo.com.br' })));
});

test('a conta do site continua exigindo e-mail para o login', () => {
  assert.throws(() => validateParticipant(person({ email: '' }), { emailRequired: true }), /e-mail/);
});

test('inscrição sem WhatsApp ou com número inválido é recusada', () => {
  assert.throws(() => validateParticipant(person({ phone: '' })), /WhatsApp/);
  assert.throws(() => validateParticipant(person({ phone: '(05) 9999-9999' })), /WhatsApp/);
  assert.throws(() => validateParticipant(person({ phone: '(51) 8987-65432' })), /WhatsApp/);
});

test('WhatsApp aceita +55, 55 e 0 na frente e é guardado com DDD + número', () => {
  assert.equal(nationalPhone('+55 (51) 99876-5432'), '51998765432');
  assert.equal(nationalPhone('5551998765432'), '51998765432');
  assert.equal(nationalPhone('051998765432'), '51998765432');
  assert.equal(person({ phone: '+55 51 99876-5432' }).phone, '51998765432');
  assert.equal(internationalPhone('(51) 99876-5432'), '+5551998765432');
  assert.equal(internationalPhone('123'), '');
  assert.equal(maskPhoneInput('5199876'), '(51) 9987-6');
  assert.equal(phoneLabel('51998765432'), '+55 (51) 99876-5432');
});
