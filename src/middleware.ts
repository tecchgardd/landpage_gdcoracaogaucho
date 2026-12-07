import { NextResponse, type NextRequest } from 'next/server';
import { browserDataMode, serverDataMode } from './app/_shared/services/local/mode';
import { MAINTENANCE_PATH, maintenanceEnabled, type MaintenanceArea } from './app/_shared/utils/maintenance';

// Primeira barreira das rotas logadas: sem o cookie de sessão do BetterAuth (prefixo "cg-admin", em
// src/app/_shared/services/server/auth.ts ou no backend externo) nem renderiza a página e vai direto ao login.
// A validação real da sessão (assinatura, validade, perfil) é feita no servidor em cada rota da API.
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

  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
  // Painel (modo servidor): as seções exigem sessão; /admin mostra o login e volta para a seção pedida.
  if (segment === 'admin' && serverDataMode) {
    if (hasSession || pathname === '/admin') return NextResponse.next();
    const login = new URL('/admin', request.url);
    login.searchParams.set('returnTo', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  const requiresSession = segment === 'minha-conta' || segment === 'aulas' || pathname === '/checkout';
  if (!requiresSession || browserDataMode) return NextResponse.next();
  if (hasSession) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('returnTo', `${pathname}${search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    '/loja/:path*', '/carrinho/:path*', '/checkout/:path*', '/pagamento/:path*', '/inscricao/:path*',
    '/minha-conta/:path*', '/aulas/:path*', '/login', '/cadastro', '/recuperar-senha', '/admin/:path*'
  ]
};
