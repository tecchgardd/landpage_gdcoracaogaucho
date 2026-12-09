import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { readLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, signOutStaff, changeStaffPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { createStaffUser, resetStaffPassword, updateStaffUser, updateOwnStaffProfile, saveAccessProfile, deleteAccessProfile, restoreAccessProfile, saveCompany, saveSiteContent, resetSiteContent } = require('../src/app/_shared/services/local/settings.ts');
const { accessProfiles, grantsOf, profileOf, requireStaff } = require('../src/app/_shared/services/local/workflow.ts');
const { adminSectionKeys, canAccessAdminSection } = require('../src/app/_shared/services/local/adminSections.ts');
const { guardCommand } = require('../src/app/_shared/services/server/access.ts');
const { scopeState } = require('../src/app/_shared/services/server/db/scope.ts');
const { saveCertificateTemplate, certificateTemplateOf } = require('../src/app/_shared/services/local/course.ts');
const { defaultCompany, defaultSiteContent, mergeSiteContent } = require('../src/app/_shared/services/site/siteContent.ts');
const { passwordProblem, temporaryPassword } = require('../src/app/_shared/services/local/password.ts');
delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const admin = () => signInStaff('admin', 'admin');

test('usuário da equipe troca senha temporária antes de operar; redefinição exige nova troca e desativação revoga acesso', async () => {
  values.clear(); await admin();
  await assert.rejects(createStaffUser({ name: 'Ana Teste', email: 'ana@equipe.test', profileId: 'admin', password: 'abcdefgh' }), /número/);
  const id = await createStaffUser({ name: 'Ana Teste', email: 'ana@equipe.test', profileId: 'admin', password: 'Prenda7q' });
  assert.equal(readLocal().staffUsers.find(user => user.id === id).mustChangePassword, true);
  await assert.rejects(createStaffUser({ name: 'Outra Pessoa', email: readLocal().accounts[0].profile.email, profileId: 'admin', password: 'Prenda7q' }), /cliente/);
  await signOutStaff(); await signInStaff('ana@equipe.test', 'Prenda7q');
  assert.throws(() => requireStaff(readLocal(), 'configuracoes'), /Troque a senha/);
  await changeStaffPassword('Prenda7q', 'Fandango4q');
  assert.equal(requireStaff(readLocal(), 'configuracoes'), 'admin');
  await assert.rejects(updateStaffUser(id, { name: 'Ana Teste', profileId: 'professor', active: true }), /próprio acesso/);
  await assert.rejects(resetStaffPassword(id, 'abcdefgh'), /número/);
  assert.equal(await resetStaffPassword(id, 'Prenda8q'), true);
  assert.equal(readLocal().staff.mustChangePassword, true, 'redefinir a própria senha bloqueia a sessão atual');
  await admin();
  await updateStaffUser(id, { name: 'Ana Teste', profileId: 'professor', active: false });
  await assert.rejects(signInStaff('ana@equipe.test', 'Prenda8q'), /incorretos/);
  assert.ok(!JSON.stringify(readLocal()).includes('Prenda8q'), 'a senha não é persistida em texto');
  for (let index = 0; index < 100; index++) assert.equal(passwordProblem(temporaryPassword()), null);
});

test('equipe usa CPF, usuário ou e-mail e pode manter uma senha definida manualmente', async () => {
  values.clear(); await admin();
  const input = {
    name: 'Clara Teste', email: 'clara@equipe.test', cpf: '529.982.247-25', username: 'Clara.Teste',
    photo: '/api/media/privado/teste/equipe/0d6f3a52-5a1b-4c3e-9f1a-2b7c8d9e0f11.png',
    profileId: 'professor', password: 'SenhaManual7', mustChange: false
  };
  const id = await createStaffUser(input);
  const user = () => readLocal().staffUsers.find(item => item.id === id);
  assert.equal(user().cpf, '52998224725');
  assert.equal(user().username, 'clara.teste');
  assert.equal(user().photo, input.photo);
  assert.equal(scopeState(readLocal()).staffUsers.find(item => item.id === id).cpf, '52998224725');
  const duplicate = { ...input, email: 'outra@equipe.test' };
  await assert.rejects(createStaffUser({ ...duplicate, username: 'outra.teste' }), { status: 409 });
  await assert.rejects(createStaffUser({ ...duplicate, cpf: '' }), { status: 409 });
  await assert.rejects(createStaffUser({ ...duplicate, cpf: '11111111111' }), /CPF válido/);
  await assert.rejects(createStaffUser({ ...duplicate, cpf: '', username: 'Admin' }), /diferente/);
  await assert.rejects(updateStaffUser(id, { name: input.name, profileId: 'professor', active: true, photo: '/assets/logo.jpg' }), /botão de upload/);
  await updateStaffUser(id, { name: 'Clara da Equipe', profileId: 'professor', active: true });
  assert.equal(user().photo, input.photo);
  assert.equal(user().cpf, '52998224725');
  await resetStaffPassword(id, 'SenhaManual8', false);
  await signOutStaff();
  for (const alias of ['CLARA.TESTE', '529.982.247-25', '52998224725', input.email]) {
    await signInStaff(alias, 'SenhaManual8');
    assert.equal(readLocal().staff.userId, id);
    assert.equal(Boolean(readLocal().staff.mustChangePassword), false);
    await signOutStaff();
  }
  await signInStaff(input.email, 'SenhaManual8');
  const scoped = scopeState(readLocal());
  const self = scoped.staffUsers.find(item => item.id === id);
  assert.equal(self.cpf, undefined);
  assert.equal(self.photo, input.photo);
  await admin();
  await updateStaffUser(id, { name: input.name, profileId: 'professor', active: true, cpf: '', username: '', photo: '' });
  assert.equal(user().photo, undefined);
  await assert.rejects(signInStaff('clara.teste', 'SenhaManual8'), /incorretos/);
});

test('colaborador sem acesso a Usuários edita o próprio perfil, a foto e a senha', async () => {
  values.clear(); await admin();
  const id = await createStaffUser({ name: 'Rita Teste', email: 'rita@equipe.test', profileId: 'professor', password: 'Chimarrao7q' });
  await createStaffUser({ name: 'Leo Teste', email: 'leo@equipe.test', username: 'leo.teste', profileId: 'professor', password: 'Chimarrao7q' });
  await assert.rejects(updateOwnStaffProfile({ name: 'Admin Demo' }), /demonstração/);
  await signOutStaff(); await signInStaff('rita@equipe.test', 'Chimarrao7q');
  await assert.rejects(updateOwnStaffProfile({ name: 'Rita Nova' }), /Troque a senha/);
  await changeStaffPassword('Chimarrao7q', 'Chimarrao8q');
  await assert.rejects(updateStaffUser(id, { name: 'Rita Nova', profileId: 'professor', active: true }), /não tem acesso/);
  await assert.rejects(updateOwnStaffProfile({ name: 'Rita Teste', username: 'leo.teste' }), { status: 409 });
  const photo = 'data:image/png;base64,iVBORw0KGgo=';
  await updateOwnStaffProfile({ name: 'Rita Nova Teste', username: 'rita.nova', cpf: '529.982.247-25', photo });
  const user = readLocal().staffUsers.find(item => item.id === id);
  assert.deepEqual([user.name, user.username, user.cpf, user.photo, user.profileId, user.email], ['Rita Nova Teste', 'rita.nova', '52998224725', photo, 'professor', 'rita@equipe.test']);
  assert.equal(readLocal().staff.name, 'Rita Nova Teste');
  assert.equal(readLocal().audit[0].action, 'Perfil da equipe atualizado');
  assert.doesNotThrow(() => guardCommand('equipe/perfil', readLocal()));
  await assert.rejects(changeStaffPassword('errada', 'Chimarrao9q'), /não confere/);
  await changeStaffPassword('Chimarrao8q', 'Chimarrao9q');
  await signOutStaff(); await signInStaff('rita.nova', 'Chimarrao9q');
  assert.equal(readLocal().staff.userId, id);
});

test('perfis impedem perda do próprio acesso e exclusão de perfil em uso; demais perfis não alteram configurações', async () => {
  values.clear(); await admin();
  const profile = await saveAccessProfile({ label: 'Coordenação', description: 'Perfil de teste', grants: ['configuracoes', 'alunos'] });
  const id = await createStaffUser({ name: 'Bruno Teste', email: 'bruno@equipe.test', profileId: profile, password: 'Tropeiro7q' });
  await assert.rejects(deleteAccessProfile(profile), /Troque o perfil/);
  await signInStaff('bruno@equipe.test', 'Tropeiro7q');
  await changeStaffPassword('Tropeiro7q', 'Tropeiro8q');
  await assert.rejects(saveAccessProfile({ id: profile, label: 'Coordenação', description: '', grants: ['alunos'] }), /próprio acesso/);
  assert.ok(grantsOf(readLocal()).includes('configuracoes'));
  await admin(); await updateStaffUser(id, { name: 'Bruno Teste', profileId: 'professor', active: true });
  assert.equal(await deleteAccessProfile(profile), true);
  await signInStaff('bruno@equipe.test', 'Tropeiro8q');
  await assert.rejects(saveCompany({ name: 'Sem permissão' }), /não tem acesso/);
  await assert.rejects(saveSiteContent('footer', defaultSiteContent.footer), /não tem acesso/);
  await assert.rejects(saveCertificateTemplate(certificateTemplateOf(readLocal())), /não tem acesso/);
  await assert.rejects(createStaffUser({ name: 'Outra Pessoa', email: 'outra@equipe.test', profileId: 'admin', password: 'Prenda7q' }), /não tem acesso/);
});

test('perfis padrão podem ser excluídos e restaurados, menos Administração e os que estão em uso', async () => {
  values.clear(); await admin();
  await assert.rejects(deleteAccessProfile('admin'), /Administração não pode ser excluído/);
  await assert.rejects(restoreAccessProfile('professor'), /não encontrado/);
  await saveAccessProfile({ id: 'professor', label: 'Professor', description: 'Ajustado', grants: ['frequencia', 'alunos'] });
  const id = await createStaffUser({ name: 'Paula Teste', email: 'paula@equipe.test', profileId: 'professor', password: 'Vaneira7q' });
  await assert.rejects(deleteAccessProfile('professor'), /Troque o perfil de 1 usuário/);
  await updateStaffUser(id, { name: 'Paula Teste', profileId: 'suporte', active: true });
  assert.equal(await deleteAccessProfile('professor'), true);
  assert.equal(accessProfiles(readLocal()).some(item => item.id === 'professor'), false);
  await assert.rejects(saveAccessProfile({ id: 'professor', label: 'Professor', description: '', grants: ['frequencia'] }), /não encontrado/);
  await assert.rejects(createStaffUser({ name: 'Outro Teste', email: 'outro@equipe.test', profileId: 'professor', password: 'Vaneira7q' }), /perfil de acesso/);
  await assert.rejects(deleteAccessProfile('professor'), /não encontrado/);
  const copy = await saveAccessProfile({ label: 'Professor', description: '', grants: ['frequencia'] });
  await assert.rejects(restoreAccessProfile('professor'), /Já existe um perfil chamado “Professor”/);
  assert.equal(await deleteAccessProfile(copy), true);
  assert.equal(await restoreAccessProfile('professor'), true);
  const restored = accessProfiles(readLocal()).find(item => item.id === 'professor');
  assert.deepEqual(restored.grants, ['frequencia']);
  assert.equal(restored.description, 'Chamada das aulas e check-in.');
  assert.ok(readLocal().audit.some(item => item.action === 'Perfil de acesso restaurado'));
  assert.doesNotThrow(() => guardCommand('perfis/restaurar', readLocal()));
});

test('empresa preserva campos em atualização parcial, normaliza WhatsApp e recusa mídias e links inválidos', async () => {
  values.clear(); await admin();
  await saveCompany({ ...defaultCompany, name: 'Grupo de teste', email: 'contato@grupo.test' });
  await saveCompany({ whatsapp: '(48) 99999-9999' });
  assert.equal(readLocal().company.name, 'Grupo de teste');
  assert.equal(readLocal().company.email, 'contato@grupo.test');
  assert.equal(readLocal().company.whatsapp, '5548999999999');
  for (const patch of [{ email: 'invalido' }, { whatsapp: '123' }, { youtubeUrl: 'https://' }, { logo: 'https://host-nao-configurado.test/logo.png' }, { name: {} }]) await assert.rejects(saveCompany(patch));
});

test('seleção por submenu persiste, mantém perfis antigos e limita páginas e comandos da equipe', async () => {
  values.clear(); await admin();
  const legacy = accessProfiles(readLocal()).find(profile => profile.id === 'financeiro');
  assert.ok(canAccessAdminSection(legacy, 'financeiro'));
  assert.ok(canAccessAdminSection(legacy, 'financeiro/resumo'));
  const input = { label: 'Relatórios de caixa', description: '', grants: ['financeiro'], sections: ['financeiro/resumo'] };
  await assert.rejects(saveAccessProfile({ ...input, sections: ['inventado'] }), /inválido/);
  await assert.rejects(saveAccessProfile({ ...input, sections: ['turmas'] }), /permissões de operação/);
  const profileId = await saveAccessProfile(input);
  await saveAccessProfile({ id: profileId, label: input.label, description: 'Renomeado', grants: input.grants });
  const userId = await createStaffUser({ name: 'Rita Teste', email: 'rita@equipe.test', profileId, password: 'Prenda7q' });
  await createStaffUser({ name: 'Joana Teste', email: 'joana@equipe.test', profileId: 'admin', password: 'Prenda8q' });
  await signInStaff('rita@equipe.test', 'Prenda7q');
  await changeStaffPassword('Prenda7q', 'Fandango4q');
  const state = readLocal();
  assert.deepEqual(adminSectionKeys(profileOf(state)), ['financeiro/resumo']);
  assert.ok(canAccessAdminSection(profileOf(state), ''));
  assert.throws(() => guardCommand('pagamentos/baixa', state), { status: 403 });
  assert.throws(() => guardCommand('financeiro/lancar', state), { status: 403 });
  const scoped = scopeState(state);
  assert.deepEqual(scoped.staffUsers.map(user => user.id), [userId]);
  assert.deepEqual(scoped.accessProfiles.map(profile => profile.id), [profileId]);
});

test('gestão delegada preserva os próprios submenus e impede conceder acessos acima do perfil', async () => {
  values.clear(); await admin();
  const input = { label: 'Gestão da equipe', description: '', grants: ['configuracoes'], sections: ['configuracoes/usuarios', 'configuracoes/perfis'] };
  const profileId = await saveAccessProfile(input);
  const adminId = await createStaffUser({ name: 'Dora Admin', email: 'dora@equipe.test', profileId: 'admin', password: 'Prenda7q' });
  await createStaffUser({ name: 'Lia Teste', email: 'lia@equipe.test', profileId, password: 'Prenda8q' });
  await signInStaff('lia@equipe.test', 'Prenda8q');
  await changeStaffPassword('Prenda8q', 'Fandango4q');
  await assert.rejects(saveAccessProfile({ ...input, id: profileId, sections: ['configuracoes/perfis'] }), /próprio acesso/);
  await assert.rejects(saveAccessProfile({ ...input, label: 'Site', sections: ['configuracoes/site'] }), { status: 403 });
  await assert.rejects(resetStaffPassword(adminId, 'Fandango7q'), { status: 403 });
  assert.throws(() => guardCommand('site/salvar', readLocal()), { status: 403 });
  const smaller = await saveAccessProfile({ ...input, label: 'Somente usuários', sections: ['configuracoes/usuarios'] });
  assert.deepEqual(adminSectionKeys(accessProfiles(readLocal()).find(profile => profile.id === smaller)), ['configuracoes/usuarios']);
});

test('conteúdo do site valida listas, restaura os originais e suporta dados antigos malformados sem quebrar a página', async () => {
  values.clear(); await admin();
  await assert.rejects(saveSiteContent('inexistente', {}), /não encontrada/);
  await assert.rejects(resetSiteContent('__proto__'), /não encontrada/);
  await assert.rejects(saveSiteContent('journey', { ...defaultSiteContent.journey, steps: [null, null, null, null] }), /campos e as listas/);
  await assert.rejects(saveSiteContent('hero', { ...defaultSiteContent.hero, poster: 'https://host-nao-configurado.test/imagem.png' }), /imagens/);
  await saveSiteContent('hero', { ...defaultSiteContent.hero, title: 'Piloto' });
  assert.equal(mergeSiteContent(readLocal().siteContent).hero.title, 'Piloto');
  await resetSiteContent('hero');
  assert.equal(mergeSiteContent(readLocal().siteContent).hero.title, defaultSiteContent.hero.title);
  const safe = mergeSiteContent({ journey: { steps: [null, null, null, null] }, founders: { stats: [{ value: {}, label: 'Turmas' }, null] }, hero: { title: {} } });
  assert.deepEqual(safe.journey.steps, defaultSiteContent.journey.steps);
  assert.equal(safe.hero.title, defaultSiteContent.hero.title);
  assert.equal(typeof safe.founders.stats[0].value, 'number');
});

test('modelo de certificado exige os campos de substituição e preserva os textos salvos', async () => {
  values.clear(); await admin();
  const template = certificateTemplateOf(readLocal());
  await assert.rejects(saveCertificateTemplate({ ...template, studentText: 'Sem nome' }), /\{nome\}/);
  await assert.rejects(saveCertificateTemplate({ ...template, sponsorText: 'Sem nomes' }), /\{nomes\}/);
  await assert.rejects(saveCertificateTemplate({ ...template, accent: 'verde' }), /cor válida/);
  await saveCertificateTemplate({ ...template, title: 'Conclusão do piloto' });
  assert.equal(certificateTemplateOf(readLocal()).title, 'Conclusão do piloto');
});
