import { isValidEmail, onlyDigits } from '../../utils/validators';
import type { TermValues } from '../documents/templates';
import { nowIso, requireAccount } from './accounts';
import { audit } from './audit';
import { command } from './command';
import { termHash, termValues } from './documents';
import { renderMessage } from './messages';
import { LocalError, serverDataMode } from './mode';
import { readLocal, updateLocal } from './storage';
import { acceptanceLink, courseLabel, formalized, methodOf, queueTermConfirmation, termState, type TermState } from './termNotices';
import { termCode } from './termSigning';
import type { Enrollment, LocalData, PhysicalTerm, SignedTerm, TermIdentity, TermRequest, TermRequestChannel } from './types';
import { whatsappNumber } from './welcome';
import { dealSummary, deliveryLabels, type DeliveryState } from './courseRules';
import { currentAcceptance, findGroup, grantsOf, reconcileQuotas, requireStaff } from './workflow';

// Aceite eletrônico do Termo de Compromisso: solicitação individual (link com token), validação de identidade por
// código (OTP) enviado ao contato do cadastro e termo físico anexado e validado. As mesmas regras valem na
// demonstração e no servidor; no servidor as rotas de /api/termos/* enviam as mensagens e geram o PDF, e o token e o
// código só existem na memória da requisição (no banco ficam os hashes).
export const termRequestConfig = { linkHours: 72, codeDigits: 6, codeMinutes: 5, codeAttempts: 5, resendSeconds: 60, verifiedMinutes: 15, cooldownMinutes: 10, historyLimit: 20 } as const;
export const consentText = ['Declaro que li integralmente o termo de comprometimento.', 'Declaro que concordo com as condições apresentadas e confirmo meu aceite eletrônico.'] as const;

const encoder = new TextEncoder();
const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('');
const secret = () => { try { return process.env.TERM_OTP_SECRET || process.env.BETTER_AUTH_SECRET || 'demonstracao-local'; } catch { return 'demonstracao-local'; } };
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
export const tokenDigest = async (token: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(`termo:${token}`)));
export async function codeDigest(requestId: string, code: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${requestId}:${code}`)));
}
export function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
// Sorteio uniforme (sem viés de módulo) de um código numérico.
export function newCode(digits: number = termRequestConfig.codeDigits) {
  const max = 10 ** digits, limit = Math.floor(2 ** 32 / max) * max;
  let value = 0;
  do { value = crypto.getRandomValues(new Uint32Array(1))[0]; } while (value >= limit);
  return String(value % max).padStart(digits, '0');
}
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return diff === 0; };

export const maskPhone = (phone?: string) => { const d = onlyDigits(phone ?? '').replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) •••••-${d.slice(-4)}` : ''; };
export const maskEmail = (email?: string) => { const [user = '', domain = ''] = (email ?? '').trim().split('@'); return user && domain ? `${user.slice(0, 2)}•••@${domain}` : ''; };
export const maskCpf = (cpf?: string) => { const d = onlyDigits(cpf ?? ''); return d.length === 11 ? `•••.${d.slice(3, 6)}.${d.slice(6, 9)}-••` : ''; };

const openStatus = (request: TermRequest) => request.status === 'CRIADA' || request.status === 'ENVIADA' || request.status === 'VISUALIZADA' || request.status === 'FALHOU';
export const requestStatus = (request: TermRequest, now = Date.now()) => openStatus(request) && Date.parse(request.expiresAt) <= now ? 'EXPIRADA' as const : request.status;
export const requestStatusLabels: Record<TermRequest['status'], string> = { CRIADA: 'Criada', ENVIADA: 'Enviada', VISUALIZADA: 'Visualizada', CONCLUIDA: 'Concluída', EXPIRADA: 'Expirada', REVOGADA: 'Revogada', FALHOU: 'Falha no envio' };
export const channelLabels: Record<TermRequestChannel, string> = { WHATSAPP: 'WhatsApp', EMAIL: 'E-mail', LINK: 'Link copiado', PRESENCIAL: 'Na aula' };
export const lastRequest = (enrollment: Enrollment) => enrollment.termRequests?.at(-1);
const liveRequests = (enrollment: Enrollment) => (enrollment.termRequests ?? []).filter(item => requestStatus(item) !== 'EXPIRADA' && openStatus(item));

// Professor (Frequência) inicia e acompanha; quem tem Termos também valida o termo físico e consulta documentos.
const staffActor = (data: LocalData) => requireStaff(data, grantsOf(data).includes('termos') ? 'termos' : 'frequencia');
const staffName = (data: LocalData, actor: string) => data.staff?.name ?? actor;
const contactsOf = (enrollment: Enrollment) => { const email = enrollment.participant.email?.trim().toLowerCase() ?? ''; return { phone: whatsappNumber(enrollment.participant.phone), email: isValidEmail(email) ? email : '' }; };
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

// ---------- Solicitações (equipe) ----------

