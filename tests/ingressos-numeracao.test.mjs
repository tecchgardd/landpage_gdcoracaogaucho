import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Numeração dos ingressos (cotas e avulsos na mesma sequência do evento), busca do painel e WhatsApp da inscrição.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createCartOrder, createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { saveEvent } = require('../src/app/_shared/services/local/adminCatalog.ts');
const { addExtraTickets } = require('../src/app/_shared/services/local/course.ts');
const { deliverQuotas } = require('../src/app/_shared/services/local/deadlines.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { checkIn } = require('../src/app/_shared/services/local/workflow.ts');
const { emitTickets, lastTicketNumber, repeat, ticketDiagnosis, ticketLabel, ticketNumberLabel } = require('../src/app/_shared/services/local/tickets.ts');
const { accountMatches, matchesQuery, personMatches, ticketMatches } = require('../src/app/_shared/services/local/search.ts');
const { enrollmentWelcome, pendingWhatsapp } = require('../src/app/_shared/services/local/welcome.ts');
const { resendWhatsapp } = require('../src/app/_shared/services/local/inbox.ts');
const { saveClient } = require('../src/app/_shared/services/local/clients.ts');
const { ticketsOf } = require('../src/app/_shared/services/local/studentTickets.ts');
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const due = () => new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);
const numbers = list => list.map(item => ticketNumberLabel(item.number));
// CPF válido para os portadores (o pagamento exige nome completo e CPF de cada um).
function cpf(seed) {
  const base = String(100000000 + seed * 7919).slice(0, 9).split('').map(Number);
  const digit = list => { const rest = list.reduce((sum, value, index) => sum + value * (list.length + 1 - index), 0) % 11; return rest < 2 ? 0 : 11 - rest; };
  const first = digit(base), second = digit([...base, first]);
  return [...base, first, second].join('');
}
const holders = count => Array.from({ length: count }, (_, index) => ({ name: `Convidado Teste ${String.fromCharCode(65 + index)}`, cpf: cpf(index + 1) }));
async function buy(quantity) {
  const order = await createCartOrder([{ eventId: 100, quantity }], uid());
  await selectPayment(order.id, 'PIX', { '100': holders(quantity) });
  await setStaff('financeiro');
  await settleOrder(order.id, 'PAGO', 'Avulso');
  return order;
}

// Duas alunas na turma 201 (baile 100), com termo assinado: prontas para receber a cota.
async function twoStudents() {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const partner = { ...person, name: 'Bruna Parceira Teste', cpf: '11144477735', email: 'par@example.test', phone: '48988887777' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste da numeração');
  await updateLocal(data => { for (const enrollment of data.enrollments) enrollment.terms.push({ ...data.terms.at(-1), signer: enrollment.participant.name, signedAt: new Date().toISOString(), channel: 'PAPEL' }); });
  const [a, b] = readLocal().enrollments;
  return { a, b };
}
const deliver = (ids, quantity = 7) => deliverQuotas(201, ids, { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity, price: 30 });

test('número com no mínimo três dígitos, sem cortar a partir de 1000', () => {
  assert.deepEqual([1, 2, 99, 100, 999, 1000, 1500].map(ticketNumberLabel), ['001', '002', '099', '100', '999', '1000', '1500']);
  assert.equal(ticketNumberLabel(undefined), '');
  assert.equal(ticketLabel({ number: 15, code: 'ING-X' }), 'Nº 015');
  assert.equal(ticketLabel({ code: 'ING-ANTIGO' }), 'ING-ANTIGO', 'ingresso anterior à numeração mostra o código');
});

test('cotas e avulsos dividem a sequência do evento: A 001–007, B 008–014, avulso 015–017, depois 018', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id]);
  await deliver([b.id]);
  const order = await buy(3);
  const data = readLocal();
  assert.deepEqual(numbers(data.tickets.filter(item => item.enrollmentId === a.id)), ['001', '002', '003', '004', '005', '006', '007']);
  assert.deepEqual(numbers(data.tickets.filter(item => item.enrollmentId === b.id)), ['008', '009', '010', '011', '012', '013', '014']);
  assert.deepEqual(numbers(data.tickets.filter(item => item.orderId === order.id)), ['015', '016', '017']);
  assert.equal(lastTicketNumber(data, 100), 17);
  await addExtraTickets(a.id, 1, 'Pedido na aula');
  assert.equal(readLocal().tickets.at(-1).number, 18, 'a emissão seguinte continua do 018');
  // Identificação individual: código de validação único, que não é o número, e data de emissão.
  const all = readLocal().tickets;
  assert.equal(new Set(all.map(item => item.code)).size, all.length);
  for (const ticket of all) { assert.ok(ticket.issuedAt); assert.doesNotMatch(ticket.code, new RegExp(`^${ticket.number}$`)); assert.ok(ticket.code.length >= 20, 'código longo e aleatório'); }
  assert.deepEqual(ticketDiagnosis(readLocal()).duplicatedNumbers, []);
});

