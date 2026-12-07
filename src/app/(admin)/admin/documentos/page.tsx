import { notFound } from 'next/navigation';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { DocumentsView } from '../_components/DocumentsView';

export const metadata = { title: 'Documento | Coração Gaúcho', robots: { index: false, follow: false } };

export default function DocumentsPage() {
  if (!localDataMode) notFound();
  return <DocumentsView />;
}
