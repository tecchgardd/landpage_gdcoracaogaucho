import type { Metadata } from 'next';
import { InviteFlow } from './InviteFlow';

// Convite de acesso do cliente (RN01.02): a pessoa cria a própria senha pelo link do e-mail. Fora de buscadores.
export const metadata: Metadata = { title: 'Criar senha · Coração Gaúcho', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <InviteFlow token={token} />;
}
