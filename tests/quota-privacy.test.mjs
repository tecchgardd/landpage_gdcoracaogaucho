import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { scopeState } = require('../src/app/_shared/services/server/db/scope.ts');
const { seedLocalData } = require('../src/app/_shared/services/local/seed.ts');
const { eventAvailability } = require('../src/app/_shared/services/local/catalog.ts');
const { financialStatement } = require('../src/app/_shared/services/local/financeReporting.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

function fixture() {
  const data = seedLocalData();
  const at = '2026-10-17T15:00:00.000Z';
  const enrollmentId = 'matricula';
  const codes = ['codigo-privado'];
  const receipt = { signer: 'Signatário de teste', signature: 'assinatura-privada', codes };
  data.enrollments = [{ id: enrollmentId, groupId: 201, accountId: 'aluna', orderId: 1, joinedAt: at, status: 'ATIVA',
    participant: { name: 'Aluna de teste' }, terms: [], attendance: {}, quotaIssued: true, ticketReceipts: [receipt] }];
  const ticket = { eventId: 100, number: 3, code: codes[0], price: 30, finance: 'PAGO', access: 'DISPONIVEL', holder: 'Portador de teste', holderCpf: 'cpf-privado' };
  data.tickets = [
    { ...ticket, enrollmentId, kind: 'COTA' },
    { ...ticket, enrollmentId, kind: 'EXTRA', number: 4, code: 'estorno-privado', finance: 'CANCELADO', access: 'INVALIDO',
      closed: { as: 'DEVOLVIDO', by: 'financeiro', at, previous: 'PAGO', reason: 'motivo-privado' } },
    { ...ticket, number: 5, code: 'avulso-privado', accountId: 'comprador', orderId: 2 }
  ];
  data.quotaRequests = [{ id: 'pedido-baixa', enrollmentId, status: 'PAGA', paidAt: at, total: 30, codes, evidence: 'referencia-privada' }];
  data.audit = [
    { action: 'Baixa manual', target: 'estorno-privado', reason: 'referencia-privada', at },
    { action: 'Ingressos devolvidos', target: enrollmentId, reason: 'motivo-privado', at },
    { action: 'Recebimento de ingressos assinado', target: enrollmentId, after: receipt.signer, at }
  ];
  data.benefits = [{ enrollmentId, ticketCode: 'beneficio-privado', note: 'motivo-privado' }];
  return data;
}

test('visitantes e terceiros recebem só os campos de ocupação mesmo quando falta vínculo', () => {
  for (const session of [null, undefined, 'outra-conta']) {
    const data = fixture();
    data.session = session;
    delete data.enrollments[0].accountId;
    const view = scopeState(data);
    assert.doesNotMatch(JSON.stringify(view), /privad[oa]|Signatário de teste|Portador de teste/);
    assert.deepEqual(Object.keys(view.tickets[0]).sort(), ['access', 'code', 'eventId', 'finance', 'price']);
    assert.equal(view.tickets[0].price, 0);
    assert.equal(eventAvailability(view, data.events[0]), eventAvailability(data, data.events[0]));
  }
});

test('comprador mantém o avulso e apenas a aluna vinculada tem acesso aos ingressos da matrícula', () => {
  const data = fixture();
  data.tickets[0].accountId = 'comprador';
  const buyer = scopeState({ ...data, session: 'comprador' });
  assert.deepEqual(buyer.tickets[2], data.tickets[2]);
  assert.doesNotMatch(JSON.stringify(buyer), /codigo-privado|estorno-privado|motivo-privado|assinatura-privada|referencia-privada/);
  assert.deepEqual(buyer.quotaRequests, []);
  const owner = scopeState({ ...data, session: 'aluna' });
  assert.deepEqual(owner.tickets.slice(0, 2), data.tickets.slice(0, 2));
  assert.deepEqual(owner.quotaRequests[0].codes, data.quotaRequests[0].codes);
  assert.doesNotMatch(JSON.stringify(owner), /avulso-privado/);
});

test('recibos e evidências exigem acesso a Ingressos, inclusive com menus personalizados', () => {
  const data = fixture();
  const snapshot = structuredClone(data);
  const staff = (role, options = {}) => scopeState({ ...data, staff: { role, ...options },
    accessProfiles: [{ id: 'pedidos', grants: ['financeiro'], sections: ['financeiro'] }] });
  for (const view of [staff('professor'), staff('financeiro', { profileId: 'pedidos' }), staff('admin', { mustChangePassword: true })]) {
    assert.doesNotMatch(JSON.stringify(view), /privad[oa]|Signatário de teste|Portador de teste/);
    assert.equal(view.tickets[0].enrollmentId, 'matricula');
    assert.equal(view.tickets[0].finance, 'PAGO');
  }
  const gate = staff('evento');
  assert.equal(gate.tickets[0].code, data.tickets[0].code);
  assert.doesNotMatch(JSON.stringify(gate), /assinatura-privada|referencia-privada|motivo-privado|Signatário de teste/);
  const finance = staff('financeiro');
  assert.deepEqual(finance.enrollments[0].ticketReceipts, data.enrollments[0].ticketReceipts);
  assert.deepEqual(finance.quotaRequests, data.quotaRequests);
  assert.deepEqual(finance.tickets, data.tickets);
  assert.deepEqual(data, snapshot);
});

test('perfil só de extrato apura baixas antigas e estornos sem receber assinaturas ou comprovantes', () => {
  const data = fixture();
  data.staff = { role: 'financeiro', profileId: 'extrato' };
  data.accessProfiles = [{ id: 'extrato', grants: ['financeiro'], sections: ['financeiro/lancamentos'] }];
  const view = scopeState(data);
  assert.doesNotMatch(JSON.stringify(view), /assinatura-privada|referencia-privada|Signatário de teste/);
  assert.equal(financialStatement(view).lines.length, 3);
  assert.deepEqual(financialStatement(view), financialStatement(data));
});

test('professor com turmas definidas recebe só matrículas, ingressos, alunos e contas das suas turmas', () => {
  const data = fixture();
  data.accounts = [{ id: 'aluna', profile: { name: 'Aluna de teste', cpf: '52998224725' } }, { id: 'outra', profile: { name: 'Pessoa de outra turma', cpf: 'cpf-outra-turma' } }];
  data.students = [{ id: 'est-1', clientId: 'aluna', name: 'Aluna de teste' }, { id: 'est-2', clientId: 'outra', name: 'Pessoa de outra turma' }];
  data.enrollments[0].studentId = 'est-1';
  data.enrollments.push({ id: 'outra-matricula', groupId: 202, accountId: 'outra', studentId: 'est-2', orderId: 3, joinedAt: '2026-10-17T15:00:00.000Z', status: 'ATIVA',
    participant: { name: 'Pessoa de outra turma' }, terms: [], attendance: {}, quotaIssued: true });
  data.tickets.push({ eventId: 100, number: 9, code: 'codigo-outra-turma', price: 30, finance: 'ABERTO', access: 'DISPONIVEL', enrollmentId: 'outra-matricula', kind: 'COTA' });
  data.quotaRequests.push({ id: 'pedido-outra', enrollmentId: 'outra-matricula', status: 'PAGA', total: 30, codes: ['codigo-outra-turma'] });
  const user = groupIds => ({ id: 'prof', name: 'Professor', email: 'prof@example.com', profileId: 'professor', active: true, groupIds, password: { salt: '', digest: '' } });
  const view = groupIds => scopeState({ ...data, staff: { role: 'professor', userId: 'prof' }, staffUsers: [user(groupIds)] });

  const own = view([201]);
  assert.deepEqual(own.enrollments.map(item => item.id), ['matricula']);
  assert.deepEqual(own.students.map(item => item.id), ['est-1']);
  assert.deepEqual(own.accounts.map(item => item.id), ['aluna']);
  assert.doesNotMatch(JSON.stringify(own), /outra-turma|Pessoa de outra turma|pedido-outra/);
  assert.equal(own.tickets.length, data.tickets.length, 'a ocupação do baile continua inteira');
  assert.equal(eventAvailability(own, data.events[0]), eventAvailability(data, data.events[0]));

  // Sem turmas definidas, ou com Clientes/Financeiro, nada muda.
  assert.equal(view(undefined).enrollments.length, 2);
  assert.equal(view([]).accounts.length, 2);
  const finance = scopeState({ ...data, staff: { role: 'financeiro', userId: 'prof' }, staffUsers: [{ ...user([201]), profileId: 'financeiro' }] });
  assert.equal(finance.enrollments.length, 2);
  assert.deepEqual(finance.tickets, data.tickets);
});

test('aluno não recebe anotações, notas de contato nem justificativas da equipe na própria matrícula', () => {
  const data = fixture();
  Object.assign(data.enrollments[0], {
    notes: [{ id: 'n1', at: '2026-10-17T15:00:00.000Z', actor: 'admin', text: 'anotacao-interna' }],
    contacts: [{ id: 'c1', at: '2026-10-17T15:00:00.000Z', channel: 'WHATSAPP', reason: 'Cobrança', note: 'nota-interna', by: 'Equipe' }],
    release: { at: '2026-10-17T15:00:00.000Z', by: 'Equipe', justification: 'justificativa-interna' },
    quotaCanceled: { at: '2026-10-17T15:00:00.000Z', by: 'financeiro', reason: 'cancelamento-interno' }
  });
  const owner = scopeState({ ...data, session: 'aluna' });
  assert.doesNotMatch(JSON.stringify(owner.enrollments[0]), /anotacao-interna|nota-interna|justificativa-interna|cancelamento-interno/);
  assert.equal(owner.enrollments[0].contacts[0].reason, 'Cobrança');
  assert.equal(owner.enrollments[0].release.at, data.enrollments[0].release.at);
  assert.equal(owner.enrollments[0].quotaCanceled.at, data.enrollments[0].quotaCanceled.at);
  const staff = scopeState({ ...data, staff: { role: 'admin' } });
  assert.equal(staff.enrollments[0].notes[0].text, 'anotacao-interna');
});

test('solicitação antiga com prazo vencido continua reservada na consulta do aluno, que vê só os próprios pedidos', () => {
  const data = fixture();
  data.tickets[0].finance = 'RESERVADO';
  data.quotaRequests = [{ id: 'reserva', enrollmentId: 'matricula', status: 'LINK_ENVIADO', total: 30, codes: ['codigo-privado'], createdAt: '2026-10-17T15:00:00.000Z', expiresAt: new Date(Date.now() - 1000).toISOString() }];
  data.incidents = [
    { id: 'oc-1', enrollmentId: 'matricula', kind: 'SOLICITACAO_BAIXA', quotaRequestId: 'reserva', quantity: 1, reason: 'texto-interno', createdAt: '2026-10-17T15:00:00.000Z' },
    { id: 'oc-2', enrollmentId: 'matricula', reason: 'ocorrencia-da-equipe', createdAt: '2026-10-17T15:00:00.000Z' },
    { id: 'oc-3', enrollmentId: 'outra', kind: 'PEDIDO_INGRESSOS', quantity: 2, reason: 'pedido-de-outro', createdAt: '2026-10-17T15:00:00.000Z' }
  ];
  const owner = scopeState({ ...data, session: 'aluna' });
  assert.equal(owner.tickets[0].finance, 'RESERVADO');
  assert.equal(owner.quotaRequests[0].status, 'LINK_ENVIADO');
  assert.deepEqual(owner.incidents.map(item => [item.id, item.kind, item.decision]), [['oc-1', 'SOLICITACAO_BAIXA', undefined]]);
  assert.doesNotMatch(JSON.stringify(owner.incidents), /texto-interno|ocorrencia-da-equipe|pedido-de-outro/);
  assert.deepEqual(scopeState({ ...data, session: null }).incidents, []);
});
