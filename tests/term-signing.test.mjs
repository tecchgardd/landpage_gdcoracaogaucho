import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Carrega as mesmas regras TypeScript utilizadas pelo frontend, sem um segundo runner.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, normalizeParticipant, uid } = require('../src/app/_shared/services/local/accounts.ts');
const { createEnrollmentOrder, selectPayment, settleOrder } = require('../src/app/_shared/services/local/commerce.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { changeLesson, currentAcceptance, maySign, publishTerm } = require('../src/app/_shared/services/local/workflow.ts');
const { signTerm, signatureBytes } = require('../src/app/_shared/services/local/termSigning.ts');
const { defaultTermText, signedTermDocument, termHash, termPreview } = require('../src/app/_shared/services/local/documents.ts');
const { termDocument } = require('../src/app/_shared/services/documents/templates.ts');
const { renderPdf } = require('../src/app/_shared/services/documents/pdf.ts');
const { openOnlineTerm, registerPaperTerm, undoPaperTerm } = require('../src/app/_shared/services/local/course.ts');
const { deliverTickets } = require('../src/app/_shared/services/local/courseRules.ts');
// Os módulos do servidor são carregados sob demanda, com o mesmo transpilador.
const loader = require.extensions['.ts'];
const require2 = path => { const previous = require.extensions['.ts']; require.extensions['.ts'] = loader; try { return require(path); } finally { if (previous) require.extensions['.ts'] = previous; else delete require.extensions['.ts']; } };
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });

const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(400, 7)]).toString('base64');
const enrollmentOf = id => readLocal().enrollments.find(item => item.id === id);
async function input(id, extra = {}) {
  const data = readLocal(), preview = termPreview(data, enrollmentOf(id));
  return { enrollmentId: id, version: data.terms.at(-1).version, contentHash: await termHash(preview.values), accepted: true, signature: png, ...extra };
}
const sign = async (id, extra) => signTerm(await input(id, extra));

// Casal na turma 201: a conta da demonstração é a titular de uma das inscrições, a outra pessoa só tem a própria.
async function couple() {
  values.clear();
  await enterDemo();
  const person = normalizeParticipant(readLocal().accounts[0].profile);
  const partner = { ...person, name: 'Pessoa Parceira Teste', cpf: '11144477735', email: 'par@example.test' };
  const order = await createEnrollmentOrder(201, [person, partner], 30, uid());
  await selectPayment(order, 'PIX', {});
  await setStaff('financeiro');
  await settleOrder(order, 'PAGO', 'Teste do termo');
  const [mine, other] = readLocal().enrollments;
  return { mine, other, group: readLocal().groups.find(item => item.id === 201) };
}
// Estes testes tratam do termo: a suspensão por faltas seguidas (aulas encerradas sem chamada) fica desligada aqui.
async function closeLessons(group, from, to) {
  await updateLocal(data => { data.groups.find(item => item.id === group.id).rules.consecutiveAbsenceLimit = 0; });
  await setStaff('professor');
  for (const lesson of group.lessons.slice(from, to)) { await changeLesson(group.id, lesson.id, 'abrir'); await changeLesson(group.id, lesson.id, 'encerrar'); }
}

