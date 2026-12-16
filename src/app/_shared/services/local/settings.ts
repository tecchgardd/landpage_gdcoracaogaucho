import { text, uid } from './accounts';
import { makeCredential } from './credential';
import { passwordProblem } from './password';
import { audit } from './audit';
import { browserDataMode, LocalError } from './mode';
import { isDemoAdminUsername, staffDemoEmails } from './staffSession';
import { updateLocal } from './storage';
import { canMessage } from './messaging';
import { clientPermissions, messagePermissions, staffRoles, type AccessProfile, type Capability, type ClientPermission, type MessagePermission, type CompanyProfile, type LocalData, type Role, type SiteContent, type StaffUser } from './types';
import { accessProfiles, profileOf, removedProfiles, requireStaff } from './workflow';
import { command } from './command';
import { messageCatalog, messageKeys, unknownFields, type MessageTemplates } from './messages';
import { defaultCompany, defaultSiteContent } from '../site/siteContent';
import { storedMediaUrl, storedStaffPhotoUrl } from '../media/policy';
import { isValidCpf, onlyDigits } from '../../utils/validators';
import { staffLoginCpf, staffUsernamePattern } from './staffIdentity';
import { accountAdminSections, adminSectionKeys, canAccessAdminSection, canManageAccessProfile, isAdminSectionKey, type AdminSectionKey } from './adminSections';

