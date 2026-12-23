import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import zlib from 'node:zlib';
import ts from 'typescript';

// Recibo de entrega dos ingressos (assinatura obrigatória, falha de gravação, nova tentativa sem duplicar) e o bloqueio
// por ingressos não recebidos, que só vale a partir da 4ª aula e só sai com recibo assinado.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { changeLesson } = require('../src/app/_shared/services/local/workflow.ts');
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { deliverTickets, deliveryPending, receiptBlockLesson } = require('../src/app/_shared/services/local/courseRules.ts');
const { registerPaperQuota, signTicketReceipt } = require('../src/app/_shared/services/local/course.ts');
const { setSignatureInkCheck } = require('../src/app/_shared/services/local/termSigning.ts');
const { signatureInk } = require('../src/app/_shared/services/server/signatureInk.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
let failWrites = 0;
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => { if (failWrites > 0) { failWrites--; throw new Error('QuotaExceededError: armazenamento cheio'); } values.set(key, value); } };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const enrollmentOf = id => readLocal().enrollments.find(item => item.id === id);
const info = id => restrictionsOf(readLocal(), enrollmentOf(id));
const ticketsOf = id => readLocal().tickets.filter(item => item.enrollmentId === id && item.finance !== 'CANCELADO');
const blockOf = id => (enrollmentOf(id).pendencies ?? []).find(item => item.type === 'INGRESSOS_NAO_RECEBIDOS');

// PNG RGBA de verdade, como o canvas gera: com traço (ink) ou em branco.
function png(width, height, ink) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (ink(x, y)) raw.writeUInt32BE(0x111111ff, y * (width * 4 + 1) + 1 + x * 4);
  const chunk = (type, body) => { const head = Buffer.alloc(4); head.writeUInt32BE(body.length); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(Buffer.concat([Buffer.from(type), body]))); return Buffer.concat([head, Buffer.from(type), body, crc]); };
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  return 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}
const signed = png(240, 80, (x, y) => Math.abs(y - (40 + Math.round(Math.sin(x / 12) * 20))) < 3 && x > 10 && x < 230);
const blank = png(240, 80, () => false);
const dot = png(240, 80, (x, y) => x > 118 && x < 122 && y > 38 && y < 42);

