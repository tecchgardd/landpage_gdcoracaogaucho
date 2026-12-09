import type { MetadataRoute } from 'next';
import { canonicalUrl, isPreview, siteOrigin } from '@/app/_shared/services/server/siteMetadata';
import { hostSplit } from '@/app/_shared/utils/hosts';

export default function sitemap(): MetadataRoute.Sitemap {
  if ((!siteOrigin && !hostSplit) || isPreview) return [];

  // Com os domínios separados, a vitrine da loja entra pelo endereço do domínio da loja.
  return ['/', '/sobre', '/curso', '/blog', ...(hostSplit ? ['/loja'] : [])].map(path => ({ url: canonicalUrl(path)!.href }));
}
