import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Cadastro em massa por CSV: leitura da planilha, prévia por linha e gravação com as regras do cadastro manual.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { importClients, importEnrollments, importStudents, nameCase, parseCsv, partnersOf, planImport, rowsFromCsv, templateCsv } = require('../src/app/_shared/services/local/bulkImport.ts');
const { settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });

const csv = [
  'Nome;CPF;Telefone;E-mail;Nascimento;Sexo;Par;Coluna extra',
  'Ana Souza Teste;123.456.789-09;(48) 99999-0001;ana@example.test;15/03/1995;F;Bruno Lima;x',
  '"Carlos ""Kadu"" Pereira";111.444.777-35;48999990002;;;;;',
  'Solitario;390.533.447-05;48999990003;;;;;',
  'Ana Repetida;123.456.789-09;48999990004;;;;;'
].join('\r\n');

async function staff() {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
}

test('lê CSV do Excel com ponto e vírgula, aspas e o modelo baixado', () => {
  assert.deepEqual(parseCsv('a;"b;c";"d ""e"""\r\n1;2;3'), [['a', 'b;c', 'd "e"'], ['1', '2', '3']]);
  assert.deepEqual(parseCsv('nome,cpf\nAna,1'), [['nome', 'cpf'], ['Ana', '1']]);
  const parsed = rowsFromCsv(csv);
  assert.deepEqual(parsed.missing, []);
  assert.deepEqual(parsed.ignored, ['Coluna extra']);
  assert.equal(parsed.rows[1].name, 'Carlos "Kadu" Pereira');
  assert.equal(parsed.rows[0].line, 2);
  assert.deepEqual(rowsFromCsv('Nome;Email\nAna;a@b.c').missing, ['CPF', 'Telefone']);
  assert.equal(rowsFromCsv(templateCsv()).rows.length, 1);
});

test('a prévia aponta novos, existentes e erros por linha', async () => {
  await staff();
  const { rows } = rowsFromCsv(csv);
  const plans = planImport(readLocal(), 'clientes', rows);
  assert.deepEqual(plans.map(item => item.status), ['NOVO', 'NOVO', 'ERRO', 'ERRO']);
  assert.match(plans[2].detail, /nome completo/);
  assert.match(plans[3].detail, /repetido na planilha \(linha 2\)/);
});

test('importa clientes e alunos sem duplicar e sem disparar boas-vindas sem pedir', async () => {
  await staff();
  const { rows } = rowsFromCsv(csv);
  const before = readLocal().accounts.length;
  const result = await importClients(rows, {});
  assert.equal(result.created, 2);
  assert.equal(result.errors.length, 2);
  const data = readLocal();
  assert.equal(data.accounts.length, before + 2);
  const ana = data.accounts.find(item => item.profile.cpf === '12345678909');
  assert.equal(ana.profile.birthDate, '1995-03-15');
  assert.equal(ana.profile.gender, 'FEMININO');
  assert.ok(!data.notices.some(item => item.key.startsWith('boas-vindas:conta:')));
  assert.equal((await importClients(rows, {})).created, 0);
  const students = await importStudents(rows, { welcome: true });
  assert.equal(students.created, 2);
  assert.equal(readLocal().students.find(item => item.cpf === '12345678909').partner, 'Bruno Lima');
  assert.equal((await importStudents(rows, {})).existing, 2);
});

test('importa inscrições na turma escolhida, respeitando vagas e quem já está inscrito', async () => {
  await staff();
  const { rows } = rowsFromCsv(csv);
  const group = readLocal().groups.find(item => item.status === 'PUBLICADO');
  await assert.rejects(importEnrollments(rows, { groupId: group.id }), /forma de pagamento/);
  const result = await importEnrollments(rows, { groupId: group.id, payment: 'DINHEIRO' });
  assert.equal(result.created, 2);
  const data = readLocal();
  const enrolled = data.enrollments.filter(item => item.groupId === group.id && ['12345678909', '11144477735'].includes(item.participant.cpf));
  assert.equal(enrolled.length, 2);
  assert.ok(enrolled.every(item => item.studentId));
  const again = planImport(data, 'inscricoes', rows, { groupId: group.id, payment: 'DINHEIRO' });
  assert.equal(again.filter(item => item.status === 'EXISTENTE').length, 2);
});

