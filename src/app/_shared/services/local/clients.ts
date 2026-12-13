import { normalizeParticipant, nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { command } from './command';
import { makeCredential } from './credential';
import { LocalError } from './mode';
import { passwordProblem } from './password';
import { updateLocal } from './storage';
import type { Account, Capability, LocalData, Participant, Student } from './types';
import { queueAccountWelcome } from './welcome';
import { grantsOf, requireStaff } from './workflow';
import { isValidCpf, isValidPhone } from '../../utils/validators';

// Módulo Clientes: o cadastro único da pessoa (dados pessoais, endereço e o acesso ao site com usuário e senha).
// Quem compra ingresso, faz curso ou é aluno parte daqui: o cadastro de aluno puxa os dados do cliente.
export type ClientInput = { id?: string; name?: string; cpf?: string; email?: string; phone?: string; birthDate?: string; gender?: string; cep?: string; address?: string; number?: string; complement?: string; neighborhood?: string; city?: string; state?: string };
// mustChange (padrão: sim): exige que o cliente troque a senha no primeiro acesso.
export type ClientAccess = { username: string; password: string; mustChange?: boolean };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,29}$/;

export const clientHasAccess = (account?: Pick<Account, 'password'> & { hasPassword?: boolean }) => Boolean(account?.password || account?.hasPassword);
export const studentOfClient = (data: LocalData, clientId: string) => data.students?.find(item => item.clientId === clientId);

// Equipe que cadastra alunos também cadastra clientes.
export function requireClients(data: LocalData) {
  const grants = grantsOf(data);
  return requireStaff(data, (['clientes', 'alunos'] as Capability[]).find(item => grants.includes(item)) ?? 'clientes');
}

export function validatePerson(person: Participant, birthDate: string, who = 'do cliente') {
  if (person.name.split(/\s+/).length < 2) throw new LocalError(`Informe o nome completo ${who}.`);
  if (!isValidCpf(person.cpf)) throw new LocalError('Informe um CPF válido.');
  if (!isValidPhone(person.phone)) throw new LocalError('Informe um WhatsApp válido com DDD, como (51) 99999-9999.');
  if (person.email && !emailPattern.test(person.email)) throw new LocalError('Informe um e-mail válido.');
  if (person.cep && person.cep.length !== 8) throw new LocalError('O CEP precisa ter 8 números.');
  if (person.state && !/^[A-Z]{2}$/.test(person.state)) throw new LocalError('Informe a UF com duas letras.');
  if (birthDate && (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Date.parse(`${birthDate}T12:00:00`) > Date.now() || Number(birthDate.slice(0, 4)) < 1900)) throw new LocalError('Confira a data de nascimento.');
}

// Dados pessoais do cliente no formato usado pelo aluno e pela inscrição (par e padrinhos vêm do aluno).
export function personOf(account: Account, extra?: Pick<Participant, 'partner' | 'sponsorOne' | 'sponsorTwo'>): Participant {
  const { name, cpf, email, phone, cep, address, number, complement, neighborhood, city, state } = account.profile;
  return { name, cpf, email, phone, cep, address, number, complement, neighborhood, city, state, partner: extra?.partner ?? '', sponsorOne: extra?.sponsorOne ?? '', sponsorTwo: extra?.sponsorTwo ?? '' };
}

// Dados do cliente mudaram: o aluno e as inscrições dele acompanham (par e padrinhos continuam os do aluno).
export function syncStudentFromClient(data: LocalData, student: Student, account: Account) {
  const person = personOf(account, student);
  Object.assign(student, person, { birthDate: account.profile.birthDate, clientId: account.id, updatedAt: nowIso() });
  for (const enrollment of data.enrollments.filter(item => item.studentId === student.id || (!item.studentId && item.participant.cpf === student.cpf))) {
    enrollment.studentId = student.id;
    enrollment.participant = { ...person };
  }
}

async function credential(password: string) {
  const problem = passwordProblem(password);
  if (problem) throw new LocalError(problem);
  return makeCredential(password);
}

