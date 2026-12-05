import { beginDemoSession, passwordDigest } from './accounts';
import { LocalError } from './mode';
import { readLocal, updateLocal } from './storage';
import type { Role } from './types';
import { accessProfiles } from './workflow';

export const staffDemoEmails: Record<Role, string> = {
  admin: 'admin@coracaogaucho.test',
  professor: 'professor@coracaogaucho.test',
  financeiro: 'financeiro@coracaogaucho.test',
  evento: 'portaria@coracaogaucho.test',
  suporte: 'suporte@coracaogaucho.test'
};

// Credenciais públicas do protótipo. O painel é desabilitado no modo API.
export const adminDemoCredentials = { username: 'admin', password: 'admin' };
export const staffDemoPassword = 'CoracaoDemo!26';
const sessionDuration = 8 * 60 * 60_000;

export const isDemoAdminUsername = (identifier: string) => identifier.trim().toLowerCase() === adminDemoCredentials.username;
const newStaffSession = (role: Role) => ({ role, expiresAt: Date.now() + sessionDuration });
const invalidCredentials = () => new LocalError('Usuário, e-mail ou senha incorretos.', 401);

export async function signInDemoAdmin(password: string) {
  if (password !== adminDemoCredentials.password) throw invalidCredentials();
  return updateLocal(data => {
    data.staff = newStaffSession('admin');
    return beginDemoSession(data);
  });
}

export async function signInStaff(identifier: string, password: string) {
  if (isDemoAdminUsername(identifier)) {
    await signInDemoAdmin(password);
    return 'admin';
  }
  const email = identifier.trim().toLowerCase();
  // Usuários criados em Configurações › Usuários.
  const user = readLocal().staffUsers?.find(item => item.email === email);
  if (user) {
    if (!user.active || await passwordDigest(password, user.password.salt) !== user.password.digest) throw invalidCredentials();
    return updateLocal(data => {
      const current = data.staffUsers?.find(item => item.id === user.id);
      const profile = current && accessProfiles(data).find(item => item.id === current.profileId);
      if (!current?.active || !profile) throw invalidCredentials();
      current.lastLoginAt = new Date().toISOString();
      data.staff = { ...newStaffSession(profile.base), userId: current.id, profileId: profile.id, name: current.name };
      return profile.base;
    });
  }
  const entry = (Object.entries(staffDemoEmails) as [Role, string][]).find(([, address]) => address === email);
  if (!entry || password !== staffDemoPassword) throw invalidCredentials();
  const [role] = entry;
  await updateLocal(data => { data.staff = newStaffSession(role); });
  return role;
}

export const signOutStaff = () => updateLocal(data => { data.staff = null; });