test('CPF vindo do Excel: completa os zeros só quando fica válido e recusa a notação científica', async () => {
  const { cpfOf, scientificCpf } = require('../src/app/_shared/services/local/bulkImport.ts');
  assert.equal(cpfOf('1234567032'), '01234567032');
  assert.equal(cpfOf('123456797'), '00123456797');
  assert.equal(cpfOf('098.765.432-29'), '09876543229');
  assert.equal(cpfOf('123456798'), '123456798', 'inválido mesmo com zeros: fica como veio e cai na validação');
  assert.equal(scientificCpf('9,87654E+11'), true);
  assert.equal(scientificCpf('98765432100'), false);
  await staff();
  const { rows } = rowsFromCsv(['Nome;CPF;Telefone', 'Paulo  Zero Teste;1234567032;48999990010', 'Rita Excel Teste;9,87654E+11;48999990011'].join('\r\n'));
  const [ok, broken] = planImport(readLocal(), 'clientes', rows);
  assert.equal(ok.status, 'NOVO');
  assert.equal(ok.cpf, '01234567032');
  assert.equal(ok.name, 'Paulo Zero Teste');
  assert.equal(broken.status, 'ERRO');
  assert.match(broken.detail, /notação científica/);
});

// CPF válido gerado a partir de 9 dígitos (sem usar CPF de pessoas reais nos testes).
const cpf = base => { const d = [...String(base)].map(Number); for (const size of [9, 10]) { const sum = d.slice(0, size).reduce((acc, n, i) => acc + n * (size + 1 - i), 0); d.push((sum * 10) % 11 % 10); } return d.join(''); };

test('planilha de inscrições colada do Excel: título no lugar de Nome, tabulação, PAG, PAR e nomes em caixa alta', async () => {
  await staff();
  const sheet = [
    'INSCRIÇÕES PALHOÇA ÚLTIMA TURMA 2026\tCPF\tTELEFONE\tPAR\tPAG\t',
    `KEYTH FRANCIELE DE SOUZA\t${cpf(123123123)}\t48984766915\tJOSE NELI\tOK\t`,
    `JOSE  NELI MOMBACH CENTENO\t${cpf('032132132').slice(1)}\t48988770623\tKEYTH\tOK\t`,
    `ALEXSANRO TAUBE\t${cpf(456456456)}\t48984465416\tRAQUEL\tINDICACAO\t`,
    `RAQUEL ALFLEN\t${cpf(654654654)}\t48 998158476\tALEXSANDRO\t\t`,
    'EDILAINE BINA\t\t48996243574\t\t\t'
  ].join('\r\n');
  const parsed = rowsFromCsv(sheet);
  assert.deepEqual(parsed.missing, []);
  assert.equal(parsed.assumedName, 'INSCRIÇÕES PALHOÇA ÚLTIMA TURMA 2026');
  assert.equal(parsed.rows[0].paid, 'OK');
  assert.deepEqual(partnersOf(parsed.rows), ['Jose Neli Mombach Centeno', 'Keyth Franciele de Souza', 'Raquel Alflen', 'Alexsanro Taube', '']);
  assert.equal(nameCase('DJANIRA DE FATIMA DE OLIVEIRA'), 'Djanira de Fatima de Oliveira');
  assert.equal(nameCase('Ana McDonald'), 'Ana McDonald');
  const group = readLocal().groups.find(item => item.status === 'PUBLICADO');
  const options = { groupId: group.id, payment: 'PIX', unpaid: 'LINK' };
  const plans = planImport(readLocal(), 'inscricoes', parsed.rows, options);
  assert.deepEqual(plans.map(item => item.status), ['NOVO', 'NOVO', 'NOVO', 'NOVO', 'ERRO']);
  assert.deepEqual(plans.map(item => item.payment), ['PIX', 'PIX', 'LINK', 'LINK', 'LINK']);
  // A equipe corrige o CPF na prévia: a linha passa a ser importada.
  const fixed = parsed.rows.map(row => row.line === 6 ? { ...row, cpf: cpf(789789789) } : row);
  const result = await importEnrollments(fixed, options);
  assert.equal(result.created, 5);
  const data = readLocal();
  const keyth = data.enrollments.find(item => item.participant.cpf === cpf(123123123));
  assert.equal(keyth.participant.name, 'Keyth Franciele de Souza');
  assert.equal(data.students.find(item => item.cpf === cpf(123123123)).partner, 'Jose Neli Mombach Centeno');
  assert.ok(data.enrollments.some(item => item.participant.cpf === cpf('032132132')), 'CPF sem o zero da frente é completado');
  const pending = data.orders.filter(order => order.items[0]?.eventId === group.id && order.status === 'PENDENTE' && order.participants?.some(person => [cpf(456456456), cpf(654654654)].includes(person.cpf)));
  assert.equal(pending.length, 2, 'quem não está OK fica aguardando pagamento pelo link');
  const referred = pending.find(order => order.participants[0].cpf === cpf(456456456));
  assert.equal(referred.note.text, 'Planilha (PAG): INDICACAO');
  assert.equal(pending.find(order => order !== referred).note, undefined);
  await settleOrder(referred.id, 'PAGO', 'Pix recebido', 'PIX');
  const enrollment = readLocal().enrollments.find(item => item.orderId === referred.id);
  assert.equal(enrollment.notes[0].text, 'Planilha (PAG): INDICACAO');
});