export const capabilityInfo: Record<Capability, { label: string; text: string }> = {
  catalogo: { label: 'Turmas, eventos e loja', text: 'Cria e edita turmas, bailes, mesas e o produto da loja.' },
  clientes: { label: 'Clientes', text: 'Cadastro de clientes: dados pessoais, endereço e acesso ao site.' },
  alunos: { label: 'Alunos e inscrições', text: 'Cadastro de alunos, inscrições, situação e acompanhamento.' },
  frequencia: { label: 'Presenças', text: 'Abre aulas, faz a chamada e o check-in das turmas.' },
  evento: { label: 'Portaria', text: 'Valida ingressos na entrada dos bailes.' },
  financeiro: { label: 'Financeiro', text: 'Pedidos, pagamentos, ingressos, caixa e lançamentos.' },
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

function requireSettingsSection(data: LocalData, section: AdminSectionKey) {
  const role = requireStaff(data, 'configuracoes');
  if (!canAccessAdminSection(profileOf(data), section)) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  return role;
}

function requireManageableProfile(data: LocalData, profile: AccessProfile) {
  if (!canManageAccessProfile(profileOf(data), profile)) throw new LocalError('Você só pode gerenciar perfis e usuários com acessos dentro das suas permissões.', 403);
}

function keepsOwnAccess(current: AccessProfile | undefined, next: AccessProfile) {
  return next.grants.includes('configuracoes') && accountAdminSections.every(key => !canAccessAdminSection(current, key) || canAccessAdminSection(next, key));
}

type StaffDetailsInput = { cpf?: string; username?: string; photo?: string };
function staffDetails(data: LocalData, input: StaffDetailsInput, previous?: StaffUser): StaffDetailsInput {
  if ([input.cpf, input.username, input.photo].some(value => value !== undefined && typeof value !== 'string')) throw new LocalError('Confira o CPF, o nome de usuário e a foto.');
  const cpf = input.cpf === undefined ? previous?.cpf : onlyDigits(text(input.cpf)) || undefined;
  const username = input.username === undefined ? previous?.username : text(input.username).toLowerCase() || undefined;
  const photo = input.photo === undefined ? previous?.photo : text(input.photo) || undefined;
  if (input.cpf && (!cpf || !isValidCpf(cpf) || !/^[\d.\-\s]+$/.test(input.cpf))) throw new LocalError('Informe um CPF válido.');
  if (username && (!staffUsernamePattern.test(username) || staffLoginCpf(username) || isDemoAdminUsername(username))) throw new LocalError('Escolha um usuário de 3 a 30 caracteres, com letras, números, ponto, hífen ou sublinhado. Use um nome diferente do CPF e de “admin”.');
  const others = data.staffUsers?.filter(item => item.id !== previous?.id) ?? [];
  if (cpf && others.some(item => item.cpf === cpf)) throw new LocalError('Este CPF já está cadastrado na equipe.', 409);
  if (username && others.some(item => item.username?.toLowerCase() === username)) throw new LocalError('Este nome de usuário já está em uso na equipe.', 409);
  const demoPhoto = photo && browserDataMode && photo.length <= 700_000 && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(photo);
  if (photo && photo !== previous?.photo && !demoPhoto && !storedStaffPhotoUrl(photo)) throw new LocalError('Envie a foto do colaborador pelo botão de upload.');
  return { cpf, username, photo };
}

function checkUser(data: LocalData, input: { name: string; email: string; profileId: string }, previous?: StaffUser) {
  const id = previous?.id;
  if (input.name.split(/\s+/).length < 2 && input.name !== previous?.name) throw new LocalError('Informe nome e sobrenome.');
  if (!emailPattern.test(input.email)) throw new LocalError('Informe um e-mail válido.');
  if (Object.values(staffDemoEmails).includes(input.email) || data.staffUsers?.some(item => item.email === input.email && item.id !== id)) throw new LocalError('Já existe um usuário com este e-mail.', 409);
  if (data.accounts.some(item => item.profile.email?.toLowerCase() === input.email && item.id !== id)) throw new LocalError('Este e-mail já pertence a um cliente. Use outro e-mail para o acesso da equipe.', 409);
  if (!profileExists(data, input.profileId)) throw new LocalError('Escolha um perfil de acesso.');
}

function passwordChangeRequired(value: boolean | undefined) {
  if (value !== undefined && typeof value !== 'boolean') throw new LocalError('Informe se a troca da senha é obrigatória.');
  return value ?? true;
}

async function createStaffUserImpl(input: StaffDetailsInput & { name: string; email: string; profileId: string; password: string; mustChange?: boolean }) {
  const mustChangePassword = passwordChangeRequired(input.mustChange);
  const problem = passwordProblem(String(input.password ?? ''));
  if (problem) throw new LocalError(problem);
  const password = await makeCredential(input.password);
  return updateLocal(data => {
    const actor = requireSettingsSection(data, 'configuracoes/usuarios');
    const clean = { name: text(input.name), email: text(input.email).toLowerCase(), profileId: input.profileId };
    checkUser(data, clean);
    requireManageableProfile(data, accessProfiles(data).find(item => item.id === clean.profileId)!);
    const user: StaffUser = { id: uid(), ...clean, ...staffDetails(data, input), active: true, password, mustChangePassword, createdAt: new Date().toISOString() };
    (data.staffUsers ??= []).push(user);
    audit(data, actor, 'Usuário criado', user.email, { after: accessProfiles(data).find(item => item.id === user.profileId)?.label });
    return user.id;
  });
}
export const createStaffUser = command('usuarios/criar', createStaffUserImpl);

export const updateStaffUser = command('usuarios/atualizar', (id: string, input: StaffDetailsInput & { name: string; profileId: string; active: boolean; groupIds?: number[] }) => updateLocal(data => {
  const actor = requireSettingsSection(data, 'configuracoes/usuarios');
  const user = data.staffUsers?.find(item => item.id === id);
  if (!user) throw new LocalError('Usuário não encontrado.', 404);
  if (typeof input.active !== 'boolean') throw new LocalError('Informe se o usuário pode entrar no painel.');
  const clean = { name: text(input.name), email: user.email, profileId: input.profileId };
  checkUser(data, clean, user);
  const profiles = accessProfiles(data);
  const nextProfile = profiles.find(item => item.id === input.profileId)!;
  if (data.staff?.userId === id && (!input.active || !keepsOwnAccess(profileOf(data), nextProfile))) throw new LocalError('Você não pode tirar o seu próprio acesso às configurações.');
  const currentProfile = profiles.find(item => item.id === user.profileId);
  if (currentProfile) requireManageableProfile(data, currentProfile);
  requireManageableProfile(data, nextProfile);
  const groupIds = input.groupIds === undefined ? user.groupIds : [...new Set(input.groupIds)];
  if (groupIds && (!Array.isArray(groupIds) || groupIds.some(groupId => !data.groups.some(group => group.id === groupId)))) throw new LocalError('Escolha turmas existentes.');
  const before = `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'} · turmas ${user.groupIds?.join(',') || 'todas'}`;
  Object.assign(user, { groupIds: groupIds?.length ? groupIds : undefined, name: clean.name, profileId: clean.profileId, active: input.active, ...staffDetails(data, input, user) });
  audit(data, actor, 'Usuário atualizado', user.email, { before, after: `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'} · turmas ${user.groupIds?.join(',') || 'todas'}` });
}));

export const updateOwnStaffProfile = command('equipe/perfil', (input: StaffDetailsInput & { name: string }) => updateLocal(data => {
  const user = data.staff?.userId ? data.staffUsers?.find(item => item.id === data.staff?.userId) : undefined;
  if (!data.staff || !user) throw new LocalError('Seu acesso de demonstração não tem perfil para editar. Entre com um usuário da equipe.', 403);
  if (data.staff.mustChangePassword) throw new LocalError('Troque a senha temporária antes de continuar.', 403);
  const name = text(input?.name);
  if (name.split(/\s+/).length < 2 && name !== user.name) throw new LocalError('Informe nome e sobrenome.');
  const before = `${user.name} · ${user.username ?? '-'} · ${user.cpf ? 'CPF' : '-'} · ${user.photo ? 'foto' : '-'}`;
  Object.assign(user, { name, ...staffDetails(data, input, user) });
  data.staff = { ...data.staff, name: user.name };
  audit(data, data.staff.role, 'Perfil da equipe atualizado', user.email, { before, after: `${user.name} · ${user.username ?? '-'} · ${user.cpf ? 'CPF' : '-'} · ${user.photo ? 'foto' : '-'}` });
  return true;
}));

async function resetStaffPasswordImpl(id: string, value: string, mustChange?: boolean) {
  const mustChangePassword = passwordChangeRequired(mustChange);
  const problem = passwordProblem(String(value ?? ''));
  if (problem) throw new LocalError(problem);
  const password = await makeCredential(value);
  return updateLocal(data => {
    const actor = requireSettingsSection(data, 'configuracoes/usuarios');
    const user = data.staffUsers?.find(item => item.id === id);
    if (!user) throw new LocalError('Usuário não encontrado.', 404);
    const profile = accessProfiles(data).find(item => item.id === user.profileId);
    if (profile) requireManageableProfile(data, profile);
    user.password = password;
    user.mustChangePassword = mustChangePassword;
    if (data.staff?.userId === id) data.staff.mustChangePassword = mustChangePassword;
    audit(data, actor, 'Senha de usuário redefinida', user.email);
    return true;
  });
}
export const resetStaffPassword = command('usuarios/redefinir-senha', resetStaffPasswordImpl);

export const saveAccessProfile = command('perfis/salvar', (input: { id?: string; label: string; description: string; grants: Capability[]; sections?: AdminSectionKey[]; clientPermissions?: ClientPermission[]; messagePermissions?: MessagePermission[] }) => updateLocal(data => {
  const actor = requireSettingsSection(data, 'configuracoes/perfis');
  const label = text(input.label);
  if (!Array.isArray(input.grants)) throw new LocalError('Informe as permissões do perfil.');
  const grants = capabilities.filter(item => input.grants.includes(item));
  if (label.length < 3) throw new LocalError('Dê um nome ao perfil.');
  if (!grants.length) throw new LocalError('Marque pelo menos uma permissão.');
  const list = data.accessProfiles ??= [];
  const builtIn = staffRoles.includes(input.id as Role);
  if (input.id === 'admin' && !grants.includes('configuracoes')) throw new LocalError('O perfil Administração sempre mantém as configurações, para ninguém ficar sem acesso.');
  if (input.id && (builtIn ? !profileExists(data, input.id) : !list.some(item => item.id === input.id))) throw new LocalError('Perfil não encontrado.', 404);
  if (accessProfiles(data).some(item => item.label.toLowerCase() === label.toLowerCase() && item.id !== input.id)) throw new LocalError('Já existe um perfil com este nome.', 409);
  const id = input.id ?? uid();
  const previous = accessProfiles(data).find(item => item.id === id);
  if (input.sections !== undefined && (!Array.isArray(input.sections) || !input.sections.every(isAdminSectionKey))) throw new LocalError('Há um menu ou submenu inválido.');
  const sections = input.sections === undefined ? previous?.sections : [...new Set(input.sections.filter(Boolean))];
  // Operações de Clientes: só valem com a permissão Clientes ou Alunos; sem lista, o perfil usa as padrão.
  if (input.clientPermissions !== undefined && (!Array.isArray(input.clientPermissions) || input.clientPermissions.some(item => !clientPermissions.includes(item)))) throw new LocalError('Há uma operação de clientes inválida.');
  const clientOps = input.clientPermissions === undefined ? previous?.clientPermissions : clientPermissions.filter(item => input.clientPermissions!.includes(item));
  const keepOps = clientOps !== undefined && grants.some(item => item === 'clientes' || item === 'alunos');
  // Permissões da comunicação (Gestão de mensagens e central): sem lista, o perfil usa as padrão das permissões.
  if (input.messagePermissions !== undefined && (!Array.isArray(input.messagePermissions) || input.messagePermissions.some(item => !messagePermissions.includes(item)))) throw new LocalError('Há uma permissão de mensagens inválida.');
  const messageOps = input.messagePermissions === undefined ? previous?.messagePermissions : messagePermissions.filter(item => input.messagePermissions!.includes(item));
  const profile: AccessProfile = { id, label, description: text(input.description), grants, ...(sections === undefined ? {} : { sections }), ...(keepOps ? { clientPermissions: clientOps } : {}), ...(messageOps !== undefined ? { messagePermissions: messageOps } : {}), base: builtIn ? input.id as Role : baseFor(grants), builtIn: builtIn || undefined };
  const current = profileOf(data);
  if (current?.id === id && !keepsOwnAccess(current, profile)) throw new LocalError('Você não pode tirar o seu próprio acesso às configurações.');
  if (input.sections !== undefined && profile.id !== 'admin' && sections?.some(section => !canAccessAdminSection(profile, section))) throw new LocalError('Confira as permissões de operação dos menus selecionados.');
  if (input.sections !== undefined && !adminSectionKeys(profile).length) throw new LocalError('Escolha pelo menos um menu ou submenu.');
  if (previous) requireManageableProfile(data, previous);
  requireManageableProfile(data, profile);
  const index = list.findIndex(item => item.id === id);
  if (index >= 0) list[index] = profile; else list.push(profile);
  audit(data, actor, 'Perfil de acesso salvo', label, { after: [...grants.map(item => capabilityInfo[item].label), ...adminSectionKeys(profile).map(key => '/admin/' + key)].join(', ') });
  return id;
}));

export const deleteAccessProfile = command('perfis/excluir', (id: string) => updateLocal(data => {
  const actor = requireSettingsSection(data, 'configuracoes/perfis');
  if (id === 'admin') throw new LocalError('O perfil Administração não pode ser excluído, para ninguém ficar sem acesso.');
  const profile = accessProfiles(data).find(item => item.id === id);
  if (!profile) throw new LocalError('Perfil não encontrado.', 404);
  requireManageableProfile(data, profile);
  if (profileOf(data)?.id === id) throw new LocalError('Você não pode excluir o perfil que está usando.');
  const users = data.staffUsers?.filter(item => item.profileId === id).length ?? 0;
  if (users) throw new LocalError(`Troque o perfil de ${users} usuário${users === 1 ? '' : 's'} antes de excluir.`);
  const others = (data.accessProfiles ?? []).filter(item => item.id !== id);
  data.accessProfiles = profile.builtIn ? [...others, { ...profile, removed: true }] : others;
  audit(data, actor, 'Perfil de acesso excluído', profile.label);
  return true;
}));

// Devolve um perfil padrão excluído, com as permissões originais.
export const restoreAccessProfile = command('perfis/restaurar', (id: string) => updateLocal(data => {
  const actor = requireSettingsSection(data, 'configuracoes/perfis');
  const removed = removedProfiles(data).find(item => item.id === id);
  if (!removed) throw new LocalError('Perfil não encontrado.', 404);
  if (accessProfiles(data).some(item => item.label.toLowerCase() === removed.label.toLowerCase())) throw new LocalError(`Já existe um perfil chamado “${removed.label}”. Renomeie-o antes de restaurar.`, 409);
  data.accessProfiles = (data.accessProfiles ?? []).filter(item => item.id !== id);
  requireManageableProfile(data, accessProfiles(data).find(item => item.id === id)!);
  audit(data, actor, 'Perfil de acesso restaurado', removed.label);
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
  if (!canMessage(data, 'modelos')) throw new LocalError('Seu perfil não pode editar os modelos de mensagem.', 403);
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
