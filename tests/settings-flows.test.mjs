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
const { createStaffUser, resetStaffPassword, updateStaffUser, saveAccessProfile, deleteAccessProfile, saveCompany, saveSiteContent, resetSiteContent } = require('../src/app/_shared/services/local/settings.ts');
const { grantsOf, requireStaff } = require('../src/app/_shared/services/local/workflow.ts');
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

test('empresa preserva campos em atualização parcial, normaliza WhatsApp e recusa mídias e links inválidos', async () => {
  values.clear(); await admin();
  await saveCompany({ ...defaultCompany, name: 'Grupo de teste', email: 'contato@grupo.test' });
  await saveCompany({ whatsapp: '(48) 99999-9999' });
  assert.equal(readLocal().company.name, 'Grupo de teste');
  assert.equal(readLocal().company.email, 'contato@grupo.test');
  assert.equal(readLocal().company.whatsapp, '5548999999999');
  for (const patch of [{ email: 'invalido' }, { whatsapp: '123' }, { youtubeUrl: 'https://' }, { logo: 'https://host-nao-configurado.test/logo.png' }, { name: {} }]) await assert.rejects(saveCompany(patch));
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
