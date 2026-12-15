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
const { createTermRequests, openTermRequest, sendTermCode, confirmTermAcceptance, refuseTermByLink, revokeTermRequest, attachPhysicalTerm, validatePhysicalTerm, previewTermRequests, termRequestConfig, termRows, termIndicators, quotaSituation, codeDigest, newCode, recordTermDelivery } = require('../src/app/_shared/services/local/termAcceptance.ts');
const { termState } = require('../src/app/_shared/services/local/termNotices.ts');
const { termSignatureOf } = require('../src/app/_shared/services/local/documents.ts');
const { deliverTickets, grantException } = require('../src/app/_shared/services/local/courseRules.ts');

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

const tokenOf = link => link.split('/termo/aceite/')[1];
async function requestLink(id, channel = 'WHATSAPP') {
  await setStaff('admin');
  const plan = await createTermRequests({ enrollmentIds: [id], channel });
  assert.equal(plan.created.length, 1, JSON.stringify(plan.skipped));
  return { token: tokenOf(plan.created[0].link), plan };
}
async function acceptByLink(token) {
  const view = await openTermRequest(token);
  const sent = await sendTermCode(token);
  return confirmTermAcceptance({ token, code: sent.demoCode, read: true, agree: true, version: view.version, contentHash: view.contentHash });
}
const sha = bytes => require('node:crypto').createHash('sha256').update(bytes).digest('hex');

test('aceite por link: token só como hash, página visualizada, código por HMAC e aceite com evidências', async () => {
  const { other } = await couple();
  const { token, plan } = await requestLink(other.id);
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  assert.match(plan.created[0].message.text, /termo de comprometimento/);
  assert.ok(plan.created[0].message.text.includes(plan.created[0].link), 'a mensagem leva o link individual');
  let request = enrollmentOf(other.id).termRequests.at(-1);
  assert.equal(request.status, 'CRIADA');
  assert.notEqual(request.tokenHash, token);
  assert.ok(!JSON.stringify(readLocal()).includes(token), 'o token nunca é gravado');
  await recordTermDelivery([{ requestId: request.id, enrollmentId: other.id, ok: true }]);
  assert.equal(enrollmentOf(other.id).termRequests.at(-1).status, 'ENVIADA');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'PENDENTE', 'enviar o link não é aceite');

  const view = await openTermRequest(token);
  assert.equal(enrollmentOf(other.id).termRequests.at(-1).status, 'VISUALIZADA');
  assert.match(view.student.cpf, /^•••\.\d{3}\.\d{3}-••$/, 'CPF parcialmente oculto');
  assert.equal(view.code.channel, 'WHATSAPP');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'PENDENTE', 'abrir o link não é aceite');

  const sent = await sendTermCode(token);
  assert.match(sent.demoCode, /^\d{6}$/);
  request = enrollmentOf(other.id).termRequests.at(-1);
  assert.equal(request.code.hash, await codeDigest(request.id, sent.demoCode), 'código guardado como HMAC');
  assert.notEqual(request.code.hash, sent.demoCode);
  assert.ok(!readLocal().audit.some(item => JSON.stringify(item).includes(sent.demoCode)), 'código fora da auditoria');
  await assert.rejects(sendTermCode(token), { code: 'CODIGO_AGUARDE' }, 'reenvio só depois de 60 segundos');

  const base = { token, read: true, agree: true, version: view.version, contentHash: view.contentHash };
  await assert.rejects(confirmTermAcceptance({ ...base, agree: false, code: sent.demoCode }), { code: 'CONFIRMACAO' });
  const wrong = sent.demoCode === '000000' ? '111111' : '000000';
  await assert.rejects(confirmTermAcceptance({ ...base, code: wrong }), { code: 'CODIGO_INCORRETO' });
  assert.equal(enrollmentOf(other.id).termRequests.at(-1).code.attempts, 1, 'a tentativa errada fica gravada');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'PENDENTE', 'código enviado não é aceite');

  const code = await confirmTermAcceptance({ ...base, code: sent.demoCode });
  assert.match(code, /^TC-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  const acceptance = currentAcceptance(readLocal(), enrollmentOf(other.id));
  assert.equal(acceptance.method, 'ACEITE');
  assert.equal(acceptance.identity, 'OTP_WHATSAPP');
  assert.equal(acceptance.document.code, code);
  assert.equal(acceptance.document.contentHash, view.contentHash, 'hash do conteúdo apresentado');
  assert.equal(acceptance.document.signature, undefined, 'sem imagem de assinatura artificial');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'ACEITO');
  request = enrollmentOf(other.id).termRequests.at(-1);
  assert.equal(request.status, 'CONCLUIDA');
  assert.ok(request.code.consumedAt, 'código consumido');
  assert.ok(readLocal().notices.some(item => item.key.startsWith(`termo-confirmacao:${other.id}`) && item.whatsapp?.status === 'PENDENTE'), 'confirmação ao aluno');
  await assert.rejects(confirmTermAcceptance({ ...base, code: sent.demoCode }), { code: 'LINK_CONCLUIDO' }, 'link não reaproveita');
  await assert.rejects(openTermRequest(token), { code: 'LINK_CONCLUIDO' });
});

