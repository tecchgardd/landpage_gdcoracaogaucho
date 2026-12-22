import { normalizeParticipant, nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { orderStatus } from './catalog';
import { command } from './command';
import { makeCredential } from './credential';
import { LocalError } from './mode';
import { passwordProblem } from './password';
import { plainText } from './search';
import { readLocal, updateLocal } from './storage';
import { absoluteUrl } from '../../utils/hosts';
import { clientPermissions, type Enrollment, type Account, type ClientOrigin, type ClientPendingField, type ClientPermission, type Capability, type LocalData, type Participant, type Role, type Student } from './types';
import { queueAccountWelcome } from './welcome';
import { grantsOf, profileOf, requireStaff } from './workflow';
import { isGenericCpf, isGenericPhone, isSuspiciousCpf, isValidCpf, isValidEmail, isValidPhone, normalizePhone, onlyDigits } from '../../utils/validators';

// Módulo Clientes (RN01, docs/business-rules/RN01-clientes.md): o cadastro central da pessoa. Aluno, comprador e acesso
// à plataforma são perfis independentes ligados ao mesmo cadastro; o cadastro sozinho não gera inscrição, cobrança,
// ingresso, termo nem crachá.
export type ClientInput = {
  id?: string; name?: string; cpf?: string; email?: string; phone?: string; birthDate?: string; gender?: string; cep?: string; address?: string;
  number?: string; complement?: string; neighborhood?: string; city?: string; state?: string; notes?: string;
  // Cadastro provisório: aceita CPF ou WhatsApp em branco, com o motivo (só com a permissão "provisorio").
  provisional?: boolean; provisionalReason?: string;
};
// Opções do salvamento: liberar acesso (convite por e-mail) e criar o perfil de aluno. `context` registra a origem.
export type ClientSaveOptions = { access?: boolean; student?: boolean; studentExtra?: Partial<Pick<Participant, 'partner' | 'sponsorOne' | 'sponsorTwo'>>; context?: 'cliente' | 'inscricao' | 'aluno' | 'regularizacao' };
// Legado (testes de API e integrações antigas): acesso com usuário e senha definidos pela equipe, gravada só como hash.
export type ClientAccess = { username: string; password: string; mustChange?: boolean };
export type ClientSaveResult = { id: string; access: 'CRIADO' | null; invite: boolean; studentId?: string; warnings: string[] };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,29}$/;
export const inviteHours = 72;
export const internalEmail = (email?: string) => !email || email.endsWith('.invalid');

export const clientHasAccess = (account?: Pick<Account, 'password'> & { hasPassword?: boolean }) => Boolean(account?.password || account?.hasPassword);
export const studentOfClient = (data: LocalData, clientId: string) => data.students?.find(item => item.clientId === clientId);

// ---------------------------------------------------------------- permissões
export const clientPermissionInfo: Record<ClientPermission, { label: string; text: string }> = {
  ver: { label: 'Visualizar', text: 'Consulta a lista e os detalhes dos clientes.' },
  cadastrar: { label: 'Cadastrar', text: 'Cria clientes no painel, nas inscrições e nas importações.' },
  editar: { label: 'Editar', text: 'Altera dados pessoais, contato e endereço.' },
  provisorio: { label: 'Cadastro provisório', text: 'Autoriza cadastro sem CPF ou WhatsApp, com o motivo.' },
  acesso: { label: 'Liberar acesso', text: 'Envia convite, desativa e reativa o acesso à plataforma.' },
  aluno: { label: 'Perfil de aluno', text: 'Cadastra o cliente também como aluno.' },
  cpf: { label: 'Alterar CPF', text: 'Troca o CPF de um cliente já cadastrado.' },
  arquivar: { label: 'Arquivar', text: 'Arquiva clientes sem pendências.' },
  reativar: { label: 'Reativar', text: 'Reativa clientes arquivados.' },
  exportar: { label: 'Exportar', text: 'Baixa a lista de clientes em CSV.' }
};
// Sem lista própria no perfil: Clientes = todas; só Alunos = o que a inscrição precisa (ver, cadastrar, editar e aluno).
export function defaultClientPermissions(grants: Capability[]): ClientPermission[] {
  if (grants.includes('clientes')) return [...clientPermissions];
  if (grants.includes('alunos')) return ['ver', 'cadastrar', 'editar', 'aluno'];
  return [];
}
export function clientPermissionsOf(data: LocalData): ClientPermission[] {
  const profile = profileOf(data);
  if (!data.staff || !profile) return [];
  if (profile.id === 'admin') return [...clientPermissions];
  if (!profile.grants.some(item => item === 'clientes' || item === 'alunos')) return [];
  return profile.clientPermissions ? clientPermissions.filter(item => profile.clientPermissions!.includes(item)) : defaultClientPermissions(profile.grants);
}
export const canClient = (data: LocalData, permission: ClientPermission) => clientPermissionsOf(data).includes(permission);

// Equipe que cadastra alunos também cadastra clientes.
export function requireClients(data: LocalData) {
  const grants = grantsOf(data);
  return requireStaff(data, (['clientes', 'alunos'] as Capability[]).find(item => grants.includes(item)) ?? 'clientes');
}
export function requireClient(data: LocalData, permission: ClientPermission): Role {
  const actor = requireClients(data);
  if (!canClient(data, permission)) throw new LocalError(`Seu perfil não tem a permissão "${clientPermissionInfo[permission].label}" de clientes.`, 403);
  return actor;
}

