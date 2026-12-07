import { notFound } from 'next/navigation';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { InboxApp } from '../_components/InboxApp';
import { AdminWorkspace } from '../_components/AdminWorkspace';
import { pendingAdminModule } from '../_components/moduleAvailability';

export const metadata = { title: 'Atendimento | Coração Gaúcho', robots: { index: false, follow: false } };

// Central de atendimento em tela cheia: abre em outra guia a partir do menu Mensagens do painel.
export default function AtendimentoPage() {
  if (!localDataMode) notFound();
  if (pendingAdminModule('atendimento')) return <AdminWorkspace section="automacoes" />;
  return <InboxApp />;
}
