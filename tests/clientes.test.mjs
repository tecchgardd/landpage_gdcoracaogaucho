import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// RN01 — cadastro central de clientes: campos, acesso por convite, perfil de aluno, duplicidade, provisório,
// rascunho, loja, arquivamento, permissões e sincronização (docs/business-rules/RN01-clientes.md).
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo, register, signIn } = require('../src/app/_shared/services/local/accounts.ts');
const clients = require('../src/app/_shared/services/local/clients.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { saveStudent } = require('../src/app/_shared/services/local/course.ts');
const { planImport } = require('../src/app/_shared/services/local/bulkImport.ts');
const { clearDraft, loadDraft, saveDraft } = require('../src/app/_shared/services/local/drafts.ts');
const validators = require('../src/app/_shared/utils/validators.ts');
if (original) require.extensions['.ts'] = original;
else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });

const { saveClient, makeClientStudent, inviteClient, openInvite, acceptInviteCommand, setClientAccess, archiveClient, reactivateClient, archiveCheck, accessStatus, clientStatus, findDuplicates, regularizationReport, planClientInvite, applyInviteDelivery, planSelfInvite, inviteDigest, clientPermissionsOf, canClient } = clients;
function cpf(seed) {
  const base = String(200000000 + seed * 7919).slice(0, 9).split('').map(Number);
  const digit = list => { const rest = list.reduce((sum, value, index) => sum + value * (list.length + 1 - index), 0) % 11; return rest < 2 ? 0 : 11 - rest; };
  const first = digit(base), second = digit([...base, first]);
  return [...base, first, second].join('');
}
let seq = 0;
const person = (name, extra = {}) => ({ name, cpf: cpf(++seq), phone: `4899${String(1000000 + seq * 7331).slice(-7)}`, email: '', ...extra });
const tokenOf = link => link.split('/').at(-1);
async function staff(role = 'admin') {
  values.clear();
  await enterDemo();
  await signInStaff(staffDemoEmails[role], staffDemoPassword);
}
const account = id => readLocal().accounts.find(item => item.id === id);

test('valida e normaliza: CPF com dígito, WhatsApp de preenchimento e data digitada', () => {
  assert.equal(validators.normalizePhone('+55 (48) 99123-4567'), '48991234567');
  assert.equal(validators.isGenericPhone('(48) 99999-9999'), true);
  assert.equal(validators.isGenericPhone('48 3333-3333'), true);
  assert.equal(validators.isGenericPhone('48991572046'), false);
  assert.equal(validators.isGenericCpf('000.000.000-00'), true);
  assert.equal(validators.maskBirthDate('15031995'), '15/03/1995');
  assert.equal(validators.birthDateFromBr('15/03/1995'), '1995-03-15');
  assert.equal(validators.birthDateFromBr('31/02/2000'), 'invalida');
});

test('cadastra sem e-mail e sem endereço, sem gerar inscrição, cobrança, ingresso nem termo', async () => {
  await staff();
  const before = readLocal();
  const result = await saveClient(person('Ana Sem Email'));
  const data = readLocal();
  const saved = account(result.id);
  assert.equal(saved.profile.email, '');
  assert.equal(saved.origin, 'PAINEL');
  assert.ok(saved.createdAt && saved.updatedAt && saved.createdBy);
  assert.equal(accessStatus(saved), 'SEM_ACESSO');
  assert.equal(clientStatus(saved), 'ATIVO');
  assert.equal(result.invite, false);
  assert.equal(data.enrollments.length, before.enrollments.length);
  assert.equal(data.orders.length, before.orders.length);
  assert.equal(data.tickets.length, before.tickets.length);
  assert.equal((data.students ?? []).length, (before.students ?? []).length);
});

test('validações no servidor: nome, CPF, WhatsApp de preenchimento e e-mail', async () => {
  await staff();
  await assert.rejects(saveClient(person('Fulano')), /nome completo/);
  await assert.rejects(saveClient(person('Ana Teste', { cpf: '12345678900' })), /CPF/);
  await assert.rejects(saveClient(person('Ana Teste', { phone: '48999999999' })), /preenchimento/);
  await assert.rejects(saveClient(person('Ana Teste', { email: 'ana@' })), /e-mail/);
});