export type CreatedTermRequest = { requestId: string; enrollmentId: string; name: string; channel: TermRequestChannel; phone: string; email: string; link: string; message: { title: string; text: string } };
export type TermRequestPlan = { created: CreatedTermRequest[]; skipped: Array<{ enrollmentId: string; name: string; reason: string }> };
const channels: TermRequestChannel[] = ['WHATSAPP', 'EMAIL', 'LINK', 'PRESENCIAL'];

// Resumo antes do disparo em lote: quem recebe e quem fica de fora (e por quê). Não grava nada.
export function previewTermRequests(data: LocalData, ids: string[], channel: TermRequestChannel) {
  const ready: string[] = [], skipped: TermRequestPlan['skipped'] = [];
  for (const id of ids) { const enrollment = data.enrollments.find(item => item.id === id); const reason = enrollment ? skipReason(data, enrollment, channel) : 'Inscrição não encontrada.'; if (reason) skipped.push({ enrollmentId: id, name: enrollment?.participant.name ?? '', reason }); else ready.push(id); }
  return { ready, skipped };
}

function skipReason(data: LocalData, enrollment: Enrollment, channel: TermRequestChannel) {
  if (enrollment.status !== 'ATIVA') return 'Inscrição cancelada.';
  const state = termState(data, enrollment);
  if (formalized(state)) return 'Termo já regularizado.';
  if (state === 'FISICO_PENDENTE') return 'Termo físico aguardando validação.';
  const { phone, email } = contactsOf(enrollment);
  if (channel === 'WHATSAPP' && !phone) return 'Sem telefone válido para o WhatsApp.';
  if (channel === 'EMAIL' && !email) return 'Sem e-mail cadastrado.';
  if (!phone && !email) return 'Sem telefone ou e-mail para o código de validação: atualize o cadastro ou use o termo físico.';
  const cooldown = termRequestConfig.cooldownMinutes * 60_000;
  if ((channel === 'WHATSAPP' || channel === 'EMAIL') && liveRequests(enrollment).some(item => item.channel === channel && Date.now() - Date.parse(item.createdAt) < cooldown)) return `Solicitação enviada há menos de ${termRequestConfig.cooldownMinutes} minutos.`;
  return '';
}

export function planTermRequests(data: LocalData, ids: string[], channel: TermRequestChannel, tokens: Array<{ token: string; hash: string }>, origin?: string): TermRequestPlan {
  const actor = staffActor(data);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('Publique o termo antes de enviar solicitações.', 409);
  if (!channels.includes(channel)) throw new LocalError('Escolha WhatsApp, e-mail ou link.');
  const plan: TermRequestPlan = { created: [], skipped: [] };
  ids.forEach((id, index) => {
    const enrollment = data.enrollments.find(item => item.id === id);
    const reason = enrollment ? skipReason(data, enrollment, channel) : 'Inscrição não encontrada.';
    if (!enrollment || reason) { plan.skipped.push({ enrollmentId: id, name: enrollment?.participant.name ?? '', reason }); return; }
    const at = nowIso(), by = staffName(data, actor), previous = Boolean(enrollment.termRequests?.length);
    // Um link vale por vez: o novo substitui os anteriores ainda abertos.
    for (const item of liveRequests(enrollment)) Object.assign(item, { status: 'REVOGADA', revokedAt: at, revokedBy: by, reason: 'Substituída por nova solicitação' });
    const { phone, email } = contactsOf(enrollment);
    const request: TermRequest = {
      id: crypto.randomUUID(), channel, to: channel === 'WHATSAPP' ? maskPhone(phone) : channel === 'EMAIL' ? maskEmail(email) : '', tokenHash: tokens[index].hash, version: term.version,
      status: 'CRIADA', createdAt: at, createdBy: by, expiresAt: new Date(Date.now() + termRequestConfig.linkHours * 3_600_000).toISOString()
    };
    enrollment.termRequests = [...(enrollment.termRequests ?? []), request].slice(-termRequestConfig.historyLimit);
    audit(data, actor, 'Solicitação de aceite criada', enrollment.id, { after: `${channelLabels[channel]} · versão ${term.version}` });
    const link = acceptanceLink(tokens[index].token, origin);
    const fields = { nome: firstName(enrollment.participant.name), curso: courseLabel(data.groups.find(item => item.id === enrollment.groupId)), link };
    const message = renderMessage(data, channel === 'EMAIL' ? 'termo-email-solicitacao' : previous ? 'termo-reenvio' : 'termo-solicitacao', fields);
    plan.created.push({ requestId: request.id, enrollmentId: enrollment.id, name: enrollment.participant.name, channel, phone, email, link, message });
  });
  return plan;
}