test('pedido pago repetido (webhook ou baixa refeita) não emite de novo', async () => {
  await twoStudents();
  const order = await buy(2);
  const { fulfillPaidOrder } = require('../src/app/_shared/services/local/commerce.ts');
  await updateLocal(data => fulfillPaidOrder(data, data.orders.find(item => item.id === order.id), 'sistema'));
  assert.equal(readLocal().tickets.filter(item => item.orderId === order.id).length, 2);
});

test('emissões simultâneas não repetem número', async () => {
  const { a, b } = await twoStudents();
  await Promise.all([deliver([a.id]), deliver([b.id]), addExtraTickets(a.id, 2, 'a').catch(() => null)]);
  const tickets = readLocal().tickets.filter(item => item.eventId === 100);
  const used = tickets.map(item => item.number);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort((x, y) => x - y), Array.from({ length: used.length }, (_, index) => index + 1), 'sequência contínua, sem buracos nem repetição');
});

test('transição de 999 para 1000 e limite configurado por evento', async () => {
  await twoStudents();
  await updateLocal(data => { const event = data.events.find(item => item.id === 100); event.capacity = 1500; event.ticketSeq = 998; });
  await updateLocal(data => emitTickets(data, data.events.find(item => item.id === 100), repeat(3, { price: 0, finance: 'PAGO', access: 'DISPONIVEL' }), { prefix: 'ING' }));
  assert.deepEqual(numbers(readLocal().tickets.slice(-3)), ['999', '1000', '1001']);
  // Capacidade: emitir além do configurado é recusado, sem gravar nada.
  await updateLocal(data => { data.events.find(item => item.id === 100).capacity = 4; });
  const before = readLocal().tickets.length;
  await assert.rejects(updateLocal(data => emitTickets(data, data.events.find(item => item.id === 100), repeat(2, { price: 0, finance: 'PAGO', access: 'DISPONIVEL' }), { prefix: 'ING' })), /1 ingresso\(s\) livre/);
  assert.equal(readLocal().tickets.length, before);
});

test('número de ingresso cancelado fica livre para outra entrega e salvar o evento não reinicia a sequência', async () => {
  const { a, b } = await twoStudents();
  await deliver([a.id], 3);
  await course.closeQuotaTickets(a.id, [readLocal().tickets.find(item => item.number === 2).code], 'CANCELADO', 'Entregue por engano');
  await setStaff('admin');
  const event = readLocal().events.find(item => item.id === 100);
  await saveEvent({ ...event, title: `${event.title} (editado)`, ticketSeq: 0 });
  assert.equal(readLocal().events.find(item => item.id === 100).ticketSeq, 3, 'a edição do evento não mexe no contador');
  await setStaff('financeiro');
  await deliver([b.id], 2);
  assert.deepEqual(numbers(readLocal().tickets.filter(item => item.enrollmentId === b.id)), ['002', '004'], 'o 002 cancelado vai para a outra aluna e a sequência segue do 004');
  const two = readLocal().tickets.filter(item => item.number === 2);
  assert.equal(two.length, 2, 'o cancelado guarda o número no histórico');
  assert.equal(two.find(item => item.enrollmentId === a.id).closed.as, 'CANCELADO');
  assert.deepEqual(ticketDiagnosis(readLocal()).duplicatedNumbers, [], 'só um ingresso válido por número');
  await addExtraTickets(a.id, 1, 'Reposição');
  assert.equal(readLocal().tickets.at(-1).number, 5, 'sem número liberado, continua a sequência');
});