test('acesso marcado sem e-mail é recusado; com e-mail, o convite cria a senha sem senha padrão', async () => {
  await staff();
  await assert.rejects(saveClient(person('Bia Acesso'), { access: true }), /informe o e-mail/);
  const result = await saveClient(person('Bia Acesso', { email: 'bia.acesso@example.test' }), { access: true });
  assert.equal(result.invite, true);
  assert.equal(account(result.id).password, undefined, 'nenhuma senha criada pela equipe');
  const plan = await inviteClient(result.id);
  const token = tokenOf(plan.link);
  const stored = account(result.id).access.invite;
  assert.equal(stored.hash, await inviteDigest(token));
  assert.ok(!JSON.stringify(readLocal()).includes(token), 'o token não fica no banco');
  assert.equal(accessStatus(account(result.id)), 'CONVITE_PENDENTE');
  assert.equal((await openInvite(token)).name, 'Bia');
  await assert.rejects(acceptInviteCommand(token, 'curta'), /./);
  await acceptInviteCommand(token, 'Coxilha2026');
  assert.equal(accessStatus(account(result.id)), 'ATIVO');
  await assert.rejects(openInvite(token), /não é válido/, 'o link vale uma vez');
});

test('falha no envio do convite mantém o cadastro e permite reenviar', async () => {
  await staff();
  const { id } = await saveClient(person('Caio Convite', { email: 'caio.convite@example.test' }), { access: true });
  const first = planClientInvite(readLocal(), id, 'a'.repeat(64), 'https://exemplo/acesso/convite/x');
  await updateLocal(data => { planClientInvite(data, id, 'a'.repeat(64), first.link); applyInviteDelivery(data, id, false, 'SMTP fora do ar'); });
  assert.equal(account(id).access.invite.status, 'FALHOU');
  assert.ok(account(id), 'cadastro mantido');
  await updateLocal(data => { planClientInvite(data, id, 'b'.repeat(64), first.link); applyInviteDelivery(data, id, true); });
  assert.equal(account(id).access.invite.status, 'ENVIADO');
  assert.equal(account(id).access.invite.attempts, 2);
});

test('cadastrar como aluno, sem e com acesso, e converter cliente existente sem duplicar', async () => {
  await staff();
  const a = await saveClient(person('Davi Aluno'), { student: true });
  assert.ok(a.studentId);
  assert.equal(accessStatus(account(a.id)), 'SEM_ACESSO', 'aluno sem acesso à plataforma');
  const b = await saveClient(person('Eva Aluna', { email: 'eva@example.test' }), { student: true, access: true });
  assert.ok(b.studentId && b.invite);
  const pair = await saveClient(person('Gina Par'), { student: true, studentExtra: { partner: ' Hugo Par ', sponsorOne: 'Iara Madrinha', sponsorTwo: '' } });
  const withPair = readLocal().students.find(item => item.id === pair.studentId);
  assert.equal(withPair.partner, 'Hugo Par', 'par informado no cadastro do novo aluno');
  assert.equal(withPair.sponsorOne, 'Iara Madrinha');
  assert.equal(withPair.sponsorTwo, '');
  const c = await saveClient(person('Fabio Cliente'));
  const first = await makeClientStudent(c.id);
  const again = await makeClientStudent(c.id);
  assert.equal(first.created, true);
  assert.equal(again.created, false);
  assert.equal(again.id, first.id);
  assert.equal(readLocal().students.filter(item => item.clientId === c.id).length, 1);
  await assert.rejects(saveStudent({ clientId: c.id }), /já está cadastrado como aluno/);
  assert.equal(readLocal().enrollments.filter(item => item.studentId === first.id).length, 0, 'perfil de aluno não é inscrição');
});

test('CPF duplicado é recusado; WhatsApp compartilhado só avisa; e-mail de conta não repete', async () => {
  await staff();
  const ana = person('Gabi Casal', { email: 'gabi@example.test' });
  const saved = await saveClient(ana);
  await assert.rejects(saveClient({ ...person('Outra Pessoa'), cpf: ana.cpf }), error => error.status === 409 && /Gabi Casal/.test(error.message));
  const partner = await saveClient({ ...person('Hugo Casal'), phone: ana.phone });
  assert.match(partner.warnings.join(' '), /Gabi Casal/);
  assert.notEqual(partner.id, saved.id, 'nunca junta cadastros pelo WhatsApp');
  await assert.rejects(saveClient(person('Ivo Outro', { email: 'gabi@example.test' })), /e-mail já é de/);
  const found = findDuplicates(readLocal(), { cpf: ana.cpf, phone: ana.phone, name: 'Gabi Casal' });
  assert.equal(found.cpf.id, saved.id);
  assert.equal(found.phone.length, 2);
  assert.ok(found.names.some(item => item.id === saved.id));
});

