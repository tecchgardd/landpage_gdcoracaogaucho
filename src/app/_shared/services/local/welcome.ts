import { onlyDigits } from '../../utils/validators';
import { mergeCompany } from '../site/siteContent';
import { renderMessage } from './messages';
import type { Account, Enrollment, LocalData, Notice } from './types';

// Boas-vindas pelo WhatsApp: no cadastro da conta (site, login social ao completar o perfil e cadastro pela equipe) e
// na matrícula. A mensagem entra na fila de avisos com a entrega PENDENTE; no modo servidor, server/whatsapp.ts envia
// depois da gravação (Z-API). A chave do aviso garante um envio automático por conta e por matrícula.
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

// Telefone brasileiro com DDI: 10 ou 11 dígitos ganham o 55; números já com 55 ficam como estão.
export function whatsappNumber(phone?: string) {
  const digits = onlyDigits(phone ?? '');
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) return digits;
  return '';
}

export const accountWelcome = (data: Pick<LocalData, 'messageTemplates' | 'company'>, account: Account) =>
  renderMessage(data, 'boas-vindas-cadastro', { nome: firstName(account.profile.name), site: mergeCompany(data.company).site.replace(/^https?:\/\//, '').replace(/\/$/, '') });

export function enrollmentWelcome(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const first = group?.lessons[0]?.date ? new Date(group.lessons[0].date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : 'a confirmar';
  return renderMessage(data, 'ficha-inscricao', { nome: firstName(enrollment.participant.name), turma: group?.title ?? '', matricula: enrollment.qr, primeira_aula: first, local: [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · ') });
}

function queue(data: LocalData, notice: Omit<Notice, 'at' | 'status' | 'whatsapp'>, phone?: string) {
  const number = whatsappNumber(phone);
  if (!number || data.notices.some(item => item.key === notice.key)) return false;
  data.notices.unshift({ ...notice, at: new Date().toISOString(), status: 'REGISTRADA', whatsapp: { phone: number, status: 'PENDENTE', attempts: 0 } });
  return true;
}

export const queueAccountWelcome = (data: LocalData, account: Account) =>
  queue(data, { key: `boas-vindas:conta:${account.id}`, accountId: account.id, ...accountWelcome(data, account) }, account.profile.phone);

export const queueEnrollmentWelcome = (data: LocalData, enrollment: Enrollment) =>
  queue(data, { key: `boas-vindas:inscricao:${enrollment.id}`, enrollmentId: enrollment.id, ...enrollmentWelcome(data, enrollment) }, enrollment.participant.phone);

export const isWelcome = (notice: Pick<Notice, 'key'>) => notice.key.startsWith('boas-vindas:');
export const pendingWhatsapp = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => item.whatsapp?.status === 'PENDENTE');