test('ingressos antigos, sem número, ficam como estão e a numeração segue depois deles', async () => {
  const { a } = await twoStudents();
  await updateLocal(data => { data.tickets.push({ code: 'COTA-ANTIGO-1', eventId: 100, enrollmentId: a.id, price: 30, finance: 'PAGO', access: 'DISPONIVEL', kind: 'COTA' }); });
  await deliver([readLocal().enrollments[1].id], 2);
  const data = readLocal();
  const old = data.tickets.find(item => item.code === 'COTA-ANTIGO-1');
  assert.equal(old.number, undefined, 'nada é renumerado sem autorização');
  assert.deepEqual(numbers(data.tickets.filter(item => item.number)), ['001', '002']);
  assert.deepEqual(ticketDiagnosis(data).withoutNumber, [{ eventId: 100, title: data.events.find(item => item.id === 100).title, count: 1 }]);
});

test('QR valida pelo código: número sozinho não entra e o mesmo ingresso não entra duas vezes', async () => {
  await twoStudents();
  const order = await buy(1);
  const ticket = readLocal().tickets.find(item => item.orderId === order.id);
  await setStaff('evento');
  await assert.rejects(checkIn(100, '001'), /leia o QR/);
  await assert.rejects(checkIn(100, String(ticket.number)), /leia o QR/);
  await checkIn(100, ticket.code);
  await assert.rejects(checkIn(100, ticket.code), /já foi utilizado/);
  const mine = ticketsOf(readLocal(), readLocal().accounts[0].id);
  assert.equal(mine.data[0].numero, '001');
  assert.equal(mine.data[0].qrcode, ticket.code);
});

test('busca: nome em qualquer ordem e sem acento, CPF com ou sem pontos, telefone, ingresso e cota', async () => {
  const person = { name: 'Maria José da Silva', cpf: '52998224725', phone: '48999991234', email: 'maria@example.test' };
  for (const query of ['maria silva', 'MARIA JOSE', 'silva maria', '529.982', '52998224725', '99999-1234', '(48) 99999', 'maria@exa']) assert.ok(personMatches(query, person), query);
  for (const query of ['joao', 'maria souza', '111.222']) assert.equal(personMatches(query, person), false, query);
  assert.ok(matchesQuery('', ['x']), 'busca vazia mostra tudo');
  assert.equal(accountMatches('sem-email', { profile: { name: 'Fulano Tal', email: 'id@sem-email.invalid', cpf: '', phone: '' } }), false, 'e-mail interno não entra na busca');
  const { a } = await twoStudents();
  await deliver([a.id], 7);
  // Código fixo: o aleatório pode conter "008" e fazer a última conferência falhar por acaso.
  await updateLocal(data => { data.tickets[4].code = 'COTA-ABCDEFGHJK'; });
  const data = readLocal(), fifth = data.tickets[4];
  assert.ok(ticketMatches('005', data, fifth) && ticketMatches('nº 005', data, fifth) && ticketMatches('5', data, fifth));
  assert.ok(ticketMatches(fifth.code.slice(0, 10), data, fifth), 'código de validação');
  assert.ok(ticketMatches(a.participant.name.split(' ')[0], data, fifth), 'aluno responsável');
  assert.ok(ticketMatches('529.982.247-25', data, fifth), 'CPF do aluno responsável');
  assert.ok(ticketMatches('baile', data, fifth), 'evento');
  assert.equal(ticketMatches('008', data, fifth), false);
});

test('cadastro duplicado pela inscrição é recusado e indica a pessoa já cadastrada', async () => {
  await twoStudents();
  await setStaff('admin');
  const existing = readLocal().accounts[0].profile;
  await assert.rejects(saveClient({ name: 'Outra Pessoa Nome', cpf: existing.cpf, phone: '48977776666', email: '' }), error => error.status === 409 && error.message.includes(existing.name));
});