// ---------------------------------------------------------------- situação do cadastro e do acesso
export function pendingFields(profile: { name?: string; cpf?: string; phone?: string }): ClientPendingField[] {
  const fields: ClientPendingField[] = [];
  if (text(profile.name).split(/\s+/).filter(Boolean).length < 2) fields.push('nome');
  if (!isValidCpf(profile.cpf ?? '') || isGenericCpf(profile.cpf ?? '')) fields.push('cpf');
  if (isGenericPhone(profile.phone ?? '')) fields.push('whatsapp');
  return fields;
}
export const pendingLabels: Record<ClientPendingField, string> = { nome: 'nome completo', cpf: 'CPF', whatsapp: 'WhatsApp' };

export type ClientStatus = 'ATIVO' | 'INCOMPLETO' | 'ARQUIVADO';
export const clientStatusLabels: Record<ClientStatus, string> = { ATIVO: 'Ativo', INCOMPLETO: 'Cadastro incompleto', ARQUIVADO: 'Arquivado' };
export const clientStatus = (account: Account): ClientStatus => account.archived ? 'ARQUIVADO' : account.provisional || pendingFields(account.profile).length ? 'INCOMPLETO' : 'ATIVO';

export type AccessStatus = 'SEM_ACESSO' | 'CONVITE_PENDENTE' | 'CONVITE_EXPIRADO' | 'ATIVO' | 'DESATIVADO';
export const accessStatusLabels: Record<AccessStatus, string> = { SEM_ACESSO: 'Sem acesso', CONVITE_PENDENTE: 'Convite pendente', CONVITE_EXPIRADO: 'Convite expirado', ATIVO: 'Acesso ativo', DESATIVADO: 'Acesso desativado' };
// Conta do login social (Google/Microsoft): entra sem senha. Antes do campo origin, é a conta sem senha e sem equipe que a criou.
export const socialAccount = (account: Account) => account.origin === 'SOCIAL' || (!account.origin && !account.createdBy && !clientHasAccess(account) && !internalEmail(account.profile.email));
export function accessStatus(account: Account, now = Date.now()): AccessStatus {
  if (account.access?.disabled) return 'DESATIVADO';
  if (clientHasAccess(account) || socialAccount(account)) return 'ATIVO';
  const invite = account.access?.invite;
  if (invite) return Date.parse(invite.expiresAt) > now ? 'CONVITE_PENDENTE' : 'CONVITE_EXPIRADO';
  return 'SEM_ACESSO';
}
export const accessDisabled = (account?: Account) => Boolean(account?.access?.disabled || account?.archived);

export const originLabels: Record<ClientOrigin, string> = { PAINEL: 'Painel', SITE: 'Cadastro no site', SOCIAL: 'Login social', IMPORTACAO: 'Importação', INSCRICAO: 'Inscrição pelo painel', LOJA: 'Loja' };
export function originOf(account: Account): ClientOrigin {
  if (account.origin) return account.origin;
  if (account.createdBy) return 'PAINEL';
  return clientHasAccess(account) ? 'SITE' : 'SOCIAL';
}

// ---------------------------------------------------------------- duplicidade
// Rotina única do painel, das inscrições, das importações e da loja. CPF bloqueia; WhatsApp e nome só avisam
// (família e casal podem dividir o número) e nunca juntam cadastros sozinhos.
export type DuplicateReport = { cpf?: Account; email?: Account; staffEmail: boolean; phone: Account[]; names: Account[] };
const nameKey = (value: string) => plainText(value).replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(word => word.length > 2 && !['das', 'dos', 'del'].includes(word));
export function findDuplicates(data: LocalData, input: { id?: string; cpf?: string; phone?: string; email?: string; name?: string }): DuplicateReport {
  const others = data.accounts.filter(item => item.id !== input.id);
  const cpf = onlyDigits(input.cpf ?? '');
  const email = text(input.email).toLowerCase();
  const phone = normalizePhone(input.phone ?? '');
  const words = nameKey(input.name ?? '');
  const sameName = (account: Account) => {
    const other = nameKey(account.profile.name);
    return words.length >= 2 && other.length >= 2 && (other.join(' ') === words.join(' ') || (other[0] === words[0] && other.at(-1) === words.at(-1)));
  };
  return {
    cpf: cpf.length === 11 ? others.find(item => item.profile.cpf === cpf) : undefined,
    email: email && !internalEmail(email) ? others.find(item => item.profile.email === email) : undefined,
    staffEmail: Boolean(email && (data.staffUsers ?? []).some(item => item.id !== input.id && item.email.toLowerCase() === email)),
    phone: phone && !isGenericPhone(phone) ? others.filter(item => normalizePhone(item.profile.phone) === phone).slice(0, 6) : [],
    names: others.filter(sameName).slice(0, 6)
  };
}

