import type { Metadata, Viewport } from 'next';
import './globals.css';
import { sans, display, label, script } from './fonts';
import { Providers } from '@/app/_shared/components/providers/Providers';
import { homeTitle, isPreview, pageSocial, siteDescription, siteName, siteOrigin } from '@/app/_shared/services/server/siteMetadata';
import { maintenanceEnabled } from '@/app/_shared/utils/maintenance';

// Token público fornecido pelo Search Console. O arquivo HTML continua disponível
// em /google0e28cb727b889316.html; a meta tag oferece um segundo método de validação.
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim() || 'google0e28cb727b889316.html';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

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