test('WhatsApp da inscrição traz turma, primeira aula, ficha e acesso; uma vez por matrícula; falha pode ser reenviada', async () => {
  const { a } = await twoStudents();
  const data = readLocal();
  const message = enrollmentWelcome(data, a);
  assert.match(message.text, /Dança gaúcha em Palhoça/);
  assert.match(message.text, new RegExp(`/minha-conta/inscricoes/${a.id}`));
  assert.match(message.text, /\/minha-conta(\s|$)/);
  assert.doesNotMatch(message.text, /\{[a-z_]+\}/, 'nenhum campo sem valor');
  const welcomes = data.notices.filter(item => item.key.startsWith('boas-vindas:inscricao:'));
  assert.equal(welcomes.length, 2, 'uma por matrícula');
  assert.ok(welcomes.every(item => item.whatsapp.status === 'PENDENTE' && item.whatsapp.attempts === 0));
  assert.ok(data.enrollments.every(item => item.status === 'ATIVA'), 'a inscrição vale mesmo sem a API do WhatsApp');
  // Falha registrada pelo envio (histórico de envio): a equipe reenvia e a mensagem volta para a fila, sem duplicar.
  const key = welcomes[0].key;
  await updateLocal(state => { state.notices.find(item => item.key === key).whatsapp = { phone: '5548999999999', status: 'FALHOU', attempts: 3, error: 'O WhatsApp não respondeu.' }; });
  await setStaff('admin');
  await resendWhatsapp(key);
  const after = readLocal().notices.filter(item => item.key === key);
  assert.equal(after.length, 1);
  assert.deepEqual({ status: after[0].whatsapp.status, attempts: after[0].whatsapp.attempts, error: after[0].whatsapp.error }, { status: 'PENDENTE', attempts: 0, error: undefined });
  assert.ok(pendingWhatsapp(readLocal()));
  await assert.rejects(resendWhatsapp(key), /já está na fila/);
});

test('ingressos avulsos pagos geram um WhatsApp com evento e números, uma vez por pedido', async () => {
  await twoStudents();
  const order = await buy(2);
  const notices = readLocal().notices.filter(item => item.key.startsWith(`boas-vindas:pedido:${order.id}:`));
  assert.equal(notices.length, 1);
  assert.match(notices[0].text, /Nº 001, 002/);
  assert.match(notices[0].text, /\/minha-conta\/ingressos/);
});

const withTs = load => { const previous = require.extensions['.ts']; require.extensions['.ts'] = (module, filename) => { const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }); module._compile(outputText, filename); }; try { return load(); } finally { if (previous) require.extensions['.ts'] = previous; else delete require.extensions['.ts']; } };
const course = (() => { const previous = require.extensions['.ts']; require.extensions['.ts'] = (module, filename) => { const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }); module._compile(outputText, filename); }; try { return { ...require('../src/app/_shared/services/local/course.ts'), ...require('../src/app/_shared/services/local/tickets.ts') }; } finally { if (previous) require.extensions['.ts'] = previous; else delete require.extensions['.ts']; } })();

test('faixas de números do papel: hífen, vírgula, "a", sem repetir e com limite', () => {
  const { parseTicketNumbers, numberRanges } = course;
  assert.deepEqual(parseTicketNumbers('011-013, 025 30 a 31'), [11, 12, 13, 25, 30, 31]);
  assert.deepEqual(parseTicketNumbers('011 - 012'), [11, 12]);
  assert.equal(numberRanges([1, 2, 3, 7, 1000, 1001]), '001–003, 007, 1000–1001');
  assert.throws(() => parseTicketNumbers('20-10'), /inválida/);
  assert.throws(() => parseTicketNumbers('5, 5'), /duas vezes/);
  assert.throws(() => parseTicketNumbers('abc'), /Não entendi/);
  assert.throws(() => parseTicketNumbers('1-301'), /no máximo 300/);
});