test('segurança do link: inválido, expirado, revogado, substituído, versão nova e confirmações simultâneas', async () => {
  const { mine, other } = await couple();
  await assert.rejects(openTermRequest('curto'), { code: 'LINK_INVALIDO' });
  await assert.rejects(openTermRequest('A'.repeat(43)), { code: 'LINK_INVALIDO' }, 'token de outra pessoa ou inventado');
  const first = await requestLink(other.id);
  const second = await requestLink(other.id, 'LINK');
  await assert.rejects(openTermRequest(first.token), { code: 'LINK_REVOGADO' }, 'o novo link substitui o anterior');
  const live = enrollmentOf(other.id).termRequests.at(-1);
  await revokeTermRequest(other.id, live.id, 'teste');
  await assert.rejects(openTermRequest(second.token), { code: 'LINK_REVOGADO' });
  const third = await requestLink(other.id, 'LINK');
  await updateLocal(data => { data.enrollments.find(item => item.id === other.id).termRequests.at(-1).expiresAt = new Date(Date.now() - 1000).toISOString(); });
  await assert.rejects(openTermRequest(third.token), { code: 'LINK_EXPIRADO' });

  const fourth = await requestLink(other.id, 'LINK');
  const view = await openTermRequest(fourth.token);
  await publishTerm(`${defaultTermText}\n\nCláusula nova desta versão de teste.`);
  await assert.rejects(openTermRequest(fourth.token), { code: 'TERMO_ATUALIZADO' }, 'versão alterada durante a solicitação');
  assert.ok(view.version < readLocal().terms.at(-1).version);

  const fifth = await requestLink(mine.id, 'LINK');
  const open = await openTermRequest(fifth.token), sent = await sendTermCode(fifth.token);
  const input = { token: fifth.token, code: sent.demoCode, read: true, agree: true, version: open.version, contentHash: open.contentHash };
  const results = await Promise.allSettled([confirmTermAcceptance(input), confirmTermAcceptance(input)]);
  assert.equal(results.filter(item => item.status === 'fulfilled').length, 1, 'só uma confirmação vale');
  assert.equal(enrollmentOf(mine.id).terms.filter(item => item.version === open.version).length, 1, 'sem formalização duplicada');
});