test('cadastro provisório: motivo obrigatório, indicador, sem aluno, e regularização depois', async () => {
  await staff();
  await assert.rejects(saveClient({ name: 'Joana Antiga', cpf: '', phone: '', provisional: true }), /motivo/);
  const { id } = await saveClient({ name: 'Joana Antiga', cpf: '', phone: '', provisional: true, provisionalReason: 'Planilha de 2019 sem CPF' });
  const saved = account(id);
  assert.equal(clientStatus(saved), 'INCOMPLETO');
  assert.deepEqual(saved.provisional.fields, ['cpf', 'whatsapp']);
  assert.equal(saved.profile.cpf, '', 'não inventa CPF');
  assert.ok(!readLocal().notices.some(item => item.accountId === id), 'sem mensagem para número inexistente');
  await assert.rejects(makeClientStudent(id), /regularize/);
  assert.ok(regularizationReport(readLocal()).some(row => row.account.id === id && row.issues.includes('Sem CPF')));
  const regular = person('Joana Antiga');
  await saveClient({ ...regular, id });
  assert.equal(account(id).provisional, undefined);
  assert.equal(clientStatus(account(id)), 'ATIVO');
  assert.ok(readLocal().audit.some(item => item.action === 'Cadastro regularizado' && item.target === id));
});

test('rascunho volta depois de fechar o modal e some ao descartar', async () => {
  await staff();
  await saveDraft('admin', 'cliente-novo-cliente', { name: 'Rascunho Teste', cpf: '123', senha: 'nao-guarda', access: true });
  const draft = await loadDraft('admin', 'cliente-novo-cliente');
  assert.equal(draft.data.name, 'Rascunho Teste');
  assert.equal(draft.data.senha, undefined, 'senha nunca vai para o rascunho');
  assert.equal(await loadDraft('financeiro', 'cliente-novo-cliente'), null, 'isolado por operador');
  await clearDraft('admin', 'cliente-novo-cliente');
  assert.equal(await loadDraft('admin', 'cliente-novo-cliente'), null);
  assert.equal(readLocal().accounts.some(item => item.profile.name === 'Rascunho Teste'), false, 'rascunho não cria cliente');
});

test('inscrição e importação reaproveitam o cliente existente pelo CPF', async () => {
  await staff();
  const ana = person('Lia Existente');
  await saveClient(ana);
  const plans = planImport(readLocal(), 'clientes', [{ line: 2, name: 'LIA EXISTENTE', cpf: ana.cpf, phone: ana.phone }]);
  assert.equal(plans[0].status, 'EXISTENTE');
  assert.equal(findDuplicates(readLocal(), { cpf: ana.cpf }).cpf.profile.name, 'Lia Existente');
});

test('loja: compra cria o cliente (origem site); CPF já cadastrado sem acesso não vira outra conta', async () => {
  values.clear();
  await enterDemo();
  const site = person('Mara Compradora', { email: 'mara@example.test' });
  const created = await register({ ...site, cep: '88000000', address: 'Rua A', number: '1', neighborhood: 'Centro', city: 'Florianópolis', state: 'SC', password: 'Galpao2026' });
  const buyer = readLocal().accounts.find(item => item.profile.cpf === site.cpf);
  assert.ok(created && buyer);
  assert.equal(buyer.origin, 'SITE');
  assert.equal((readLocal().students ?? []).some(item => item.clientId === buyer.id), false, 'compra não cria aluno');
  await signInStaff(staffDemoEmails.admin, staffDemoPassword);
  const known = person('Nina Cadastrada', { email: 'nina@example.test' });
  await saveClient(known);
  await assert.rejects(register({ ...known, email: 'outra@example.test', cep: '88000000', address: 'Rua A', number: '1', neighborhood: 'Centro', city: 'Florianópolis', state: 'SC', password: 'Galpao2026' }), error => error.code === 'CADASTRO_SEM_ACESSO' && !error.message.includes('nina@'));
  let plan;
  await updateLocal(data => { plan = planSelfInvite(data, known.cpf, 'c'.repeat(64), 'https://exemplo/acesso/convite/x'); });
  assert.equal(plan.email, 'nina@example.test', 'o convite vai ao e-mail do cadastro, não ao digitado');
  await updateLocal(data => { assert.equal(planSelfInvite(data, known.cpf, 'd'.repeat(64), 'x'), null, 'no máximo a cada 10 minutos'); });
});

