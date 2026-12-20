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
const compile = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText, filename);
require.extensions['.ts'] = compile;
require.extensions['.tsx'] = compile;
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { QuotaPanel } = require('../src/app/(admin)/admin/_components/QuotaPanel.tsx');
const { StudentQuotaSummary } = require('../src/app/(areadoaluno)/(portal)/_components/account/StudentQuotaSummary.tsx');
const { quotaRows, filterQuotaRows, quotaStatusLabel, quotaRequestLabel, quotaRequestStudentLabel, waitingFor, defaultDueDate } = require('../src/app/(admin)/admin/_components/quotaRows.ts');
const { seedLocalData } = require('../src/app/_shared/services/local/seed.ts');
Module._resolveFilename = resolve;
for (const [extension, original] of Object.entries(extensions)) { if (original) require.extensions[`.${extension}`] = original; else delete require.extensions[`.${extension}`]; }

const render = data => renderToStaticMarkup(createElement(QuotaPanel, { data }));
function setup() {
  const data = seedLocalData();
  const group = data.groups[0];
  group.details = { initialTickets: 6, courtesyEvery: 0 };
  group.rules = { ...group.rules, quotaLesson: 3, minimumAttendances: 1, quotaSize: 3, requireTerm: false };
  const enrollment = { id: 'aluno', qr: 'MAT-ABCD1234TOKENPRIVADO', groupId: group.id, orderId: 1, participant: data.accounts[0].profile, status: 'ATIVA', terms: [], quotaIssued: true, commitment: 1 };
  data.enrollments.push(enrollment);
  const ticket = (number, finance, kind = 'COTA') => ({ enrollmentId: enrollment.id, code: 'TOKENPRIVADO' + number, eventId: 100, price: 30, access: 'DISPONIVEL', number, finance, kind });
  data.tickets.push(ticket(15, 'PAGO'), ticket(16, 'ABERTO'), ticket(17, 'RESERVADO'), ticket(18, 'PAGO', 'CORTESIA'), ticket(19, 'CANCELADO'), { ...ticket(20, 'PAGO'), enrollmentId: undefined, kind: undefined });
  return { data, group, enrollment };
}

test('a lista exibe as regras da turma e a matrícula curta, sem expor credenciais', () => {
  const { data, enrollment } = setup();
  const html = render(data);
  for (const value of ['Entrega inicial de 6', 'compromisso de 3 vendas', '3ª aula', 'Benefícios desativados', 'Opcional', 'Visível ao aluno', 'MAT-ABCD1234', 'Compromisso cumprido']) assert.ok(html.includes(value), value);
  for (const value of [enrollment.participant.cpf, enrollment.participant.phone, 'TOKENPRIVADO']) assert.equal(html.includes(value), false);
});

test('meta, saldo e solicitações simultâneas são filtráveis. Cortesia, avulso e cancelado não entram no saldo', () => {
  const { data, group, enrollment } = setup();
  enrollment.quotaPlan = { dueAt: '2026-01-01T00:00:00Z' };
  const rows = quotaRows(data, group, Date.parse('2026-01-02T00:00:00Z'));
  const [row] = rows;
  assert.deepEqual([row.delivered, row.open, row.reserved, row.paid, row.courtesies, row.unsigned], [3, 1, 1, 1, 1, 4]);
  for (const situation of ['CUMPRIDA', 'EM_ABERTO', 'EM_ANALISE', 'VENCIDA', 'SEM_RECIBO']) {
    assert.equal(filterQuotaRows(data, rows, 'demo aluna', situation).length, 1, situation);
  }
  assert.equal(filterQuotaRows(data, rows, 'Nº 015', 'SEM_COTA').length, 0);
  assert.equal(filterQuotaRows(data, rows, '#015', '').length, 1);
  assert.equal(filterQuotaRows(data, rows, '#020', '').length, 0);
});

test('solicitação de baixa não expira: segue aguardando a equipe, com o tempo de espera', () => {
  const { data, enrollment } = setup();
  data.tickets = [data.tickets[2]];
  const request = { id: 'pedido', enrollmentId: enrollment.id, codes: [data.tickets[0].code], total: 30, status: 'NOVA', createdAt: '2000-01-01T00:00:00Z', expiresAt: '2000-01-02T00:00:00Z' };
  data.quotaRequests.push(request);
  data.incidents.push({ id: 'oc1', enrollmentId: enrollment.id, kind: 'SOLICITACAO_BAIXA', quotaRequestId: request.id, reason: 'Solicitação de baixa', createdAt: request.createdAt });
  const html = render(data);
  assert.match(html, /<span>Solicitações<\/span><span[^>]*>1<\/span>/);
  assert.match(html, /Conferir solicitação/);
  assert.match(html, /aguardando há \d+ dias/);
  assert.match(html, /ocorrencias\?ocorrencia=oc1/);
  assert.match(html, /data-label="Prazo"[^>]*>Aguardando confirmação/);
  assert.doesNotMatch(html, /Quitado|expira/);
  assert.equal(data.tickets[0].finance, 'RESERVADO');
});

