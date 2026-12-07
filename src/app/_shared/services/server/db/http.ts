import { NextResponse, type NextRequest } from 'next/server';
import { LocalError } from '../../local/mode';
import { auth, trustedOrigins } from '../auth';
import { visitorCookie, type CookieChange, type Identity } from './state';

// Sessão do BetterAuth (cookie assinado, conferido no servidor) + cookie do carrinho de visitante.
export async function identityOf(request: NextRequest): Promise<{ identity: Identity; setCookies: string[] }> {
  const visitor = request.cookies.get(visitorCookie)?.value?.slice(0, 64);
  try {
    const { headers, response } = await auth().api.getSession({ headers: request.headers, returnHeaders: true });
    const identity: Identity = { visitor };
    if (response) Object.assign(identity, { userId: response.user.id, sessionId: response.session.id, sessionCreatedAt: new Date(response.session.createdAt).getTime() });
    return { identity, setCookies: headers.getSetCookie() };
  } catch (caught) {
    console.error('[auth] sessão', caught);
    return { identity: { visitor }, setCookies: [] };
  }
}

export function withCookies<T extends NextResponse>(response: T, cookies: CookieChange[], setCookies: string[] = []) {
  for (const cookie of cookies) response.cookies.set(cookie.name, cookie.value, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: cookie.maxAge });
  for (const cookie of setCookies) response.headers.append('set-cookie', cookie);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

// Escrita só a partir do próprio site ou das origens liberadas em BETTER_AUTH_URL / BETTER_AUTH_TRUSTED_ORIGINS.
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