// Link individual dentro de uma automação ou disparo (Gestão de mensagens): cria a solicitação na hora do envio,
// sem equipe logada. O token só existe na mensagem enviada; o registro guarda o hash. null: não cabe agora.
export function automaticTermRequest(data: LocalData, enrollmentId: string, token: { token: string; hash: string }, author: string, origin?: string) {
  const term = data.terms.at(-1), enrollment = data.enrollments.find(item => item.id === enrollmentId);
  if (!term || !enrollment || skipReason(data, enrollment, 'WHATSAPP')) return null;
  const at = nowIso();
  for (const item of liveRequests(enrollment)) Object.assign(item, { status: 'REVOGADA', revokedAt: at, revokedBy: author, reason: 'Substituída por nova solicitação' });
  const request: TermRequest = { id: crypto.randomUUID(), channel: 'WHATSAPP', to: maskPhone(contactsOf(enrollment).phone), tokenHash: token.hash, version: term.version, status: 'ENVIADA', createdAt: at, sentAt: at, createdBy: author,
    expiresAt: new Date(Date.now() + termRequestConfig.linkHours * 3_600_000).toISOString() };
  enrollment.termRequests = [...(enrollment.termRequests ?? []), request].slice(-termRequestConfig.historyLimit);
  audit(data, 'sistema', 'Solicitação de aceite criada', enrollment.id, { after: `WhatsApp · ${author} · versão ${term.version}` });
  return acceptanceLink(token.token, origin);
}

export async function newTokens(count: number) { return Promise.all(Array.from({ length: count }, async () => { const token = newToken(); return { token, hash: await tokenDigest(token) }; })); }
const idsOf = (value: unknown) => [...new Set((Array.isArray(value) ? value : []).map(String))].slice(0, 300);

// Demonstração: o painel abre o WhatsApp/e-mail com a mensagem e registra o envio. No servidor, POST
// /api/termos/solicitacoes envia por e-mail ou prepara o link manual e registra o resultado (o comando fica bloqueado).
export const createTermRequests = command('termos/solicitar', async (input: { enrollmentIds: string[]; channel: TermRequestChannel }) => {
  const ids = idsOf(input?.enrollmentIds);
  const tokens = await newTokens(ids.length);
  return updateLocal(data => planTermRequests(data, ids, input?.channel, tokens));
});

export function applyTermDelivery(data: LocalData, results: Array<{ requestId: string; enrollmentId: string; ok: boolean; error?: string }>) {
  let count = 0;
  for (const result of results) {
    const enrollment = data.enrollments.find(item => item.id === result.enrollmentId);
    const request = enrollment?.termRequests?.find(item => item.id === result.requestId);
    if (!enrollment || !request || (request.status !== 'CRIADA' && request.status !== 'FALHOU')) continue;
    if (result.ok) { request.status = 'ENVIADA'; request.sentAt = nowIso(); delete request.failure; }
    else { request.status = 'FALHOU'; request.failure = String(result.error ?? 'Falha no envio').slice(0, 200); }
    audit(data, 'sistema', result.ok ? 'Solicitação de aceite enviada' : 'Falha no envio da solicitação de aceite', enrollment.id, { after: `${channelLabels[request.channel]}${result.ok ? '' : ` · ${request.failure}`}` });
    count++;
  }
  return count;
}
export const recordTermDelivery = command('termos/registrar-envio', (results: Array<{ requestId: string; enrollmentId: string; ok: boolean; error?: string }>) => updateLocal(data => { staffActor(data); return applyTermDelivery(data, Array.isArray(results) ? results.slice(0, 300) : []); }));

export const revokeTermRequest = command('termos/revogar-solicitacao', (enrollmentId: string, requestId: string, reason = '') => updateLocal(data => {
  const actor = staffActor(data);
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  const request = enrollment?.termRequests?.find(item => item.id === requestId);
  if (!enrollment || !request) throw new LocalError('Solicitação não encontrada.', 404);
  if (requestStatus(request) === 'EXPIRADA' || !openStatus(request)) return false;
  Object.assign(request, { status: 'REVOGADA', revokedAt: nowIso(), revokedBy: staffName(data, actor), reason: String(reason).trim().slice(0, 200) || 'Revogada pela equipe' });
  audit(data, actor, 'Solicitação de aceite revogada', enrollment.id, { reason: request.reason });
  return true;
}));

// ---------- Página pública do aceite (quem tem o link) ----------