test('termo pendente vem preenchido com os dados do cadastro e da turma', async () => {
  const { mine } = await couple();
  const data = readLocal(), preview = termPreview(data, enrollmentOf(mine.id));
  assert.equal(currentAcceptance(data, enrollmentOf(mine.id)), undefined, 'ainda não assinado');
  assert.equal(preview.missing.length, 0);
  assert.equal(preview.values.student.name, data.accounts[0].profile.name);
  assert.match(preview.values.student.cpf, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
  assert.ok(preview.values.course.group.length > 0);
  assert.ok(preview.document.pages.length >= 1);
  assert.doesNotMatch(JSON.stringify(preview.values), /\{\{/, 'nenhum marcador sem valor');
  assert.match(defaultTermText, /\{\{turma\.inicio\}\}/);
});

test('assinatura exige aula liberada, aceite, traço, cadastro completo e o mesmo conteúdo lido', async () => {
  const { mine, other, group } = await couple();
  await assert.rejects(sign(mine.id), /primeira aula/);
  await closeLessons(group, 0, 1);
  await assert.rejects(sign(mine.id, { accepted: false }), /leu, compreendeu/);
  await assert.rejects(sign(mine.id, { signature: '' }), /assinatura no quadro/);
  await assert.rejects(sign(mine.id, { signature: 'data:image/png;base64,AAAA' }), /assinatura no quadro/);
  assert.equal(signatureBytes('data:image/jpeg;base64,AAAA'), null);
  await assert.rejects(sign(mine.id, { contentHash: 'outro' }), error => error.status === 409);
  await assert.rejects(sign(mine.id, { version: 99 }), error => error.status === 409 && error.code === 'TERMO_ATUALIZADO');
  await assert.rejects(signTerm({ ...(await input(mine.id)), enrollmentId: other.id }), /não encontrada/, 'documento de outro aluno');
  await updateLocal(data => { data.accounts[0].profile.phone = ''; data.enrollments.find(item => item.id === mine.id).participant.phone = ''; for (const student of data.students ?? []) student.phone = ''; });
  await assert.rejects(sign(mine.id), error => error.status === 422 && /telefone/.test(error.message));
  assert.equal(enrollmentOf(mine.id).terms.length, 0);
});

test('assinar é idempotente, gera código e snapshot, e o termo do par continua pendente', async () => {
  const { mine, other, group } = await couple();
  await closeLessons(group, 0, 1);
  const code = await sign(mine.id);
  assert.match(code, /^TC-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  const outcomes = await Promise.all([sign(mine.id), sign(mine.id)]);
  assert.deepEqual(outcomes, [code, code]);
  const acceptance = enrollmentOf(mine.id).terms;
  assert.equal(acceptance.length, 1);
  assert.equal(acceptance[0].channel, 'ONLINE');
  assert.equal(acceptance[0].document.code, code);
  assert.equal(acceptance[0].document.snapshot.code, code);
  assert.equal(readLocal().audit.filter(item => item.action === 'Termo assinado').length, 1);
  assert.equal(enrollmentOf(other.id).terms.length, 0, 'compromisso individual: o par assina o próprio termo');
  // O documento assinado é montado do snapshot, mesmo se o cadastro mudar depois.
  await updateLocal(data => { data.accounts[0].profile.name = 'Nome Alterado Depois'; });
  const signed = signedTermDocument(enrollmentOf(mine.id).terms[0]);
  assert.match(JSON.stringify(signed.pages), new RegExp(acceptance[0].signer.split(' ')[0]));
  assert.doesNotMatch(JSON.stringify(signed.pages), /Nome Alterado Depois/);
});

test('equipe desfaz o registro em papel com motivo e o aluno volta a assinar online; o termo online não se desfaz', async () => {
  const { mine, group } = await couple();
  await closeLessons(group, 0, 1);
  await setStaff('admin');
  assert.equal(await registerPaperTerm(mine.id), true);
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)).channel, 'PAPEL');
  await sign(mine.id).catch(() => {});
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)).channel, 'PAPEL', 'com o papel registrado a assinatura online não substitui');
  await assert.rejects(undoPaperTerm(mine.id, '  '), /motivo/);
  assert.equal(await undoPaperTerm(mine.id, 'Registrado por engano no aluno errado'), true);
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)), undefined, 'termo volta a ficar pendente');
  const entry = readLocal().audit.find(item => item.action === 'Registro de termo em papel desfeito');
  assert.equal(entry.target, mine.id);
  assert.equal(entry.reason, 'Registrado por engano no aluno errado');
  assert.equal(await undoPaperTerm(mine.id, 'De novo, sem registro'), false, 'nada para desfazer');
  const code = await sign(mine.id);
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)).document.code, code);
  await assert.rejects(undoPaperTerm(mine.id, 'Tentativa sobre o online'), error => error.status === 409);
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)).channel, 'ONLINE');
});

