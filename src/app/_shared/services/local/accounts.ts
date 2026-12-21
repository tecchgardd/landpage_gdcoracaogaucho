import { isValidBirthDate, isValidCpf, isValidEmail, isValidPhone, nationalPhone, onlyDigits } from '../../utils/validators';
import type { Profile } from '../account/meService';
import { audit } from './audit';
import { LocalError, serverDataMode } from './mode';
import { passwordProblem } from './password';
import { DEMO_ID } from './seed';
import { readLocal, updateLocal } from './storage';
import { recoveryMarker, type Account, type LocalData, type Participant } from './types';
import { command } from './command';
import { checkCredential, makeCredential } from './credential';
import { queueAccountWelcome } from './welcome';

export { passwordDigest } from './credential';

export const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
export const nowIso = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
export const codeFor = (prefix: string) => `${prefix}-${uid().replaceAll('-', '').toUpperCase()}`;
export const returnPath = (value: string | null, fallback = '/minha-conta') => value && /^\/(?![\/\\])/.test(value) && !/[\\\r\n]/.test(value) ? value : fallback;

export function currentAccount(data: LocalData) {
  return data.accounts.find(account => account.id === data.session);
}

// Com senha temporária (acesso criado pela equipe), só a troca de senha é permitida até o aluno definir a dele.
export function requireAccount(data: LocalData, allowTemporary = false) {
  const account = currentAccount(data);
  if (!account) throw new LocalError('Entre na sua conta para continuar.', 401);
  if (account.mustChangePassword && !allowTemporary) throw new LocalError('Troque a senha temporária em Minha conta antes de continuar.', 403, 'TROCA_SENHA');
  return account;
}

export function sessionFrom(account?: Account) {
  return account ? { user: { id: account.id, name: account.profile.name, email: account.profile.email, mustChangePassword: Boolean(account.mustChangePassword) } } : null;
}

export function normalizeParticipant(input: Partial<Participant>): Participant {
  return {
    name: text(input.name), cpf: onlyDigits(text(input.cpf)), email: text(input.email).toLowerCase(),
    phone: nationalPhone(text(input.phone)), cep: onlyDigits(text(input.cep)), address: text(input.address),
    number: text(input.number), complement: text(input.complement), neighborhood: text(input.neighborhood),
    city: text(input.city), state: text(input.state).toUpperCase(),
    partner: text(input.partner), sponsorOne: text(input.sponsorOne), sponsorTwo: text(input.sponsorTwo)
  };
}

// E-mail é opcional na inscrição (validado só quando informado); a conta do site (login) continua exigindo e-mail.
export function validateParticipant(person: Participant, { emailRequired = false } = {}) {
  if (person.name.split(/\s+/).length < 2) throw new LocalError('Informe o nome completo de cada participante.');
  if (!isValidCpf(person.cpf)) throw new LocalError(`Informe um CPF válido para ${person.name}.`);
  if (!isValidPhone(person.phone)) throw new LocalError(`Informe o WhatsApp de ${person.name} com DDD.`);
  if (emailRequired ? !isValidEmail(person.email) : person.email && !isValidEmail(person.email)) throw new LocalError(emailRequired ? 'Informe um e-mail válido.' : `Confira o e-mail de ${person.name} ou deixe em branco.`);
  if (person.cep.length !== 8 || !person.address || !person.number || !person.neighborhood || !person.city || !/^[A-Z]{2}$/.test(person.state)) {
    throw new LocalError(`Complete o endereço de ${person.name}.`);
  }
}

export async function makePassword(password: string) {
  if (password.length < 8 || password.length > 64) throw new LocalError('A senha deve ter de 8 a 64 caracteres.');
  return makeCredential(password);
}

// Ao entrar, o carrinho do visitante passa para a conta.
export function mergeVisitorCart(data: LocalData, accountId: string) {
  const visitorCart = data.carts.visitante ?? [];
  const accountCart = data.carts[accountId] ?? [];
  if (visitorCart.length) data.carts[accountId] = [...accountCart.filter(item => !visitorCart.some(entry => entry.key === item.key)), ...visitorCart];
  delete data.carts.visitante;
}

function beginSession(data: LocalData, account: Account) {
  mergeVisitorCart(data, account.id);
  data.session = account.id;
  return sessionFrom(account);
}

async function registerImpl(input: Partial<Participant> & { password?: string }) {
  const person = normalizeParticipant(input);
  validateParticipant(person, { emailRequired: true });
  const password = await makePassword(input.password ?? '');
  return updateLocal(data => {
    // Cadastro central (RN01.08): o CPF já cadastrado pela equipe, ainda sem acesso, não vira outra conta. O servidor
    // manda o convite ao e-mail do cadastro (a identidade é validada por quem recebe o e-mail), sem mostrar dados.
    const sameCpf = data.accounts.find(account => account.profile.cpf === person.cpf);
    if (sameCpf && !sameCpf.password && !sameCpf.archived) throw new LocalError('Já existe um cadastro com este CPF feito pela equipe. Se ele tiver e-mail, enviamos um link para você criar a sua senha. Se não receber, fale com a equipe.', 409, 'CADASTRO_SEM_ACESSO');
    if (sameCpf || data.accounts.some(account => account.profile.email === person.email)) {
      throw new LocalError('Já existe uma conta com este CPF ou e-mail. Entre ou solicite a recuperação.', 409);
    }
    const id = uid();
    const { partner, sponsorOne, sponsorTwo, ...details } = person;
    const profile: Profile = { ...details, userId: id, birthDate: '', gender: '', complete: true };
    const at = nowIso();
    const account: Account = { id, profile, password, origin: 'SITE', createdAt: at, updatedAt: at, access: { grantedAt: at } };
    data.accounts.push(account);
    audit(data, 'aluno', 'Conta cadastrada', id);
    queueAccountWelcome(data, account);
    return beginSession(data, account);
  });
}
export const register = command('conta/cadastrar', registerImpl);

