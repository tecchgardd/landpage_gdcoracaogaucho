import { NextResponse, type NextRequest } from 'next/server';
import { browserDataMode, serverDataMode } from './app/_shared/services/local/mode';
import { auth, SESSION_COOKIES } from './app/_shared/services/server/auth';
import { routeForHost } from './app/_shared/utils/hostRouting';
import { appHref, areaOfHost } from './app/_shared/utils/hosts';
import { MAINTENANCE_PATH, maintenanceEnabled, type MaintenanceArea } from './app/_shared/utils/maintenance';

// Primeira barreira das rotas logadas: sem o cookie de sessão do Neon Auth (src/app/_shared/services/server/auth.ts)
// nem renderiza a página e vai direto ao login. A validação real da sessão (validade, perfil) é feita no servidor
// em cada rota da API.
const STORE_ROUTES = new Set(['loja', 'carrinho', 'checkout', 'pagamento', 'inscricao']);
const SHARED_AUTH_ROUTES = new Set(['login', 'cadastro', 'recuperar-senha']);

function areaForRequest(request: NextRequest, segment: string): MaintenanceArea | null {
  if (STORE_ROUTES.has(segment)) return 'loja';
  if (segment === 'minha-conta' || segment === 'aulas') return 'aluno';
  if (!SHARED_AUTH_ROUTES.has(segment)) return null;

  // O mesmo login também atende ao checkout quando a loja está aberta.
  const destination = request.nextUrl.searchParams.get('returnTo');
  if (destination?.startsWith('/') && !destination.startsWith('//') && !/[\\\r\n\t]/.test(destination)) {
    const path = new URL(destination, request.url).pathname;
    if (STORE_ROUTES.has(path.split('/')[1])) return 'loja';
  }
  return 'aluno';
}

// Redirecionamento para uma rota interna: com os domínios separados, vai ao domínio dono do caminho.
const redirectTo = (request: NextRequest, path: string, init?: ResponseInit) => NextResponse.redirect(new URL(appHref(path), request.url), init);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Volta do login social: o Neon Auth troca o verificador da URL pela sessão (cookies) e redireciona sem ele.
  if (serverDataMode && request.nextUrl.searchParams.has('neon_auth_session_verifier')) return auth().middleware({ loginUrl: '/login', publicRoutes: [pathname] })(request);
  // Nunca redirecionar o arquivo do Search Console: o Google precisa receber o
  // conteúdo cru da verificação, sem login, manutenção ou canonicalização.
  if (pathname === '/google0e28cb727b889316.html') return NextResponse.next();

  // Domínios separados (TASK 07): cada domínio atende o seu ambiente pelo caminho público e reescreve para a rota
  // interna. Host fora da lista (localhost, previews) segue com os caminhos internos, como antes.
  const host = areaOfHost(request.headers.get('host'));
  let internal = pathname;
  if (host) {
    const route = routeForHost(host, pathname, search);
    if ('redirect' in route) return NextResponse.redirect(route.redirect, 308);
    internal = route.internal;
  }
  // noindex e câmera do domínio do painel: next.config.mjs (headers com has: host).
  const pass = () => internal === pathname ? NextResponse.next() : NextResponse.rewrite(new URL(`${internal}${search}`, request.url));

  const segment = internal.split('/')[1];
  const area = areaForRequest(request, segment);
  if (area && maintenanceEnabled(area)) {
    const destination = new URL(MAINTENANCE_PATH, request.url);
    destination.searchParams.set('area', area);
    return NextResponse.redirect(destination, { status: 307, headers: { 'Cache-Control': 'no-store' } });
  }

  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
  // Painel (modo servidor): as seções exigem sessão; /admin mostra o login e volta para a seção pedida.
  if (segment === 'admin' && serverDataMode) {
    if (hasSession || internal === '/admin') return pass();
    return redirectTo(request, `/admin?returnTo=${encodeURIComponent(`${internal}${search}`)}`);
  }
  const requiresSession = segment === 'minha-conta' || segment === 'aulas' || internal === '/checkout';
  if (!requiresSession || browserDataMode || hasSession) return pass();
  return redirectTo(request, `/login?returnTo=${encodeURIComponent(`${internal}${search}`)}`);
}

// Tudo, menos a API, os arquivos do Next e os arquivos com extensão (imagens, robots.txt, sitemap.xml, docs).
export const config = {
  matcher: ['/((?!api/|_next/|.*\\.[\\w]+$).*)']
};
