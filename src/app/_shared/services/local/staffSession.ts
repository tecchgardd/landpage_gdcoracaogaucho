import { beginDemoSession, uid } from './accounts';
import { checkCredential, makeCredential } from './credential';
import { audit } from './audit';
import { deadlineLabel, signupExpired } from './catalog';
import { LocalError, serverDataMode } from './mode';
import { passwordProblem } from './password';
import { readLocal, updateLocal } from './storage';
import type { Role } from './types';
import { accessProfiles, findGroup, requireStaff } from './workflow';
import { command, commandChanged } from './command';
import { matchesStaffLogin } from './staffIdentity';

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
const invalidCredentials = () => new LocalError('Usuário, CPF, e-mail ou senha incorretos.', 401);

async function signInDemoAdminImpl(password: string) {
  if (serverDataMode) throw invalidCredentials();
  if (password !== adminDemoCredentials.password) throw invalidCredentials();
  return updateLocal(data => {
    data.staff = newStaffSession('admin');
    return beginDemoSession(data);
  });
}
export const signInDemoAdmin = command('equipe/entrar-demonstracao', signInDemoAdminImpl);

async function signInStaffImpl(identifier: string, password: string) {
  if (!serverDataMode && isDemoAdminUsername(identifier)) {
    await signInDemoAdmin(password);
    return 'admin';
  }
  const login = identifier.trim().toLowerCase();
  // Usuários criados em Configurações › Usuários.
  const user = readLocal().staffUsers?.find(item => matchesStaffLogin(item, login));
  if (user) {
    if (!user.active || !await checkCredential(user.password, password)) throw invalidCredentials();
    return updateLocal(data => {
      const current = data.staffUsers?.find(item => item.id === user.id);
      const profile = current && accessProfiles(data).find(item => item.id === current.profileId);
      if (!current?.active || !profile || !matchesStaffLogin(current, login) || current.password.digest !== user.password.digest || current.password.salt !== user.password.salt) throw invalidCredentials();
      current.lastLoginAt = new Date().toISOString();
      data.staff = { ...newStaffSession(profile.base), userId: current.id, profileId: profile.id, name: current.name, ...(current.mustChangePassword ? { mustChangePassword: true } : {}) };
      return profile.base;
    });
  }
  const entry = (Object.entries(staffDemoEmails) as [Role, string][]).find(([, address]) => address === login);
  if (serverDataMode || !entry || password !== staffDemoPassword) throw invalidCredentials();
  const [role] = entry;
  await updateLocal(data => { data.staff = newStaffSession(role); });
  return role;
}
const signInStaffCommand = command('equipe/entrar', signInStaffImpl);
const signOutStaffCommand = command('equipe/sair', () => updateLocal(data => { data.staff = null; }));

// Modo servidor: o login do painel é uma sessão do BetterAuth, aberta e encerrada pelo servidor (/api/auth).
async function authRequest<T>(path: string, body: unknown) {
  const response = await fetch(`/api/auth/${path}`, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({})) as T & { message?: string; code?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível concluir. Tente novamente.', response.status, payload.code);
  window.dispatchEvent(new Event(commandChanged));
  return payload;
}
const inBrowserServer = () => serverDataMode && typeof window !== 'undefined';
export async function signInStaff(identifier: string, password: string): Promise<Role> {
  if (!inBrowserServer()) return signInStaffCommand(identifier, password);
  return (await authRequest<{ role: Role }>('sign-in/email', { email: identifier, password, scope: 'equipe' })).role;
}
export async function signOutStaff() {
  if (!inBrowserServer()) return signOutStaffCommand();
  await authRequest('sign-out', {});
}

// Inscrição fora do prazo: a equipe confirma a própria senha e recebe uma liberação de uso único, válida por 15 minutos.
async function releaseLateSignupImpl(groupId: number, password: string) {
  const { staff, staffUsers } = readLocal();
  if (!staff || staff.expiresAt <= Date.now()) throw new LocalError('Sua sessão expirou. Entre novamente.', 401);
  const user = staff.userId ? staffUsers?.find(item => item.id === staff.userId) : undefined;
  const valid = staff.userId ? Boolean(user?.active && await checkCredential(user.password, password))
    : !serverDataMode && (password === staffDemoPassword || (staff.role === 'admin' && password === adminDemoCredentials.password));
  if (!valid) throw new LocalError('Senha incorreta.', 401);
  return updateLocal(data => {
    const actor = requireStaff(data, 'alunos');
    const group = findGroup(data, groupId);
    if (!signupExpired(group)) throw new LocalError('As inscrições desta turma ainda estão no prazo.', 409);
    const now = Date.now();
    const token = uid();
    data.signupReleases = [...(data.signupReleases ?? []).filter(item => Date.parse(item.until) > now), { token, groupId, until: new Date(now + 15 * 60_000).toISOString(), by: data.staff?.name ?? actor }];
    audit(data, actor, 'Inscrição fora do prazo liberada', String(groupId), { reason: `${group.title} · prazo encerrado em ${deadlineLabel(group)}` });
    return token;
  });
}
export const releaseLateSignup = command('inscricoes/liberar-fora-do-prazo', releaseLateSignupImpl);

// Troca da senha temporária da equipe (obrigatória no primeiro acesso do administrador criado pelo .env).
async function changeStaffPasswordImpl(current: string, next: string) {
  const { staff, staffUsers } = readLocal();
  const user = staff?.userId ? staffUsers?.find(item => item.id === staff.userId) : undefined;
  if (!staff || !user) throw new LocalError('Sua sessão expirou. Entre novamente.', 401);
  if (!await checkCredential(user.password, String(current))) throw new LocalError('A senha atual não confere.', 401);
  const problem = passwordProblem(String(next));
  if (problem) throw new LocalError(problem);
  if (String(next) === String(current)) throw new LocalError('A nova senha precisa ser diferente da senha temporária.');
  const password = await makeCredential(String(next));
  return updateLocal(data => {
    const target = data.staffUsers?.find(item => item.id === user.id);
    if (!target || !data.staff) throw new LocalError('Sua sessão expirou. Entre novamente.', 401);
    target.password = password;
    target.mustChangePassword = false;
    data.staff = { ...data.staff, mustChangePassword: undefined };
    audit(data, data.staff.role, 'Senha da equipe alterada', target.id);
    return true;
  });
}
export const changeStaffPassword = command('equipe/trocar-senha', changeStaffPasswordImpl);
