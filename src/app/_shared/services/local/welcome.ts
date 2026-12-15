import { areaUrls, hostSplit } from '../../utils/hosts';
import { isGenericPhone, onlyDigits } from '../../utils/validators';
import { mergeCompany } from '../site/siteContent';
import { renderMessage } from './messages';
import { ticketNumberLabel } from './tickets';
import type { Account, Enrollment, LocalData, LocalOrder, Notice, Ticket } from './types';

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

// Endereço da Minha Conta, sem o https:// (o WhatsApp transforma em link sozinho): o domínio da loja quando os domínios
// estão separados (NEXT_PUBLIC_STORE_URL); senão, o site cadastrado em Configurações › Empresa.
const siteOf = (data: Pick<LocalData, 'company'>) => (hostSplit && areaUrls.loja ? areaUrls.loja : mergeCompany(data.company).site).replace(/^https?:\/\//, '').replace(/\/$/, '');
const zone = 'America/Sao_Paulo';
const when = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: zone }) : 'a confirmar';

export const accountWelcome = (data: Pick<LocalData, 'messageTemplates' | 'company'>, account: Account) =>
  renderMessage(data, 'boas-vindas-cadastro', { nome: firstName(account.profile.name), site: siteOf(data) });

export function enrollmentWelcome(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const site = siteOf(data);
  return renderMessage(data, 'ficha-inscricao', { nome: firstName(enrollment.participant.name), turma: group?.title ?? '', matricula: enrollment.qr, primeira_aula: when(group?.lessons[0]?.date),
    local: [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · '), ficha: `${site}/minha-conta/inscricoes/${enrollment.id}`, acesso: `${site}/minha-conta` });
}

// Ingressos avulsos pagos: evento, data, local e os números emitidos (o QR fica na Minha Conta).
export function orderTicketsMessage(data: LocalData, order: LocalOrder, tickets: Ticket[]) {
  const event = data.events.find(item => item.id === tickets[0]?.eventId);
  const account = data.accounts.find(item => item.id === order.accountId);
  const numbers = tickets.map(item => ticketNumberLabel(item.number)).filter(Boolean);
  return renderMessage(data, 'ingressos-confirmados', { nome: firstName(account?.profile.name ?? tickets[0]?.holder ?? ''), evento: event?.title ?? 'Evento', data: when(event?.date),
    local: [event?.place, event?.city].filter(Boolean).join(' · '), quantidade: tickets.length, numeros: numbers.length ? `Nº ${numbers.join(', ')}` : 'na Minha Conta', acesso: `${siteOf(data)}/minha-conta/ingressos` });
}

function queue(data: LocalData, notice: Omit<Notice, 'at' | 'status' | 'whatsapp'>, phone?: string) {
  // Número de preenchimento (cadastro provisório ou importação antiga) não recebe mensagem automática.
  const number = isGenericPhone(phone ?? '') ? '' : whatsappNumber(phone);
  if (!number || data.notices.some(item => item.key === notice.key)) return false;
  data.notices.unshift({ ...notice, at: new Date().toISOString(), status: 'REGISTRADA', whatsapp: { phone: number, status: 'PENDENTE', attempts: 0 } });
  return true;
}

export const queueAccountWelcome = (data: LocalData, account: Account) =>
  queue(data, { key: `boas-vindas:conta:${account.id}`, accountId: account.id, ...accountWelcome(data, account) }, account.profile.phone);

export const queueEnrollmentWelcome = (data: LocalData, enrollment: Enrollment) =>
  queue(data, { key: `boas-vindas:inscricao:${enrollment.id}`, enrollmentId: enrollment.id, ...enrollmentWelcome(data, enrollment) }, enrollment.participant.phone);

// Um aviso por pedido e evento; só pedidos do site (com conta e telefone no cadastro).
export function queueOrderTickets(data: LocalData, order: LocalOrder, tickets: Ticket[]) {
  const account = data.accounts.find(item => item.id === order.accountId);
  if (!account || !tickets.length) return false;
  return queue(data, { key: `boas-vindas:pedido:${order.id}:${tickets[0].eventId}`, orderId: order.id, accountId: account.id, ...orderTicketsMessage(data, order, tickets) }, account.profile.phone);
}

export const isWelcome = (notice: Pick<Notice, 'key'>) => notice.key.startsWith('boas-vindas:');
export const pendingWhatsapp = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => item.whatsapp?.status === 'PENDENTE');
