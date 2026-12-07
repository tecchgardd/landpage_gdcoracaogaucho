import { NextResponse, type NextRequest } from 'next/server';
import { currentAccount, mergeVisitorCart, sessionFrom } from '../local/accounts';
import { LocalError } from '../local/mode';
import { readLocal, updateLocal } from '../local/storage';
import { onlyDigits } from '../../utils/validators';
import { auth, enabledProviders } from './auth';
import { prisma } from './db/prisma';
import { failure, identityOf, readJson, sameOrigin, withCookies } from './db/http';
import { withState } from './db/state';

// /api/auth/* no modo servidor. O navegador só alcança estas rotas; o resto do BetterAuth fica fechado.
//   GET  get-session     → sessão do site (null para quem não tem conta de cliente)
//   POST sign-in/email   → e-mail, CPF ou usuário + senha; { scope: 'equipe' } para o painel
//   POST sign-in/social  → provedores configurados no .env
//   POST sign-out        → encerra a sessão
//   GET/POST callback/<provedor> → retorno do login social
const json = (status: number, message: string, code?: string) => NextResponse.json({ message, code }, { status, headers: { 'Cache-Control': 'no-store' } });

// Limite de tentativas por IP + identificação: 5 erros em 15 minutos bloqueiam por 15 minutos.
const attempts = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60_000;
function throttleKey(request: NextRequest, identifier: string) {
  const ip = request.ip ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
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

async function resolveEmail(identifier: string) {
  if (identifier.includes('@')) return identifier;
  const digits = onlyDigits(identifier);
  if (/^[\d.\-\s]+$/.test(identifier) && digits.length === 11) {
    const conta = await prisma().conta.findFirst({ where: { cpf: digits }, select: { id: true } });
    return conta ? (await prisma().authUser.findUnique({ where: { id: conta.id }, select: { email: true } }))?.email ?? null : null;
  }
  return undefined;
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

  const email = await resolveEmail(identifier);
  if (email === null) { fail(key); return json(401, invalid); }
  let response: Response;
  try {
    response = email
      ? await auth().api.signInEmail({ body: { email, password, rememberMe: true }, headers: request.headers, asResponse: true })
      : await auth().api.signInUsername({ body: { username: identifier, password, rememberMe: true }, headers: request.headers, asResponse: true });
  } catch { fail(key); return json(401, invalid); }
  if (!response.ok) { fail(key); return json(response.status === 429 ? 429 : 401, response.status === 429 ? 'Muitas tentativas. Aguarde um minuto.' : invalid); }
  const payload = await response.json() as { token?: string; user?: { id: string } };
  const userId = payload.user?.id;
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
    return withCookies(NextResponse.json(result), cookies, response.headers.getSetCookie());
  } catch (caught) {
    if (payload.token) await prisma().authSession.deleteMany({ where: { token: payload.token } }).catch(() => undefined);
    return failure(caught);
  }
}

async function getSession(request: NextRequest) {
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId) return withCookies(NextResponse.json(null), [], setCookies);
  const { result } = await withState(identity, () => sessionFrom(currentAccount(readLocal())), { write: false });
  return withCookies(NextResponse.json(result ?? null), [], setCookies);
}

async function social(request: NextRequest) {
  const body = (await readJson(request.clone() as NextRequest, 4_000) ?? {}) as { provider?: unknown; callbackURL?: unknown };
  const provider = typeof body.provider === 'string' ? body.provider : '';
  if (!enabledProviders.includes(provider as never)) return json(400, 'Este login social não está disponível.');
  if (typeof body.callbackURL !== 'string' || !/^\/(?![\/\\])/.test(body.callbackURL)) return json(400, 'Endereço de retorno inválido.');
  return auth().handler(request);
}

export async function serveAuth(request: NextRequest, segments: string[]) {
  const path = segments.join('/');
  const method = request.method;
  try {
    if (path === 'get-session' && method === 'GET') return await getSession(request);
    if (path === 'providers' && method === 'GET') return NextResponse.json({ providers: enabledProviders });
    if (/^callback\/[a-z]+$/.test(path) && (method === 'GET' || method === 'POST')) return await auth().handler(request);
    if (method !== 'POST') return json(404, 'Rota não encontrada.');
    if (!sameOrigin(request)) return json(403, 'Origem não permitida.');
    if (path === 'sign-in/email') return await signIn(request);
    if (path === 'sign-in/social') return await social(request);
    if (path === 'sign-out') return await auth().handler(request);
    return json(404, 'Rota não encontrada.');
  } catch (caught) { return failure(caught); }
}
