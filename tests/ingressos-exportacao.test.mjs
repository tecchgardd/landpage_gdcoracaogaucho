import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Exportação dos ingressos: a origem são os ingressos, não recibos nem baixas. Reproduz o caso dos nº 501–510
// (vinculados à aluna, entregues com recibo, em aberto, mas gravados num evento que não é mais o baile da turma).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { buildTicketExport, selectTickets, ticketRecords, sheetCsv, parseSelection, consolidatedColumns, detailedColumns, NR } = require('../src/app/_shared/services/local/ticketExport.ts');
const { xlsxBytes } = require('../src/app/_shared/utils/xlsx.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const at = '2026-11-20T22:30:15.000Z';
const lessons = Array.from({ length: 10 }, (_, index) => ({ id: `l${index + 1}`, date: '2026-11-01', status: index < 3 ? 'ENCERRADA' : 'AGENDADA' }));
const group = (id, title, eventId) => ({ id, title, city: 'Palhoça', price: 100, lessons, rules: { eventId, quotaSize: 7, requireTerm: true }, details: { initialTickets: 10, ticketPrice: 30 } });
const person = (name, cpf, phone) => ({ name, cpf, phone, email: '' });
const enrollment = (id, groupId, name, extra = {}) => ({ id, groupId, status: 'ATIVA', participant: person(name, '52998224725', '48999990000'), attendance: {}, terms: [], joinedAt: at, quotaIssued: true, ...extra });
const ticket = (code, number, extra = {}) => ({ code, number, eventId: 1, price: 30, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA', issuedAt: at, ...extra });
const alannaCodes = Array.from({ length: 10 }, (_, index) => `COTA-AL${index}`);

function fixture() {
  return {
    events: [{ id: 1, title: 'Baile de Formatura 2026', date: '2026-12-20T23:00:00.000Z', price: 30, capacity: 2000 }, { id: 2, title: 'Baile Novo', date: '2027-01-20T23:00:00.000Z', price: 30, capacity: 2000 }],
    // A turma 10 trocou o baile para o evento 2 depois da entrega da Alanna.
    groups: [group(10, 'Curso Palhoça', 2), group(11, 'Curso São José', 1)],
    enrollments: [
      enrollment('alanna', 10, 'Alanna Kern de Dutra Coria', { ticketReceipts: [{ id: 'rec-1', at, by: 'admin', signer: 'Alanna Kern de Dutra Coria', codes: alannaCodes, numbers: '501–510', signature: 'x' }] }),
      enrollment('bruno', 11, 'Bruno Teste', { ticketReceipts: [{ id: 'rec-2', at, by: 'admin', signer: 'Bruno Teste', codes: ['COTA-B1'], signature: 'x' }] }),
      enrollment('carla', 10, 'Carla Sem Ingressos', { quotaIssued: false }),
      enrollment('dani', 11, 'Dani Parcial', { ticketReceipts: [] })
    ],
    tickets: [
      ...alannaCodes.map((code, index) => ticket(code, 501 + index, { enrollmentId: 'alanna' })),
      ticket('VENDA-500', 500, { kind: undefined, orderId: 77, holder: 'Comprador Avulso', finance: 'PAGO', paidAt: at }),
      ticket('COTA-B1', 520, { enrollmentId: 'bruno', finance: 'PAGO', paidAt: at }),
      ticket('COTA-B2', 523, { enrollmentId: 'bruno', finance: 'CANCELADO', access: 'INVALIDO', closed: { as: 'DEVOLVIDO', at, by: 'admin', reason: 'Devolveu na aula' } }),
      ticket('COTA-D1', 530, { enrollmentId: 'dani', finance: 'RESERVADO' }),
      ticket('COTA-D2', 532, { enrollmentId: 'dani' }),
      ticket('PAPEL-1', 540, { kind: undefined, origin: 'PAPEL', holder: 'Avulso Papel', finance: 'PAGO', paidAt: at }),
      ticket('SEMNUM', undefined, { kind: undefined, holder: 'Antigo' })
    ],
    orders: [{ id: 77, status: 'PAGO', items: [], total: 30, createdAt: at, expiresAt: at }],
    quotaRequests: [], terms: [{ version: 1 }], exceptions: [], staffUsers: [], accessProfiles: [],
    audit: [{ id: 'a1', actor: 'admin', by: 'Coordenação', at, action: 'Recebimento de ingressos assinado', target: 'alanna', after: '10 ingresso(s)' }, { id: 'a2', actor: 'admin', by: 'Coordenação', at, action: 'Ingresso devolvido', target: 'COTA-B2', reason: 'Devolveu na aula' }]
  };
}

const col = (columns, name) => { const index = columns.findIndex(item => item.label === name); assert.ok(index >= 0, `coluna ${name}`); return index; };

test('causa: a relação antiga pegava só o evento atual da turma; a nova exportação traz os nº 501–510', () => {
  const data = fixture();
  // Filtro da antiga "Relação dos ingressos (CSV)" (local/ticketRelation.ts): só o evento atual do baile da turma.
  const old = data.tickets.filter(item => item.eventId === data.groups[0].rules.eventId);
  assert.equal(old.length, 0, 'o filtro por evento atual (2) deixava de fora os 10 ingressos gravados no evento 1');
  const { sheet, preview } = buildTicketExport(data, { format: 'DETALHADO', scope: { kind: 'TURMA', groupId: 10 } });
  assert.equal(preview.tickets, 10);
  assert.deepEqual(sheet.rows.map(row => row[col(detailedColumns, 'Número')]), ['501', '502', '503', '504', '505', '506', '507', '508', '509', '510']);
  const first = sheet.rows[0];
  assert.equal(first[col(detailedColumns, 'Aluno responsável')], 'Alanna Kern de Dutra Coria');
  assert.equal(first[col(detailedColumns, 'Recebimento assinado')], 'Sim');
  assert.equal(first[col(detailedColumns, 'Situação financeira')], 'Em aberto');
  assert.equal(first[col(detailedColumns, 'Responsável pela entrega')], 'Coordenação');
  assert.match(first[col(detailedColumns, 'Divergências')], /Evento do ingresso diferente do baile da turma/);
});

test('consolidado lista as 10 numerações reais da aluna; o 500 é de outra origem e não é atribuído a ela', () => {
  const data = fixture();
  const { sheet } = buildTicketExport(data, { format: 'CONSOLIDADO', scope: { kind: 'EVENTO', eventId: 1 } });
  const alanna = sheet.rows.find(row => row[0] === 'Alanna Kern de Dutra Coria');
  assert.equal(alanna[col(consolidatedColumns, 'Numeração inicial')], '501');
  assert.equal(alanna[col(consolidatedColumns, 'Numeração final')], '510');
  assert.equal(alanna[col(consolidatedColumns, 'Numerações vinculadas')].split(', ').length, 10);
  assert.equal(alanna[col(consolidatedColumns, 'Numerações em aberto')].split(', ').length, 10);
  assert.equal(alanna[col(consolidatedColumns, 'Recebimento assinado')], 10);
  assert.equal(alanna[col(consolidatedColumns, 'Compromisso mínimo')], 7);
  assert.equal(alanna[col(consolidatedColumns, 'Valor em aberto')], 300);
  assert.ok(!alanna[col(consolidatedColumns, 'Numerações vinculadas')].includes('500'));
  const avulsos = sheet.rows.find(row => String(row[0]).startsWith('(Sem aluno'));
  assert.match(avulsos[col(consolidatedColumns, 'Numerações vinculadas')], /500/);
  const [record] = ticketRecords(data).filter(item => item.ticket.number === 500);
  assert.equal(record.link, 'VENDA');
  assert.equal(record.enrollment, undefined);
});

test('numeração não consecutiva sai como lista real, sem preencher os buracos', () => {
  const data = fixture();
  const { sheet } = buildTicketExport(data, { format: 'CONSOLIDADO', scope: { kind: 'TURMA', groupId: 11 } });
  const dani = sheet.rows.find(row => row[0] === 'Dani Parcial');
  assert.equal(dani[col(consolidatedColumns, 'Numerações vinculadas')], '530, 532');
  assert.match(dani[col(consolidatedColumns, 'Divergências')], /Numeração não consecutiva/);
  assert.equal(dani[col(consolidatedColumns, 'Numerações em análise')], '530');
  assert.equal(dani[col(consolidatedColumns, 'Recibo de recebimento')], 'Não assinado');
  const bruno = sheet.rows.find(row => row[0] === 'Bruno Teste');
  assert.equal(bruno[col(consolidatedColumns, 'Numerações devolvidas')], '523');
  assert.equal(bruno[col(consolidatedColumns, 'Numerações pagas')], '520');
});

test('alunos sem ingressos entram no consolidado da turma e no filtro "aguardando entrega"', () => {
  const data = fixture();
  const all = buildTicketExport(data, { format: 'CONSOLIDADO', scope: { kind: 'TURMA', groupId: 10 } });
  assert.ok(all.sheet.rows.some(row => row[0] === 'Carla Sem Ingressos'));
  const waiting = buildTicketExport(data, { format: 'CONSOLIDADO', scope: { kind: 'TURMA', groupId: 10 }, filters: { delivery: ['AGUARDANDO'] } });
  assert.deepEqual(waiting.sheet.rows.map(row => row[0]), ['Carla Sem Ingressos']);
});

test('evento completo: inclui avulsos, sem número e sem vínculo; conciliação detalhado × consolidado', () => {
  const data = fixture();
  const detailed = buildTicketExport(data, { format: 'DETALHADO', scope: { kind: 'EVENTO', eventId: 1 } });
  assert.equal(detailed.preview.tickets, data.tickets.length);
  assert.equal(detailed.sheet.rows.length, data.tickets.length);
  assert.equal(new Set(detailed.sheet.rows.map(row => row[0])).size, data.tickets.length, 'nenhum ingresso duplicado');
  const consolidated = buildTicketExport(data, { format: 'CONSOLIDADO', scope: { kind: 'EVENTO', eventId: 1 } });
  assert.equal(consolidated.preview.consolidatedTickets, detailed.preview.tickets);
  const total = consolidated.sheet.rows.reduce((sum, row) => sum + Number(row[col(consolidatedColumns, 'Total de ingressos na linha')] ?? 0), 0);
  assert.equal(total, detailed.preview.tickets);
  assert.equal(detailed.sheet.rows.at(-1)[col(detailedColumns, 'Número')], NR, 'sem número vai para o fim, como "Não registrado"');
});

test('filtros explícitos: financeiro, recibo, tipo e divergência', () => {
  const data = fixture();
  const scope = { kind: 'EVENTO', eventId: 1 };
  assert.equal(selectTickets(data, scope, { finance: ['PAGO'] }).records.length, 3);
  assert.equal(selectTickets(data, scope, { finance: ['ANALISE'] }).records.length, 1);
  assert.equal(selectTickets(data, scope, { receipt: 'SEM', link: ['VINCULADO'] }).records.length, 2);
  assert.equal(selectTickets(data, scope, { category: ['VENDA', 'AVULSO'] }).records.length, 3);
  assert.equal(selectTickets(data, scope, { link: ['DEVOLVIDO'] }).records.length, 1);
  assert.ok(selectTickets(data, scope, { divergence: 'COM' }).records.every(item => item.divergences.length));
});

test('intervalo e seleção individual (números e códigos)', () => {
  const data = fixture();
  assert.equal(selectTickets(data, { kind: 'INTERVALO', eventId: 1, from: 500, to: 510 }).records.length, 11);
  assert.deepEqual([...parseSelection('501-503, 509 cota-b1').numbers], [501, 502, 503, 509]);
  assert.equal(selectTickets(data, { kind: 'SELECAO', eventId: 1, selection: '501-503, 509 cota-b1' }).records.length, 5);
});

test('divergências e histórico', () => {
  const data = fixture();
  const div = buildTicketExport(data, { format: 'DIVERGENCIAS', scope: { kind: 'EVENTO', eventId: 1 } });
  assert.ok(div.sheet.rows.some(row => row[7] === 'Ingresso sem número'));
  assert.ok(div.sheet.rows.some(row => row[7] === 'Vinculado sem recibo assinado' && row[5] === 'Dani Parcial'));
  const history = buildTicketExport(data, { format: 'HISTORICO', scope: { kind: 'EVENTO', eventId: 1 } });
  assert.ok(history.sheet.rows.some(row => row[1] === 'Ingresso devolvido' && row[5] === '523'));
  assert.ok(history.sheet.rows.some(row => row[1] === 'Recebimento de ingressos assinado' && row[2].startsWith('Alanna')));
});

test('CSV para o Excel: BOM, ponto e vírgula, data com segundos, vírgula decimal e fórmulas neutralizadas', () => {
  const data = fixture();
  data.enrollments[0].participant.name = '=HYPERLINK("x");Alanna';
  const csv = sheetCsv(buildTicketExport(data, { format: 'DETALHADO', scope: { kind: 'ALUNO', enrollmentId: 'alanna' } }).sheet);
  assert.ok(csv.startsWith('﻿'));
  assert.match(csv, /^﻿Identificador interno;Número;/);
  assert.match(csv, /;30,00;0,00;/);
  assert.match(csv, /20\/11\/2026 19:30:15/);
  assert.match(csv, /"'=HYPERLINK\(""x""\);Alanna"/);
  assert.equal(csv.split('\r\n').filter(Boolean).length, 11);
});

test('XLSX: zip válido com o número como texto (preserva zeros à esquerda)', () => {
  const bytes = xlsxBytes('Ingressos', ['Número', 'Valor'], [['001', 30], ['501', 12.5]], [1]);
  assert.deepEqual([...bytes.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  const text = new TextDecoder().decode(bytes);
  assert.match(text, /t="inlineStr"><is><t xml:space="preserve">001<\/t>/);
  assert.match(text, /<c r="B2" s="2"><v>30<\/v><\/c>/);
  assert.match(text, /xl\/worksheets\/sheet1\.xml/);
});