export function validatePerson(person: Participant, birthDate: string, who = 'do cliente', options: { provisional?: boolean } = {}) {
  if (person.name.split(/\s+/).length < 2) throw new LocalError(`Informe o nome completo ${who}.`);
  if (person.cpf || !options.provisional) { if (!isValidCpf(person.cpf)) throw new LocalError('Informe um CPF válido.'); }
  if (person.phone || !options.provisional) {
    if (!isValidPhone(person.phone)) throw new LocalError('Informe um WhatsApp válido com DDD, como (51) 99999-9999.');
    if (isGenericPhone(person.phone)) throw new LocalError('Este WhatsApp parece de preenchimento (ex.: 99999-9999). Informe o número real ou deixe em branco no cadastro provisório.');
  }
  if (person.email && !emailPattern.test(person.email)) throw new LocalError('Informe um e-mail válido.');
  if (person.cep && person.cep.length !== 8) throw new LocalError('O CEP precisa ter 8 números.');
  if (person.state && !/^[A-Z]{2}$/.test(person.state)) throw new LocalError('Informe a UF com duas letras.');
  if (birthDate && (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Date.parse(`${birthDate}T12:00:00`) > Date.now() || Number(birthDate.slice(0, 4)) < 1900)) throw new LocalError('Confira a data de nascimento.');
}

// Dados pessoais do cliente no formato usado pelo aluno e pela inscrição (par e padrinhos vêm do aluno).
export function personOf(account: Account, extra?: Pick<Participant, 'partner' | 'sponsorOne' | 'sponsorTwo'>): Participant {
  const { name, cpf, email, phone, cep, address, number, complement, neighborhood, city, state } = account.profile;
  return { name, cpf, email: internalEmail(email) ? '' : email, phone, cep, address, number, complement, neighborhood, city, state, partner: extra?.partner ?? '', sponsorOne: extra?.sponsorOne ?? '', sponsorTwo: extra?.sponsorTwo ?? '' };
}

// Dados do cliente mudaram: o aluno e as inscrições dele acompanham (par e padrinhos continuam os do aluno). Documentos
// assinados, comprovantes e pedidos guardam a cópia do momento e não mudam.
export function syncStudentFromClient(data: LocalData, student: Student, account: Account) {
  const person = personOf(account, student);
  Object.assign(student, person, { birthDate: account.profile.birthDate, clientId: account.id, updatedAt: nowIso() });
  for (const enrollment of data.enrollments.filter(item => item.studentId === student.id || (!item.studentId && item.participant.cpf === student.cpf))) {
    enrollment.studentId = student.id;
    enrollment.participant = { ...person };
  }
}

// Perfil de aluno a partir do cliente, idempotente: devolve o existente (pelo cliente ou pelo CPF) em vez de duplicar.
export function ensureStudent(data: LocalData, actor: Audit['actor'], client: Account, extra?: ClientSaveOptions['studentExtra']) {
  if (client.archived) throw new LocalError('Cliente arquivado: reative o cadastro antes de cadastrar como aluno.', 409);
  const existing = data.students?.find(item => item.clientId === client.id) ?? data.students?.find(item => !item.clientId && item.cpf === client.profile.cpf);
  if (existing) { syncStudentFromClient(data, existing, client); return { student: existing, created: false }; }
  const missing = pendingFields(client.profile);
  if (missing.length || client.provisional) throw new LocalError(`Para cadastrar como aluno, regularize antes: ${(missing.length ? missing : ['cpf', 'whatsapp'] as ClientPendingField[]).map(item => pendingLabels[item]).join(', ')}.`, 400);
  if (data.students?.some(item => item.cpf === client.profile.cpf)) throw new LocalError('Já existe um aluno com este CPF ligado a outro cliente.', 409);
  const at = nowIso();
  const pair = { partner: text(extra?.partner).slice(0, 100), sponsorOne: text(extra?.sponsorOne).slice(0, 100), sponsorTwo: text(extra?.sponsorTwo).slice(0, 100) };
  const student: Student = { ...personOf(client, pair), birthDate: client.profile.birthDate, id: uid(), clientId: client.id, createdAt: at, updatedAt: at };
  (data.students ??= []).push(student);
  syncStudentFromClient(data, student, client);
  audit(data, actor, 'Perfil de aluno criado', student.id, { after: student.name });
  return { student, created: true };
}
type Audit = LocalData['audit'][number];

async function credential(password: string) {
  const problem = passwordProblem(password);
  if (problem) throw new LocalError(problem);
  return makeCredential(password);
}

const maskCpfLog = (cpf: string) => cpf ? `***.***.${cpf.slice(6, 9)}-${cpf.slice(9)}` : '(sem CPF)';
const maskEmailLog = (email: string) => internalEmail(email) ? '(sem e-mail)' : email.replace(/^(.).*?(@.*)$/, '$1***$2');

function checkUnique(data: LocalData, account: { id?: string; cpf: string; email: string; username?: string }) {
  const found = findDuplicates(data, account);
  // Cita o cadastro existente para a equipe escolher a pessoa na busca, em vez de criar outra.
  if (found.cpf) throw new LocalError(`Este CPF já é de ${found.cpf.profile.name || 'um cliente cadastrado'}. Busque pelo CPF e use o cadastro existente.`, 409, 'CADASTRO_DUPLICADO');
  if (found.email) throw new LocalError(`Este e-mail já é de ${found.email.profile.name || 'um cliente cadastrado'}. Busque pelo e-mail e use o cadastro existente.`, 409, 'CADASTRO_DUPLICADO');
  if (found.staffEmail) throw new LocalError('Este e-mail é de um usuário da equipe. Use outro e-mail para o cliente.', 409);
  if (account.username && data.accounts.some(item => item.id !== account.id && (item.username?.toLowerCase() === account.username || item.profile.email === account.username))) throw new LocalError('Este nome de usuário já está em uso. Escolha outro.', 409);
}