const invalidLink = () => new LocalError('Link inválido. Confira se copiou o endereço inteiro ou peça um novo link à equipe.', 404, 'LINK_INVALIDO');
function resolve(data: LocalData, hash: string) {
  for (const enrollment of data.enrollments) {
    const request = enrollment.termRequests?.find(item => same(item.tokenHash, hash));
    if (request) return { enrollment, request };
  }
  throw invalidLink();
}
function usable(data: LocalData, enrollment: Enrollment, request: TermRequest) {
  const status = requestStatus(request);
  if (status === 'CONCLUIDA' || formalized(termState(data, enrollment))) throw new LocalError(request.outcome === 'RECUSADO' ? 'Você registrou que não aceita o termo por este link. A equipe vai entrar em contato.' : 'Este termo já foi formalizado. O documento está na sua área do aluno.', 409, 'LINK_CONCLUIDO');
  if (status === 'REVOGADA') throw new LocalError('Este link foi substituído ou cancelado pela equipe. Use o link mais recente ou peça um novo.', 410, 'LINK_REVOGADO');
  if (status === 'EXPIRADA') throw new LocalError('Este link expirou. Peça um novo link à equipe do Coração Gaúcho.', 410, 'LINK_EXPIRADO');
  if (enrollment.status !== 'ATIVA') throw new LocalError('Esta inscrição não está ativa.', 410, 'LINK_INVALIDO');
  const term = data.terms.at(-1);
  if (!term || term.version !== request.version) throw new LocalError('Uma nova versão do termo foi publicada. Peça um novo link à equipe para ler a versão atual.', 409, 'TERMO_ATUALIZADO');
  return term;
}
async function hashOf(token: unknown) { const value = String(token ?? ''); if (!tokenPattern.test(value)) throw invalidLink(); return tokenDigest(value); }

function codeTarget(enrollment: Enrollment, request: TermRequest) {
  const { phone, email } = contactsOf(enrollment);
  if (request.channel === 'EMAIL' && email) return { channel: 'EMAIL' as const, phone, email, to: maskEmail(email) };
  if (!serverDataMode && phone) return { channel: 'WHATSAPP' as const, phone, email, to: maskPhone(phone) };
  if (email) return { channel: 'EMAIL' as const, phone, email, to: maskEmail(email) };
  return null;
}

export type AcceptanceView = {
  requestId: string; version: number; contentHash: string; values: TermValues; missing: string[]; expiresAt: string;
  student: { name: string; cpf: string }; course: string; group: string; city: string; enrollment: string;
  code: { channel: 'WHATSAPP' | 'EMAIL'; to: string; sentAt?: string; expiresAt?: string; resendAt?: string } | null;
};
export function acceptanceSnapshot(data: LocalData, hash: string, markViewed: boolean) {
  const { enrollment, request } = resolve(data, hash);
  const term = usable(data, enrollment, request);
  const group = findGroup(data, enrollment.groupId);
  if (markViewed && !request.viewedAt) {
    request.viewedAt = nowIso();
    if (request.status === 'CRIADA' || request.status === 'ENVIADA' || request.status === 'FALHOU') request.status = 'VISUALIZADA';
    audit(data, 'aluno', 'Link de aceite visualizado', enrollment.id, { after: channelLabels[request.channel] });
  }
  const { values, missing } = termValues(data, enrollment, group, term);
  const target = codeTarget(enrollment, request), code = request.code && !request.code.consumedAt ? request.code : undefined;
  return {
    values, missing, view: {
      requestId: request.id, version: term.version, expiresAt: request.expiresAt, student: { name: enrollment.participant.name, cpf: maskCpf(enrollment.participant.cpf) },
      course: values.course.name || group.title, group: group.title, city: group.city, enrollment: enrollment.qr.slice(-6),
      code: target ? { channel: target.channel, to: target.to, ...(code ? { sentAt: code.sentAt, expiresAt: code.expiresAt, resendAt: new Date(Date.parse(code.sentAt) + termRequestConfig.resendSeconds * 1000).toISOString() } : {}) } : null
    }
  };
}
export async function openTermRequestImpl(token: string): Promise<AcceptanceView> {
  const hash = await hashOf(token);
  const { values, missing, view } = await updateLocal(data => acceptanceSnapshot(data, hash, true));
  return { ...view, values, missing, contentHash: await termHash(values) };
}
export const openTermRequest = command('termos/aceite-abrir', openTermRequestImpl);

