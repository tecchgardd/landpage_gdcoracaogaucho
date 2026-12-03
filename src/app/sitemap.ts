import type { MetadataRoute } from 'next';
import { isPreview, siteOrigin } from '@/app/_shared/services/server/siteMetadata';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteOrigin || isPreview) return [];

  return ['/', '/sobre', '/curso', '/blog'].map(path => ({ url: new URL(path, siteOrigin).href }));
}
