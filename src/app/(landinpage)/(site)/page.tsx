import { Header } from '@/app/_shared/components/layout/Header';
import { Footer } from '@/app/_shared/components/layout/Footer';
import { IntroLoader } from '@/app/(landinpage)/(site)/_components/brand/IntroLoader';
import { HomeHero } from '@/app/(landinpage)/(site)/_components/home/HomeHero';
import { LandingScroll } from '@/app/(landinpage)/(site)/_components/home/LandingScroll';
import { Experiences } from '@/app/(landinpage)/(site)/_components/home/Experiences';
import { Founders, Graduations, Journey, Social, WhatsAppBot } from '@/app/(landinpage)/(site)/_components/home/HomeSections';

export default function Home() {
  return (
    <main className="bg-gaucho-snow text-gaucho-ink">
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