export type IssuedCode = { requestId: string; enrollmentId: string; channel: 'WHATSAPP' | 'EMAIL'; to: string; phone: string; email: string; message: { title: string; text: string }; code: string; expiresAt: string };
// Gera o código e grava só o HMAC. O código volta para quem envia (rota do servidor ou a demonstração), nunca para a página.
export function issueTermCode(data: LocalData, hash: string, code: string, digest: string): IssuedCode {
  const { enrollment, request } = resolve(data, hash);
  usable(data, enrollment, request);
  const previous = request.code;
  if (previous && !previous.consumedAt) {
    const wait = Date.parse(previous.sentAt) + termRequestConfig.resendSeconds * 1000 - Date.now();
    if (wait > 0) throw new LocalError(`Aguarde ${Math.ceil(wait / 1000)} segundos para pedir outro código.`, 429, 'CODIGO_AGUARDE');
  }
  const target = codeTarget(enrollment, request);
  if (!target) throw new LocalError('Não há contato disponível para o código. Procure a equipe para atualizar o cadastro ou assinar o termo no papel.', 422, 'SEM_CONTATO');
  const sentAt = nowIso(), expiresAt = new Date(Date.now() + termRequestConfig.codeMinutes * 60_000).toISOString();
  // O código novo invalida o anterior (o HMAC é trocado).
  request.code = { hash: digest, channel: target.channel, to: target.to, sentAt, expiresAt, attempts: 0 };
  audit(data, 'aluno', 'Código de validação enviado', enrollment.id, { after: `${target.channel === 'WHATSAPP' ? 'WhatsApp' : 'E-mail'} ${target.to}` });
  return { requestId: request.id, enrollmentId: enrollment.id, channel: target.channel, to: target.to, phone: target.phone, email: target.email, code, expiresAt,
    message: renderMessage(data, 'termo-codigo', { nome: firstName(enrollment.participant.name), codigo: code, minutos: termRequestConfig.codeMinutes }) };
}
// Envio do código falhou: libera o pedido de um novo na hora.
export function dropTermCode(data: LocalData, hash: string) { const { request } = resolve(data, hash); delete request.code; }
export async function sendTermCodeImpl(token: string) {
  const hash = await hashOf(token);
  const { request } = resolve(readLocal(), hash);
  const code = newCode(), digest = await codeDigest(request.id, code);
  return updateLocal(data => issueTermCode(data, hash, code, digest));
}
// Demonstração: sem envio real, a página mostra o código num aviso de demonstração.
export const sendTermCode = command('termos/aceite-codigo', async (token: string) => { const issued = await sendTermCodeImpl(token); return { channel: issued.channel, to: issued.to, expiresAt: issued.expiresAt, demoCode: issued.code }; });

export type ConfirmInput = { token: string; code: string; read: boolean; agree: boolean; version: number; contentHash: string };
export type VerifiedAcceptance = { hash: string; values: TermValues; contentHash: string; at: string; identity: TermIdentity; requestId: string; enrollmentId: string };
// Etapa 1 (gravação): confere o código. Errar conta tentativa e é gravado (por isso devolve em vez de lançar).
export function verifyTermCode(data: LocalData, hash: string, input: ConfirmInput, digest: string, prepared: { values: TermValues; contentHash: string }): { ok: true; verified: VerifiedAcceptance } | { ok: false; message: string; status: number; code: string } {
  const { enrollment, request } = resolve(data, hash);
  const term = usable(data, enrollment, request);
  if (input.read !== true || input.agree !== true) return { ok: false, status: 400, code: 'CONFIRMACAO', message: 'Marque as duas declarações antes de confirmar o aceite.' };
  if (Number(input.version) !== term.version) return { ok: false, status: 409, code: 'TERMO_ATUALIZADO', message: 'Uma nova versão do termo foi publicada. Leia a versão atual.' };
  const code = request.code;
  if (!code || code.consumedAt) return { ok: false, status: 400, code: 'CODIGO_AUSENTE', message: 'Peça o código de segurança antes de confirmar.' };
  if (Date.parse(code.expiresAt) <= Date.now()) return { ok: false, status: 410, code: 'CODIGO_EXPIRADO', message: 'O código expirou. Peça um novo código.' };
  if (code.attempts >= termRequestConfig.codeAttempts) return { ok: false, status: 429, code: 'CODIGO_BLOQUEADO', message: 'Muitas tentativas com código errado. Peça um novo código.' };
  if (!same(digest, code.hash)) {
    code.attempts++;
    audit(data, 'aluno', 'Código de validação incorreto', enrollment.id, { after: `tentativa ${code.attempts} de ${termRequestConfig.codeAttempts}` });
    const left = termRequestConfig.codeAttempts - code.attempts;
    return { ok: false, status: left ? 400 : 429, code: left ? 'CODIGO_INCORRETO' : 'CODIGO_BLOQUEADO', message: left ? `Código incorreto. Você ainda tem ${left} tentativa(s).` : 'Muitas tentativas com código errado. Peça um novo código.' };
  }
  const { values, missing } = termValues(data, enrollment, findGroup(data, enrollment.groupId), term);
  if (missing.length) return { ok: false, status: 422, code: 'CADASTRO_INCOMPLETO', message: `Seu cadastro está incompleto (${missing.join(', ')}). Procure a equipe para atualizar antes do aceite.` };
  if (prepared.contentHash !== input.contentHash || JSON.stringify(values) !== JSON.stringify(prepared.values)) return { ok: false, status: 409, code: 'TERMO_ATUALIZADO', message: 'O termo mudou enquanto você lia. Leia o documento atualizado e confirme de novo.' };
  code.verifiedAt = nowIso();
  audit(data, 'aluno', 'Identidade validada por código', enrollment.id, { after: code.channel === 'WHATSAPP' ? 'WhatsApp' : 'E-mail' });
  return { ok: true, verified: { hash, values, contentHash: prepared.contentHash, at: code.verifiedAt, identity: code.channel === 'WHATSAPP' ? 'OTP_WHATSAPP' : 'OTP_EMAIL', requestId: request.id, enrollmentId: enrollment.id } };
}

