import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Relatórios do painel: filtros por cidade, turma e período, permissões por relatório, CSV seguro para Excel e PDF.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { buildReport, reportCatalog, reportCities, reportCsv, reportFileName, reportGroups, reportKinds } = require('../src/app/_shared/services/local/reports.ts');
const { reportPdf } = require('../src/app/_shared/services/documents/reportPdf.ts');
const { roles } = require('../src/app/_shared/services/local/workflow.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });

const participant = (name, cpf) => ({ name, cpf, email: `${name.split(' ')[0].toLowerCase()}@teste.com`, phone: '48999887766', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '', partner: '', sponsorOne: 'Ana', sponsorTwo: 'João' });
async function sample() {
  values.clear();
  await updateLocal(data => {
    const [first] = data.groups;
    const second = { ...first, id: 9001, slug: 'outra', title: 'Turma Outra', city: 'Cidade Teste', lessons: [{ id: 'L1', date: '2027-03-02T22:30:00.000Z', status: 'ENCERRADA' }, { id: 'L2', date: '2027-03-09T22:30:00.000Z', status: 'ENCERRADA' }, { id: 'L3', date: '2027-03-16T22:30:00.000Z', status: 'AGENDADA' }] };
    data.groups.push(second);
    const base = { qr: 'Q', orderId: 0, terms: [], quotaIssued: false, attendance: {} };
    data.enrollments.push(
      { ...base, id: 'E1', groupId: 9001, status: 'ATIVA', joinedAt: '2027-02-10T15:00:00.000Z', participant: participant('Bruna Teste', '52998224725'), attendance: { L1: { state: 'PRESENTE', at: '', actor: 'admin', reason: '' }, L2: { state: 'FALTA', at: '', actor: 'admin', reason: '' } }, terms: [{ version: data.terms.at(-1).version, text: '', at: '', signer: 'Bruna', signedAt: '2027-03-03T12:00:00.000Z', channel: 'ONLINE', document: { code: 'TERMO-1', contentHash: 'x' } }] },
      { ...base, id: 'E2', groupId: 9001, status: 'ATIVA', joinedAt: '2027-02-20T15:00:00.000Z', participant: participant('=Alice Formula', '11144477735') },
      { ...base, id: 'E3', groupId: 9001, status: 'CANCELADA', joinedAt: '2027-02-21T15:00:00.000Z', participant: participant('Carlos Cancelado', '39053344705') }
    );
    data.tickets.push({ code: 'T1', eventId: 1, enrollmentId: 'E1', price: 40, finance: 'PAGO', access: 'UTILIZADO', kind: 'COTA' }, { code: 'T2', eventId: 1, enrollmentId: 'E1', price: 40, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' }, { code: 'T3', eventId: 1, enrollmentId: 'E1', price: 0, finance: 'PAGO', access: 'DISPONIVEL', kind: 'CORTESIA' });
    data.orders.push({ id: 777, accountId: '', requestKey: 'r', createdAt: '2027-02-10T15:00:00.000Z', expiresAt: '2027-02-11T15:00:00.000Z', paidAt: '2027-02-10T16:00:00.000Z', status: 'PAGO', payment: 'PIX', total: 150, items: [{ eventId: 9001, itemType: 'DANCE', name: 'Turma Outra' }], participants: [participant('Bruna Teste', '52998224725')] });
  });
  return readLocal();
}

test('cada relatório tem uma permissão de operação que existe e os filtros listam cidades e turmas', async () => {
  const data = await sample();
  const grants = new Set(roles.admin.grants);
  for (const kind of reportKinds) assert.ok(grants.has(reportCatalog[kind].grant), kind);
  assert.ok(reportCities(data).includes('Cidade Teste'));
  assert.deepEqual(reportGroups(data, 'Cidade Teste').map(group => group.id), [9001]);
});

test('alunos, presenças, termos, ingressos, pagamentos e formandos respeitam turma, período e canceladas', async () => {
  const data = await sample();
  const filter = { groupId: 9001 };
  const students = buildReport(data, 'alunos', filter);
  assert.deepEqual(students.rows.map(row => row[0]), ['=Alice Formula', 'Bruna Teste']);
  assert.equal(students.rows[1][1], '529.982.247-25');
  assert.equal(students.rows[1][2], '(48) 99988-7766');
  assert.equal(buildReport(data, 'alunos', { ...filter, includeCanceled: true }).rows.length, 3);
  assert.deepEqual(buildReport(data, 'alunos', { ...filter, from: '2027-02-15' }).rows.map(row => row[0]), ['=Alice Formula']);
  assert.match(students.filters, /Turma Outra \(Cidade Teste\)/);

  const attendance = buildReport(data, 'presencas', filter);
  assert.deepEqual(attendance.columns.slice(-2), ['Aula 1 (02/03/2027)', 'Aula 2 (09/03/2027)']);
  assert.deepEqual(attendance.rows.find(row => row[0] === 'Bruna Teste').slice(2), ['2', '1', '1', '0', '50%', 'P', 'F']);
  assert.equal(buildReport(data, 'presencas', { ...filter, to: '2027-03-05' }).rows.find(row => row[0] === 'Bruna Teste')[2], '1');

  const terms = buildReport(data, 'termos', filter);
  assert.equal(terms.rows.find(row => row[0] === 'Bruna Teste')[3], 'Assinado (versão vigente)');
  assert.equal(terms.rows.find(row => row[0] === 'Bruna Teste')[7], 'TERMO-1');
  assert.equal(terms.rows.find(row => row[0] === '=Alice Formula')[3], 'Pendente');
  assert.equal(buildReport(data, 'termos', { ...filter, from: '2027-03-01' }).rows.length, 1, 'com período, só quem assinou no intervalo');

  const tickets = buildReport(data, 'ingressos', filter).rows.find(row => row[0] === 'Bruna Teste');
  assert.deepEqual(tickets.slice(2), ['2', '1', '1', '0', '1', '1', 'R$ 40,00', 'R$ 40,00'].map(value => value.replace(' ', ' ')));

  const payments = buildReport(data, 'pagamentos', filter);
  assert.deepEqual(payments.rows, [['#777', '10/02/2027', 'Bruna Teste', 'Turma Outra', 'R$ 150,00', 'Pix', 'Pago', '10/02/2027']]);
  assert.equal(buildReport(data, 'pagamentos', { ...filter, from: '2027-03-01' }).rows.length, 0);

  const graduates = buildReport(data, 'formandos', filter);
  assert.deepEqual(graduates.rows.find(row => row[0] === 'Bruna Teste').slice(3), ['Ana e João', '1', 'Não emitido', '']);
});

test('CSV abre no Excel em português e neutraliza fórmulas; PDF pagina e aceita caracteres fora da fonte', async () => {
  const data = await sample();
  const report = buildReport(data, 'alunos', { groupId: 9001 });
  const csv = reportCsv(report);
  assert.ok(csv.startsWith('﻿Nome;CPF;'));
  assert.match(csv, /\r\n'=Alice Formula;/);
  assert.equal(reportFileName(report, 'csv', new Date('2027-03-10T02:00:00Z')), 'relatorio-alunos-2027-03-09.csv');
  const big = { ...report, rows: Array.from({ length: 120 }, (_, index) => [`Pessoa ${index} 🤠`, ...report.columns.slice(1).map(() => 'texto bem comprido para ser cortado na coluna do relatório em PDF')]) };
  const bytes = await reportPdf(big, 'Grupo de Danças Coração Gaúcho', new Date('2027-03-10T12:00:00Z'));
  assert.equal(Buffer.from(bytes.slice(0, 5)).toString(), '%PDF-');
  const { PDFDocument } = await import('pdf-lib');
  assert.ok((await PDFDocument.load(bytes)).getPageCount() >= 3);
});