test('ingresso em papel: número único no baile, na capacidade, e a plataforma pula os números do papel', async () => {
  const { a, b } = await twoStudents();
  await setStaff('financeiro');
  await updateLocal(data => { data.events.find(item => item.id === 100).capacity = 1500; });
  assert.equal(await course.registerPaperQuota(a.id, '003-005'), 3);
  const paperA = readLocal().tickets.filter(item => item.enrollmentId === a.id);
  assert.deepEqual(numbers(paperA), ['003', '004', '005']);
  assert.ok(paperA.every(item => item.origin === 'PAPEL' && item.kind === 'COTA' && item.finance === 'ABERTO'));
  assert.equal(readLocal().enrollments.find(item => item.id === a.id).quotaIssued, true, 'conta como a cota entregue');
  await assert.rejects(course.registerPaperQuota(b.id, '005-006'), error => error.code === 'NUMERO_OCUPADO' && /005/.test(error.message));
  await assert.rejects(course.registerPaperSale(100, '1501', { holder: 'Fulano de Tal', price: 30 }), /capacidade/);
  await deliver([b.id], 4);
  assert.deepEqual(numbers(readLocal().tickets.filter(item => item.enrollmentId === b.id)), ['001', '002', '006', '007'], 'a plataforma pula 003–005');
  assert.equal(await course.registerPaperSale(100, '1500', { holder: 'Comprador Do Papel', holderCpf: '529.982.247-25', price: 40 }), 1);
  const [sold] = readLocal().tickets.filter(item => item.number === 1500);
  assert.equal(sold.finance, 'PAGO');
  assert.equal(sold.holder, 'Comprador Do Papel');
  await buy(1);
  assert.deepEqual(numbers(readLocal().tickets.filter(item => !item.enrollmentId && item.origin !== 'PAPEL')), ['008'], 'o papel no 1500 não empurra a sequência da plataforma');
  await setStaff('professor');
  await assert.rejects(course.registerPaperSale(100, '900', { holder: 'Sem Permissao Teste', price: 30 }), error => error.status === 403);
});

test('portaria: papel entra pelo número digitado, uma vez; ingresso da plataforma só pelo QR', async () => {
  await twoStudents();
  await setStaff('financeiro');
  await course.registerPaperSale(100, '050', { holder: 'Comprador Do Papel', price: 40 });
  await buy(1);
  const platform = readLocal().tickets.find(item => item.origin !== 'PAPEL' && !item.enrollmentId);
  await setStaff('evento');
  assert.equal(await checkIn(100, '050'), 'Comprador Do Papel');
  await assert.rejects(checkIn(100, 'Nº 050'), /já foi utilizado/);
  await assert.rejects(checkIn(100, String(platform.number)), /leia o QR/);
  assert.equal(await checkIn(100, platform.code), platform.holder);
  await assert.rejects(checkIn(100, '777'), /inválido/);
});

test('papel devolvido ou cancelado pode ser registrado de novo para outra pessoa e a portaria aceita só o válido', async () => {
  const { a, b } = await twoStudents();
  await setStaff('financeiro');
  await course.registerPaperQuota(a.id, '001-002');
  const paperOf = (id, number) => readLocal().tickets.find(item => item.enrollmentId === id && item.number === number);
  await course.closeQuotaTickets(a.id, [paperOf(a.id, 1).code], 'DEVOLVIDO', '');
  await addExtraTickets(a.id, 1, 'Pedido na aula');
  assert.equal(readLocal().tickets.at(-1).number, 3, 'a plataforma não pega o número liberado do papel');
  await assert.rejects(course.registerPaperQuota(b.id, '002'), error => error.code === 'NUMERO_OCUPADO', 'o 002 segue com a aluna A');
  assert.equal(await course.registerPaperQuota(b.id, '001'), 1, 'o 001 devolvido vai para a aluna B');
  const fresh = paperOf(b.id, 1);
  await updateLocal(data => { const ticket = data.tickets.find(item => item.code === fresh.code); ticket.finance = 'PAGO'; ticket.paidAt = new Date().toISOString(); });
  await setStaff('evento');
  await checkIn(100, '001');
  assert.equal(readLocal().tickets.find(item => item.code === fresh.code).access, 'UTILIZADO', 'a portaria encontra o ingresso válido, não o devolvido');
  await setStaff('financeiro');
  await course.closeQuotaTickets(a.id, [paperOf(a.id, 2).code], 'CANCELADO', 'Papel rasgado');
  await course.registerPaperQuota(b.id, '030');
  await course.editQuotaTicket(b.id, paperOf(b.id, 30).code, { number: 2 });
  assert.ok(paperOf(b.id, 2), 'a correção do número pode usar o número liberado');
  assert.deepEqual(ticketDiagnosis(readLocal()).duplicatedNumbers, []);
});