test('antes da 1ª aula: desfazer o papel ou liberar online abre a assinatura, sem liberar cota antes da hora', async () => {
  const { mine, other } = await couple();
  await setStaff('admin');
  assert.equal(await registerPaperTerm(mine.id), true);
  assert.equal(await undoPaperTerm(mine.id, 'Aluno vai assinar online'), true);
  const code = await sign(mine.id);
  assert.match(code, /^TC-/, 'desfazer o papel cumpre o que promete: o aluno assina online');
  const open = () => maySign(readLocal().groups.find(item => item.id === 201), enrollmentOf(other.id));
  assert.equal(open(), false, 'sem aula encerrada nem liberação, fica fechado');
  await setStaff('professor');
  await assert.rejects(openOnlineTerm(other.id), error => error.status === 403);
  await setStaff('admin');
  assert.equal(await openOnlineTerm(other.id), true);
  assert.equal(open(), true);
  assert.equal(await openOnlineTerm(other.id), false, 'liberar de novo não repete');
  assert.equal(readLocal().audit.filter(item => item.action === 'Assinatura online do termo liberada').length, 1);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length, 0, 'a cota continua esperando a 4ª aula');
});

test('professor coleta a assinatura na aula: antes da 1ª aula, com PDF e autor, sem duplicar nem liberar cota', async () => {
  const { mine, other } = await couple();
  await setStaff('financeiro');
  await assert.rejects(sign(other.id, { inPerson: true }), error => error.status === 403, 'sem Frequência nem Termos não coleta');
  await setStaff('professor');
  await assert.rejects(sign(other.id, { inPerson: true, accepted: false }), /leu, compreendeu/);
  await assert.rejects(sign(other.id, { inPerson: true, signature: '' }), /assinatura no quadro/);
  const code = await sign(other.id, { inPerson: true });
  assert.match(code, /^TC-/, 'o par assina no aparelho da equipe, mesmo sem ser da conta logada');
  assert.equal(await sign(other.id, { inPerson: true }), code, 'repetir devolve o mesmo código');
  const [acceptance] = enrollmentOf(other.id).terms;
  assert.equal(enrollmentOf(other.id).terms.length, 1);
  assert.equal(acceptance.channel, 'PRESENCIAL');
  assert.ok(acceptance.registeredBy, 'guarda quem coletou');
  assert.equal(acceptance.document.code, code);
  assert.equal(readLocal().audit.filter(item => item.action === 'Termo assinado na aula' && item.target === other.id).length, 1);
  assert.equal(enrollmentOf(mine.id).terms.length, 0, 'o termo do outro aluno continua pendente');
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === other.id).length, 0, 'a cota continua esperando a 4ª aula');
  await setStaff('admin');
  await assert.rejects(undoPaperTerm(other.id, 'Tentativa sobre a assinatura na aula'), error => error.status === 409, 'assinatura na aula é definitiva');
});

test('os ingressos não saem sozinhos na 4ª aula; depois do termo, a entrega com assinatura não duplica', async () => {
  const { mine, group } = await couple();
  await closeLessons(group, 0, 4);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length, 0, 'sem vínculo automático');
  await sign(mine.id);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length, 0, 'assinar o termo não entrega ingressos');
  await setStaff('admin');
  await deliverTickets(mine.id, { signature: png });
  const issued = readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length;
  assert.equal(issued, group.details?.initialTickets ?? 10, 'quantidade do combinado aceito na inscrição');
  await assert.rejects(deliverTickets(mine.id, { signature: png }), error => error.status === 409, 'sem segunda entrega');
  await sign(mine.id);
  await closeLessons(group, 4, 5);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length, issued);
});

test('nova versão pede novo aceite sem apagar a assinatura antiga nem invalidar ingressos entregues', async () => {
  const { mine, group } = await couple();
  await closeLessons(group, 0, 4);
  const first = await sign(mine.id);
  const tickets = readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).map(ticket => `${ticket.code}:${ticket.status}`);
  await setStaff('admin');
  await publishTerm(defaultTermText + '\n- Nova cláusula de teste para a segunda versão.');
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)), undefined, 'aguardando novo aceite');
  assert.equal(enrollmentOf(mine.id).terms[0].document.code, first);
  assert.deepEqual(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).map(ticket => `${ticket.code}:${ticket.status}`), tickets);
  const second = await sign(mine.id);
  assert.notEqual(second, first);
  assert.deepEqual(enrollmentOf(mine.id).terms.map(item => item.version), [1, 2]);
  assert.equal(readLocal().tickets.filter(ticket => ticket.enrollmentId === mine.id).length, tickets.length, 'sem nova cota');
});

