import { Header } from '@/app/_shared/components/layout/Header';
import { Footer } from '@/app/_shared/components/layout/Footer';
import { IntroLoader } from '@/app/(landinpage)/(site)/_components/brand/IntroLoader';
import { HomeHero } from '@/app/(landinpage)/(site)/_components/home/HomeHero';
import { LandingScroll } from '@/app/(landinpage)/(site)/_components/home/LandingScroll';
import { Experiences } from '@/app/(landinpage)/(site)/_components/home/Experiences';
import { Founders, Graduations, Journey, Social, WhatsAppBot } from '@/app/(landinpage)/(site)/_components/home/HomeSections';
import { INSTAGRAM_URL, WHATSAPP_NUMBER, YOUTUBE_URL } from '@/app/_shared/components/site/whatsapp';
import { homeTitle, publicPageMetadata, siteDescription, siteName, siteOrigin } from '@/app/_shared/services/server/siteMetadata';

export const metadata = publicPageMetadata('/', homeTitle, siteDescription);

const homeUrl = siteOrigin?.href;
const structuredData = homeUrl ? {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${homeUrl}#organizacao`,
      name: 'Grupo de Danças Coração Gaúcho',
      alternateName: siteName,
      url: homeUrl,
      description: siteDescription,
      logo: new URL('/assets/logo.jpg', homeUrl).href,
      foundingDate: '2012',
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+${WHATSAPP_NUMBER}`, availableLanguage: 'Portuguese' },
      sameAs: [INSTAGRAM_URL, YOUTUBE_URL]
    },
    {
      '@type': 'WebSite',
      '@id': `${homeUrl}#site`,
      name: siteName,
      alternateName: 'Grupo de Danças Coração Gaúcho',
      url: homeUrl,
      inLanguage: 'pt-BR',
      publisher: { '@id': `${homeUrl}#organizacao` }
    }
  ]
} : undefined;

export default function Home() {
  return (
    <main className="bg-gaucho-snow text-gaucho-ink">
      {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />}
      <IntroLoader />
      <LandingScroll />
      <Header />
      <HomeHero />
      <Experiences />
      <Journey />
      <Founders />
      <Graduations />
      <WhatsAppBot />
      <Social />
      <Footer />
    </main>
  );
}