const isLegacyAccess = (value: unknown): value is ClientAccess => Boolean(value && typeof value === 'object' && 'password' in value);

// Cria ou edita o cliente. Acesso: convite por e-mail (a pessoa define a senha); aluno: perfil criado na mesma operação.
async function saveClientImpl(input: ClientInput, options?: ClientSaveOptions | ClientAccess | null): Promise<ClientSaveResult> {
  const legacy = isLegacyAccess(options) ? options : null;
  const settings: ClientSaveOptions = legacy || !options ? {} : options as ClientSaveOptions;
  const password = legacy ? await credential(String(legacy.password ?? '')) : undefined;
  return updateLocal(data => {
    const current = input.id ? data.accounts.find(item => item.id === input.id) : undefined;
    if (input.id && !current) throw new LocalError('Cliente não encontrado. Atualize a lista e tente de novo.', 404);
    const actor = requireClient(data, current ? 'editar' : 'cadastrar');
    if (current?.archived) throw new LocalError('Cliente arquivado: reative o cadastro antes de editar.', 409);
    const { partner: _partner, sponsorOne: _one, sponsorTwo: _two, ...details } = normalizeParticipant({ ...input, phone: normalizePhone(text(input.phone)) });
    const birthDate = text(input.birthDate);
    const gender = text(input.gender).slice(0, 30);
    const notes = text(input.notes).slice(0, 1000);
    const provisional = Boolean(input.provisional) && (!details.cpf || !details.phone);
    if (provisional) {
      requireClient(data, 'provisorio');
      if (text(input.provisionalReason).length < 5) throw new LocalError('Informe o motivo do cadastro provisório (ex.: importação antiga sem CPF).');
    }
    validatePerson({ ...details, partner: '', sponsorOne: '', sponsorTwo: '' }, birthDate, 'do cliente', { provisional });
    const username = legacy && !current?.password ? text(legacy.username).toLowerCase() : undefined;
    const wantsAccess = Boolean(settings.access) || username !== undefined;
    if (wantsAccess && (!details.email || internalEmail(details.email))) throw new LocalError('Para liberar o acesso à plataforma, informe o e-mail do cliente. Sem acesso, o e-mail é opcional.');
    if (wantsAccess && !isValidEmail(details.email)) throw new LocalError('Informe um e-mail válido para o acesso.');
    if (settings.access) requireClient(data, 'acesso');
    if (username !== undefined && !usernamePattern.test(username)) throw new LocalError('O usuário precisa ter de 3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado.');
    checkUnique(data, { id: current?.id, cpf: details.cpf, email: details.email, username });
    const at = nowIso();
    const by = data.staff?.name ?? actor;
    if (current) {
      // CPF: troca só com permissão própria e auditoria (sem gravar o número inteiro no histórico).
      if (current.profile.cpf && current.profile.cpf !== details.cpf) {
        requireClient(data, 'cpf');
        audit(data, actor, 'CPF do cliente alterado', current.id, { before: maskCpfLog(current.profile.cpf), after: maskCpfLog(details.cpf) });
      }
      const oldEmail = internalEmail(current.profile.email) ? '' : current.profile.email;
      if (oldEmail !== details.email && ['ATIVO', 'CONVITE_PENDENTE', 'DESATIVADO'].includes(accessStatus(current))) {
        if (!details.email) throw new LocalError('Este cliente tem acesso à plataforma: o e-mail não pode ficar em branco. Desative o acesso antes, se for o caso.');
        requireClient(data, 'acesso');
        audit(data, actor, 'E-mail de acesso alterado', current.id, { before: maskEmailLog(oldEmail), after: maskEmailLog(details.email) });
        // O convite foi para o e-mail antigo: deixa de valer.
        if (current.access?.invite) delete current.access.invite;
      }
    }
    const complete = Boolean(details.cep.length === 8 && details.address && details.number && details.neighborhood && details.city && details.state && birthDate && (gender || current?.profile.gender));
    const id = current?.id ?? uid();
    const profile = { ...details, userId: id, birthDate, gender: gender || current?.profile.gender || '', complete };
    let account: Account;
    if (current) {
      const wasProvisional = Boolean(current.provisional);
      current.profile = profile;
      Object.assign(current, { updatedAt: at, updatedBy: by, notes: notes || undefined });
      if (!notes) delete current.notes;
      if (provisional) current.provisional = { fields: pendingFields(profile), reason: text(input.provisionalReason).slice(0, 300), by, at };
      else if (wasProvisional && !pendingFields(profile).length) { delete current.provisional; audit(data, actor, 'Cadastro regularizado', current.id, { after: profile.name }); }
      else if (wasProvisional) throw new LocalError(`Ainda faltam dados para regularizar: ${pendingFields(profile).map(item => pendingLabels[item]).join(', ')}. Mantenha como provisório ou complete.`);
      account = current;
    } else {
      const origin: ClientOrigin = settings.context === 'inscricao' ? 'INSCRICAO' : 'PAINEL';
      account = { id, profile, createdBy: by, origin, createdAt: at, updatedAt: at, updatedBy: by, ...(notes ? { notes } : {}) };
      if (provisional) account.provisional = { fields: pendingFields(profile), reason: text(input.provisionalReason).slice(0, 300), by, at };
      data.accounts.push(account);
      queueAccountWelcome(data, account);
      audit(data, actor, 'Cliente cadastrado', account.id, { after: profile.name });
      if (provisional) audit(data, actor, 'Cadastro provisório autorizado', account.id, { reason: account.provisional!.reason, after: account.provisional!.fields.map(item => pendingLabels[item]).join(', ') });
    }
    let result: 'CRIADO' | null = null;
    if (password && username && !account.password) {
      Object.assign(account, { password, username, mustChangePassword: legacy?.mustChange !== false });
      account.access = { ...account.access, grantedAt: at };
      result = 'CRIADO';
      audit(data, actor, 'Acesso do cliente criado', account.id, { after: username });
    }
    const student = studentOfClient(data, account.id);
    if (student) syncStudentFromClient(data, student, account);
    let studentId = student?.id;
    if (settings.student && !student) { requireClient(data, 'aluno'); studentId = ensureStudent(data, actor, account, settings.studentExtra).student.id; }
    const status = accessStatus(account);
    const invite = Boolean(settings.access) && status !== 'ATIVO' && status !== 'DESATIVADO';
    if (current) audit(data, actor, 'Cliente salvo', account.id, { after: profile.name });
    const found = findDuplicates(data, { id: account.id, phone: profile.phone, name: profile.name });
    const warnings = [
      ...(found.phone.length ? [`WhatsApp também usado por ${found.phone.map(item => item.profile.name).join(', ')}.`] : []),
      ...(status === 'DESATIVADO' && settings.access ? ['O acesso está desativado: reative em Gerenciar acesso.'] : [])
    ];
    return { id: account.id, access: result, invite, studentId, warnings };
  });
}
export const saveClient = command('clientes/salvar', saveClientImpl);

