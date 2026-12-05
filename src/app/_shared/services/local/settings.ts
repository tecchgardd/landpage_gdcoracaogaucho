import { makePassword, text, uid } from './accounts';
import { audit } from './audit';
import { LocalError } from './mode';
import { staffDemoEmails } from './staffSession';
import { updateLocal } from './storage';
import { staffRoles, type AccessProfile, type Capability, type CompanyProfile, type LocalData, type Role, type SiteContent, type StaffUser } from './types';
import { accessProfiles, requireStaff } from './workflow';

export const capabilityInfo: Record<Capability, { label: string; text: string }> = {
  catalogo: { label: 'Turmas, eventos e loja', text: 'Cria e edita turmas, bailes, mesas e o produto da loja.' },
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
  if (!profileExists(data, input.profileId)) throw new LocalError('Escolha um perfil de acesso.');
}

export async function createStaffUser(input: { name: string; email: string; profileId: string; password: string }) {
  const password = await makePassword(input.password);
  return updateLocal(data => {
    const actor = requireStaff(data, 'configuracoes');
    const clean = { name: text(input.name), email: text(input.email).toLowerCase(), profileId: input.profileId };
    checkUser(data, clean);
    const user: StaffUser = { id: uid(), ...clean, active: true, password, createdAt: new Date().toISOString() };
    (data.staffUsers ??= []).push(user);
    audit(data, actor, 'Usuário criado', user.email, { after: accessProfiles(data).find(item => item.id === user.profileId)?.label });
    return user.id;
  });
}

export const updateStaffUser = (id: string, input: { name: string; profileId: string; active: boolean }) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const user = data.staffUsers?.find(item => item.id === id);
  if (!user) throw new LocalError('Usuário não encontrado.', 404);
  const clean = { name: text(input.name), email: user.email, profileId: input.profileId };
  checkUser(data, clean, id);
  if (data.staff?.userId === id && (!input.active || !accessProfiles(data).find(item => item.id === input.profileId)?.grants.includes('configuracoes'))) throw new LocalError('Você não pode tirar o seu próprio acesso às configurações.');
  const before = `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'}`;
  Object.assign(user, { name: clean.name, profileId: clean.profileId, active: input.active });
  audit(data, actor, 'Usuário atualizado', user.email, { before, after: `${user.name} · ${user.profileId} · ${user.active ? 'ativo' : 'inativo'}` });
});

export async function resetStaffPassword(id: string, value: string) {
  const password = await makePassword(value);
  return updateLocal(data => {
    const actor = requireStaff(data, 'configuracoes');
    const user = data.staffUsers?.find(item => item.id === id);
    if (!user) throw new LocalError('Usuário não encontrado.', 404);
    user.password = password;
    audit(data, actor, 'Senha de usuário redefinida', user.email);
  });
}

export const saveAccessProfile = (input: { id?: string; label: string; description: string; grants: Capability[] }) => updateLocal(data => {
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
  const profile: AccessProfile = { id, label, description: text(input.description), grants, base: builtIn ? input.id as Role : baseFor(grants), builtIn: builtIn || undefined };
  const index = list.findIndex(item => item.id === id);
  if (index >= 0) list[index] = profile; else list.push(profile);
  audit(data, actor, 'Perfil de acesso salvo', label, { after: grants.map(item => capabilityInfo[item].label).join(', ') });
  return id;
});

export const deleteAccessProfile = (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  if (staffRoles.includes(id as Role)) throw new LocalError('Os perfis padrão não podem ser excluídos.');
  const profile = data.accessProfiles?.find(item => item.id === id);
  if (!profile) throw new LocalError('Perfil não encontrado.', 404);
  const users = data.staffUsers?.filter(item => item.profileId === id).length ?? 0;
  if (users) throw new LocalError(`Troque o perfil de ${users} usuário${users === 1 ? '' : 's'} antes de excluir.`);
  data.accessProfiles = data.accessProfiles!.filter(item => item.id !== id);
  audit(data, actor, 'Perfil de acesso excluído', profile.label);
});

export const saveCompany = (input: Partial<CompanyProfile>) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  const clean = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, key === 'logo' ? String(value ?? '') : text(value)])) as Partial<CompanyProfile>;
  if (clean.email && !emailPattern.test(clean.email)) throw new LocalError('Confira o e-mail da empresa.');
  if (clean.whatsapp) { clean.whatsapp = clean.whatsapp.replace(/\D/g, ''); if (clean.whatsapp.length === 10 || clean.whatsapp.length === 11) clean.whatsapp = `55${clean.whatsapp}`; if (clean.whatsapp.length < 12 || clean.whatsapp.length > 13) throw new LocalError('Informe o WhatsApp com DDD.'); }
  if (clean.cnpj && clean.cnpj.replace(/\D/g, '').length !== 14) throw new LocalError('O CNPJ deve ter 14 números.');
  for (const key of ['instagramUrl', 'youtubeUrl'] as const) if (clean[key] && !/^https:\/\//.test(clean[key]!)) throw new LocalError('Os links das redes sociais devem começar com https://');
  data.company = clean;
  audit(data, actor, 'Perfil da empresa salvo', clean.name || 'Empresa');
});

export const saveSiteContent = (section: keyof SiteContent, value: SiteContent[keyof SiteContent]) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  (data.siteContent ??= {})[section] = value as never;
  audit(data, actor, 'Conteúdo do site salvo', section);
});

export const resetSiteContent = (section: keyof SiteContent) => updateLocal(data => {
  const actor = requireStaff(data, 'configuracoes');
  if (data.siteContent) delete data.siteContent[section];
  audit(data, actor, 'Conteúdo do site salvo', section, { after: 'texto original restaurado' });
});
