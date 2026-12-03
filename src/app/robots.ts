import type { MetadataRoute } from 'next';
import { isPreview, siteOrigin } from '@/app/_shared/services/server/siteMetadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/docs/'] },
    sitemap: siteOrigin && !isPreview ? new URL('/sitemap.xml', siteOrigin).href : undefined
  };
}
