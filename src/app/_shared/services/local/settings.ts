import { text, uid } from './accounts';
import { makeCredential } from './credential';
import { passwordProblem } from './password';
import { audit } from './audit';
import { LocalError } from './mode';
import { staffDemoEmails } from './staffSession';
import { updateLocal } from './storage';
import { staffRoles, type AccessProfile, type Capability, type CompanyProfile, type LocalData, type Role, type SiteContent, type StaffUser } from './types';
import { accessProfiles, profileOf, requireStaff } from './workflow';
import { command } from './command';
import { messageCatalog, messageKeys, unknownFields, type MessageTemplates } from './messages';
import { defaultCompany, defaultSiteContent } from '../site/siteContent';
import { storedMediaUrl } from '../media/policy';

export const capabilityInfo: Record<Capability, { label: string; text: string }> = {
  catalogo: { label: 'Turmas, eventos e loja', text: 'Cria e edita turmas, bailes, mesas e o produto da loja.' },
  clientes: { label: 'Clientes', text: 'Cadastro de clientes: dados pessoais, endereço e acesso ao site.' },
  alunos: { label: 'Alunos e inscrições', text: 'Cadastro de alunos, inscrições, situação e acompanhamento.' },
  frequencia: { label: 'Presenças', text: 'Abre aulas, faz a chamada e o check-in das turmas.' },
  evento: { label: 'Portaria', text: 'Valida ingressos na entrada dos bailes.' },
  financeiro: { label: 'Financeiro', text: 'Pedidos, pagamentos, cotas, caixa e lançamentos.' },
  termos: { label: 'Termos e ocorrências', text: 'Publica termos e decide ocorrências.' },
  formatura: { label: 'Formaturas', text: 'Dados dos formandos e emissão de certificados.' },
  automacoes: { label: 'Mensagens', text: 'Fila de comunicação com os alunos.' },
  auditoria: { label: 'Histórico', text: 'Consulta o histórico de operações.' },
  configuracoes: { label: 'Configurações', text: 'Usuários, perfis, dados da empresa e conteúdo do site.' }
};
export const capabilities = Object.keys(capabilityInfo) as Capability[];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A função no histórico de um perfil novo segue a permissão mais forte que ele tem.
const baseFor = (grants: Capability[]): Role => grants.includes('configuracoes') ? 'admin' : grants.includes('financeiro') ? 'financeiro' : grants.includes('frequencia') ? 'professor' : grants.includes('evento') ? 'evento' : 'suporte';
const profileExists = (data: LocalData, id: string) => accessProfiles(data).some(item => item.id === id);

function checkUser(data: LocalData, input: { name: string; email: string; profileId: string }, id?: string) {
  if (input.name.split(/\s+/).length < 2) throw new LocalError('Informe nome e sobrenome.');
  if (!emailPattern.test(input.email)) throw new LocalError('Informe um e-mail válido.');
  if (Object.values(staffDemoEmails).includes(input.email) || data.staffUsers?.some(item => item.email === input.email && item.id !== id)) throw new LocalError('Já existe um usuário com este e-mail.', 409);
  if (data.accounts.some(item => item.profile.email?.toLowerCase() === input.email && item.id !== id)) throw new LocalError('Este e-mail já pertence a um cliente. Use outro e-mail para o acesso da equipe.', 409);
  if (!profileExists(data, input.profileId)) throw new LocalError('Escolha um perfil de acesso.');
}

async function createStaffUserImpl(input: { name: string; email: string; profileId: string; password: string }) {
  const problem = passwordProblem(String(input.password ?? ''));
  if (problem) throw new LocalError(problem);
  const password = await makeCredential(input.password);
  return updateLocal(data => {
    const actor = requireStaff(data, 'configuracoes');
    const clean = { name: text(input.name), email: text(input.email).toLowerCase(), profileId: input.profileId };
    checkUser(data, clean);
    const user: StaffUser = { id: uid(), ...clean, active: true, password, mustChangePassword: true, createdAt: new Date().toISOString() };
    (data.staffUsers ??= []).push(user);
    audit(data, actor, 'Usuário criado', user.email, { after: accessProfiles(data).find(item => item.id === user.profileId)?.label });
    return user.id;
  });
}
export const createStaffUser = command('usuarios/criar', createStaffUserImpl);

