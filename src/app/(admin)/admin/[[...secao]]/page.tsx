import { notFound } from 'next/navigation';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { AdminWorkspace } from '../_components/AdminWorkspace';

export const metadata = { title: 'Painel de demonstração | Coração Gaúcho', robots: { index: false, follow: false } };

export default function AdminPage({ params }: { params: { secao?: string[] } }) {
  if (!localDataMode) notFound();
  return <AdminWorkspace section={params.secao?.join('/') ?? ''} />;
}