// Etapa 2 (gravação): registra o aceite. Confere de novo (outra aba pode ter confirmado) e não duplica nada.
export function recordElectronicAcceptance(data: LocalData, verified: VerifiedAcceptance, document: SignedTerm) {
  const { enrollment, request } = resolve(data, verified.hash);
  const existing = currentAcceptance(data, enrollment);
  if (existing) return { created: false, document: existing.document, enrollment };
  const term = usable(data, enrollment, request);
  const code = request.code;
  if (!code?.verifiedAt || code.consumedAt || Date.now() - Date.parse(code.verifiedAt) > termRequestConfig.verifiedMinutes * 60_000) throw new LocalError('A validação do código expirou. Peça um novo código.', 409, 'CODIGO_EXPIRADO');
  if (JSON.stringify(termValues(data, enrollment, findGroup(data, enrollment.groupId), term).values) !== JSON.stringify(verified.values)) throw new LocalError('O termo mudou enquanto você confirmava. Leia o documento atualizado.', 409, 'TERMO_ATUALIZADO');
  const at = nowIso();
  enrollment.terms.push({ ...term, signer: verified.values.student.name, signedAt: verified.at, channel: request.channel === 'PRESENCIAL' ? 'PRESENCIAL' : 'ONLINE', method: 'ACEITE', identity: verified.identity, requestId: request.id, ...(request.channel === 'PRESENCIAL' ? { registeredBy: request.createdBy } : {}), document });
  code.consumedAt = at;
  Object.assign(request, { status: 'CONCLUIDA', completedAt: at, outcome: 'ACEITO' });
  for (const item of liveRequests(enrollment)) Object.assign(item, { status: 'REVOGADA', revokedAt: at, revokedBy: 'sistema', reason: 'Termo formalizado' });
  delete enrollment.termRefusal;
  audit(data, 'aluno', 'Termo aceito eletronicamente', enrollment.id, { after: `versão ${term.version} · ${document.code} · ${verified.identity === 'OTP_WHATSAPP' ? 'código por WhatsApp' : 'código por e-mail'}` });
  queueTermConfirmation(data, enrollment, document.code);
  reconcileQuotas(data);
  return { created: true, document, enrollment };
}

export async function prepareConfirmation(input: ConfirmInput) {
  const hash = await hashOf(input?.token);
  const code = String(input?.code ?? '').replace(/\D/g, '');
  if (code.length !== termRequestConfig.codeDigits) throw new LocalError(`Digite o código de ${termRequestConfig.codeDigits} números.`, 400, 'CODIGO_INCORRETO');
  const snapshot = acceptanceSnapshot(readLocal(), hash, false);
  return { hash, digest: await codeDigest(snapshot.view.requestId, code), prepared: { values: snapshot.values, contentHash: await termHash(snapshot.values) } };
}
export const electronicDocument = (verified: VerifiedAcceptance, code = termCode()): SignedTerm => ({ code, contentHash: verified.contentHash, snapshot: { ...verified.values, code }, electronic: { identity: verified.identity, at: verified.at } });

export const confirmTermAcceptance = command('termos/aceite-confirmar', async (input: ConfirmInput) => {
  const { hash, digest, prepared } = await prepareConfirmation(input);
  const result = await updateLocal(data => verifyTermCode(data, hash, input, digest, prepared));
  if (!result.ok) throw new LocalError(result.message, result.status, result.code);
  const recorded = await updateLocal(data => recordElectronicAcceptance(data, result.verified, electronicDocument(result.verified)));
  return recorded.document?.code ?? '';
});