let failures = 0;
let retryAt = 0;
async function signInImpl(identifier: string, password: string) {
  if (Date.now() < retryAt) throw new LocalError('Aguarde alguns segundos antes de tentar novamente.', 429);
  const idValue = identifier.trim().toLowerCase();
  const account = readLocal().accounts.find(entry => entry.profile.email === idValue || entry.username?.toLowerCase() === idValue || (/^[\d.\-]+$/.test(idValue) && entry.profile.cpf === onlyDigits(idValue)));
  const credential = account?.password;
  if (!account || !credential || account.access?.disabled || account.archived || !await checkCredential(credential, password)) {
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
export const signIn = command('conta/entrar', signInImpl);

export function beginDemoSession(data: LocalData) {
  const account = data.accounts.find(entry => entry.id === DEMO_ID);
  if (!account) throw new LocalError('Conta de demonstração indisponível.', 404);
  return beginSession(data, account);
}

export const enterDemo = command('conta/entrar-demonstracao', () => {
  if (serverDataMode) throw new LocalError('A conta de demonstração não existe no ambiente com banco de dados.', 404);
  return updateLocal(beginDemoSession);
});
export const signOutLocal = command('conta/sair', () => updateLocal(data => { data.session = null; return { success: true }; }));

function saveProfileImpl(input: Partial<Profile>) {
  return updateLocal(data => {
    const account = requireAccount(data);
    const contact = normalizeParticipant({ ...account.profile, ...input, cpf: account.profile.cpf, email: account.profile.email });
    validateParticipant(contact);
    if (!isValidBirthDate(text(input.birthDate)) || !['MASCULINO', 'FEMININO', 'OUTRO', 'NAO_INFORMADO'].includes(text(input.gender))) {
      throw new LocalError('Confira a data de nascimento e a opção de sexo.');
    }
    const { partner, sponsorOne, sponsorTwo, ...details } = contact;
    const firstCompletion = !account.profile.complete;
    account.profile = { ...details, userId: account.id, birthDate: text(input.birthDate), gender: text(input.gender), complete: true };
    // Conta criada pelo Google: o telefone chega ao completar o perfil, e as boas-vindas saem nessa hora.
    if (firstCompletion) queueAccountWelcome(data, account);
    return account.profile;
  });
}
export const saveProfile = command('conta/perfil', saveProfileImpl);

export const requestRecovery = command('conta/recuperar-senha', (identifier: string) => updateLocal(data => {
  const value = identifier.trim().toLowerCase();
  const account = data.accounts.find(entry => entry.password && (entry.profile.email === value || (/^[\d.\-]+$/.test(value) && entry.profile.cpf === onlyDigits(value))));
  if (!account) return;
  const now = Date.now();
  // Novo pedido troca o código (o e-mail anterior pode não ter chegado); só um por minuto por conta.
  const existing = data.recovery.find(entry => entry.accountId === account.id && Date.parse(entry.until) > now);
  if (existing && Date.parse(existing.until) - recoveryTtl > now - 60_000) return;
  const code = codeFor('REC');
  data.recovery = data.recovery.filter(entry => entry.accountId !== account.id);
  data.recovery.push({ accountId: account.id, code, until: new Date(now + recoveryTtl).toISOString() });
  // O código vai só no e-mail: o texto gravado no histórico leva o marcador, trocado no envio (server/email.ts).
  const to = account.profile.email.trim();
  if (!isValidEmail(to)) return;
  data.notices.unshift({ key: `senha:${account.id}:${now}`, accountId: account.id, title: 'Código para redefinir sua senha', at: new Date(now).toISOString(), status: 'REGISTRADA', central: false, source: 'SISTEMA',
    text: `Olá, ${account.profile.name.trim().split(/\s+/)[0] || 'tudo bem'}!\n\nRecebemos um pedido para redefinir a senha da sua conta no Coração Gaúcho. Copie o código abaixo e cole na página de recuperação de senha. Ele vale por 30 minutos.\n\nCódigo: ${recoveryMarker}\n\nSe você não fez esse pedido, ignore este e-mail: sua senha continua a mesma.`,
    email: { to, status: 'PENDENTE', attempts: 0, files: [], secret: code } });
}));
const recoveryTtl = 30 * 60_000;

async function resetPasswordImpl(token: string, password: string) {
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
export const resetPassword = command('conta/redefinir-senha', resetPasswordImpl);

// Troca obrigatória da senha temporária (e troca comum): confere a atual e aplica a política de senha do painel.
async function changePasswordImpl(current: string, next: string) {
  const account = requireAccount(readLocal(), true);
  const credential = account.password;
  if (!await checkCredential(credential, String(current))) throw new LocalError('A senha atual não confere.', 401);
  const problem = passwordProblem(String(next));
  if (problem) throw new LocalError(problem);
  if (String(next) === String(current)) throw new LocalError('A nova senha precisa ser diferente da senha atual.');
  const password = await makeCredential(String(next));
  return updateLocal(data => {
    const target = requireAccount(data, true);
    target.password = password;
    target.mustChangePassword = false;
    audit(data, 'aluno', 'Senha alterada', target.id);
    return sessionFrom(target);
  });
}
export const changePassword = command('conta/trocar-senha', changePasswordImpl);