test('desativar acesso não mexe em inscrições; reativar devolve o acesso', async () => {
  await staff();
  const { id } = await saveClient(person('Olga Acesso', { email: 'olga@example.test' }), { access: true, student: true });
  const plan = await inviteClient(id);
  await acceptInviteCommand(tokenOf(plan.link), 'Coxilha2026');
  const enrollments = JSON.stringify(readLocal().enrollments);
  await assert.rejects(setClientAccess(id, false, ''), /motivo/);
  await setClientAccess(id, false, 'Pedido do cliente');
  assert.equal(accessStatus(account(id)), 'DESATIVADO');
  assert.equal(JSON.stringify(readLocal().enrollments), enrollments);
  await assert.rejects(signIn('olga@example.test', 'Coxilha2026'), /incorretos/);
  await setClientAccess(id, true);
  assert.equal(accessStatus(account(id)), 'ATIVO');
  await signIn('olga@example.test', 'Coxilha2026');
});

test('arquivar: pendência impede; sem pendência preserva o histórico e bloqueia edição até reativar', async () => {
  await staff();
  const { id, studentId } = await saveClient(person('Paulo Arquivo'), { student: true });
  await updateLocal(data => { data.enrollments.push({ id: 'insc-arquivo', qr: 'Q', groupId: data.groups[0].id, orderId: 0, studentId, participant: {}, joinedAt: new Date().toISOString(), status: 'ATIVA', attendance: {}, terms: [], quotaIssued: false }); });
  assert.ok(archiveCheck(readLocal(), id).some(item => item.blocking && item.kind === 'INSCRICAO'));
  await assert.rejects(archiveClient(id, 'Mudou de cidade'), error => error.code === 'ARQUIVO_BLOQUEADO');
  await updateLocal(data => { data.enrollments.find(item => item.id === 'insc-arquivo').situation = 'DESISTENTE'; });
  await archiveClient(id, 'Mudou de cidade');
  assert.equal(clientStatus(account(id)), 'ARQUIVADO');
  assert.ok(readLocal().enrollments.some(item => item.id === 'insc-arquivo'), 'histórico preservado');
  await assert.rejects(saveClient({ ...person('Paulo Arquivo'), id, cpf: account(id).profile.cpf }), /arquivado/);
  await reactivateClient(id);
  assert.equal(clientStatus(account(id)), 'ATIVO');
});

test('permissões: sem perfil de clientes recusa; perfil só de alunos não libera acesso nem arquiva', async () => {
  await staff('professor');
  await assert.rejects(saveClient(person('Quem Nao Pode')), error => error.status === 403);
  await staff('admin');
  const { id } = await saveClient(person('Rui Permissao', { email: 'rui@example.test' }));
  await updateLocal(data => {
    data.accessProfiles = [...(data.accessProfiles ?? []), { id: 'so-alunos', label: 'Só alunos', description: '', grants: ['alunos'], base: 'suporte' }];
    data.staff = { ...data.staff, role: 'suporte', profileId: 'so-alunos' };
  });
  assert.deepEqual(clientPermissionsOf(readLocal()), ['ver', 'cadastrar', 'editar', 'aluno']);
  assert.equal(canClient(readLocal(), 'acesso'), false);
  await assert.rejects(saveClient(person('Sem Acesso Teste', { email: 'semacesso@example.test' }), { access: true }), error => error.status === 403);
  await assert.rejects(archiveClient(id, 'Teste de permissão'), error => error.status === 403);
  await assert.rejects(saveClient({ ...person('Rui Permissao', { email: 'rui@example.test' }), id }), error => error.status === 403, 'trocar CPF exige permissão própria');
});

test('edição do cliente reflete no aluno e nas inscrições; CPF trocado fica auditado sem o número inteiro', async () => {
  await staff();
  const data = person('Sara Sincronia');
  const { id, studentId } = await saveClient(data, { student: true });
  await updateLocal(state => { state.enrollments.push({ id: 'insc-sync', qr: 'S', groupId: state.groups[0].id, orderId: 0, studentId, participant: { name: 'Sara Sincronia' }, joinedAt: new Date().toISOString(), status: 'ATIVA', attendance: {}, terms: [], quotaIssued: false }); });
  const next = cpf(9999);
  await saveClient({ ...data, id, name: 'Sara Sincronia Nova', cpf: next });
  const state = readLocal();
  assert.equal(state.students.find(item => item.id === studentId).name, 'Sara Sincronia Nova');
  assert.equal(state.enrollments.find(item => item.id === 'insc-sync').participant.name, 'Sara Sincronia Nova');
  const log = state.audit.find(item => item.action === 'CPF do cliente alterado' && item.target === id);
  assert.ok(log && !log.after.includes(next) && log.after.endsWith(next.slice(-2)));
});