test('código: expiração, limite de tentativas, novo código invalida o anterior e contato do cadastro', async () => {
  const { other } = await couple();
  const { token } = await requestLink(other.id, 'EMAIL');
  const view = await openTermRequest(token);
  assert.equal(view.code.channel, 'EMAIL', 'pedido por e-mail: código no e-mail do cadastro');
  const sent = await sendTermCode(token);
  const base = { token, read: true, agree: true, version: view.version, contentHash: view.contentHash };
  await updateLocal(data => { data.enrollments.find(item => item.id === other.id).termRequests.at(-1).code.expiresAt = new Date(Date.now() - 1000).toISOString(); });
  await assert.rejects(confirmTermAcceptance({ ...base, code: sent.demoCode }), { code: 'CODIGO_EXPIRADO' });
  await updateLocal(data => { data.enrollments.find(item => item.id === other.id).termRequests.at(-1).code.sentAt = new Date(Date.now() - 120_000).toISOString(); });
  const again = await sendTermCode(token);
  if (again.demoCode !== sent.demoCode) await assert.rejects(confirmTermAcceptance({ ...base, code: sent.demoCode }), { code: 'CODIGO_INCORRETO' }, 'o código anterior deixa de valer');
  await updateLocal(data => { data.enrollments.find(item => item.id === other.id).termRequests.at(-1).code.attempts = 0; });
  const wrong = again.demoCode === '000000' ? '111111' : '000000';
  for (let attempt = 1; attempt < termRequestConfig.codeAttempts; attempt++) await assert.rejects(confirmTermAcceptance({ ...base, code: wrong }), { code: 'CODIGO_INCORRETO' });
  await assert.rejects(confirmTermAcceptance({ ...base, code: wrong }), { code: 'CODIGO_BLOQUEADO' });
  await assert.rejects(confirmTermAcceptance({ ...base, code: again.demoCode }), { code: 'CODIGO_BLOQUEADO' }, 'bloqueado mesmo com o código certo');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'PENDENTE');
  // Sem telefone nem e-mail: não há como validar a identidade.
  await updateLocal(data => { const item = data.enrollments.find(entry => entry.id === other.id); item.participant.phone = ''; item.participant.email = ''; });
  const preview = previewTermRequests(readLocal(), [other.id], 'LINK');
  assert.match(preview.skipped[0].reason, /Sem telefone ou e-mail/);
  assert.equal(newCode().length, 6);
});

test('recusa expressa e equipe sem atalho para aceitar pelo aluno', async () => {
  const { other } = await couple();
  const { token } = await requestLink(other.id);
  await openTermRequest(token);
  await refuseTermByLink(token, 'Não concordo com a cláusula de ingressos');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'RECUSADO');
  assert.equal(enrollmentOf(other.id).termRequests.at(-1).outcome, 'RECUSADO');
  await assert.rejects(openTermRequest(token), { code: 'LINK_CONCLUIDO' });
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(other.id)), undefined, 'recusa não libera nada');
  // A equipe não tem comando de aceite: o aceite por link exige o código do aluno.
  const { commandNames } = require('../src/app/_shared/services/local/command.ts');
  assert.ok(!commandNames().some(name => /termos\/(marcar|forcar|aceitar-equipe)/.test(name)));
  const { accessOf } = require2('../src/app/_shared/services/server/access.ts');
  for (const name of ['termos/solicitar', 'termos/aceite-abrir', 'termos/aceite-codigo', 'termos/aceite-confirmar', 'termos/aceite-recusar', 'termos/anexar-fisico']) assert.equal(accessOf(name), 'bloqueado', `${name} só pelas rotas próprias`);
  assert.equal(accessOf('termos/validar-fisico'), 'equipe');
  assert.equal(accessOf('termos/recusar'), 'conta');
});

test('termo físico: anexo não libera, só a validação de quem tem Termos; original preservado com hash', async () => {
  const { other, group } = await couple();
  const pdf = Buffer.from('%PDF-1.4\n% termo assinado no papel (teste)\n');
  await setStaff('professor');
  await assert.rejects(attachPhysicalTerm({ enrollmentId: other.id, signedOn: '2026-01-01', name: 'termo.exe', dataUrl: 'data:application/x-msdownload;base64,AAAA' }), /PDF, JPG ou PNG/);
  const id = await attachPhysicalTerm({ enrollmentId: other.id, signedOn: new Date().toISOString().slice(0, 10), note: 'Assinado na aula', name: 'termo.pdf', dataUrl: `data:application/pdf;base64,${pdf.toString('base64')}` });
  const physical = enrollmentOf(other.id).physicalTerms[0];
  assert.equal(physical.status, 'AGUARDANDO');
  assert.equal(physical.file.sha256, sha(pdf));
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'FISICO_PENDENTE');
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(other.id)), undefined, 'upload não é formalização');
  await assert.rejects(attachPhysicalTerm({ enrollmentId: other.id, signedOn: '2026-01-01', name: 'b.pdf', dataUrl: `data:application/pdf;base64,${pdf.toString('base64')}` }), /aguardando validação/);
  await assert.rejects(validatePhysicalTerm(other.id, id, true), /acesso/, 'professor não valida');
  await setStaff('admin');
  await assert.rejects(validatePhysicalTerm(other.id, id, false, ''), /motivo/);
  assert.equal(await validatePhysicalTerm(other.id, id, true, 'Conferido'), 'VALIDADO');
  const acceptance = currentAcceptance(readLocal(), enrollmentOf(other.id));
  assert.equal(acceptance.method, 'FISICO');
  assert.equal(acceptance.document.contentHash, sha(pdf), 'aceite ligado ao arquivo original');
  assert.equal(acceptance.document.physicalId, id);
  assert.equal(enrollmentOf(other.id).physicalTerms[0].file.dataUrl.length > 0, true, 'arquivo original guardado sem alteração');
  assert.equal(termState(readLocal(), enrollmentOf(other.id)), 'FISICO_VALIDADO');
  await assert.rejects(validatePhysicalTerm(other.id, id, true), /já foi analisado/);
  void group;
});

