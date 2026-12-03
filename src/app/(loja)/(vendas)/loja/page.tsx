import { publicPageMetadata } from '@/app/_shared/services/server/siteMetadata';
import { Storefront } from '../_components/catalog/Storefront';

export const metadata = publicPageMetadata('/loja', 'Ingressos e turmas presenciais', 'Consulte os próximos bailes do Coração Gaúcho, compre ingressos e inscreva-se nas turmas presenciais de dança gaúcha.');

export default function StorePage() {
  return <Storefront />;
}
