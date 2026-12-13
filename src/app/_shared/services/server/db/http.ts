import { allowsPreferences, CONSENT_COOKIE, LAST_LOGIN_COOKIE, LAST_LOGIN_TTL } from '../../../utils/loginPreference';
import { NextResponse, type NextRequest } from 'next/server';
import { LocalError } from '../../local/mode';
import { auth, SESSION_COOKIES, trustedOrigins } from '../auth';
import { visitorCookie, type CookieChange, type Identity } from './state';

// Sessão do Better Auth (cookie conferido no servidor; o SDK renova os cookies pelo next/headers) + cookie do
// carrinho de visitante. Sem cookie de sessão nem consulta o Better Auth.
export type SessionUser = { id: string; name: string; email: string };
export async function identityOf(request: NextRequest): Promise<{ identity: Identity; setCookies: string[]; user?: SessionUser }> {
  const visitor = request.cookies.get(visitorCookie)?.value?.slice(0, 64);
  if (!SESSION_COOKIES.some(name => request.cookies.has(name))) return { identity: { visitor }, setCookies: [] };
  try {
    const data = await auth().api.getSession({ headers: request.headers });
    if (!data?.user || !data.session) return { identity: { visitor }, setCookies: [] };
    const identity: Identity = { visitor, userId: data.user.id, sessionId: data.session.id, sessionCreatedAt: new Date(data.session.createdAt).getTime() };
    return { identity, setCookies: [], user: { id: data.user.id, name: data.user.name, email: data.user.email } };
  } catch (caught) {
    console.error('[auth] sessão', (caught as Error)?.name);
    return { identity: { visitor }, setCookies: [] };
  }
}

export function withCookies<T extends NextResponse>(response: T, cookies: CookieChange[], setCookies: string[] = []) {
  for (const cookie of cookies) response.cookies.set(cookie.name, cookie.value, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: cookie.maxAge });
  for (const cookie of setCookies) response.headers.append('set-cookie', cookie);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export function rememberEmailLogin(request: NextRequest, response: NextResponse) {
  if (allowsPreferences(request.cookies.get(CONSENT_COOKIE)?.value)) {
    response.cookies.set(LAST_LOGIN_COOKIE, 'email', { path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: LAST_LOGIN_TTL });
  }
}

// Escrita só a partir do próprio site ou das origens liberadas em SITE_URL / TRUSTED_ORIGINS.
export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') !== 'cross-site';
  try {
    const url = new URL(origin);
    return url.host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host')) || trustedOrigins.includes(url.origin);
  } catch { return false; }
}

export function failure(caught: unknown) {
  if (caught instanceof LocalError) return NextResponse.json({ message: caught.message, code: caught.code }, { status: caught.status, headers: { 'Cache-Control': 'no-store' } });
  const code = (caught as { code?: string })?.code;
  if (code === 'P2002' || code === '23505') return NextResponse.json({ message: 'Já existe um cadastro com esses dados (CPF, e-mail ou usuário).' }, { status: 409 });
  if (code === 'P2003' || code === '23503') return NextResponse.json({ message: 'O registro depende de outro que não existe mais. Atualize a página e tente de novo.' }, { status: 409 });
  if (code === 'P2028' || code === 'P1001' || code === 'P1008') return NextResponse.json({ message: 'O banco demorou para responder. Tente de novo em instantes.' }, { status: 503, headers: { 'Retry-After': '3' } });
  console.error('[api/painel]', caught);
  return NextResponse.json({ message: 'Erro interno ao gravar no banco. Tente de novo em instantes.' }, { status: 500 });
}

export async function readJson(request: NextRequest, limit = 3_000_000) {
  const size = Number(request.headers.get('content-length') ?? 0);
  if (size > limit) throw new LocalError('Os dados enviados passam do limite. Use imagens menores.', 413);
  const text = await request.text();
  if (text.length > limit) throw new LocalError('Os dados enviados passam do limite. Use imagens menores.', 413);
  if (!text) return undefined;
  try { return JSON.parse(text) as unknown; } catch { throw new LocalError('Corpo da requisição inválido.', 400); }
}