test('pedido de mais ingressos em aberto aparece na linha do aluno com o link da ocorrência', () => {
  const { data, enrollment } = setup();
  data.incidents.push({ id: 'oc2', enrollmentId: enrollment.id, kind: 'PEDIDO_INGRESSOS', quantity: 4, reason: 'Pedido de 4 ingresso(s) a mais.', createdAt: '2026-12-01T00:00:00Z' });
  assert.match(render(data), /href="[^"]*ocorrencias\?ocorrencia=oc2"[^>]*>Pediu 4 ingresso\(s\) a mais/);
  data.incidents[data.incidents.length - 1].decision = 'ARQUIVADA';
  assert.doesNotMatch(render(data), /Pediu 4/);
});

test('glossário único: situação do ingresso e da solicitação sem os nomes internos', () => {
  const base = { access: 'DISPONIVEL' };
  assert.equal(quotaStatusLabel({ ...base, finance: 'ABERTO' }), 'A pagar');
  assert.equal(quotaStatusLabel({ ...base, finance: 'RESERVADO' }), 'Aguardando confirmação');
  assert.equal(quotaStatusLabel({ ...base, finance: 'PAGO' }), 'Pago');
  assert.equal(quotaStatusLabel({ ...base, finance: 'CANCELADO', closed: { as: 'DEVOLVIDO' } }), 'Devolvido');
  assert.equal(quotaStatusLabel({ ...base, finance: 'CANCELADO', closed: { as: 'CANCELADO', previous: 'PAGO' } }), 'Cancelado');
  for (const status of ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO']) assert.equal(quotaRequestLabel(status), 'Recebida');
  assert.deepEqual(['PAGA', 'REJEITADA'].map(quotaRequestLabel), ['Paga', 'Devolvida']);
  assert.equal(quotaRequestStudentLabel('LINK_ENVIADO'), 'Aguardando resposta da equipe');
  assert.equal(quotaRequestStudentLabel('PAGA'), 'Paga');
  const now = Date.parse('2026-12-20T12:00:00Z');
  assert.equal(waitingFor('2026-12-20T07:00:00Z', now), 'há 5 h');
  assert.equal(waitingFor('2026-12-20T11:40:00Z', now), 'há 20 min');
  assert.equal(waitingFor('2026-12-18T11:00:00Z', now), 'há 2 dias');
});

test('prazo sugerido nunca fica depois do baile nem antes de hoje', () => {
  const now = Date.parse('2026-12-20T15:00:00Z');
  assert.equal(defaultDueDate(undefined, now), '2027-01-04');
  assert.equal(defaultDueDate('2027-03-01T23:00:00Z', now), '2027-01-04');
  assert.equal(defaultDueDate('2026-12-24T23:00:00Z', now), '2026-12-23');
  assert.equal(defaultDueDate('2026-12-20T23:00:00Z', now), '2026-12-20');
});

test('caixa de entrada mostra o nome no benefício, e a linha traz Dar baixa e o menu de ações', () => {
  const { data, group, enrollment } = setup();
  group.details = { initialTickets: 6, courtesyEvery: 1 };
  data.benefits = [{ id: 'b1', enrollmentId: enrollment.id, groupId: group.id, milestone: 1, paid: 1, createdAt: '2026-12-01T00:00:00Z', status: 'PENDENTE' }];
  const html = render(data);
  assert.match(html, /<span>Benefícios<\/span><span[^>]*>1<\/span>/);
  assert.match(html, /Dar baixa \(1\)/);
  assert.match(html, new RegExp(`aria-label="Mais ações de ${enrollment.participant.name}"`));
  assert.match(html, /Atualizar prazos \(1\)/);
  assert.doesNotMatch(html, /\bcotas?\b/i);
});

test('Minha Conta mostra os mesmos números da equipe, sem contar cortesia como entrega', () => {
  const { data, group, enrollment } = setup();
  const html = renderToStaticMarkup(createElement(StudentQuotaSummary, { data, group, enrollment }));
  // 3 vendas (pago, a pagar e aguardando); cortesia e cancelado ficam de fora.
  assert.match(html, /Entregues<\/dt><dd[^>]*>3</);
  assert.match(html, /Pagos<\/dt><dd[^>]*>1</);
  assert.equal(html.includes('TOKENPRIVADO'), false);
});

test('a tela abre direto na turma quando não há decisões e mantém as regras recolhidas', () => {
  const { data } = setup();
  const html = render(data);
  assert.doesNotMatch(html, /aria-labelledby="caixa-ingressos"/);
  assert.match(html, /<details[^>]*><summary[^>]*>[^<]*Ver regras/);
  assert.doesNotMatch(html, /<details[^>]* open/);
});