export const updateStaffUser = command('usuarios/atualizar', (id: string, input: { name: string; profileId: string; active: boolean }) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const user = data.staffUsers?.find(item => item.id === id);
  if (!user) throw new LocalError('Usuário não encontrado.', 404);
  if (typeof input.active !== 'boolean') throw new LocalError('Informe se o usuário pode entrar no painel.');
  const clean = { name: text(input.name), email: user.email, profileId: input.profileId };
  checkUser(data, clean, id);
  if (data.staff?.userId === id && (!input.active || !accessProfiles(data).find(item => item.id === input.profileId)?.grants.includes('configuracoes'))) throw new LocalError('Você não pode tirar o seu próprio acesso às configurações.');
  const before = `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'}`;
  Object.assign(user, { name: clean.name, profileId: clean.profileId, active: input.active });
  audit(data, actor, 'Usuário atualizado', user.email, { before, after: `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'}` });
}));

async function resetStaffPasswordImpl(id: string, value: string) {
  const problem = passwordProblem(String(value ?? ''));
  if (problem) throw new LocalError(problem);
  const password = await makeCredential(value);
  return updateLocal(data => {
    const actor = requireStaff(data, 'configuracoes');
    const user = data.staffUsers?.find(item => item.id === id);
    if (!user) throw new LocalError('Usuário não encontrado.', 404);
    user.password = password;
    user.mustChangePassword = true;
    if (data.staff?.userId === id) data.staff.mustChangePassword = true;
    audit(data, actor, 'Senha de usuário redefinida', user.email);
    return true;
  });
}
export const resetStaffPassword = command('usuarios/redefinir-senha', resetStaffPasswordImpl);

export const saveAccessProfile = command('perfis/salvar', (input: { id?: string; label: string; description: string; grants: Capability[] }) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const label = text(input.label);
  const grants = capabilities.filter(item => input.grants.includes(item));
  if (label.length < 3) throw new LocalError('Dê um nome ao perfil.');
  if (!grants.length) throw new LocalError('Marque pelo menos uma permissão.');
  const list = data.accessProfiles ??= [];
  const builtIn = staffRoles.includes(input.id as Role);
  if (input.id === 'admin' && !grants.includes('configuracoes')) throw new LocalError('O perfil Administração sempre mantém as configurações, para ninguém ficar sem acesso.');
  if (input.id && !builtIn && !list.some(item => item.id === input.id)) throw new LocalError('Perfil não encontrado.', 404);
  if (accessProfiles(data).some(item => item.label.toLowerCase() === label.toLowerCase() && item.id !== input.id)) throw new LocalError('Já existe um perfil com este nome.', 409);
  const id = input.id ?? uid();
  if (profileOf(data)?.id === id && !grants.includes('configuracoes')) throw new LocalError('Você não pode tirar o seu próprio acesso às configurações.');
  const profile: AccessProfile = { id, label, description: text(input.description), grants, base: builtIn ? input.id as Role : baseFor(grants), builtIn: builtIn || undefined };
  const index = list.findIndex(item => item.id === id);
  if (index >= 0) list[index] = profile; else list.push(profile);
  audit(data, actor, 'Perfil de acesso salvo', label, { after: grants.map(item => capabilityInfo[item].label).join(', ') });
  return id;
}));

export const deleteAccessProfile = command('perfis/excluir', (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  if (staffRoles.includes(id as Role)) throw new LocalError('Os perfis padrão não podem ser excluídos.');
  const profile = data.accessProfiles?.find(item => item.id === id);
  if (!profile) throw new LocalError('Perfil não encontrado.', 404);
  const users = data.staffUsers?.filter(item => item.profileId === id).length ?? 0;
  if (users) throw new LocalError(`Troque o perfil de ${users} usuário${users === 1 ? '' : 's'} antes de excluir.`);
  data.accessProfiles = data.accessProfiles!.filter(item => item.id !== id);
  audit(data, actor, 'Perfil de acesso excluído', profile.label);
  return true;
}));

export const saveCompany = command('empresa/salvar', (input: Partial<CompanyProfile>) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const entries = Object.entries(input).filter(([key]) => Object.hasOwn(defaultCompany, key));
  if (entries.some(([, value]) => typeof value !== 'string')) throw new LocalError('Confira os campos dos dados da empresa.');
  const clean = Object.fromEntries(entries.map(([key, value]) => [key, text(value)])) as Partial<CompanyProfile>;
  if (clean.email && !emailPattern.test(clean.email)) throw new LocalError('Confira o e-mail da empresa.');
  if (clean.whatsapp) { clean.whatsapp = clean.whatsapp.replace(/\D/g, ''); if (clean.whatsapp.length === 10 || clean.whatsapp.length === 11) clean.whatsapp = `55${clean.whatsapp}`; if (clean.whatsapp.length < 12 || clean.whatsapp.length > 13) throw new LocalError('Informe o WhatsApp com DDD.'); }
  if (clean.cnpj && clean.cnpj.replace(/\D/g, '').length !== 14) throw new LocalError('O CNPJ deve ter 14 números.');
  for (const key of ['instagramUrl', 'youtubeUrl'] as const) if (clean[key] && !httpsUrl(clean[key]!)) throw new LocalError('Informe links completos das redes sociais começando com https://');
  if (clean.logo && !siteImage(clean.logo)) throw new LocalError('Envie o logo em JPG, PNG ou WebP, enviadas pelo botão de upload.');
  data.company = { ...data.company, ...clean };
  audit(data, actor, 'Perfil da empresa salvo', clean.name || 'Empresa');
}));

