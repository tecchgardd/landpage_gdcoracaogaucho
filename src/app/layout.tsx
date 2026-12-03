import type { Metadata } from 'next';
import './globals.css';
import { sans, display, label, script } from './fonts';
import { Providers } from '@/app/_shared/components/providers/Providers';
import { homeTitle, isPreview, pageSocial, siteDescription, siteName, siteOrigin } from '@/app/_shared/services/server/siteMetadata';
import { maintenanceEnabled } from '@/app/_shared/utils/maintenance';

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...pageSocial(homeTitle, siteDescription),
  metadataBase: siteOrigin,
  title: homeTitle,
  description: siteDescription,
  applicationName: siteName,
  robots: isPreview ? { index: false, follow: false } : undefined,
  verification: googleVerification && !isPreview ? { google: googleVerification } : undefined
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR" className={`${sans.variable} ${display.variable} ${label.variable} ${script.variable}`}><body><Providers storeInMaintenance={maintenanceEnabled('loja')}>{children}</Providers></body></html>;
}