test('banco: ingresso fechado grava numero nulo e a gravação atualiza antes de criar', () => {
  const { tableSpecs } = (() => { const previous = require.extensions['.ts']; require.extensions['.ts'] = (module, filename) => { const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }); module._compile(outputText, filename); }; try { return require('../src/app/_shared/services/server/db/tables.ts'); } finally { if (previous) require.extensions['.ts'] = previous; else delete require.extensions['.ts']; } })();
  const spec = tableSpecs.find(item => item.table === 'ingressos');
  const base = { eventId: 100, price: 30, number: 20 };
  const rows = spec.read({ tickets: [
    { ...base, code: 'A', finance: 'CANCELADO', access: 'INVALIDO' },
    { ...base, code: 'B', finance: 'ABERTO', access: 'DISPONIVEL' },
    { ...base, code: 'C', number: 21, finance: 'CANCELADO', access: 'UTILIZADO' }
  ] });
  assert.deepEqual(rows.map(row => row.columns.numero), [null, 20, 21]);
  assert.equal(rows[0].value.number, 20, 'o número segue no histórico');
  const state = readFileSync(new URL('../src/app/_shared/services/server/db/state.ts', import.meta.url), 'utf8');
  assert.ok(state.indexOf('model.update(') < state.indexOf('model.createMany('), 'updates antes de creates no índice único');
});

test('ingressos antigos (sem número) recebem os menores números livres na ordem de emissão, sem trocar o código', async () => {
  await twoStudents();
  await updateLocal(data => {
    for (let index = 0; index < 10; index += 1) data.tickets.push({ code: `ANTIGO-${index}`, eventId: 100, price: 30, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' });
    delete data.events.find(item => item.id === 100).ticketSeq;
  });
  await setStaff('financeiro');
  await course.registerPaperSale(100, '004', { holder: 'Comprador Do Papel', price: 40 });
  assert.equal(await course.numberOldTickets(100), 10);
  const old = readLocal().tickets.filter(item => item.code.startsWith('ANTIGO-'));
  assert.deepEqual(old.map(item => item.code), Array.from({ length: 10 }, (_, index) => `ANTIGO-${index}`), 'códigos preservados, mesma ordem');
  assert.deepEqual(numbers(old), ['001', '002', '003', '005', '006', '007', '008', '009', '010', '011'], 'pula o 004 do papel');
  assert.equal(await course.numberOldTickets(100), 0, 'repetir não muda nada');
  await buy(1);
  assert.deepEqual(numbers(readLocal().tickets.filter(item => item.holder?.startsWith('Convidado'))), ['012'], 'as novas continuam depois');
  assert.equal(readLocal().audit.filter(item => item.action === 'Ingressos antigos numerados').length, 1);
});

test('entrega de cotas em papel: faixa por aluno, com prazo, sem repetir número e com a quantidade certa', async () => {
  const { a, b } = await twoStudents();
  const paper = (extra = {}) => deliverQuotas(201, [a.id, b.id], { dueDate: due(), reminders: [3], alertStudent: false, alertTeam: false, quantity: 5, price: 30, paper: { [a.id]: '101-105', [b.id]: '106-110', ...extra } });
  await assert.rejects(paper({ [b.id]: '105-109' }), /mais de um aluno/);
  await assert.rejects(paper({ [b.id]: '106-109' }), /informe 5 números/);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === a.id).length, 0, 'erro não deixa nada pela metade');
  const result = await paper();
  assert.equal(result.delivered, 2);
  const data = readLocal(), mine = id => data.tickets.filter(ticket => ticket.enrollmentId === id);
  assert.deepEqual(numbers(mine(a.id)), ['101', '102', '103', '104', '105']);
  assert.deepEqual(numbers(mine(b.id)), ['106', '107', '108', '109', '110']);
  assert.ok(mine(a.id).every(ticket => ticket.origin === 'PAPEL' && ticket.kind === 'COTA' && ticket.finance === 'ABERTO'));
  assert.ok(data.enrollments.find(item => item.id === a.id).quotaPlan, 'a cota em papel também tem prazo de pagamento');
});

