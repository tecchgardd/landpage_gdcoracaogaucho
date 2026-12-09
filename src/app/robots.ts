import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { isPreview, siteOrigin } from '@/app/_shared/services/server/siteMetadata';
import { areaOfHost, areaUrls } from '@/app/_shared/utils/hosts';

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Domínio do painel: nada para indexar.
  if (areaOfHost((await headers()).get('host')) === 'admin') return { rules: { userAgent: '*', disallow: '/' } };
  const origin = areaUrls.site ?? siteOrigin;
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/docs/'] },
    sitemap: origin && !isPreview ? new URL('/sitemap.xml', origin).href : undefined
  };
}
