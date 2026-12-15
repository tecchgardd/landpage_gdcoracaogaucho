import { NextResponse, type NextRequest } from 'next/server';
import { LocalError } from '../../local/mode';
import { localRequest } from '../../local/transport';
import { auth } from '../auth';
import { failure, identityOf, readJson, rememberEmailLogin, sameOrigin, withCookies } from './http';
import { withState } from './state';
import { applyInviteDelivery, invitePath, newInviteToken, planSelfInvite } from '../../local/clients';
import { readLocal } from '../../local/storage';
import { absoluteUrl } from '../../../utils/hosts';
import { deliverTermMessage, publicLimit } from '../termDelivery';

// As rotas do site (/api/cart, /api/me, /api/payments, /api/public, /api/customer-auth) no modo servidor: a mesma
// API que o backend externo oferece, respondida aqui com o banco. A lista de rotas liberadas fica no BFF
// (src/app/api/[...path]/route.ts); o login fica em ../authGateway.ts.
export async function serveSiteApi(request: NextRequest, segments: string[]) {
  const method = request.method as 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  let sent: unknown;
  try {
    if (method !== 'GET' && !sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const body = method === 'GET' ? undefined : await readJson(request, 256_000);
    sent = body;
    const path = segments.join('/');
    const url = `/api/${segments.map(encodeURIComponent).join('/')}${request.nextUrl.search}`;
    const { identity, setCookies } = await identityOf(request);
    const { result, cookies } = await withState(identity, () => localRequest(method, url, body, request.headers.get('idempotency-key') ?? undefined), { write: method !== 'GET' });
    // Cadastro: a conta e o hash da senha já estão no banco (neon_auth); o Better Auth abre a sessão.
    if (path === 'customer-auth/sign-up') {
      const input = (body ?? {}) as { email?: unknown; password?: unknown };
      const session = await auth().api.signInEmail({ headers: request.headers, body: { email: String(input.email ?? '').trim().toLowerCase(), password: String(input.password ?? ''), rememberMe: true } }).catch(caught => console.error('[auth] sessão do cadastro', (caught as Error)?.name));
      const response = withCookies(NextResponse.json(result ?? null), cookies);
      if (session?.user) rememberEmailLogin(request, response);
      return response;
    }
    return withCookies(NextResponse.json(result ?? null), cookies, setCookies);
  } catch (caught) {
    if (caught instanceof LocalError && caught.code === 'CADASTRO_SEM_ACESSO') await selfInvite(request, segments, sent).catch(error => console.error('[clientes] convite do cadastro', error));
    return failure(caught);
  }
}

// Cadastro pelo site com CPF já cadastrado pela equipe (sem acesso): convite ao e-mail do cadastro (RN01.08).
async function selfInvite(request: NextRequest, segments: string[], sent: unknown) {
  if (segments.join('/') !== 'customer-auth/sign-up' || !publicLimit(request, 'cadastro-convite', 3)) return;
  const body = (sent ?? {}) as { cpf?: unknown };
  const { token, hash } = await newInviteToken();
  const link = absoluteUrl(invitePath(token), request.nextUrl.origin);
  const { result: plan } = await withState({}, () => planSelfInvite(readLocal(), String(body.cpf ?? ''), hash, link), { write: true });
  if (!plan) return;
  const delivery = await deliverTermMessage('EMAIL', { email: plan.email }, { ...plan.message, link, button: 'CRIAR MINHA SENHA' });
  await withState({}, () => applyInviteDelivery(readLocal(), plan.clientId, delivery.ok, delivery.error), { write: true });
}

// Catálogo público (eventos, produtos, conteúdo do site): não depende de sessão, então é lido como visitante e pode
// ficar em cache (src/app/api/public). Erro vira exceção para nunca entrar no cache; 404 é resposta válida.
export async function readPublicCatalog(segments: string[], search: string) {
  const url = `/api/${['public', ...segments].map(encodeURIComponent).join('/')}${search}`;
  try {
    const { result } = await withState({}, () => localRequest('GET', url), { write: false });
    return { status: 200, body: JSON.stringify(result ?? null) };
  } catch (caught) {
    if (caught instanceof LocalError && caught.status === 404) return { status: 404, body: JSON.stringify({ message: caught.message }) };
    throw caught;
  }
}
