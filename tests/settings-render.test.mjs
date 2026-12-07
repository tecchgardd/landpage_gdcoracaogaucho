import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const Module = require('node:module');
const resolve = Module._resolveFilename;
const extensions = { ts: require.extensions['.ts'], tsx: require.extensions['.tsx'] };
const root = new URL('../src/', import.meta.url);
Module._resolveFilename = function (request, ...args) { return resolve.call(this, request.startsWith('@/') ? fileURLToPath(new URL(request.slice(2), root)) : request, ...args); };
const compile = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText, filename);
require.extensions['.ts'] = compile;
require.extensions['.tsx'] = compile;
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { SiteContentPanel } = require('../src/app/(admin)/admin/_components/SettingsModule.tsx');
const { seedLocalData } = require('../src/app/_shared/services/local/seed.ts');
Module._resolveFilename = resolve;
for (const [extension, original] of Object.entries(extensions)) { if (original) require.extensions[`.${extension}`] = original; else delete require.extensions[`.${extension}`]; }

test('editor de site abre a seção inicial sem acessar listas das outras abas', () => {
  const html = renderToStaticMarkup(createElement(SiteContentPanel, { data: seedLocalData() }));
  assert.ok(html.includes('Título grande'));
  assert.ok(html.includes('Salvar seção'));
  assert.ok(!html.includes('As quatro etapas'));
});
