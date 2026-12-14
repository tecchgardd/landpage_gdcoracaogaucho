// Cabeçalhos de segurança para todas as páginas. A CSP é mínima de propósito (não bloqueia scripts
// de terceiros como YouTube/Stripe): impede o site de ser embutido em iframes de outros domínios,
// plugins e troca de <base>, e força https nas imagens que o backend devolver em http.
const restrictedFeatures = 'microphone=(), geolocation=(), browsing-topics=()';
// Domínios separados (TASK 07, src/app/_shared/utils/hosts.ts): no domínio do painel os caminhos não começam por /admin;
// a câmera (check-in) e o noindex valem pelo host.
const origin = (value) => { try { return value ? new URL(value.trim()).origin : undefined; } catch { return undefined; } };
const adminOrigin = origin(process.env.NEXT_PUBLIC_ADMIN_URL);
const hostSplit = Boolean(origin(process.env.NEXT_PUBLIC_SITE_URL) && origin(process.env.NEXT_PUBLIC_STORE_URL) && adminOrigin);
const adminHost = hostSplit ? new URL(adminOrigin).hostname : undefined;
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: `camera=(), ${restrictedFeatures}` },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" }
];
const staticAssetCache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
const transactionalRoutes = ['/carrinho/:path*', '/checkout/:path*', '/pagamento/:path*', '/inscricao/:path*'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: { cpus: 2 },
  poweredByHeader: false,
  // Só no `next dev`: hosts extras para testar os domínios separados localmente (ex.: DEV_ORIGINS=cg.test,loja.cg.test,admin.cg.test).
  allowedDevOrigins: (process.env.DEV_ORIGINS ?? '').split(',').map(value => value.trim()).filter(Boolean),
  // NEXT_DIST_DIR=.next-teste separa o build dos testes automáticos do `next dev` (que usa .next).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Banco e autenticação rodam como pacotes do Node, fora do bundle (Prisma + driver pg, BetterAuth).
  serverExternalPackages: ['pg', '@prisma/adapter-pg', '@prisma/client', 'better-auth'],
  // A rota de assinatura lê as artes do termo do disco para montar o PDF.
  outputFileTracingIncludes: Object.fromEntries(['/api/termos/assinar', '/api/painel/comandos/[...nome]', '/api/webhooks/asaas', '/api/pagamentos/asaas', '/api/painel/asaas/link'].map(route => [route, ['./public/docs/modelos/**']])),
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'http', hostname: 'res.cloudinary.com' }
    ]
  },
  async headers() {
    // A política é aplicada ao documento inicial e continua valendo na navegação do painel.
    const camera = [{ key: 'Permissions-Policy', value: `camera=(self), ${restrictedFeatures}` }];
    const adminCamera = process.env.NEXT_PUBLIC_DATA_MODE !== 'api'
      ? [{ source: '/admin/:path*', headers: camera }, ...(adminHost ? [{ source: '/:path*', has: [{ type: 'host', value: adminHost }], headers: camera }] : [])]
      : [];
    const adminNoindex = adminHost ? [{ source: '/:path*', has: [{ type: 'host', value: adminHost }], headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }] : [];
    return [
      { source: '/:path*', headers: securityHeaders },
      // Aceite do termo por link individual: sem indexação, sem cache e sem Referer (o token está no caminho).
      { source: '/termo/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'Cache-Control', value: 'private, no-store, max-age=0' }] },
      ...adminCamera,
      // Service worker do painel: sempre revalidado, para que a versão nova entre na próxima visita.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, max-age=0' }, { key: 'Service-Worker-Allowed', value: '/' }] },
      { source: '/assets/:path*', headers: staticAssetCache },
      { source: '/videos/:path*', headers: staticAssetCache },
      ...transactionalRoutes.map(source => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] })),
      ...adminNoindex
    ];
  },
  async redirects() {
    return [
      { source: '/bilheteria', destination: '/loja?categoria=ingressos', permanent: true },
      { source: '/bilheteria/eventos/:slug', destination: '/loja/eventos/:slug', permanent: true }
    ];
  },
};

export default nextConfig;