test('PDF do aceite eletrônico: bloco de formalização, sem assinatura desenhada, sem ICP-Brasil e determinístico', async () => {
  const { mine, group } = await couple();
  await closeLessons(group, 0, 1);
  const code = await sign(mine.id, { mode: 'ACEITE', read: true, signature: '' });
  const acceptance = currentAcceptance(readLocal(), enrollmentOf(mine.id));
  assert.equal(acceptance.method, 'ACEITE');
  assert.equal(acceptance.identity, 'SESSAO', 'aceite pela área do aluno: identidade pela sessão');
  const doc = signedTermDocument(acceptance);
  const texts = doc.pages.flatMap(page => page.items).filter(item => item.kind === 'text').map(item => item.runs.map(run => run.text).join(''));
  assert.ok(texts.includes('DOCUMENTO ACEITO ELETRONICAMENTE'));
  assert.ok(texts.some(text => text.includes(code)), 'protocolo no documento');
  assert.ok(!doc.pages.flatMap(page => page.items).some(item => item.kind === 'signature'), 'sem campo de assinatura desenhada');
  assert.ok(!texts.some(text => /ICP/i.test(text)));
  const load = async background => new Uint8Array(readFileSync(new URL(`../public/docs/modelos/${background}.jpg`, import.meta.url)));
  const [a, b] = [await renderPdf(doc, load), await renderPdf(doc, load)];
  assert.equal(sha(a), sha(b), 'mesmo conteúdo = mesmo arquivo (regeneração idempotente)');
  // Assinatura manual continua com o quadro.
  const manual = termDocument(acceptance.document.snapshot, termSignatureOf(acceptance.document.snapshot, acceptance.signedAt));
  assert.ok(manual.pages[0].items.some(item => item.kind === 'signature'));
  await assert.rejects(sign(mine.id, { mode: 'ACEITE', read: true, signature: '' }).then(value => { if (value !== code) throw new Error('duplicou'); throw Object.assign(new Error('mesmo'), { code: 'MESMO' }); }), { code: 'MESMO' }, 'repetir devolve o mesmo protocolo');
});

