import type { Metadata } from 'next';
import { TermAcceptanceFlow } from '../../_components/TermAcceptanceFlow';

// Aceite eletrônico do termo por link individual (WhatsApp, e-mail ou na aula), sem login. Fora de buscadores.
export const metadata: Metadata = { title: 'Termo de Comprometimento · Coração Gaúcho', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

export default async function TermAcceptancePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <TermAcceptanceFlow token={token} />;
}