test('controle dos ingressos da cota: devolver, cancelar com motivo, só em aberto, e editar valor, número do papel e portador', async () => {
  const { a, b } = await twoStudents();
  const { closeQuotaTickets, editQuotaTicket } = course;
  await deliverQuotas(201, [a.id, b.id], { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity: 4, price: 30, paper: { [a.id]: '061-064', [b.id]: '065-068' } });
  const of = id => readLocal().tickets.filter(ticket => ticket.enrollmentId === id).sort((x, y) => x.number - y.number);
  const [t1, t2, t3, t4] = of(a.id);
  const event = readLocal().events.find(item => item.id === readLocal().groups.find(group => group.id === 201).rules.eventId);
  const free = () => require('../src/app/_shared/services/local/catalog.ts').eventAvailability(readLocal(), readLocal().events.find(item => item.id === event.id));
  const before = free();
  assert.equal(await closeQuotaTickets(a.id, [t1.code], 'DEVOLVIDO', ''), 1);
  await assert.rejects(closeQuotaTickets(a.id, [t2.code], 'CANCELADO', ''), /motivo/);
  assert.equal(await closeQuotaTickets(a.id, [t2.code], 'CANCELADO', 'Ingresso extraviado'), 1);
  await assert.rejects(closeQuotaTickets(a.id, [t1.code], 'CANCELADO', 'De novo'), error => error.status === 409, 'devolvido não fecha de novo');
  await assert.rejects(closeQuotaTickets(a.id, [of(b.id)[0].code], 'DEVOLVIDO'), error => error.status === 404, 'ingresso de outro aluno');
  const after = of(a.id);
  assert.equal(after[0].closed.as, 'DEVOLVIDO');
  assert.equal(after[1].closed.reason, 'Ingresso extraviado');
  assert.ok(after.slice(0, 2).every(ticket => ticket.finance === 'CANCELADO' && ticket.access === 'INVALIDO'));
  assert.equal(free(), before + 2, 'devolvidos e cancelados liberam a vaga');
  assert.equal(require('../src/app/_shared/services/local/deadlines.ts').openQuotaTickets(readLocal(), a).length, 2, 'saem do saldo em aberto');
  await editQuotaTicket(a.id, t3.code, { price: 35, number: 90, holder: 'Convidada Teste', holderCpf: '' });
  const edited = of(a.id).find(ticket => ticket.code === t3.code);
  assert.deepEqual([edited.price, edited.number, edited.holder], [35, 90, 'Convidada Teste']);
  await assert.rejects(editQuotaTicket(a.id, t4.code, { number: 65 }), error => error.code === 'NUMERO_OCUPADO');
  await assert.rejects(editQuotaTicket(a.id, t1.code, { price: 10 }), /não pode ser editado/);
});