// Cadastrar um cliente existente como aluno (sem inscrição, termo, ingresso ou crachá).
export const makeClientStudent = command('clientes/tornar-aluno', (clientId: string) => updateLocal(data => {
  const actor = requireClient(data, 'aluno');
  const client = data.accounts.find(item => item.id === clientId);
  if (!client) throw new LocalError('Cliente não encontrado.', 404);
  const { student, created } = ensureStudent(data, actor, client);
  return { id: student.id, created };
}));

// Nova senha definida pela equipe (legado, mantido para as integrações antigas). No painel, o caminho é o convite.
async function resetClientPasswordImpl(clientId: string, next: string, mustChange = true) {
  const password = await credential(String(next ?? ''));
  return updateLocal(data => {
    const actor = requireClient(data, 'acesso');
    const account = data.accounts.find(item => item.id === clientId);
    if (!account) throw new LocalError('Cliente não encontrado.', 404);
    if (!account.password) throw new LocalError('Este cliente ainda não tem acesso. Libere o acesso pelo convite.', 409);
    if (accessDisabled(account)) throw new LocalError('O acesso deste cliente está desativado. Reative antes.', 409);
    account.password = password;
    account.mustChangePassword = mustChange !== false;
    audit(data, actor, 'Senha de usuário redefinida', account.id, { after: account.username ?? maskEmailLog(account.profile.email) });
    return true;
  });
}
export const resetClientPassword = command('clientes/redefinir-senha', resetClientPasswordImpl);

// ---------------------------------------------------------------- convite de acesso
// O link leva um token de 256 bits; o banco guarda só o SHA-256. Vale 72 h; um novo convite substitui o anterior.
// Também serve para quem já tem acesso e esqueceu a senha (redefinição). No servidor: POST /api/clientes/convite.
const encoder = new TextEncoder();
const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('');
export const inviteTokenPattern = /^[A-Za-z0-9_-]{43}$/;
export const inviteDigest = async (token: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(`convite:${token}`)));
export async function newInviteToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  return { token, hash: await inviteDigest(token) };
}
export const invitePath = (token: string) => `/acesso/convite/${token}`;
export type InvitePlan = { clientId: string; name: string; email: string; link: string; expiresAt: string; reset: boolean; message: { title: string; text: string } };

export function planClientInvite(data: LocalData, clientId: string, hash: string, link: string): InvitePlan {
  const actor = requireClient(data, 'acesso');
  const account = data.accounts.find(item => item.id === clientId);
  if (!account) throw new LocalError('Cliente não encontrado.', 404);
  if (account.archived) throw new LocalError('Cliente arquivado: reative o cadastro antes de liberar o acesso.', 409);
  if (account.access?.disabled) throw new LocalError('O acesso está desativado. Use "Reativar acesso" antes de enviar o convite.', 409);
  const email = account.profile.email;
  if (internalEmail(email) || !isValidEmail(email)) throw new LocalError('Cadastre um e-mail válido no cliente para enviar o convite.', 400);
  const found = findDuplicates(data, { id: account.id, email });
  if (found.email || found.staffEmail) throw new LocalError('Este e-mail já está ligado a outra conta de acesso. Corrija o e-mail do cliente.', 409);
  return issueInvite(data, account, hash, link, data.staff?.name ?? actor, actor);
}

