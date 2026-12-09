// Cabeçalhos de segurança para todas as páginas. A CSP é mínima de propósito (não bloqueia scripts
// de terceiros como YouTube/Stripe): impede o site de ser embutido em iframes de outros domínios,
// plugins e troca de <base>, e força https nas imagens que o backend devolver em http.
const restrictedFeatures = 'microphone=(), geolocation=(), browsing-topics=()';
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
  poweredByHeader: false,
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
    const adminCamera = process.env.NEXT_PUBLIC_DATA_MODE !== 'api'
      ? [{ source: '/admin/:path*', headers: [{ key: 'Permissions-Policy', value: `camera=(self), ${restrictedFeatures}` }] }]
      : [];
    return [
      { source: '/:path*', headers: securityHeaders },
      ...adminCamera,
      { source: '/assets/:path*', headers: staticAssetCache },
      { source: '/videos/:path*', headers: staticAssetCache },
      ...transactionalRoutes.map(source => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }))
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