function checkUnique(data: LocalData, account: { id?: string; cpf: string; email: string; username?: string }) {
  const others = data.accounts.filter(item => item.id !== account.id);
  // Cita o cadastro existente para a equipe escolher a pessoa na busca, em vez de criar outra.
  const sameCpf = others.find(item => item.profile.cpf === account.cpf);
  if (sameCpf) throw new LocalError(`Este CPF já é de ${sameCpf.profile.name || 'um cliente cadastrado'}. Busque pelo CPF e use o cadastro existente.`, 409, 'CADASTRO_DUPLICADO');
  const sameEmail = account.email ? others.find(item => item.profile.email === account.email) : undefined;
  if (sameEmail) throw new LocalError(`Este e-mail já é de ${sameEmail.profile.name || 'um cliente cadastrado'}. Busque pelo e-mail e use o cadastro existente.`, 409, 'CADASTRO_DUPLICADO');
  if (account.email && (data.staffUsers ?? []).some(item => item.id !== account.id && item.email.toLowerCase() === account.email)) throw new LocalError('Este e-mail é de um usuário da equipe. Use outro e-mail para o cliente.', 409);
  if (account.username && others.some(item => item.username?.toLowerCase() === account.username || item.profile.email === account.username)) throw new LocalError('Este nome de usuário já está em uso. Escolha outro.', 409);
}

// Cria ou edita o cliente. O acesso (usuário + senha) é opcional e pode ser criado depois.
async function saveClientImpl(input: ClientInput, access?: ClientAccess | null) {
  const password = access ? await credential(String(access.password ?? '')) : undefined;
  return updateLocal(data => {
    const actor = requireClients(data);
    const { partner: _partner, sponsorOne: _one, sponsorTwo: _two, ...details } = normalizeParticipant(input);
    const birthDate = text(input.birthDate);
    const gender = text(input.gender).slice(0, 30);
    validatePerson({ ...details, partner: '', sponsorOne: '', sponsorTwo: '' }, birthDate);
    const current = input.id ? data.accounts.find(item => item.id === input.id) : undefined;
    if (input.id && !current) throw new LocalError('Cliente não encontrado. Atualize a lista e tente de novo.', 404);
    const username = access && !current?.password ? text(access.username).toLowerCase() : undefined;
    if (username !== undefined && !details.email) throw new LocalError('Para criar o acesso ao site, informe o e-mail do cliente. O termo e a inscrição funcionam sem e-mail.');
    if (username !== undefined && !usernamePattern.test(username)) throw new LocalError('O usuário precisa ter de 3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado.');
    checkUnique(data, { id: current?.id, cpf: details.cpf, email: details.email, username });
    const complete = Boolean(details.cep.length === 8 && details.address && details.number && details.neighborhood && details.city && details.state && birthDate && (gender || current?.profile.gender));
    const id = current?.id ?? uid();
    const profile = { ...details, userId: id, birthDate, gender: gender || current?.profile.gender || '', complete };
    let account: Account;
    if (current) { current.profile = profile; account = current; }
    else { account = { id, profile, createdBy: data.staff?.name ?? actor }; data.accounts.push(account); queueAccountWelcome(data, account); }
    let result: 'CRIADO' | null = null;
    if (password && username && !account.password) {
      Object.assign(account, { password, username, mustChangePassword: access?.mustChange !== false });
      result = 'CRIADO';
      audit(data, actor, 'Acesso do cliente criado', account.id, { after: username });
    }
    const student = studentOfClient(data, account.id);
    if (student) syncStudentFromClient(data, student, account);
    audit(data, actor, 'Cliente salvo', account.id, { after: profile.name });
    return { id: account.id, access: result };
  });
}
export const saveClient = command('clientes/salvar', saveClientImpl);

// Nova senha (esqueceu a senha ou nunca entrou): a troca no próximo acesso é opcional (padrão: exigida). As outras sessões caem.
async function resetClientPasswordImpl(clientId: string, next: string, mustChange = true) {
  const password = await credential(String(next ?? ''));
  return updateLocal(data => {
    const actor = requireClients(data);
    const account = data.accounts.find(item => item.id === clientId);
    if (!account) throw new LocalError('Cliente não encontrado.', 404);
    if (!account.password) throw new LocalError('Este cliente ainda não tem acesso. Crie o usuário e a senha no cadastro.', 409);
    account.password = password;
    account.mustChangePassword = mustChange !== false;
    audit(data, actor, 'Senha de usuário redefinida', account.id, { after: account.username ?? account.profile.email });
    return true;
  });
}
export const resetClientPassword = command('clientes/redefinir-senha', resetClientPasswordImpl);