test('ingressos: nada sai sozinho na 4ª aula; a entrega individual exige o termo ou uma autorização; sem duplicar', async () => {
  const { mine, other, group } = await couple();
  await acceptByLink((await requestLink(other.id)).token);
  assert.equal(enrollmentOf(other.id).quotaIssued, false, 'aceite antes da 4ª aula: cota aguarda');
  assert.equal(quotaSituation(readLocal(), enrollmentOf(other.id)), 'AGUARDANDO_AULA');
  await closeLessons(group, 0, 4);
  assert.equal(enrollmentOf(other.id).quotaIssued, false, 'encerrar a aula não vincula ingressos');
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === other.id).length, 0);
  assert.equal(quotaSituation(readLocal(), enrollmentOf(other.id)), 'NAO_RECEBIDOS');
  await setStaff('admin');
  await deliverTickets(other.id, { signature: png });
  assert.equal(quotaSituation(readLocal(), enrollmentOf(other.id)), 'ENTREGUE');
  await assert.rejects(deliverTickets(mine.id, { signature: png }), error => error.status === 409 && /termo/i.test(error.message), 'termo pendente segura a entrega');
  await grantException(mine.id, 'ENTREGA_INGRESSOS', 'Autorizado pela coordenação para o baile');
  await deliverTickets(mine.id, { signature: png });
  assert.equal(enrollmentOf(mine.id).quotaIssued, true, 'entrega com autorização excepcional');
  assert.equal(currentAcceptance(readLocal(), enrollmentOf(mine.id)), undefined, 'a autorização não marca o termo como assinado');
  const reminders = readLocal().notices.filter(item => item.key.startsWith(`termo-lembrete:${mine.id}:`));
  assert.equal(reminders.length, 4, 'lembretes da 1ª à 4ª aula para quem está pendente');
  assert.ok(!readLocal().notices.some(item => item.key.startsWith(`termo-lembrete:${other.id}:`)), 'quem formalizou não recebe lembrete');
  assert.match(reminders.find(item => item.key.endsWith(':4')).text, /pendente/);
  const issued = readLocal().tickets.filter(item => item.enrollmentId === other.id).length;
  const mineIssued = readLocal().tickets.filter(item => item.enrollmentId === mine.id).length;
  await sign(mine.id, { mode: 'ACEITE', read: true, signature: '' });
  assert.equal(enrollmentOf(mine.id).quotaIssued, true);
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === mine.id).length, mineIssued, 'aceitar depois não duplica');
  assert.equal(readLocal().tickets.filter(item => item.enrollmentId === other.id).length, issued, 'sem cota duplicada');
  const indicators = termIndicators(termRows(readLocal(), { groupId: group.id }));
  assert.equal(indicators.accepted, 2);
  assert.equal(indicators.blocked, 0);
});

test('recusa interrompe lembretes e o lote não dispara para quem já regularizou', async () => {
  const { mine, other, group } = await couple();
  await acceptByLink((await requestLink(other.id)).token);
  const { token } = await requestLink(mine.id);
  await refuseTermByLink(token, '');
  await closeLessons(group, 0, 2);
  assert.ok(!readLocal().notices.some(item => item.key.startsWith('termo-lembrete:')), 'sem lembrete após formalização ou recusa');
  await setStaff('admin');
  const preview = previewTermRequests(readLocal(), [mine.id, other.id], 'WHATSAPP');
  assert.deepEqual(preview.ready, [mine.id], 'recusado pode receber novo link; regularizado não');
  assert.equal(preview.skipped[0].reason, 'Termo já regularizado.');
  const plan = await createTermRequests({ enrollmentIds: [mine.id, other.id], channel: 'WHATSAPP' });
  assert.equal(plan.created.length, 1);
  const again = await createTermRequests({ enrollmentIds: [mine.id], channel: 'WHATSAPP' });
  assert.equal(again.created.length, 0, 'sem mensagem duplicada em seguida');
  assert.match(again.skipped[0].reason, /menos de 10 minutos/);
});

test('no servidor, o link manual usa o e-mail cadastrado para validar a identidade', async () => {
  const { other } = await couple();
  const { token } = await requestLink(other.id);
  const mode = require2('../src/app/_shared/services/local/mode.ts');
  const original = mode.serverDataMode;
  try {
    mode.serverDataMode = true;
    const acceptance = require2('../src/app/_shared/services/local/termAcceptance.ts');
    const data = structuredClone(readLocal());
    const hash = await acceptance.tokenDigest(token);
    const enrollment = data.enrollments.find(row => row.id === other.id);
    assert.equal(acceptance.acceptanceSnapshot(data, hash, false).view.code.channel, 'EMAIL');
    enrollment.participant.email = '';
    assert.equal(acceptance.acceptanceSnapshot(data, hash, false).view.code, null);
    assert.throws(() => acceptance.issueTermCode(data, hash, '123456', 'digest'), {code: 'SEM_CONTATO'});
  } finally { mode.serverDataMode = original; }
});
