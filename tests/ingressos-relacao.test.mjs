import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Relação dos ingressos (auditoria): vínculo sem recibo nunca aparece como recebido; o que falta sai "não registrado".
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
const { ticketRelation, ticketRelationColumns, NOT_RECORDED } = require('../src/app/_shared/services/local/ticketRelation.ts');

const at = '2026-12-10T15:00:00.000Z';
const enrollment = (id, name, receipts = []) => ({ id, groupId: 1, status: 'ATIVA', participant: { name, cpf: '12345678901' }, ticketReceipts: receipts });
const ticket = (code, number, extra = {}) => ({ code, number, eventId: 5, enrollmentId: 'e1', price: 30, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA', ...extra });
const data = {
  events: [{ id: 5, title: 'Baile' }], groups: [{ id: 1, title: 'Curso de Dança Palhoça' }],
  enrollments: [enrollment('e1', 'Ana'), enrollment('e2', 'Bia', [{ id: 'r1', at, by: 'admin', signer: 'Bia', codes: ['B1'] }])],
  tickets: [
    ticket('A2', 2), ticket('B1', 1, { enrollmentId: 'e2', finance: 'PAGO', paidAt: at }),
    ticket('A3', 3, { finance: 'CANCELADO', access: 'INVALIDO', closed: { as: 'DEVOLVIDO', at, by: 'admin' } }),
    ticket('S1', 4, { enrollmentId: undefined, kind: undefined, orderId: 9, finance: 'PAGO' }), ticket('X1', 1, { eventId: 6 })
  ],
  quotaRequests: [], audit: [{ id: 'h', actor: 'sistema', at, action: 'Ingressos entregues ao aluno', target: 'e1' }]
};

test('uma linha por ingresso do baile, na ordem da numeração', () => {
  const rows = ticketRelation(data, 5);
  assert.deepEqual(rows.map(row => row[0]), ['001', '002', '003', '004']);
  assert.ok(rows.every(row => row.length === ticketRelationColumns.length));
});

test('vínculo sem recibo é "não comprovado"; com recibo traz quem assinou', () => {
  const col = name => ticketRelationColumns.indexOf(name);
  const [b1, a2, a3, s1] = ticketRelation(data, 5);
  assert.equal(a2[col('Recebimento')], 'Recebimento não comprovado');
  assert.equal(a2[col('Recebido em')], NOT_RECORDED);
  assert.equal(a2[col('Origem')], 'Entrega automática do sistema (sem assinatura)');
  assert.equal(b1[col('Recebimento')], 'Recebimento assinado');
  assert.equal(b1[col('Assinado por')], 'Bia');
  assert.equal(b1[col('Financeiro')], 'Pago');
  assert.equal(a3[col('Vínculo')], 'Devolvido');
  assert.equal(a3[col('Validade')], 'Cancelado');
  assert.equal(s1[col('Recebimento')], '—');
  assert.equal(s1[col('Baixa em')], NOT_RECORDED);
  assert.equal(b1[col('CPF')], '***.456.789-**');
});
