import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Ingresso na arte oficial (cupom térmico de 72 mm) e a ficha de inscrição e compromisso (versão com responsável).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { ticketValues, ticketDocumentOf, formValues, enrollmentForm } = require('../src/app/_shared/services/local/documents.ts');
const { ticketDocument } = require('../src/app/_shared/services/documents/templates.ts');
const { renderPdf } = require('../src/app/_shared/services/documents/pdf.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const art = background => readFile(new URL(`../public/docs/modelos/${background}.jpg`, import.meta.url)).then(file => new Uint8Array(file));
const texts = doc => doc.pages[0].items.filter(item => item.kind === 'text').map(item => item.runs.map(run => run.text).join(''));
const event = { id: 300, slug: 'baile', title: 'Grande Baile de Formatura', subtitle: 'Turmas 2026', attraction: 'Grupo Querência', highlights: 'Traje: pilcha | Jantar no local', city: 'Palhoça', place: 'CTG Os Praianos', description: '', price: 30, capacity: 300, date: '2027-04-10T23:00:00.000Z', status: 'PUBLICADO' };
const data = { events: [event], tickets: [], groups: [], enrollments: [], orders: [], accounts: [], terms: [] };

test('o ingresso leva os dados do evento, o número, o código e o QR do próprio ingresso', () => {
  const ticket = { code: 'ING-ABC123', eventId: 300, number: 7, price: 30, finance: 'PAGO', access: 'DISPONIVEL', kind: 'COTA', holder: 'Maria da Silva' };
  const values = ticketValues(data, ticket);
  assert.equal(values.dateLine, '10 de abril');
  assert.equal(values.yearLine, 'de 2027');
  assert.equal(values.time, '20h00', 'horário de Brasília');
  assert.deepEqual(values.highlights, ['Traje: pilcha', 'Jantar no local']);
  const doc = ticketDocumentOf(data, ticket);
  const all = texts(doc);
  assert.ok(all.includes('GRANDE BAILE DE FORMATURA'));
  assert.ok(all.includes('Nº 007'));
  assert.ok(all.includes('ING-ABC123'));
  assert.ok(all.includes('Maria da Silva · ingresso do aluno'));
  assert.ok(all.includes('CTG Os Praianos - Palhoça'));
  assert.deepEqual(doc.pages[0].items.filter(item => item.kind === 'qr').map(item => item.value), ['ING-ABC123'], 'o QR leva o código, nunca o número');
  assert.equal(doc.pages[0].background, 'ingresso');
});

test('o PDF do ingresso tem o tamanho do cupom térmico (72 mm de largura) e uma página por ingresso', async () => {
  const doc = ticketDocument(ticketValues(data, { code: 'ING-XYZ', eventId: 300, number: 12, price: 30, finance: 'PAGO', access: 'DISPONIVEL' }));
  const bytes = await renderPdf(doc, art);
  const { PDFDocument } = require('pdf-lib');
  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 1);
  const { width, height } = pdf.getPage(0).getSize();
  assert.ok(Math.abs(width / 72 * 25.4 - 72) < 0.01, `largura ${width / 72 * 25.4} mm`);
  assert.ok(Math.abs(height / 72 * 25.4 - 108) < 0.1, `altura ${height / 72 * 25.4} mm`);
});

test('ingresso de evento sem data, atração e número não quebra a arte', () => {
  const values = ticketValues({ ...data, events: [{ ...event, date: '', attraction: undefined, highlights: undefined, subtitle: undefined }] }, { code: 'ING-1', eventId: 300, price: 0, finance: 'PAGO', access: 'DISPONIVEL' });
  assert.equal(values.dateLine, 'A definir');
  const all = texts(ticketDocument(values));
  assert.ok(all.includes('S/N'));
  assert.equal(ticketValues(data, { code: 'X', eventId: 999 }), null);
});

test('a ficha preenche as duas metades com os dados do aluno e da turma', () => {
  const group = { id: 201, title: 'Turma Palhoça', city: 'Palhoça', place: 'CTG', lessons: [{ date: '2026-03-02T23:00:00.000Z' }, { date: '2026-05-04T23:00:00.000Z' }], rules: { eventId: 300, quotaSize: 7, graduationLesson: 10 }, details: { weekday: 'Segunda-feira', time: '20h às 22h' } };
  const enrollment = { id: 'm1', groupId: 201, qr: 'MAT-ABCDEFGHIJKLMNOP', status: 'ATIVA', joinedAt: '2026-03-01T15:00:00.000Z', terms: [],
    participant: { name: 'João Pereira', cpf: '52998224725', phone: '48999998888', email: 'joao@example.test', address: 'Rua A', number: '10', neighborhood: 'Centro', city: 'Palhoça', state: 'SC', cep: '88130000' } };
  const local = { ...data, groups: [group], enrollments: [enrollment], company: {} };
  const values = formValues(local, enrollment);
  assert.equal(values.course.lessons, '2');
  assert.equal(values.course.end, '04/05/2026');
  const doc = enrollmentForm(local, enrollment);
  const all = texts(doc);
  assert.equal(all.filter(text => text === 'João Pereira').length, 2, 'nome na ficha e no termo');
  assert.ok(all.includes('529.982.247-25'));
  assert.ok(all.includes('março'), 'mês por extenso na linha da data');
  assert.ok(all.includes('Inscrição MAT-ABCDEFGH · confirmada'));
  assert.equal(doc.pages[0].width, 1055);
});
