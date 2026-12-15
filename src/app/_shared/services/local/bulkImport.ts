import { normalizeParticipant, nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { deadlineLabel, groupAvailability, orderStatus, signupExpired } from './catalog';
import { personOf, requireClients, syncStudentFromClient, validatePerson } from './clients';
import { command } from './command';
import { enrollByStaffIn, type StaffEnrollmentPayment } from './commerce';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { staffPaymentLabels, staffPayments, type Account, type Audit, type LocalData, type Participant, type Role, type Student } from './types';
import { isWelcome, queueAccountWelcome } from './welcome';
import { requireStaff } from './workflow';
import { isValidCpf } from '../../utils/validators';

// Cadastro em massa por planilha (CSV) em Clientes, Alunos e Inscrições. A prévia (planImport) roda no navegador e
// de novo no servidor, na mesma gravação: cada linha vira cliente, aluno e/ou inscrição com as regras do cadastro
// manual. Quem já existe (mesmo CPF) é reaproveitado sem ter os dados alterados. Linhas com erro ficam de fora.
export type ImportKind = 'clientes' | 'alunos' | 'inscricoes';
export type ImportRow = { line: number; name?: string; cpf?: string; email?: string; phone?: string; birthDate?: string; gender?: string; cep?: string; address?: string; number?: string; complement?: string; neighborhood?: string; city?: string; state?: string; partner?: string; sponsorOne?: string; sponsorTwo?: string; paid?: string };
// payment vale para quem está pago na coluna PAG (ou para todas as linhas, sem a coluna); unpaid, para as demais linhas quando há PAG.
export type ImportOptions = { groupId?: number; payment?: StaffEnrollmentPayment; unpaid?: StaffEnrollmentPayment; welcome?: boolean };
export type RowPlan = { line: number; name: string; cpf: string; status: 'NOVO' | 'EXISTENTE' | 'ERRO'; client: 'NOVO' | 'EXISTENTE' | null; detail: string; partner?: string; payment?: StaffEnrollmentPayment };
export const importLimit = 500;

const columns: Record<keyof Omit<ImportRow, 'line'>, string[]> = {
  name: ['nome', 'nome completo', 'aluno', 'cliente'], cpf: ['cpf'], email: ['email', 'e-mail'], phone: ['telefone', 'celular', 'whatsapp', 'fone'],
  birthDate: ['nascimento', 'data de nascimento', 'data nascimento'], gender: ['sexo', 'genero'], cep: ['cep'], address: ['endereco', 'rua', 'logradouro'],
  number: ['numero', 'nº', 'n'], complement: ['complemento'], neighborhood: ['bairro'], city: ['cidade', 'municipio'], state: ['estado', 'uf'],
  partner: ['par', 'parceiro', 'par de danca'], sponsorOne: ['padrinho', 'padrinho 1', 'padrinho/madrinha 1'], sponsorTwo: ['madrinha', 'padrinho 2', 'padrinho/madrinha 2'],
  paid: ['pag', 'pago', 'pagamento', 'pg', 'pagou', 'situacao do pagamento']
};
export const templateHeader = ['Nome', 'CPF', 'Telefone', 'E-mail', 'Nascimento', 'Sexo', 'CEP', 'Endereço', 'Número', 'Complemento', 'Bairro', 'Cidade', 'UF', 'Par', 'Padrinho 1', 'Padrinho 2'];
export const templateCsv = () => '﻿' + [templateHeader, ['Maria da Silva', '111.444.777-35', '(48) 99999-0000', 'maria@exemplo.com', '15/03/1995', 'Feminino', '88130-000', 'Rua das Flores', '120', 'Casa', 'Centro', 'Palhoça', 'SC', 'João Souza', '', '']]
  .map(row => row.map(cell => /[;"\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell).join(';')).join('\r\n') + '\r\n';

const plain = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9º/ -]/g, ' ').replace(/\s+/g, ' ').trim();

// CSV do Excel brasileiro (;) ou padrão (,), com aspas, quebras de linha dentro de aspas e BOM.
export function parseCsv(input: string) {
  const source = input.replace(/^﻿/, '');
  const firstLine = source.split(/\r?\n/, 1)[0] ?? '';
  const count = (char: string) => firstLine.split(char).length - 1;
  // Linhas copiadas do Excel ou do Google Planilhas chegam separadas por tabulação.
  const delimiter = count('\t') > Math.max(count(';'), count(',')) ? '\t' : count(';') >= count(',') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { cell += '"'; index++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && !cell) quoted = true;
    else if (char === delimiter) { row.push(cell); cell = ''; }
    else if (char === '\n' || char === '\r') { if (char === '\r' && source[index + 1] === '\n') index++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += char;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(item => item.some(value => value.trim()));
}

export function rowsFromCsv(input: string) {
  const [header = [], ...body] = parseCsv(input);
  const keys = header.map(title => (Object.entries(columns).find(([, names]) => names.includes(plain(title)))?.[0] ?? null) as keyof typeof columns | null);
  // Planilha de inscrições costuma ter o título da lista no lugar de "Nome" (ex.: "INSCRIÇÕES PALHOÇA 2026"): a 1ª coluna sem título conhecido vira o nome.
  const assumedName = !keys.includes('name') && keys.length > 1 && !keys[0] && header[0]?.trim() ? header[0].trim() : '';
  if (assumedName) keys[0] = 'name';
  const missing = (['name', 'cpf', 'phone'] as const).filter(key => !keys.includes(key)).map(key => templateHeader[['name', 'cpf', 'phone'].indexOf(key)]);
  const ignored = header.filter((title, index) => title.trim() && !keys[index]);
  const rows = body.map((cells, index) => {
    const row: ImportRow = { line: index + 2 };
    keys.forEach((key, column) => { if (key && cells[column]?.trim()) row[key] = cells[column].trim().slice(0, 200); });
    return row;
  });
  return { rows, missing, ignored, assumedName };
}

// Nome em CAIXA ALTA vira "Maria da Silva"; nome já escrito com minúsculas fica como está.
const particles = new Set(['da', 'de', 'do', 'das', 'dos', 'e', 'di', 'du']);
export function nameCase(value: string) {
  const clean = text(value).replace(/\s+/g, ' ');
  if (!clean || /\p{Ll}/u.test(clean)) return clean;
  return clean.toLocaleLowerCase('pt-BR').split(' ').map((word, index) => index && particles.has(word) ? word : word.replace(/(^|[-'])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toLocaleUpperCase('pt-BR'))).join(' ');
}
export const isPaidMark = (value?: string) => /^(ok|pago|paga|pg|sim|s|x|quitado|quitada)$/.test(plain(text(value)));

// PAR com o primeiro nome ("KEYTH") vira o nome completo de quem está na mesma planilha, quando só uma pessoa combina.
// Havendo mais de uma, vale a que aponta de volta para esta linha; sem combinação nenhuma, fica o texto como veio.
export function partnersOf(rows: ImportRow[]) {
  const names = rows.map(row => plain(text(row.name)));
  const refersTo = (index: number, target: number) => { const p = plain(text(rows[index].partner)); return Boolean(p) && (names[target] + ' ').startsWith(p + ' '); };
  return rows.map((row, index) => {
    const wanted = plain(text(row.partner));
    if (!wanted) return '';
    const found = names.map((name, other) => other !== index && name && (name + ' ').startsWith(wanted + ' ') ? other : -1).filter(other => other >= 0);
    const back = (list: number[]) => list.filter(other => other !== index && refersTo(other, index));
    // Nome digitado errado ("ALEXSANDRO" para Alexsanro): vale quem aponta esta linha como par, se for uma pessoa só.
    const pick = found.length === 1 ? found[0] : found.length > 1 ? (back(found).length === 1 ? back(found)[0] : undefined) : back(names.map((_, other) => other)).length === 1 ? back(names.map((_, other) => other))[0] : undefined;
    return pick === undefined ? nameCase(text(row.partner)) : nameCase(text(rows[pick].name));
  });
}

function birthOf(value?: string) {
  const raw = text(value);
  if (!raw) return '';
  const br = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  return br ? `${br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}` : raw.slice(0, 10);
}
function genderOf(value?: string) {
  const raw = plain(text(value));
  if (!raw) return '';
  if (['m', 'masc', 'masculino', 'homem'].includes(raw)) return 'MASCULINO';
  if (['f', 'fem', 'feminino', 'mulher'].includes(raw)) return 'FEMININO';
  if (['nao informado', 'prefiro nao informar', 'n/i'].includes(raw)) return 'NAO_INFORMADO';
  return 'OUTRO';
}

// O Excel guarda o CPF como número: some o zero da frente (2670436005) ou vira notação científica (9,74791E+11).
// Completa os zeros só quando o resultado é um CPF válido; a notação científica perdeu dígitos e não tem como recuperar.
export const scientificCpf = (value?: string) => /^\d+([.,]\d+)?e\+?\d+$/i.test(text(value).replace(/\s/g, ''));
export function cpfOf(value?: string) {
  const digits = text(value).replace(/\D/g, '');
  if (digits.length >= 8 && digits.length < 11 && isValidCpf(digits.padStart(11, '0'))) return digits.padStart(11, '0');
  return digits;
}

type Prepared = { plan: RowPlan; row: ImportRow; person: Participant; birthDate: string; gender: string; client?: Account; student?: Student };

function prepare(data: LocalData, kind: ImportKind, rows: ImportRow[], options: ImportOptions): Prepared[] {
  const group = kind === 'inscricoes' ? data.groups.find(item => item.id === options.groupId) : undefined;
  if (kind === 'inscricoes') {
    if (!group) throw new LocalError('Escolha a turma da importação.');
    if (group.status === 'ENCERRADO' || group.details?.archived) throw new LocalError('Esta turma já foi encerrada.', 409);
    if (signupExpired(group)) throw new LocalError(`As inscrições desta turma encerraram em ${deadlineLabel(group)}. Importe numa turma com inscrições abertas.`, 409);
    const validPayment = (value?: StaffEnrollmentPayment) => value === 'LINK' || staffPayments.includes(value as never);
    if (!validPayment(options.payment)) throw new LocalError('Escolha a forma de pagamento da importação.');
    if (options.unpaid !== undefined && !validPayment(options.unpaid)) throw new LocalError('Escolha o que fazer com quem não está pago na planilha.');
  }
  const withPaidColumn = rows.some(row => row.paid !== undefined) && options.unpaid !== undefined;
  const partners = partnersOf(rows);
  let free = group ? groupAvailability(data, group) : Infinity;
  const seen = new Map<string, number>();
  return rows.map((row, index) => {
    const person = normalizeParticipant({ ...row, cpf: cpfOf(row.cpf), name: nameCase(text(row.name)), partner: partners[index], sponsorOne: nameCase(text(row.sponsorOne)), sponsorTwo: nameCase(text(row.sponsorTwo)) });
    const payment = withPaidColumn && !isPaidMark(row.paid) ? options.unpaid : options.payment;
    const birthDate = birthOf(row.birthDate), gender = genderOf(row.gender);
    const plan: RowPlan = { line: row.line, name: person.name || '—', cpf: person.cpf, status: 'ERRO', client: null, detail: '', partner: person.partner || undefined, payment: kind === 'inscricoes' ? payment : undefined };
    const fail = (detail: string) => ({ plan: { ...plan, detail }, row, person, birthDate, gender });
    if (scientificCpf(row.cpf)) return fail(`O Excel converteu o CPF em notação científica (${text(row.cpf)}) e perdeu dígitos. Formate a coluna CPF como Texto e digite o número de novo.`);
    try { validatePerson(person, birthDate, 'da pessoa'); } catch (caught) { return fail((caught as Error).message); }
    if (seen.has(person.cpf)) return fail(`CPF repetido na planilha (linha ${seen.get(person.cpf)}).`);
    seen.set(person.cpf, row.line);
    const client = data.accounts.find(item => item.profile.cpf === person.cpf);
    if (client?.archived && kind !== 'clientes') return fail(`Cliente arquivado (${client.profile.name}): reative o cadastro antes.`);
    if (!client && person.email && data.accounts.some(item => item.profile.email === person.email)) return fail('Este e-mail já é de outro cliente.');
    if (!client && person.email && (data.staffUsers ?? []).some(item => item.email.toLowerCase() === person.email)) return fail('Este e-mail é de um usuário da equipe.');
    const ready = { ...plan, client: client ? 'EXISTENTE' as const : 'NOVO' as const };
    if (kind === 'clientes') return { plan: client ? { ...ready, status: 'EXISTENTE' as const, detail: 'Já cadastrado: mantido sem alterações.' } : { ...ready, status: 'NOVO' as const, detail: 'Novo cliente.' }, row, person, birthDate, gender, client };
    if (client) { try { validatePerson(personOf(client), client.profile.birthDate); } catch (caught) { return fail(`O cliente já cadastrado está incompleto: ${(caught as Error).message.toLowerCase()}`); } }
    const student = data.students?.find(item => (client && item.clientId === client.id) || item.cpf === person.cpf);
    const who = client ? (student ? 'Já é aluno' : 'Cliente já cadastrado') : 'Novo cliente';
    if (kind === 'alunos') return { plan: student ? { ...ready, status: 'EXISTENTE' as const, detail: 'Já é aluno: mantido sem alterações.' } : { ...ready, status: 'NOVO' as const, detail: `${who} · novo aluno.` }, row, person, birthDate, gender, client, student };
    if (data.enrollments.some(item => item.groupId === group!.id && item.status === 'ATIVA' && item.participant.cpf === person.cpf)) return { plan: { ...ready, status: 'EXISTENTE' as const, detail: 'Já inscrito nesta turma.' }, row, person, birthDate, gender, client, student };
    if (data.orders.some(order => orderStatus(order) === 'PENDENTE' && order.items[0]?.itemType === 'DANCE' && order.items[0]?.eventId === group!.id && order.participants?.some(entry => entry.cpf === person.cpf))) return fail('Já há uma inscrição aguardando pagamento para este CPF nesta turma.');
    if (free < 1) return fail('A turma não tem mais vagas.');
    free -= 1;
    const paymentLabel = payment === 'LINK' ? 'aguardando pagamento (link)' : payment === 'CORTESIA' ? 'cortesia' : `pago (${staffPaymentLabels[payment as keyof typeof staffPaymentLabels]})`;
    return { plan: { ...ready, status: 'NOVO' as const, detail: `${who} · nova inscrição · ${paymentLabel}.` }, row, person, birthDate, gender, client, student };
  });
}

export const planImport = (data: LocalData, kind: ImportKind, rows: ImportRow[], options: ImportOptions = {}) => prepare(data, kind, rows, options).map(item => item.plan);

function createClient(data: LocalData, actor: Audit['actor'], { person, birthDate, gender }: Prepared) {
  const { partner: _partner, sponsorOne: _one, sponsorTwo: _two, ...details } = person;
  const id = uid();
  const complete = Boolean(details.cep.length === 8 && details.address && details.number && details.neighborhood && details.city && details.state && birthDate && gender);
  const at = new Date().toISOString();
  const account: Account = { id, profile: { ...details, userId: id, birthDate, gender, complete }, createdBy: data.staff?.name ?? actor, origin: 'IMPORTACAO', createdAt: at, updatedAt: at };
  data.accounts.push(account);
  queueAccountWelcome(data, account);
  audit(data, actor, 'Cliente importado', id, { after: details.name });
  return account;
}

function createStudent(data: LocalData, actor: Audit['actor'], client: Account, person: Participant) {
  const at = nowIso();
  const student: Student = { ...personOf(client, { partner: person.partner.slice(0, 100), sponsorOne: person.sponsorOne.slice(0, 100), sponsorTwo: person.sponsorTwo.slice(0, 100) }), id: uid(), clientId: client.id, createdAt: at, updatedAt: at };
  (data.students ??= []).push(student);
  syncStudentFromClient(data, student, client);
  audit(data, actor, 'Aluno importado', student.id, { after: student.name });
  return student;
}

function applyImport(data: LocalData, actor: Audit['actor'], kind: ImportKind, rows: ImportRow[], options: ImportOptions) {
  if (!Array.isArray(rows) || !rows.length) throw new LocalError('A planilha não tem linhas para importar.');
  if (rows.length > importLimit) throw new LocalError(`Importe no máximo ${importLimit} linhas por vez.`);
  const known = new Set(data.notices.map(item => item.key));
  const prepared = prepare(data, kind, rows, options);
  for (const item of prepared.filter(entry => entry.plan.status === 'NOVO')) {
    const client = item.client ?? createClient(data, actor, item);
    if (kind === 'clientes') continue;
    const student = item.student ?? createStudent(data, actor, client, item.person);
    if (kind !== 'inscricoes') continue;
    const { orderId, enrollmentId } = enrollByStaffIn(data, actor, options.groupId!, student.id, item.plan.payment!);
    const mark = text(item.row.paid);
    if (!mark || isPaidMark(mark)) continue;
    const note = { text: `Planilha (PAG): ${mark}`, actor: actor as Role, at: nowIso() };
    const enrollment = enrollmentId ? data.enrollments.find(entry => entry.id === enrollmentId) : undefined;
    if (enrollment) (enrollment.notes ??= []).unshift({ id: uid(), ...note });
    else { const order = data.orders.find(entry => entry.id === orderId); if (order) order.note = note; }
  }
  // Boas-vindas pelo WhatsApp só quando a equipe pede: uma planilha grande dispararia centenas de mensagens.
  if (!options.welcome) data.notices = data.notices.filter(item => known.has(item.key) || !isWelcome(item));
  const plans = prepared.map(item => item.plan);
  const count = (status: RowPlan['status']) => plans.filter(item => item.status === status).length;
  audit(data, actor, 'Planilha importada', kind, { after: `${count('NOVO')} novos · ${count('EXISTENTE')} já existentes · ${count('ERRO')} com erro` });
  return { created: count('NOVO'), existing: count('EXISTENTE'), errors: plans.filter(item => item.status === 'ERRO') };
}

export const importClients = command('clientes/importar', (rows: ImportRow[], options: ImportOptions = {}) => updateLocal(data => applyImport(data, requireClients(data), 'clientes', rows, options)));
export const importStudents = command('alunos/importar', (rows: ImportRow[], options: ImportOptions = {}) => updateLocal(data => applyImport(data, requireStaff(data, 'alunos'), 'alunos', rows, options)));
export const importEnrollments = command('inscricoes/importar', (rows: ImportRow[], options: ImportOptions = {}) => updateLocal(data => applyImport(data, requireStaff(data, 'alunos'), 'inscricoes', rows, options)));
