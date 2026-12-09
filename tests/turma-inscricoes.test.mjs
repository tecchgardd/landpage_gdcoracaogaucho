import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Reabertura das inscrições de turma já iniciada: prazo pela aula-limite, situação exibida e extensão do prazo.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
globalThis.window = new EventTarget();
const values = new Map();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
const { reopenLesson, signupExpired, signupOpen } = require('../src/app/_shared/services/local/catalog.ts');
const { stageOf } = require('../src/app/_shared/services/local/adminPeople.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

// Quartas às 20h (Brasília) a partir de 18/11/2026; a 1ª aula já aconteceu.
const lessons = Array.from({ length: 10 }, (_, i) => ({ number: i + 1, date: new Date(Date.UTC(2026, 10, 18 + i * 7, 23)).toISOString(), status: i === 0 ? 'REALIZADA' : 'AGENDADA' }));
const group = (signupUntilLesson, stage) => ({ id: 1, title: 'Turma', status: 'PUBLICADO', lessons, rules: { signupUntilLesson }, details: stage ? { stage } : {} });
const at = (iso) => Date.parse(iso);

test('turma já iniciada continua com inscrições abertas até o fim do dia da aula-limite', () => {
  const g = group(4);
  assert.equal(signupExpired(g, at('2026-12-10T02:00:00Z')), false); // 09/12, 23h em Brasília
  assert.equal(signupExpired(g, at('2026-12-10T03:30:00Z')), true);  // 10/12, 00h30
});

test('a situação mostra "Inscrições abertas" enquanto o prazo vale, mesmo depois da 1ª aula', { skip: Date.now() > at('2026-12-10T02:59:59Z') ? 'depende da data: o prazo da 4ª aula já venceu' : false }, () => {
  assert.equal(stageOf(group(4)), 'INSCRICOES');
  assert.equal(signupOpen(group(4)), true);
});

test('"Em andamento" escolhido pela equipe e prazo vencido mostram a turma em andamento', () => {
  assert.equal(stageOf(group(10, 'ANDAMENTO')), 'ANDAMENTO');
  assert.equal(stageOf(group(1)), 'ANDAMENTO');
});

test('reabrir com o prazo vencido estende até a próxima aula cujo dia ainda não acabou', () => {
  assert.equal(reopenLesson(group(4), at('2026-12-10T12:00:00Z')), 5);   // depois da 4ª aula: vai para a 5ª (16/12)
  assert.equal(reopenLesson(group(4), at('2026-12-16T20:00:00Z')), 5);   // dia da 5ª aula: ainda vale a 5ª
  assert.equal(reopenLesson(group(4), at('2026-12-02T12:00:00Z')), 4);   // prazo ainda em vigor: não muda
  assert.equal(reopenLesson(group(4), at('2027-03-01T12:00:00Z')), null); // sem aula futura
});