// Modelos de mensagem: guarda só o que difere do padrão; texto vazio volta ao padrão. Campos desconhecidos são recusados.
export const saveMessageTemplates = command('configuracoes/mensagens', (input: MessageTemplates) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const saved: MessageTemplates = {};
  const changed: string[] = [];
  for (const key of messageKeys) {
    const entry = input?.[key];
    const title = text(entry?.title), body = typeof entry?.text === 'string' ? entry.text.replace(/\r\n/g, '\n').trim() : '';
    if (title.length > 120) throw new LocalError(`${messageCatalog[key].label}: o título pode ter até 120 caracteres.`);
    if (body.length > 2000) throw new LocalError(`${messageCatalog[key].label}: o texto pode ter até 2.000 caracteres.`);
    const wrong = unknownFields(key, `${title} ${body}`);
    if (wrong.length) throw new LocalError(`${messageCatalog[key].label}: o campo ${wrong.map(name => `{${name}}`).join(', ')} não existe nesta mensagem.`);
    const value = { ...(title && title !== messageCatalog[key].title ? { title } : {}), ...(body && body !== messageCatalog[key].text ? { text: body } : {}) };
    if (Object.keys(value).length) saved[key] = value;
    if (JSON.stringify(value) !== JSON.stringify(data.messageTemplates?.[key] ?? {})) changed.push(messageCatalog[key].label);
  }
  data.messageTemplates = saved;
  if (changed.length) audit(data, actor, 'Modelos de mensagem salvos', 'mensagens', { after: changed.join(', ') });
  return changed.length;
}));

export const saveSiteContent = command('site/salvar', (section: keyof SiteContent, value: SiteContent[keyof SiteContent]) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  if (!Object.hasOwn(defaultSiteContent, section)) throw new LocalError('Seção do site não encontrada.', 404);
  if (!contentShape(defaultSiteContent[section], value)) throw new LocalError('Confira os campos e as listas desta seção do site.');
  const media = value as Record<string, unknown>;
  for (const key of ['poster', 'photo']) if (typeof media[key] === 'string' && media[key] && !siteImage(media[key] as string)) throw new LocalError('Envie as imagens em JPG, PNG ou WebP, enviadas pelo botão de upload.');
  if (typeof media.video === 'string' && media.video && !media.video.startsWith('/videos/') && !storedMediaUrl(media.video, 'video') && !httpsUrl(media.video)) throw new LocalError('Use um vídeo em /videos/ ou um endereço completo começando com https://');
  (data.siteContent ??= {})[section] = structuredClone(value) as never;
  audit(data, actor, 'Conteúdo do site salvo', section);
}));

export const resetSiteContent = command('site/restaurar', (section: keyof SiteContent) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  if (!Object.hasOwn(defaultSiteContent, section)) throw new LocalError('Seção do site não encontrada.', 404);
  if (data.siteContent) delete data.siteContent[section];
  audit(data, actor, 'Conteúdo do site salvo', section, { after: 'texto original restaurado' });
  return true;
}));

function httpsUrl(value: string) {
  try { const url = new URL(value); return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password; } catch { return false; }
}

function siteImage(value: string) {
  if (value.length > 1_400_000) return false;
  if (/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value)) return true;
  try {
    const url = new URL(value, 'https://site.invalid');
    return (value.startsWith('/assets/') && url.origin === 'https://site.invalid' && url.pathname.startsWith('/assets/')) || storedMediaUrl(value, 'image') || (httpsUrl(value) && url.hostname === 'res.cloudinary.com');
  } catch { return false; }
}

function contentShape(base: unknown, value: unknown): boolean {
  if (typeof base === 'string') return typeof value === 'string' && value.length <= 1_400_000;
  if (typeof base === 'number') return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  if (Array.isArray(base)) return Array.isArray(value) && value.length === base.length && base.every((item, index) => contentShape(item, value[index]));
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) && Object.entries(base as object).every(([key, item]) => contentShape(item, (value as Record<string, unknown>)[key]));
}