test('PDF do termo é A4, determinístico e leva a assinatura', async () => {
  const { mine, group } = await couple();
  await closeLessons(group, 0, 1);
  const preview = termPreview(readLocal(), enrollmentOf(mine.id));
  const doc = termDocument({ ...preview.values, code: 'TC-TEST-0000-0000' }, { signedAt: '2026-03-01T12:00:00.000Z', place: 'Cidade', dateLabel: '1 de março de 2026', image: true });
  const load = async background => new Uint8Array(readFileSync(new URL(`../public/docs/modelos/${background}.jpg`, import.meta.url)));
  const meta = { subject: 'TC-TEST-0000-0000' };
  const one = await renderPdf(doc, load, undefined, meta), two = await renderPdf(doc, load, undefined, meta);
  assert.equal(Buffer.from(one).toString('latin1').slice(0, 5), '%PDF-');
  assert.deepEqual(Buffer.from(one), Buffer.from(two));
});

test('servidor só aceita assinatura com traço e grava o PDF com a imagem', async () => {
  const sharp = (await import('sharp')).default;
  const { signatureInk } = require2('../src/app/_shared/services/server/termSignature.ts');
  const blank = await sharp({ create: { width: 400, height: 150, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
  const dot = await sharp(blank).composite([{ input: Buffer.from('<svg width="400" height="150"><circle cx="50" cy="50" r="3"/></svg>') }]).png().toBuffer();
  const drawn = await sharp(blank).composite([{ input: Buffer.from('<svg width="400" height="150"><path d="M20 110 C80 10 140 140 200 60 S320 30 380 100" stroke="#111" stroke-width="4" fill="none"/></svg>') }]).png().toBuffer();
  assert.equal(signatureInk(blank), 0);
  assert.equal(signatureInk(dot), 0);
  assert.ok(signatureInk(drawn) > 0);
  assert.equal(signatureInk(Buffer.from('nada')), 0);
  const { mine, group } = await couple();
  await closeLessons(group, 0, 1);
  const { signedTermPdf, sha256 } = require2('../src/app/_shared/services/server/termSignature.ts');
  const values = { ...termPreview(readLocal(), enrollmentOf(mine.id)).values, code: 'TC-AAAA-BBBB-CCCC' };
  const pdf = await signedTermPdf(values, '2026-03-01T12:00:00.000Z', new Uint8Array(drawn));
  assert.equal(sha256(pdf), sha256(await signedTermPdf(values, '2026-03-01T12:00:00.000Z', new Uint8Array(drawn))), 'mesmo conteúdo, mesmo SHA-256');
  const { PDFDocument } = await import('pdf-lib');
  const loaded = await PDFDocument.load(pdf);
  assert.match(loaded.getSubject() ?? '', /TC-AAAA-BBBB-CCCC/);
  assert.ok(Math.abs(loaded.getPage(0).getWidth() - 595.28) < 0.01, 'largura A4');
});

test('termo sem e-mail: aluno importado sem e-mail assina na aula, com a linha do e-mail em branco', async () => {
  const { other } = await couple();
  updateLocal(data => {
    const enrollment = data.enrollments.find(item => item.id === other.id);
    enrollment.participant.email = '';
    for (const student of data.students ?? []) if (student.id === enrollment.studentId) student.email = '';
  });
  await new Promise(resolve => setTimeout(resolve, 0));
  const preview = termPreview(readLocal(), enrollmentOf(other.id));
  assert.deepEqual(preview.missing, [], 'o e-mail não bloqueia o termo');
  assert.equal(preview.values.student.email, '');
  await setStaff('professor');
  assert.match(await sign(other.id, { inPerson: true }), /^TC-/);
});

test('acesso ao site exige e-mail; o cadastro sem e-mail continua permitido', async () => {
  values.clear();
  await enterDemo();
  await setStaff('admin');
  const { saveClient } = require2('../src/app/_shared/services/local/clients.ts');
  const person = { name: 'Cliente Sem Email', cpf: '11144477735', phone: '48999990000', email: '' };
  await assert.rejects(saveClient(person, { username: 'cliente.sem', password: 'Senha-forte-123', mustChange: true }), /informe o e-mail/);
  const saved = await saveClient(person, null);
  assert.ok(saved.id, 'cliente sem e-mail e sem acesso é salvo');
});
