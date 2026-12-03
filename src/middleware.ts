import { NextResponse, type NextRequest } from 'next/server';
import { localDataMode } from './app/_shared/services/local/mode';
import { MAINTENANCE_PATH, maintenanceEnabled, type MaintenanceArea } from './app/_shared/utils/maintenance';

// Primeira barreira das rotas logadas: sem o cookie de sessão do better-auth (prefixo
// "cg-admin", ver backend src/lib/auth.ts) nem renderiza a página e vai direto ao login.
// A validação real da sessão continua no backend (/api/auth/get-session e /api/me/*).
const SESSION_COOKIES = ['cg-admin.session_token', '__Secure-cg-admin.session_token'];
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

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Nunca redirecionar o arquivo do Search Console: o Google precisa receber o
  // conteúdo cru da verificação, sem login, manutenção ou canonicalização.
  if (pathname === '/google0e28cb727b889316.html') return NextResponse.next();
  const segment = pathname.split('/')[1];
  const area = areaForRequest(request, segment);
  if (area && maintenanceEnabled(area)) {
    const destination = new URL(MAINTENANCE_PATH, request.url);
    destination.searchParams.set('area', area);
    return NextResponse.redirect(destination, { status: 307, headers: { 'Cache-Control': 'no-store' } });
  }

  const requiresSession = segment === 'minha-conta' || segment === 'aulas' || pathname === '/checkout';
  if (!requiresSession || localDataMode) return NextResponse.next();
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('returnTo', `${pathname}${search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    '/loja/:path*', '/carrinho/:path*', '/checkout/:path*', '/pagamento/:path*', '/inscricao/:path*',
    '/minha-conta/:path*', '/aulas/:path*', '/login', '/cadastro', '/recuperar-senha'
  ]
};