// Aluno pago na turma 201, com o termo aceito (isola a regra da entrega).
async function student({ deliveryLesson } = {}) {
  values.clear(); failWrites = 0;
  await enterDemo();
  if (deliveryLesson) await updateLocal(data => { data.groups.find(item => item.id === 201).rules.quotaLesson = deliveryLesson; });
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const order = await createEnrollmentOrder(201, [person], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste do recibo');
  const enrollment = readLocal().enrollments.find(item => item.orderId === order);
  await updateLocal(data => { data.enrollments.find(item => item.id === enrollment.id).terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
  return { id: enrollment.id, group: () => readLocal().groups.find(item => item.id === 201) };
}
async function closeLesson(group, index) {
  await setStaff('professor');
  const target = group().lessons[index];
  await changeLesson(201, target.id, 'abrir');
  await changeLesson(201, target.id, 'encerrar');
  return target;
}

test('assinatura obrigatória: sem traço válido nada é entregue nem vinculado; o servidor confere os pixels do PNG', async () => {
  const { id } = await student();
  await setStaff('professor');
  for (const signature of ['', 'data:image/png;base64,AAAA', 'data:image/jpeg;base64,' + 'A'.repeat(400), 'data:image/png;base64,' + 'A'.repeat(400_100)]) {
    await assert.rejects(deliverTickets(id, { signature }), error => error.code === 'ASSINATURA_INVALIDA', `recusa ${signature.slice(0, 30)}`);
  }
  await assert.rejects(deliverTickets(id, { signature: 'data:image/png;base64,' + 'A'.repeat(400_100) }), /grande demais/);
  setSignatureInkCheck(bytes => signatureInk(bytes) > 0);
  try {
    await assert.rejects(deliverTickets(id, { signature: blank }), /não foi reconhecida/, 'quadro em branco');
    await assert.rejects(deliverTickets(id, { signature: dot }), /não foi reconhecida/, 'um ponto solto não é assinatura');
    assert.equal(ticketsOf(id).length, 0);
    assert.ok(!enrollmentOf(id).quotaIssued);
    assert.equal(enrollmentOf(id).ticketReceipts, undefined);
    const result = await deliverTickets(id, { signature: signed, signer: 'Quem Recebeu' });
    assert.equal(result.count, 10);
    const [receipt] = enrollmentOf(id).ticketReceipts;
    assert.deepEqual(receipt.codes.sort(), ticketsOf(id).map(item => item.code).sort(), 'o recibo é dos ingressos efetivamente entregues');
    assert.equal(receipt.signer, 'Quem Recebeu');
    assert.equal(receipt.signature, signed);
    assert.ok(ticketsOf(id).every(item => item.enrollmentId === id && item.kind === 'COTA'));
    assert.equal(enrollmentOf(id).terms.length, 1, 'o recibo não mexe no termo de compromisso');
  } finally { setSignatureInkCheck(() => true); }
});

test('falha de gravação: nenhum recibo nem ingresso fica registrado; a nova tentativa entrega uma vez só', async () => {
  const { id } = await student();
  await setStaff('professor');
  const before = readLocal().events.map(item => item.ticketSeq ?? 0);
  failWrites = 1;
  await assert.rejects(deliverTickets(id, { signature: signed, requestId: 'tentativa-falha-1' }), /armazenamento cheio/);
  assert.equal(ticketsOf(id).length, 0);
  assert.ok(!enrollmentOf(id).quotaIssued);
  assert.equal(enrollmentOf(id).ticketReceipts, undefined);
  assert.deepEqual(readLocal().events.map(item => item.ticketSeq ?? 0), before, 'a numeração não avançou');
  const result = await deliverTickets(id, { signature: signed, requestId: 'tentativa-falha-1' });
  assert.equal(result.repeated, false);
  assert.equal(enrollmentOf(id).ticketReceipts.length, 1);
  assert.equal(ticketsOf(id).length, 10);
});

test('sem duplicação: a mesma tentativa repetida (ou em paralelo) devolve o mesmo recibo; outra tentativa é recusada', async () => {
  const { id } = await student();
  await setStaff('professor');
  const [first, second] = await Promise.all([deliverTickets(id, { signature: signed, requestId: 'tentativa-dupla-1' }), deliverTickets(id, { signature: signed, requestId: 'tentativa-dupla-1' })]);
  assert.equal(first.receiptId, second.receiptId);
  assert.equal(second.repeated, true);
  const again = await deliverTickets(id, { signature: signed, requestId: 'tentativa-dupla-1' });
  assert.equal(again.receiptId, first.receiptId);
  assert.equal(enrollmentOf(id).ticketReceipts.length, 1);
  assert.equal(ticketsOf(id).length, 10);
  await assert.rejects(deliverTickets(id, { signature: signed, requestId: 'outra-tentativa-2' }), /já foram entregues/);
  assert.equal(readLocal().audit.filter(item => item.action === 'Ingressos entregues ao aluno' && item.target === id).length, 1);
});

test('aulas 1 a 3 nunca bloqueiam (mesmo com a entrega marcada para a 2ª); a 4ª encerrada sem recibo bloqueia; a entrega assinada desbloqueia', async () => {
  const { id, group } = await student({ deliveryLesson: 2 });
  assert.equal(receiptBlockLesson(group()), 4);
  for (const index of [0, 1, 2]) {
    await closeLesson(group, index);
    assert.equal(deliveryPending(readLocal(), enrollmentOf(id)), undefined, `${index + 1}ª aula`);
    assert.equal(info(id).status, 'ATIVO');
  }
  assert.ok(!readLocal().notices.some(item => item.key.startsWith(`boas-vindas:bloqueio:${id}`)), 'sem aviso de bloqueio antes da 4ª aula');
  await setStaff('professor');
  const fourth = group().lessons[3];
  await changeLesson(201, fourth.id, 'abrir');
  assert.equal(info(id).status, 'ATIVO', 'a 4ª aula aberta ainda não bloqueia');
  await changeLesson(201, fourth.id, 'encerrar');
  assert.equal(info(id).status, 'BLOQUEADO');
  assert.equal(blockOf(id).status, 'ABERTA');
  assert.ok(readLocal().notices.some(item => item.key === `boas-vindas:bloqueio:${id}:entrega:${fourth.id}`), 'aviso no encerramento da chamada');
  assert.ok(readLocal().audit.some(item => item.action === 'Bloqueio por ingressos não recebidos' && item.target === id));
  await deliverTickets(id, { signature: signed });
  assert.equal(info(id).status, 'ATIVO');
  assert.equal(blockOf(id).status, 'RESOLVIDA');
  assert.equal(blockOf(id).justification, 'Ingressos entregues com recibo assinado');
});

test('ingressos vinculados sem assinatura não comprovam o recebimento; o recibo assinado depois regulariza', async () => {
  const { id, group } = await student();
  await setStaff('financeiro');
  await registerPaperQuota(id, '101-110');
  assert.equal(enrollmentOf(id).quotaIssued, true);
  for (const index of [0, 1, 2]) await closeLesson(group, index);
  assert.equal(info(id).status, 'ATIVO');
  await closeLesson(group, 3);
  assert.equal(info(id).status, 'BLOQUEADO');
  assert.match(blockOf(id).description, /sem recibo de entrega assinado/);
  await setStaff('professor');
  const codes = ticketsOf(id).map(item => item.code);
  const receipt = await signTicketReceipt(id, codes, signed, 'Aluno do Bloco', 'recibo-papel-1');
  assert.equal(await signTicketReceipt(id, codes, signed, 'Aluno do Bloco', 'recibo-papel-1'), receipt, 'repetir não duplica');
  assert.equal(enrollmentOf(id).ticketReceipts.length, 1);
  assert.equal(info(id).status, 'ATIVO');
  assert.equal(blockOf(id).justification, 'Ingressos entregues com recibo assinado');
});

test('bloqueio antigo aplicado antes da 4ª aula sai com auditoria, sem liberar as outras restrições', async () => {
  const { id, group } = await student({ deliveryLesson: 2 });
  for (const index of [0, 1]) await closeLesson(group, index);
  // Como ficou gravado pela regra antiga (bloqueio na aula de entrega, a 2ª), junto com um bloqueio da coordenação.
  await updateLocal(data => {
    const at = new Date().toISOString();
    data.enrollments.find(item => item.id === id).pendencies = [
      { id: 'antigo-entrega', type: 'INGRESSOS_NAO_RECEBIDOS', description: 'Ingressos não recebidos na 2ª aula (ausente).', level: 'SUSPENSAO', openedAt: at, origin: 'AUTOMATICA', openedBy: 'sistema', status: 'ABERTA', history: [] },
      { id: 'coordenacao', type: 'BLOQUEIO_ADMINISTRATIVO', description: 'Conversa com a coordenação.', level: 'SUSPENSAO', openedAt: at, origin: 'MANUAL', openedBy: 'admin', status: 'ABERTA', history: [] }
    ];
  });
  const old = blockOf(id);
  assert.equal(old.status, 'RESOLVIDA');
  assert.match(old.justification, /só vale a partir da 4ª aula/);
  assert.ok(old.history.some(item => item.action === 'Resolvida automaticamente'));
  assert.ok(readLocal().audit.some(item => item.action === 'Pendência resolvida' && item.target === id && /4ª aula/.test(item.reason ?? '')));
  assert.equal(enrollmentOf(id).pendencies.find(item => item.id === 'coordenacao').status, 'ABERTA', 'o bloqueio da coordenação continua');
  assert.equal(info(id).status, 'BLOQUEADO');
  assert.deepEqual(info(id).blocking.map(item => item.type), ['BLOQUEIO_ADMINISTRATIVO']);
});