function issueInvite(data: LocalData, account: Account, hash: string, link: string, by: string, actor: Audit['actor'], reason?: string): InvitePlan {
  const email = account.profile.email;
  const at = nowIso();
  const expiresAt = new Date(Date.now() + inviteHours * 3_600_000).toISOString();
  const reset = clientHasAccess(account);
  const attempts = (account.access?.invite?.attempts ?? 0) + 1;
  account.access = { ...account.access, invite: { hash, at, expiresAt, by, status: 'PENDENTE', attempts } };
  audit(data, actor, 'Convite de acesso criado', account.id, { after: maskEmailLog(email), ...(reason ? { reason } : {}) });
  const first = account.profile.name.split(/\s+/)[0] || 'Olá';
  const company = data.company?.name || 'Coração Gaúcho';
  const message = reset
    ? { title: 'Redefina sua senha', text: `${first}, recebemos um pedido para redefinir a sua senha de acesso ao ${company}.\n\nCrie a nova senha pelo link abaixo (vale por ${inviteHours} horas):\n\n${link}\n\nSe você não pediu, ignore este e-mail.` }
    : { title: 'Seu acesso à plataforma', text: `${first}, a equipe do ${company} liberou o seu acesso à plataforma: inscrições, ingressos, termos e cursos online.\n\nCrie a sua senha pelo link abaixo (vale por ${inviteHours} horas). Depois, entre com o seu e-mail ou CPF.\n\n${link}\n\nSe você não esperava este convite, ignore este e-mail.` };
  return { clientId: account.id, name: account.profile.name, email, link, expiresAt, reset, message };
}

// Cadastro pelo site com um CPF que a equipe já cadastrou (sem acesso): o convite vai ao e-mail do cadastro, no máximo
// a cada 10 minutos. Sem e-mail válido, nada é enviado (a pessoa fala com a equipe). Nunca devolve dados do cadastro.
export function planSelfInvite(data: LocalData, cpf: string, hash: string, link: string): InvitePlan | null {
  const account = data.accounts.find(item => item.profile.cpf === onlyDigits(cpf) && !item.password && !item.archived && !item.access?.disabled);
  if (!account || internalEmail(account.profile.email) || !isValidEmail(account.profile.email)) return null;
  const last = account.access?.invite;
  if (last && Date.now() - Date.parse(last.at) < 10 * 60_000) return null;
  const found = findDuplicates(data, { id: account.id, email: account.profile.email });
  if (found.email || found.staffEmail) return null;
  return issueInvite(data, account, hash, link, 'site', 'sistema', 'Pedido pelo cadastro do site (CPF já cadastrado)');
}

// Convite automático da 1ª aula (whatsappQueue): o cliente do aluno, se ainda não criou a senha e o cadastro está ativo.
export function inviteCandidate(data: LocalData, enrollment: Enrollment) {
  const student = data.students?.find(item => item.id === enrollment.studentId);
  const account = data.accounts.find(item => item.id === student?.clientId) ?? data.accounts.find(item => item.id === enrollment.accountId) ?? data.accounts.find(item => item.profile.cpf && item.profile.cpf === enrollment.participant.cpf);
  return enrollment.status === 'ATIVA' && account && !account.archived && !account.access?.disabled && !clientHasAccess(account) ? account : undefined;
}
// Cria o convite na hora do envio pelo WhatsApp (o anterior deixa de valer) e devolve o link, que só vai na mensagem.
export function automaticInvite(data: LocalData, enrollmentId: string, token: { token: string; hash: string }, origin?: string) {
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  const account = enrollment && inviteCandidate(data, enrollment);
  if (!account) return null;
  const link = absoluteUrl(invitePath(token.token), origin ?? (typeof window !== 'undefined' && window.location ? window.location.origin : (process.env.SITE_URL || 'http://localhost:3000')));
  issueInvite(data, account, token.hash, link, 'Mensagem automática', 'sistema', 'Primeira aula da turma (WhatsApp)');
  Object.assign(account.access!.invite!, { status: 'ENVIADO', sentAt: nowIso() });
  return link;
}

export function applyInviteDelivery(data: LocalData, clientId: string, ok: boolean, error?: string) {
  const account = data.accounts.find(item => item.id === clientId);
  const invite = account?.access?.invite;
  if (!account || !invite) return;
  Object.assign(invite, ok ? { status: 'ENVIADO', sentAt: nowIso(), error: undefined } : { status: 'FALHOU', error: (error ?? 'Falha no envio.').slice(0, 160) });
  if (ok) delete invite.error;
  audit(data, data.staff?.role ?? 'sistema', ok ? 'Convite de acesso enviado' : 'Falha no envio do convite', account.id, ok ? { after: maskEmailLog(account.profile.email) } : { reason: invite.error });
}

// Demonstração: gera o link no navegador (não há envio de e-mail).
export const inviteClient = command('clientes/convite', async (clientId: string) => {
  const { token, hash } = await newInviteToken();
  return updateLocal(data => {
    const plan = planClientInvite(data, clientId, hash, `${typeof location === 'undefined' ? '' : location.origin}${invitePath(token)}`);
    applyInviteDelivery(data, clientId, false, 'Demonstração: copie o link e envie ao cliente.');
    return { ...plan, delivered: false };
  });
});

