'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComments } from '@fortawesome/free-solid-svg-icons';
import { canAccessAdminSection } from '@/app/_shared/services/local/adminSections';
import { canMessage } from '@/app/_shared/services/local/messaging';
import type { CommCategory, CommSubject, LocalData } from '@/app/_shared/services/local/types';
import { profileOf } from '@/app/_shared/services/local/workflow';
import { appHref } from '@/app/_shared/utils/hosts';
import { small } from '../CourseKit';
import { campaignHref } from './MessagesManagement';

// "Enviar mensagem" nas telas de origem (RN15): abre o mesmo formulário de disparo da Gestão de mensagens, com o assunto,
// as turmas e as pessoas da tela. Nada sai sem a prévia e a confirmação de lá.
export function SendMessageLink({ data, subject = 'INSCRICAO', category, groupIds, ids, lesson, reason, label = 'Enviar mensagem', className = small }: { data: LocalData; subject?: CommSubject; category: CommCategory; groupIds?: number[]; ids?: string[]; lesson?: number; reason?: string; label?: string; className?: string }) {
  if (!canMessage(data, 'campanha-criar') || !canAccessAdminSection(profileOf(data), 'configuracoes/mensagens')) return null;
  const list = ids?.slice(0, 300);
  return <Link href={appHref(campaignHref({ subject, category, groupIds, ids: list, lesson, reason }))} className={className} title={list?.length ? `Mensagem para ${list.length} pessoa(s)` : 'Mensagem para um grupo'}>
    <FontAwesomeIcon icon={faComments} aria-hidden="true" />{label}{list?.length ? ` (${list.length})` : ''}
  </Link>;
}
