import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Campo de data digitado (DD/MM/AAAA): máscara, cursor, apagar e datas inexistentes.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
const { applyDateEdit, brToIso, dateProblem, isoToBr, isValidIsoDate } = require('../src/app/_shared/utils/dateInput.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const type = keys => { let text = ''; for (const key of keys) text = applyDateEdit(text, text + key, text.length + 1).text; return text; };

test('digitação contínua monta DD/MM/AAAA sem precisar digitar as barras', () => {
  assert.equal(type('3'), '3');
  assert.equal(type('31'), '31');
  assert.equal(type('310'), '31/0');
  assert.equal(type('31122024'), '31/12/2024');
  assert.equal(type('3112202499'), '31/12/2024');
  assert.equal(type('31/12/2024'), '31/12/2024');
});

test('o cursor pula a barra ao digitar e fica no lugar ao corrigir no meio', () => {
  assert.deepEqual(applyDateEdit('31', '311', 3), { text: '31/1', caret: 4 });
  assert.deepEqual(applyDateEdit('31/12/2024', '31/1/2024', 4), { text: '31/12/024', caret: 4 });
  assert.deepEqual(applyDateEdit('31/1/2024', '31/15/2024', 5), { text: '31/15/2024', caret: 6 });
});

test('apagar a barra apaga o dígito anterior e o campo pode ser esvaziado', () => {
  assert.deepEqual(applyDateEdit('31/12', '3112', 2), { text: '31/2', caret: 1 });
  assert.deepEqual(applyDateEdit('31/', '31', 2), { text: '3', caret: 1 });
  assert.deepEqual(applyDateEdit('3', '', 0), { text: '', caret: 0 });
});

test('colar no formato do banco converte para a máscara', () => {
  assert.equal(applyDateEdit('', '2024-03-09', 10).text, '09/03/2024');
});

test('datas inexistentes, bissextos e limites', () => {
  assert.equal(brToIso('29/02/2024'), '2024-02-29');
  assert.equal(brToIso('29/02/2023'), null);
  assert.equal(brToIso('31/04/2024'), null);
  assert.equal(brToIso('00/01/2024'), null);
  assert.equal(brToIso('12/13/2024'), null);
  assert.equal(brToIso('12/03/20'), null);
  assert.equal(isValidIsoDate('1899-12-31'), false);
  assert.match(dateProblem('31/02/2024'), /inexistente/);
  assert.match(dateProblem('01/01/2030', undefined, '2026-12-13'), /até 13\/12\/2026/);
  assert.match(dateProblem('01/01/1999', '2000-01-01'), /a partir de 01\/01\/2000/);
  assert.equal(dateProblem('01/01/20'), '');
});

test('a conversão não passa por fuso: o dia digitado é o dia gravado', () => {
  assert.equal(brToIso('01/01/2025'), '2025-01-01');
  assert.equal(isoToBr('2025-01-01T00:30'), '01/01/2025');
  assert.equal(isoToBr(''), '');
});
