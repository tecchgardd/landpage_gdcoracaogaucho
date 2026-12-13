'use client';
import { useEffect, useState } from 'react';
import { AppPathProvider, useAppPath } from './AppPath';
import { AuthProvider } from './AuthProvider';
import { MobileTabBar } from '../layout/MobileTabBar';
import { CartProvider } from './CartProvider';
import { ConsentProvider, useConsent } from '../consent/ConsentProvider';
import { PromotionalCtaProvider } from '../promotional-cta/PromotionalCtaProvider';
import { YoutubePlaylistPlayer } from '../layout/YoutubePlaylistPlayer';
import { SiteModalsProvider } from '../site/SiteModals';
import { WhatsAppButton } from '../site/WhatsAppButton';
import { MAINTENANCE_PATH } from '@/app/_shared/utils/maintenance';

function FloatingTools() {
  const pathname = useAppPath();
  const onHome = pathname === '/';
  const { consent } = useConsent();
  const [passedHero, setPassedHero] = useState(false);

  useEffect(() => {
    setPassedHero(false);
    if (!onHome) return;
    let hero: HTMLElement | null = null;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const section = document.getElementById('inicio');
      if (section !== hero) {
        if (hero) resizeObserver.unobserve(hero);
        hero = section;
        if (hero) resizeObserver.observe(hero);
      }
      const bounds = hero?.getBoundingClientRect();
      setPassedHero(Boolean(bounds && bounds.height > 0 && bounds.bottom <= 72));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const resizeObserver = new ResizeObserver(schedule);
    const mutations = new MutationObserver(() => { if (!hero?.isConnected) schedule(); });
    mutations.observe(document.body, { childList: true, subtree: true });
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      mutations.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [onHome]);

  const visible = pathname !== '/login' && pathname !== '/cadastro' && (!onHome || passedHero);
  return <>
    <WhatsAppButton visible={visible} />
    {consent?.media && !pathname.startsWith('/admin') && <YoutubePlaylistPlayer visible={visible} />}
  </>;
}

export function Providers({ children, storeInMaintenance }: { children: React.ReactNode; storeInMaintenance: boolean }) {
  return <AppPathProvider><AppShell storeInMaintenance={storeInMaintenance}>{children}</AppShell></AppPathProvider>;
}

function AppShell({ children, storeInMaintenance }: { children: React.ReactNode; storeInMaintenance: boolean }) {
  const pathname = useAppPath();
  if (pathname === MAINTENANCE_PATH) return <>{children}</>;

  return <ConsentProvider><AuthProvider><CartProvider><SiteModalsProvider storeInMaintenance={storeInMaintenance}><PromotionalCtaProvider>
    {children}<FloatingTools /><MobileTabBar />
  </PromotionalCtaProvider></SiteModalsProvider></CartProvider></AuthProvider></ConsentProvider>;
}
