import { audit } from './audit';
import { requireMessage } from './automations';
import { refreshCampaigns } from './campaigns';
import { command } from './command';
import { pushHistory } from './messaging';
import { LocalError } from './mode';
import { canSeeGroup, staffGroups } from './pendencies';
import { updateLocal } from './storage';
import type { LocalData, Notice } from './types';

export const queuedMessage = (notice: Notice) => notice.status !== 'CANCELADA' && (notice.status === 'AGENDADA' || notice.whatsapp?.status === 'PENDENTE' || notice.whatsapp?.status === 'ENVIANDO' || notice.email?.status === 'PENDENTE' || notice.email?.status === 'AGENDADA' || notice.email?.status === 'ENVIANDO');
export const removableMessage = (notice: Notice) => queuedMessage(notice) && ![notice.whatsapp?.status, notice.email?.status].some(state => state === 'ENVIANDO' || state === 'ENVIADA') && !notice.whatsapp?.sentAt && !notice.email?.sentAt && !notice.whatsapp?.externalId && !notice.whatsapp?.deliveredAt && !notice.whatsapp?.readAt;
export function visibleMessage(data: LocalData, notice: Notice) {
  if (!staffGroups(data)) return true;
  const enrollment = data.enrollments.find(item => item.id === notice.enrollmentId);
  return Boolean(enrollment && canSeeGroup(data, enrollment.groupId));
}

// Retira da fila sem apagar o aviso: lote atômico, permissão de cancelamento e revalidação antes de alterar.
export const excludeQueuedMessages = command('mensagens/excluir-fila', (keys: string[]) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-cancelar');
  if (!Array.isArray(keys) || !keys.length || keys.length > 100 || keys.some(key => typeof key !== 'string' || !key || key.length > 500)) throw new LocalError('Selecione de 1 a 100 mensagens da fila.');
  const notices = [...new Set(keys)].map(key => {
    const notice = data.notices.find(item => item.key === key);
    if (!notice) throw new LocalError('Mensagem não encontrada. Atualize a lista.', 404);
    if (!visibleMessage(data, notice)) throw new LocalError('Esta mensagem não pertence às suas turmas.', 403);
    if (notice.status !== 'CANCELADA' && !removableMessage(notice)) throw new LocalError('Uma mensagem já iniciou o envio ou saiu da fila. Atualize a lista e selecione novamente.', 409, 'FILA_ALTERADA');
    return notice;
  });
  let count = 0;
  for (const notice of notices) {
    if (notice.status === 'CANCELADA') continue;
    const reason = `Excluída da fila por ${data.staff!.name || 'equipe'}.`;
    notice.status = 'CANCELADA';
    if (notice.whatsapp?.status === 'PENDENTE') { notice.whatsapp.status = 'DISPENSADA'; notice.whatsapp.error = reason; delete notice.whatsapp.retryAt; }
    if (notice.email && ['PENDENTE', 'AGENDADA'].includes(notice.email.status)) { notice.email.status = 'CANCELADA'; notice.email.error = reason; delete notice.email.secret; }
    pushHistory(notice, 'CANCELADA', reason);
    audit(data, actor, 'Mensagem excluída da fila', notice.key, { after: 'CANCELADA', reason });
    count++;
  }
  refreshCampaigns(data);
  return count;
}));
