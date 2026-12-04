import { isValidBirthDate, isValidCpf, isValidEmail, isValidPhone, onlyDigits } from '../../utils/validators';
import type { Profile } from '../account/meService';
import { audit } from './audit';
import { LocalError } from './mode';
import { DEMO_ID } from './seed';
import { readLocal, updateLocal } from './storage';
import type { Account, LocalData, Participant } from './types';

export const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
export const nowIso = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
export const codeFor = (prefix: string) => `${prefix}-${uid().replaceAll('-', '').toUpperCase()}`;
export const returnPath = (value: string | null, fallback = '/minha-conta') => value && /^\/(?![\/\\])/.test(value) && !/[\\\r\n]/.test(value) ? value : fallback;

export function currentAccount(data: LocalData) {
  return data.accounts.find(account => account.id === data.session);
}

export function requireAccount(data: LocalData) {
  const account = currentAccount(data);
  if (!account) throw new LocalError('Entre na sua conta para continuar.', 401);
  return account;
}

export function sessionFrom(account?: Account) {
  return account ? { user: { id: account.id, name: account.profile.name, email: account.profile.email } } : null;
}

export function normalizeParticipant(input: Partial<Participant>): Participant {
  return {
    name: text(input.name), cpf: onlyDigits(text(input.cpf)), email: text(input.email).toLowerCase(),
    phone: onlyDigits(text(input.phone)), cep: onlyDigits(text(input.cep)), address: text(input.address),
    number: text(input.number), complement: text(input.complement), neighborhood: text(input.neighborhood),
    city: text(input.city), state: text(input.state).toUpperCase(),
    partner: text(input.partner), sponsorOne: text(input.sponsorOne), sponsorTwo: text(input.sponsorTwo)
  };
}

export function validateParticipant(person: Participant) {
  if (person.name.split(/\s+/).length < 2) throw new LocalError('Informe o nome completo de cada participante.');
  if (!isValidCpf(person.cpf)) throw new LocalError(`Informe um CPF válido para ${person.name}.`);
  if (!isValidPhone(person.phone) || !isValidEmail(person.email)) throw new LocalError(`Confira telefone e e-mail de ${person.name}.`);
  if (person.cep.length !== 8 || !person.address || !person.number || !person.neighborhood || !person.city || !/^[A-Z]{2}$/.test(person.state)) {
    throw new LocalError(`Complete o endereço de ${person.name}.`);
  }
}

const encode = new TextEncoder();
export async function passwordDigest(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', encode.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encode.encode(salt), iterations: 210_000 }, key, 256);
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function makePassword(password: string) {
  if (password.length < 8) throw new LocalError('A senha deve ter pelo menos 8 caracteres.');
  const salt = uid();
  return { salt, digest: await passwordDigest(password, salt) };
}

function beginSession(data: LocalData, account: Account) {
  const visitorCart = data.carts.visitante ?? [];
  const accountCart = data.carts[account.id] ?? [];
  data.carts[account.id] = [...accountCart.filter(item => !visitorCart.some(entry => entry.key === item.key)), ...visitorCart];
  delete data.carts.visitante;
  data.session = account.id;
  return sessionFrom(account);
}

export async function register(input: Partial<Participant> & { password?: string }) {
  const person = normalizeParticipant(input);
  validateParticipant(person);
  const password = await makePassword(input.password ?? '');
  return updateLocal(data => {
    if (data.accounts.some(account => account.profile.email === person.email || account.profile.cpf === person.cpf)) {
      throw new LocalError('Já existe uma conta com este CPF ou e-mail. Entre ou solicite a recuperação.', 409);
    }
    const id = uid();
    const { partner, sponsorOne, sponsorTwo, ...details } = person;
    const profile: Profile = { ...details, userId: id, birthDate: '', gender: '', complete: true };
    const account = { id, profile, password };
    data.accounts.push(account);
    audit(data, 'aluno', 'Conta cadastrada', id);
    return beginSession(data, account);
  });
}

let failures = 0;
let retryAt = 0;
export async function signIn(identifier: string, password: string) {
  if (Date.now() < retryAt) throw new LocalError('Aguarde alguns segundos antes de tentar novamente.', 429);
  const idValue = identifier.trim().toLowerCase();
  const account = readLocal().accounts.find(entry => entry.profile.email === idValue || (/^[\d.\-]+$/.test(idValue) && entry.profile.cpf === onlyDigits(idValue)));
  const credential = account?.password;
  if (!account || !credential || await passwordDigest(password, credential.salt) !== credential.digest) {
    failures += 1;
    if (failures >= 5) { failures = 0; retryAt = Date.now() + 30_000; }
    throw new LocalError('CPF, e-mail ou senha incorretos.', 401);
  }
  failures = 0;
  return updateLocal(data => {
    const current = data.accounts.find(entry => entry.id === account.id && entry.password?.digest === credential.digest);
    if (!current) throw new LocalError('A senha mudou. Entre novamente.', 401);
    return beginSession(data, current);
  });
}

export function beginDemoSession(data: LocalData) {
  const account = data.accounts.find(entry => entry.id === DEMO_ID);
  if (!account) throw new LocalError('Conta de demonstração indisponível.', 404);
  return beginSession(data, account);
}

export const enterDemo = () => updateLocal(beginDemoSession);
export const signOutLocal = () => updateLocal(data => { data.session = null; return { success: true }; });

export function saveProfile(input: Partial<Profile>) {
  return updateLocal(data => {
    const account = requireAccount(data);
    const contact = normalizeParticipant({ ...account.profile, ...input, cpf: account.profile.cpf, email: account.profile.email });
    validateParticipant(contact);
    if (!isValidBirthDate(text(input.birthDate)) || !['MASCULINO', 'FEMININO', 'OUTRO', 'NAO_INFORMADO'].includes(text(input.gender))) {
      throw new LocalError('Confira a data de nascimento e a opção de sexo.');
    }
    const { partner, sponsorOne, sponsorTwo, ...details } = contact;
    account.profile = { ...details, userId: account.id, birthDate: text(input.birthDate), gender: text(input.gender), complete: true };
    return account.profile;
  });
}

export const requestRecovery = (identifier: string) => updateLocal(data => {
  const value = identifier.trim().toLowerCase();
  const account = data.accounts.find(entry => entry.password && (entry.profile.email === value || (/^[\d.\-]+$/.test(value) && entry.profile.cpf === onlyDigits(value))));
  if (!account) return;
  const existing = data.recovery.find(entry => entry.accountId === account.id && Date.parse(entry.until) > Date.now());
  if (existing) return;
  data.recovery = data.recovery.filter(entry => entry.accountId !== account.id);
  data.recovery.push({ accountId: account.id, code: codeFor('REC'), until: new Date(Date.now() + 30 * 60_000).toISOString() });
});

export async function resetPassword(token: string, password: string) {
  const updated = await makePassword(password);
  return updateLocal(data => {
    const entry = data.recovery.find(item => item.code === token.trim().toUpperCase() && Date.parse(item.until) > Date.now());
    const account = data.accounts.find(item => item.id === entry?.accountId);
    if (!entry || !account) throw new LocalError('Código inválido ou expirado.');
    account.password = updated;
    data.recovery = data.recovery.filter(item => item.accountId !== account.id);
    if (data.session === account.id) data.session = null;
  });
}
