import { NextResponse, type NextRequest } from 'next/server';
import { currentAccount, mergeVisitorCart, sessionFrom } from '../local/accounts';
import { LocalError } from '../local/mode';
import { readLocal, updateLocal } from '../local/storage';
import { onlyDigits } from '../../utils/validators';
import { auth, enabledProviders } from './auth';
import { prisma } from './db/prisma';
import { authEmailOf } from './db/neonAuth';
import { failure, identityOf, readJson, sameOrigin, withCookies, type SessionUser } from './db/http';
import { readyDatabase, withState } from './db/state';

// /api/auth/* no modo servidor. O navegador só alcança estas rotas; o resto do Neon Auth fica fechado.
//   GET  get-session     → sessão do site (null para quem não tem conta de cliente)
//   POST sign-in/email   → e-mail, CPF ou usuário + senha; { scope: 'equipe' } para o painel
//   POST sign-in/social  → provedores ligados no Neon Auth (AUTH_SOCIAL_PROVIDERS)
//   POST sign-out        → encerra a sessão
// A volta do login social passa pelo Neon Auth e chega ao site com ?neon_auth_session_verifier (src/proxy.ts troca pela sessão).
const json = (status: number, message: string, code?: string) => NextResponse.json({ message, code }, { status, headers: { 'Cache-Control': 'no-store' } });

// Limite de tentativas por IP + identificação: 5 erros em 15 minutos bloqueiam por 15 minutos.
const attempts = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60_000;
function throttleKey(request: NextRequest, identifier: string) {
  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  return `${ip}|${identifier}`;
}
function blocked(key: string) {
  const entry = attempts.get(key);
  if (entry && entry.until < Date.now()) attempts.delete(key);
  return (attempts.get(key)?.count ?? 0) >= 5;
}
function fail(key: string) {
  const entry = attempts.get(key);
  attempts.set(key, { count: (entry && entry.until > Date.now() ? entry.count : 0) + 1, until: Date.now() + WINDOW });
  if (attempts.size > 5000) for (const [name, value] of attempts) if (value.until < Date.now()) attempts.delete(name);
}

// O Neon Auth entra por e-mail: CPF (11 dígitos) e usuário de acesso (contas.usuario) viram o e-mail da conta.
async function resolveEmail(identifier: string) {
  if (identifier.includes('@')) return identifier;
  const digits = onlyDigits(identifier);
  const where = /^[\d.\-\s]+$/.test(identifier) && digits.length === 11 ? { cpf: digits } : { usuario: identifier };
  const conta = await prisma().conta.findFirst({ where, select: { id: true } });
  return conta ? authEmailOf(prisma(), conta.id) : null;
}

async function signIn(request: NextRequest) {
  const body = (await readJson(request, 8_000) ?? {}) as { email?: unknown; password?: unknown; scope?: unknown };
  const identifier = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
  const password = typeof body.password === 'string' ? body.password.slice(0, 128) : '';
  const staff = body.scope === 'equipe';
  const invalid = staff ? 'Usuário, e-mail ou senha incorretos.' : 'CPF, e-mail ou senha incorretos.';
  if (!identifier || !password) return json(400, staff ? 'Informe o e-mail e a senha.' : 'Informe o CPF, e-mail ou usuário e a senha.');
  const key = throttleKey(request, identifier);
  if (blocked(key)) return json(429, 'Muitas tentativas. Aguarde 15 minutos ou recupere a senha.');

  // Primeira execução: o administrador inicial precisa existir no Neon Auth antes do primeiro login.
  await readyDatabase();
  const email = await resolveEmail(identifier);
  if (!email) { fail(key); return json(401, invalid); }
  let userId: string | undefined;
  try {
    const { data, error } = await auth().signIn.email({ email, password, rememberMe: true });
    if (error) { fail(key); return json(error.status === 429 ? 429 : 401, error.status === 429 ? 'Muitas tentativas. Aguarde um minuto.' : invalid); }
    userId = data?.user?.id;
  } catch { fail(key); return json(401, invalid); }
  if (!userId) return json(401, invalid);
  attempts.delete(key);

  // A sessão nova precisa servir para onde a pessoa entrou: painel (equipe ativa) ou site (conta de cliente).
  const { identity } = await identityOf(request);
  try {
    const { result, cookies } = await withState({ userId, sessionCreatedAt: Date.now(), visitor: identity.visitor }, () => updateLocal(data => {
      if (staff) {
        const user = data.staffUsers?.find(item => item.id === userId);
        if (!data.staff || !user) throw new LocalError(invalid, 401);
        user.lastLoginAt = new Date().toISOString();
        return { role: data.staff.role, mustChangePassword: Boolean(data.staff.mustChangePassword) };
      }
      const account = currentAccount(data);
      if (!account) throw new LocalError('Este acesso é da equipe. Entre pelo painel.', 401);
      mergeVisitorCart(data, account.id);
      return sessionFrom(account);
    }), { write: true });
    return withCookies(NextResponse.json(result), cookies);
  } catch (caught) {
    await auth().signOut().catch(() => undefined);
    return failure(caught);
  }
}

