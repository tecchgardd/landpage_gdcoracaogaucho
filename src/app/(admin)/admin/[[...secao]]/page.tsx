import { notFound, redirect } from 'next/navigation';
import { appHref } from '@/app/_shared/utils/hosts';
import { localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import { AdminWorkspace } from '../_components/AdminWorkspace';

export const metadata = { title: serverDataMode ? 'Painel | Coração Gaúcho' : 'Painel de demonstração | Coração Gaúcho', robots: { index: false, follow: false }, manifest: '/painel.webmanifest' };

export default async function AdminPage(props: { params: Promise<{ secao?: string[] }> }) {
  const params = await props.params;
  if (!localDataMode) notFound();
  if (params.secao?.join('/') === 'ocorrencias') redirect(appHref('/admin/alunos?aba=ocorrencias'));
  return <AdminWorkspace section={params.secao?.join('/') ?? ''} />;
}
