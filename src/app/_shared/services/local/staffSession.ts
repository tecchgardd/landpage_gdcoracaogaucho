import { beginDemoSession } from './accounts';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import type { Role } from './types';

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
const newStaffSession = (role: Role, email = staffDemoEmails[role]) => ({ role, email, expiresAt: Date.now() + sessionDuration });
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
  const entry = (Object.entries(staffDemoEmails) as [Role, string][]).find(([, address]) => address === email);
  if (!entry || password !== staffDemoPassword) throw invalidCredentials();
  const [role] = entry;
  await updateLocal(data => { data.staff = newStaffSession(role); });
  return role;
}

export const signOutStaff = () => updateLocal(data => { data.staff = null; });