// Primeiro login social: cria a conta do cliente (CPF, telefone e endereço são pedidos em Minha conta).
async function ensureAccount(user: SessionUser) {
  const db = prisma();
  if (await db.conta.findUnique({ where: { id: user.id }, select: { id: true } })) return;
  if (await db.usuarioEquipe.findUnique({ where: { id: user.id }, select: { id: true } })) return;
  const email = user.email.trim().toLowerCase();
  const profile = { userId: user.id, name: user.name, email, cpf: '', phone: '', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '', birthDate: '', gender: '', complete: false };
  await db.conta.create({ data: { id: user.id, email, dados: { id: user.id, profile } } }).catch(caught => { if ((caught as { code?: string }).code !== 'P2002') throw caught; });
}

async function getSession(request: NextRequest) {
  const { identity, setCookies, user } = await identityOf(request);
  if (!identity.userId) return withCookies(NextResponse.json(null), [], setCookies);
  if (user) await ensureAccount(user);
  const { result } = await withState(identity, () => sessionFrom(currentAccount(readLocal())), { write: false });
  return withCookies(NextResponse.json(result ?? null), [], setCookies);
}

// Repasse ao Neon Auth (login social e saída): o SDK cuida dos cookies e do verificador do OAuth.
const neon = (request: NextRequest, path: string[]) => auth().handler().POST(request, { params: Promise.resolve({ path }) });

async function social(request: NextRequest) {
  const body = (await readJson(request.clone() as NextRequest, 4_000) ?? {}) as { provider?: unknown; callbackURL?: unknown };
  const provider = typeof body.provider === 'string' ? body.provider : '';
  if (!enabledProviders.includes(provider as never)) return json(400, 'Este login social não está disponível.');
  if (typeof body.callbackURL !== 'string' || !/^\/(?![\/\\])/.test(body.callbackURL)) return json(400, 'Endereço de retorno inválido.');
  return neon(request, ['sign-in', 'social']);
}

export async function serveAuth(request: NextRequest, segments: string[]) {
  const path = segments.join('/');
  const method = request.method;
  try {
    if (path === 'get-session' && method === 'GET') return await getSession(request);
    if (path === 'providers' && method === 'GET') return NextResponse.json({ providers: enabledProviders });
    if (method !== 'POST') return json(404, 'Rota não encontrada.');
    if (!sameOrigin(request)) return json(403, 'Origem não permitida.');
    if (path === 'sign-in/email') return await signIn(request);
    if (path === 'sign-in/social') return await social(request);
    if (path === 'sign-out') return await neon(request, ['sign-out']);
    return json(404, 'Rota não encontrada.');
  } catch (caught) { return failure(caught); }
}