test('entrega da cota já paga: devolver ou cancelar com motivo vira estorno, e desfazer a entrega não deixa a cota voltar sozinha', async () => {
  const { a, b } = await twoStudents();
  const { closeQuotaTickets, cancelQuotaDelivery } = course;
  const { financialStatement } = withTs(() => require('../src/app/_shared/services/local/financeReporting.ts'));
  const { reconcileQuotas } = withTs(() => require('../src/app/_shared/services/local/workflow.ts'));
  await deliverQuotas(201, [a.id, b.id], { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity: 3, price: 30, paper: { [a.id]: '071-073', [b.id]: '074-076' } });
  const paidAt = new Date(Date.now() - 86_400_000).toISOString();
  await updateLocal(data => { for (const ticket of data.tickets.filter(item => item.enrollmentId === a.id)) Object.assign(ticket, { finance: 'PAGO', paidAt }); });
  const of = id => readLocal().tickets.filter(ticket => ticket.enrollmentId === id).sort((x, y) => x.number - y.number);
  const [t1] = of(a.id);
  await assert.rejects(closeQuotaTickets(a.id, [t1.code], 'DEVOLVIDO', ''), /motivo/, 'pago exige motivo');
  assert.equal(await closeQuotaTickets(a.id, [t1.code], 'DEVOLVIDO', 'Aluno devolveu'), 1);
  const lines = financialStatement(readLocal()).lines.filter(line => line.description.includes(t1.code));
  assert.deepEqual(lines.map(line => [line.kind, line.origin, line.amount]).sort(), [['ENTRADA', 'Cota', 30], ['SAIDA', 'Estorno', 30]], 'a entrada fica e o estorno sai na data do cancelamento');
  await updateLocal(data => { data.tickets.find(item => item.enrollmentId === b.id).access = 'UTILIZADO'; });
  await assert.rejects(cancelQuotaDelivery(b.id, 'CANCELADO', 'Teste'), error => error.status === 409 && /portaria/.test(error.message));
  await assert.rejects(cancelQuotaDelivery(a.id, 'CANCELADO', ''), /motivo/);
  assert.equal(await cancelQuotaDelivery(a.id, 'CANCELADO', 'Entrega de teste'), 2);
  let enrollment = readLocal().enrollments.find(item => item.id === a.id);
  assert.equal(enrollment.quotaIssued, false);
  assert.equal(enrollment.quotaCanceled.reason, 'Entrega de teste');
  assert.equal(enrollment.quotaPlan, undefined);
  assert.ok(of(a.id).every(ticket => ticket.finance === 'CANCELADO' && ticket.closed?.previous === 'PAGO'));
  await updateLocal(data => reconcileQuotas(data));
  assert.equal(of(a.id).length, 3, 'a entrega automática não refaz a cota desfeita');
  await deliverQuotas(201, [a.id], { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity: 2, price: 30 });
  enrollment = readLocal().enrollments.find(item => item.id === a.id);
  assert.equal(enrollment.quotaIssued, true);
  assert.equal(enrollment.quotaCanceled, undefined, 'a nova entrega limpa a marca');
  assert.equal(of(a.id).filter(ticket => ticket.finance === 'ABERTO').length, 2);
});

test('recibo de entrega: assinatura no quadro para os ingressos entregues, uma vez por ingresso', async () => {
  const { a } = await twoStudents();
  const { signTicketReceipt, closeQuotaTickets } = course;
  await deliverQuotas(201, [a.id], { dueDate: due(), reminders: [], alertStudent: false, alertTeam: false, quantity: 3, price: 30, paper: { [a.id]: '081-083' } });
  const png = `data:image/png;base64,${Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 1)]).toString('base64')}`;
  const [t1, t2, t3] = readLocal().tickets.filter(ticket => ticket.enrollmentId === a.id).sort((x, y) => x.number - y.number);
  await assert.rejects(signTicketReceipt(a.id, [t1.code], '', ''), /assinatura/);
  await signTicketReceipt(a.id, [t1.code, t2.code], png, 'Mãe do aluno');
  const receipt = readLocal().enrollments.find(item => item.id === a.id).ticketReceipts[0];
  assert.deepEqual([receipt.signer, receipt.codes.length, receipt.numbers], ['Mãe do aluno', 2, '081–082']);
  await assert.rejects(signTicketReceipt(a.id, [t2.code], png), error => error.status === 409, 'não assina duas vezes');
  await closeQuotaTickets(a.id, [t3.code], 'CANCELADO', 'Teste');
  await assert.rejects(signTicketReceipt(a.id, [t3.code], png), /cancelado/);
});