// Página pública do convite: confere o token sem mostrar dados além do primeiro nome e do e-mail mascarado.
function inviteOwner(data: LocalData, hash: string) {
  const account = data.accounts.find(item => item.access?.invite?.hash === hash);
  if (!account || account.archived || account.access?.disabled) throw new LocalError('Este link de acesso não é válido. Peça um novo convite à equipe.', 404, 'CONVITE_INVALIDO');
  if (Date.parse(account.access!.invite!.expiresAt) <= Date.now()) throw new LocalError('Este convite expirou. Peça um novo à equipe.', 410, 'CONVITE_EXPIRADO');
  return account;
}
export function viewInvite(data: LocalData, hash: string) {
  const account = inviteOwner(data, hash);
  return { name: account.profile.name.split(/\s+/)[0], email: internalEmail(account.profile.email) ? '' : maskEmailLog(account.profile.email), reset: clientHasAccess(account), expiresAt: account.access!.invite!.expiresAt };
}
export function acceptInvite(data: LocalData, hash: string, password: { salt: string; digest: string }) {
  const account = inviteOwner(data, hash);
  const reset = clientHasAccess(account);
  account.password = password;
  account.mustChangePassword = false;
  const at = nowIso();
  account.access = { ...account.access, grantedAt: account.access?.grantedAt ?? at };
  delete account.access.invite;
  audit(data, 'sistema', 'Convite de acesso aceito', account.id, { after: reset ? 'senha redefinida' : 'acesso ativado' });
  return { email: internalEmail(account.profile.email) ? '' : account.profile.email };
}
async function hashFromToken(token: unknown) {
  const value = String(token ?? '');
  if (!inviteTokenPattern.test(value)) throw new LocalError('Este link de acesso não é válido. Peça um novo convite à equipe.', 404, 'CONVITE_INVALIDO');
  return inviteDigest(value);
}
export async function openInviteImpl(token: string) { const hash = await hashFromToken(token); return viewInvite(readLocal(), hash); }
export async function acceptInviteImpl(token: string, password: string) {
  const hash = await hashFromToken(token);
  const problem = passwordProblem(String(password ?? ''));
  if (problem) throw new LocalError(problem);
  const digest = await makeCredential(String(password));
  return updateLocal(data => acceptInvite(data, hash, digest));
}
// No servidor estas duas viram POST /api/clientes/convite (abrir/aceitar); bloqueadas em /api/painel/comandos.
export const openInvite = command('clientes/convite-abrir', openInviteImpl);
export const acceptInviteCommand = command('clientes/convite-aceitar', acceptInviteImpl);

// ---------------------------------------------------------------- desativar e reativar o acesso
// Desativar não exclui o cliente nem mexe em inscrições, pedidos e ingressos; derruba as sessões (no servidor, ao gravar).
export const setClientAccess = command('clientes/acesso', (clientId: string, enabled: boolean, reason = '') => updateLocal(data => {
  const actor = requireClient(data, 'acesso');
  const account = data.accounts.find(item => item.id === clientId);
  if (!account) throw new LocalError('Cliente não encontrado.', 404);
  if (enabled) {
    if (account.archived) throw new LocalError('Cliente arquivado: reative o cadastro antes.', 409);
    if (!account.access?.disabled) throw new LocalError('O acesso deste cliente não está desativado.', 409);
    delete account.access.disabled;
    audit(data, actor, 'Acesso do cliente reativado', account.id);
    return accessStatus(account);
  }
  if (text(reason).length < 3) throw new LocalError('Informe o motivo da desativação.');
  if (account.access?.disabled) throw new LocalError('O acesso já está desativado.', 409);
  account.access = { ...account.access, disabled: { at: nowIso(), by: data.staff?.name ?? actor, reason: text(reason).slice(0, 300) } };
  delete account.access.invite;
  if (data.session === account.id) data.session = null;
  audit(data, actor, 'Acesso do cliente desativado', account.id, { reason: text(reason).slice(0, 300) });
  return accessStatus(account);
}));

// ---------------------------------------------------------------- arquivamento
export type ArchiveIssue = { kind: 'INSCRICAO' | 'PEDIDO' | 'FINANCEIRO' | 'INGRESSO' | 'ACESSO'; text: string; blocking: boolean };
export function archiveCheck(data: LocalData, clientId: string): ArchiveIssue[] {
  const account = data.accounts.find(item => item.id === clientId);
  if (!account) return [];
  const student = studentOfClient(data, clientId);
  const enrollments = data.enrollments.filter(item => item.accountId === clientId || (student && item.studentId === student.id));
  const issues: ArchiveIssue[] = [];
  const active = enrollments.filter(item => item.status === 'ATIVA' && !item.certificate && !['DESISTENTE', 'TRANSFERIDO', 'TRANCADO', 'NAO_FORMADO', 'FORMADO'].includes(item.situation ?? ''));
  if (active.length) issues.push({ kind: 'INSCRICAO', text: `${active.length} inscrição(ões) ativa(s) em turma: conclua, transfira ou cancele antes.`, blocking: true });
  const pending = data.orders.filter(order => order.accountId === clientId && ['PENDENTE', 'PROCESSANDO'].includes(orderStatus(order)));
  if (pending.length) issues.push({ kind: 'PEDIDO', text: `${pending.length} pedido(s) aguardando pagamento.`, blocking: true });
  const ids = new Set(enrollments.map(item => item.id));
  const open = data.tickets.filter(ticket => ticket.enrollmentId && ids.has(ticket.enrollmentId) && (ticket.finance === 'ABERTO' || ticket.finance === 'RESERVADO'));
  if (open.length) issues.push({ kind: 'FINANCEIRO', text: `${open.length} ingresso(s) da cota sem baixa.`, blocking: true });
  const valid = data.tickets.filter(ticket => (ticket.accountId === clientId || (ticket.enrollmentId && ids.has(ticket.enrollmentId))) && ticket.access === 'DISPONIVEL' && ticket.finance !== 'CANCELADO');
  if (valid.length) issues.push({ kind: 'INGRESSO', text: `${valid.length} ingresso(s) válido(s) continuam valendo na portaria.`, blocking: false });
  if (accessStatus(account) === 'ATIVO' || accessStatus(account) === 'CONVITE_PENDENTE') issues.push({ kind: 'ACESSO', text: 'O acesso à plataforma será desativado.', blocking: false });
  return issues;
}

