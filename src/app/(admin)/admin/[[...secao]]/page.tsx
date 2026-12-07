import { notFound } from 'next/navigation';
import { localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import { AdminWorkspace } from '../_components/AdminWorkspace';

export const metadata = { title: serverDataMode ? 'Painel | Coração Gaúcho' : 'Painel de demonstração | Coração Gaúcho', robots: { index: false, follow: false } };

export default function AdminPage({ params }: { params: { secao?: string[] } }) {
  if (!localDataMode) notFound();
  return <AdminWorkspace section={params.secao?.join('/') ?? ''} />;
}
