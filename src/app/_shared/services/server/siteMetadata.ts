import type { Metadata } from 'next';

export const siteName = 'Coração Gaúcho';
export const homeTitle = 'Coração Gaúcho | Bailes e cursos de dança gaúcha';
export const siteDescription = 'Conheça o Grupo de Danças Coração Gaúcho e sua trajetória desde 2012. Descubra nossos bailes, cursos de dança gaúcha de salão e turmas presenciais.';
export const isPreview = process.env.VERCEL_ENV === 'preview';

function publicOrigin(value: string | undefined) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) return new URL(url.origin);
  } catch {
    return undefined;
  }
}

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteOrigin = publicOrigin(process.env.SITE_URL) ?? publicOrigin(productionDomain ? `https://${productionDomain}` : undefined);

const shareImage = siteOrigin ? {
  url: new URL('/assets/compartilhamento.jpg', siteOrigin),
  width: 1200,
  height: 630,
  alt: 'Logo do Coração Gaúcho ao lado de casais dançando em um salão'
} : undefined;

export function pageSocial(title: string, description: string, path?: string): Metadata {
  return {
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName,
      title,
      description,
      url: siteOrigin && path ? new URL(path, siteOrigin) : undefined,
      images: shareImage ? [shareImage] : undefined
    },
    twitter: {
      card: shareImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: shareImage ? [{ url: shareImage.url, alt: shareImage.alt }] : undefined
    }
  };
}

export function publicPageMetadata(path: string, title: string, description: string): Metadata {
  const pageTitle = path === '/' ? title : `${title} | ${siteName}`;
  return {
    ...pageSocial(pageTitle, description, path),
    title: pageTitle,
    description,
    alternates: siteOrigin ? { canonical: new URL(path, siteOrigin) } : undefined
  };
}