export function refuseByLink(data: LocalData, hash: string, reason: string) {
  const { enrollment, request } = resolve(data, hash);
  const term = usable(data, enrollment, request);
  const at = nowIso(), motive = String(reason ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
  enrollment.termRefusal = { version: term.version, at, reason: motive, requestId: request.id, via: 'LINK' };
  for (const item of liveRequests(enrollment)) Object.assign(item, item === request ? { status: 'CONCLUIDA', completedAt: at, outcome: 'RECUSADO' } : { status: 'REVOGADA', revokedAt: at, revokedBy: 'sistema', reason: 'Termo recusado' });
  audit(data, 'aluno', 'Termo recusado', enrollment.id, { after: `versão ${term.version}`, reason: motive || 'sem motivo informado' });
  return true;
}
export const refuseTermByLink = command('termos/aceite-recusar', async (token: string, reason: string = '') => { const hash = await hashOf(token); return updateLocal(data => refuseByLink(data, hash, reason)); });

// Recusa pela Minha Conta (o próprio aluno, com a sessão).
export const refuseOwnTerm = command('termos/recusar', (enrollmentId: string, reason = '') => updateLocal(data => {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.id === String(enrollmentId) && item.accountId === account.id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada nesta conta.', 404);
  if (onlyDigits(account.profile.cpf ?? '') !== onlyDigits(enrollment.participant.cpf ?? '')) throw new LocalError('O termo é individual: só o(a) aluno(a) desta inscrição pode recusá-lo.', 403);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('O termo ainda não foi publicado.', 409);
  if (formalized(termState(data, enrollment))) throw new LocalError('Este termo já foi formalizado.', 409);
  const at = nowIso(), motive = String(reason ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
  enrollment.termRefusal = { version: term.version, at, reason: motive, via: 'CONTA' };
  for (const item of liveRequests(enrollment)) Object.assign(item, { status: 'REVOGADA', revokedAt: at, revokedBy: 'sistema', reason: 'Termo recusado' });
  audit(data, 'aluno', 'Termo recusado', enrollment.id, { after: `versão ${term.version} · Minha Conta`, reason: motive || 'sem motivo informado' });
  return true;
}));

// ---------- Termo físico ----------

export const physicalTypes: Record<string, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
export const physicalLimit = 5 * 1024 * 1024;
export type PhysicalInput = { enrollmentId: string; signedOn: string; note?: string };
export function attachPhysical(data: LocalData, input: PhysicalInput, file: PhysicalTerm['file']) {
  const actor = staffActor(data);
  const enrollment = data.enrollments.find(item => item.id === String(input?.enrollmentId ?? '') && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('Publique o termo antes de anexar termos físicos.', 409);
  if (formalized(termState(data, enrollment))) throw new LocalError('O termo deste aluno já está regularizado.', 409);
  if (enrollment.physicalTerms?.some(item => item.status === 'AGUARDANDO' && item.version === term.version)) throw new LocalError('Já há um termo físico deste aluno aguardando validação.', 409);
  if (!physicalTypes[file.type]) throw new LocalError('Envie o termo em PDF, JPG ou PNG.');
  if (!file.size || file.size > physicalLimit) throw new LocalError('O arquivo precisa ter até 5 MB.');
  const signedOn = String(input.signedOn ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(signedOn) || !Number.isFinite(Date.parse(signedOn)) || Date.parse(signedOn) > Date.now() + 86_400_000) throw new LocalError('Informe a data em que o termo foi assinado.');
  const physical: PhysicalTerm = { id: crypto.randomUUID(), version: term.version, status: 'AGUARDANDO', file: { ...file, name: file.name.replace(/[^\w .()-]/g, '').slice(0, 120) || 'termo' }, signedOn, uploadedAt: nowIso(), uploadedBy: staffName(data, actor), ...(input.note?.trim() ? { note: input.note.trim().slice(0, 300) } : {}) };
  enrollment.physicalTerms = [...(enrollment.physicalTerms ?? []), physical];
  audit(data, actor, 'Termo físico anexado', enrollment.id, { after: `versão ${term.version} · assinado em ${signedOn} · SHA-256 ${file.sha256.slice(0, 12)}…` });
  return physical.id;
}
async function bytesOfDataUrl(value: string) {
  const match = /^data:([\w/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(value);
  if (!match) throw new LocalError('Arquivo inválido.');
  const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
  return { type: match[1], bytes, sha256: hex(await crypto.subtle.digest('SHA-256', bytes)) };
}
// Demonstração: o arquivo fica no próprio registro (até 1,5 MB). No servidor, POST /api/termos/fisico guarda o
// arquivo original na área privada do Cloudflare R2 (comando bloqueado).
export const attachPhysicalTerm = command('termos/anexar-fisico', async (input: PhysicalInput & { name: string; dataUrl: string }) => {
  const file = await bytesOfDataUrl(String(input?.dataUrl ?? ''));
  if (file.bytes.length > 1.5 * 1024 * 1024) throw new LocalError('Na demonstração o arquivo precisa ter até 1,5 MB.');
  return updateLocal(data => attachPhysical(data, input, { name: String(input.name ?? 'termo'), type: file.type, size: file.bytes.length, sha256: file.sha256, dataUrl: input.dataUrl }));
});

// Validação: só quem tem a permissão Termos. Aprovado, o aceite é registrado com o hash do arquivo original.
export const validatePhysicalTerm = command('termos/validar-fisico', (enrollmentId: string, physicalId: string, approve: boolean, note = '') => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const enrollment = data.enrollments.find(item => item.id === enrollmentId);
  const physical = enrollment?.physicalTerms?.find(item => item.id === physicalId);
  if (!enrollment || !physical) throw new LocalError('Termo físico não encontrado.', 404);
  if (physical.status !== 'AGUARDANDO') throw new LocalError('Este termo físico já foi analisado.', 409);
  const at = nowIso(), by = staffName(data, actor), text = String(note ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!approve) {
    if (text.length < 5) throw new LocalError('Informe o motivo da recusa (ex.: assinatura ilegível, termo de outra pessoa).');
    Object.assign(physical, { status: 'RECUSADO', validatedAt: at, validatedBy: by, decision: text });
    audit(data, actor, 'Termo físico recusado', enrollment.id, { reason: text });
    return 'RECUSADO';
  }
  const term = data.terms.at(-1);
  if (!term || term.version !== physical.version) throw new LocalError('Este termo físico é de uma versão anterior do termo. Peça a assinatura da versão vigente.', 409, 'TERMO_ATUALIZADO');
  if (enrollment.status !== 'ATIVA') throw new LocalError('Esta inscrição não está ativa.', 409);
  Object.assign(physical, { status: 'VALIDADO', validatedAt: at, validatedBy: by, ...(text ? { decision: text } : {}) });
  if (!currentAcceptance(data, enrollment)) {
    const code = termCode();
    enrollment.terms.push({ ...term, signer: enrollment.participant.name, signedAt: `${physical.signedOn}T12:00:00.000Z`, channel: 'PAPEL', method: 'FISICO', identity: 'DOCUMENTO', registeredBy: by, document: { code, contentHash: physical.file.sha256, physicalId: physical.id } });
    delete enrollment.termRefusal;
    for (const item of liveRequests(enrollment)) Object.assign(item, { status: 'REVOGADA', revokedAt: at, revokedBy: 'sistema', reason: 'Termo físico validado' });
    queueTermConfirmation(data, enrollment, code);
  }
  audit(data, actor, 'Termo físico validado', enrollment.id, { after: `versão ${term.version} · enviado por ${physical.uploadedBy}` });
  reconcileQuotas(data);
  return 'VALIDADO';
}));

// ---------- Painel de controle ----------

// Situação dos ingressos vem do combinado (courseRules.dealSummary): a mesma fonte de Inscrições, Alunos e Ingressos.
export type QuotaSituation = DeliveryState;
export const quotaLabels = deliveryLabels;
export const quotaSituation = (data: LocalData, enrollment: Enrollment): QuotaSituation => dealSummary(data, enrollment).delivery;
export type TermRow = { enrollment: Enrollment; group: string; groupId: number; city: string; teacher: string; state: TermState; method: string; request?: TermRequest; requestState?: TermRequest['status']; formalizedAt?: string; protocol?: string; quota: QuotaSituation };
export type TermFilters = { query?: string; groupId?: number; city?: string; teacher?: string; state?: TermState | ''; method?: string; from?: string; to?: string; quota?: QuotaSituation | '' };
const plain = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function termRows(data: LocalData, filters: TermFilters = {}): TermRow[] {
  const query = plain(filters.query?.trim() ?? ''), digits = onlyDigits(filters.query ?? '');
  return data.enrollments.filter(item => item.status === 'ATIVA').map(enrollment => {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    const acceptance = currentAcceptance(data, enrollment), request = lastRequest(enrollment);
    return { enrollment, group: group?.title ?? '', groupId: enrollment.groupId, city: group?.city ?? '', teacher: group?.details?.teacher ?? '', state: termState(data, enrollment),
      method: acceptance ? methodOf(acceptance) : '', request, requestState: request ? requestStatus(request) : undefined, formalizedAt: acceptance?.signedAt, protocol: acceptance?.document?.code, quota: quotaSituation(data, enrollment) };
  }).filter(row => (!query || plain(row.enrollment.participant.name).includes(query) || (digits.length >= 3 && onlyDigits(row.enrollment.participant.cpf ?? '').includes(digits)))
    && (!filters.groupId || row.groupId === filters.groupId) && (!filters.city || row.city === filters.city) && (!filters.teacher || row.teacher === filters.teacher)
    && (!filters.state || row.state === filters.state) && (!filters.method || row.method === filters.method) && (!filters.quota || row.quota === filters.quota)
    && (!filters.from || row.enrollment.joinedAt.slice(0, 10) >= filters.from) && (!filters.to || row.enrollment.joinedAt.slice(0, 10) <= filters.to))
    .sort((a, b) => a.group.localeCompare(b.group, 'pt-BR') || a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR'));
}
export function termIndicators(rows: TermRow[]) {
  const count = (test: (row: TermRow) => boolean) => rows.filter(test).length;
  return {
    total: rows.length, pending: count(row => row.state === 'PENDENTE'), sent: count(row => row.state === 'PENDENTE' && (row.requestState === 'ENVIADA' || row.requestState === 'VISUALIZADA')),
    viewed: count(row => row.state === 'PENDENTE' && row.requestState === 'VISUALIZADA'), signed: count(row => row.state === 'ASSINADO'), accepted: count(row => row.state === 'ACEITO'),
    physicalPending: count(row => row.state === 'FISICO_PENDENTE'), physicalValidated: count(row => row.state === 'FISICO_VALIDADO'), refused: count(row => row.state === 'RECUSADO'),
    blocked: count(row => row.quota === 'BLOQUEADA' || row.quota === 'NAO_RECEBIDOS')
  };
}
