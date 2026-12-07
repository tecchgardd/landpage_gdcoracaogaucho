import { NextResponse, type NextRequest } from 'next/server';
import { LocalError } from '../../local/mode';
import { localRequest } from '../../local/transport';
import { auth } from '../auth';
import { failure, identityOf, readJson, sameOrigin, withCookies } from './http';
import { withState } from './state';

// As rotas do site (/api/cart, /api/me, /api/payments, /api/public, /api/customer-auth) no modo servidor: a mesma
// API que o backend externo oferece, respondida aqui com o banco. A lista de rotas liberadas fica no BFF
// (src/app/api/[...path]/route.ts); o login fica em ../authGateway.ts.
export async function serveSiteApi(request: NextRequest, segments: string[]) {
  const method = request.method as 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  try {
    if (method !== 'GET' && !sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const body = method === 'GET' ? undefined : await readJson(request, 256_000);
    const path = segments.join('/');
    const url = `/api/${segments.map(encodeURIComponent).join('/')}${request.nextUrl.search}`;
    const { identity, setCookies } = await identityOf(request);
    const { result, cookies } = await withState(identity, () => localRequest(method, url, body, request.headers.get('idempotency-key') ?? undefined), { write: method !== 'GET' });
    // Cadastro: a conta e a senha já estão no banco; o BetterAuth abre a sessão (cookie assinado).
    if (path === 'customer-auth/sign-up') {
      const input = (body ?? {}) as { email?: unknown; password?: unknown };
      const login = await auth().api.signInEmail({ body: { email: String(input.email ?? '').trim().toLowerCase(), password: String(input.password ?? ''), rememberMe: true }, headers: request.headers, asResponse: true });
      return withCookies(NextResponse.json(result ?? null), cookies, login.ok ? login.headers.getSetCookie() : []);
    }
    return withCookies(NextResponse.json(result ?? null), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