export const archiveClient = command('clientes/arquivar', (clientId: string, reason: string) => updateLocal(data => {
  const actor = requireClient(data, 'arquivar');
  const account = data.accounts.find(item => item.id === clientId);
  if (!account) throw new LocalError('Cliente não encontrado.', 404);
  if (account.archived) throw new LocalError('Este cliente já está arquivado.', 409);
  if (text(reason).length < 3) throw new LocalError('Informe o motivo do arquivamento.');
  const blocking = archiveCheck(data, clientId).filter(item => item.blocking);
  if (blocking.length) throw new LocalError(`Não é possível arquivar: ${blocking.map(item => item.text).join(' ')}`, 409, 'ARQUIVO_BLOQUEADO');
  const at = nowIso(), by = data.staff?.name ?? actor;
  account.archived = { at, by, reason: text(reason).slice(0, 300) };
  if (accessStatus(account) !== 'SEM_ACESSO') { account.access = { ...account.access, disabled: account.access?.disabled ?? { at, by, reason: 'Cliente arquivado' } }; delete account.access.invite; }
  for (const notice of data.notices) if (notice.accountId === clientId && notice.status === 'AGENDADA') notice.status = 'CANCELADA';
  audit(data, actor, 'Cliente arquivado', account.id, { reason: account.archived.reason });
}));

export const reactivateClient = command('clientes/reativar', (clientId: string) => updateLocal(data => {
  const actor = requireClient(data, 'reativar');
  const account = data.accounts.find(item => item.id === clientId);
  if (!account) throw new LocalError('Cliente não encontrado.', 404);
  if (!account.archived) throw new LocalError('Este cliente não está arquivado.', 409);
  // O acesso desativado pelo arquivamento volta; o desativado antes, por outro motivo, continua desativado.
  if (account.access?.disabled?.reason === 'Cliente arquivado') delete account.access.disabled;
  delete account.archived;
  audit(data, actor, 'Cliente reativado', account.id);
}));

// Exportação: a permissão é conferida no servidor e o download fica no histórico (sem dados pessoais no registro).
export const registerClientExport = command('clientes/exportar', (count: number, filters: string) => updateLocal(data => {
  const actor = requireClient(data, 'exportar');
  audit(data, actor, 'Clientes exportados', 'clientes', { after: `${Math.max(0, Math.trunc(Number(count) || 0))} registro(s)`, reason: text(filters).slice(0, 200) || undefined });
  return true;
}));

// ---------------------------------------------------------------- relatório de regularização
// Cadastros com CPF ou WhatsApp ausente, inválido ou de preenchimento, CPF repetido e e-mail interno. Só aponta: não
// exclui nem junta cadastros.
export type RegularizationRow = { account: Account; issues: string[] };
export function regularizationReport(data: LocalData): RegularizationRow[] {
  const cpfCount = new Map<string, number>(), phoneCount = new Map<string, number>();
  for (const account of data.accounts) {
    if (account.profile.cpf) cpfCount.set(account.profile.cpf, (cpfCount.get(account.profile.cpf) ?? 0) + 1);
    const phone = normalizePhone(account.profile.phone);
    if (phone) phoneCount.set(phone, (phoneCount.get(phone) ?? 0) + 1);
  }
  return data.accounts.filter(account => !account.archived).map(account => {
    const { cpf, phone, name, email } = account.profile;
    const issues: string[] = [];
    if (text(name).split(/\s+/).filter(Boolean).length < 2) issues.push('Nome incompleto');
    if (!cpf) issues.push('Sem CPF');
    else if (isGenericCpf(cpf)) issues.push('CPF de preenchimento');
    else if (!isValidCpf(cpf)) issues.push('CPF inválido');
    else if (isSuspiciousCpf(cpf)) issues.push('CPF de exemplo (conferir)');
    if (cpf && (cpfCount.get(cpf) ?? 0) > 1) issues.push('CPF repetido em outro cadastro');
    const digits = normalizePhone(phone);
    if (!digits) issues.push('Sem WhatsApp');
    else if (isGenericPhone(digits)) issues.push('WhatsApp inválido ou de preenchimento');
    else if ((phoneCount.get(digits) ?? 0) > 3) issues.push(`WhatsApp em ${phoneCount.get(digits)} cadastros`);
    if (email && email.endsWith('.invalid')) issues.push('E-mail interno (sem e-mail real)');
    if (account.provisional) issues.push(`Provisório: ${account.provisional.reason}`);
    return { account, issues };
  }).filter(row => row.issues.length);
}

