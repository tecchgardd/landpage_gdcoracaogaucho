import { areaUrls, hostSplit } from '../../utils/hosts';
import { isGenericPhone, onlyDigits } from '../../utils/validators';
import { mergeCompany } from '../site/siteContent';
import { paymentLink } from './emails';
import { emitDomainEvent } from './domainEvents';
import { renderMessage } from './messages';
import { ticketNumberLabel } from './tickets';
import type { Account, Enrollment, LocalData, LocalOrder, Notice, Ticket } from './types';

// Mantém uma mensagem por cadastro ou matrícula para abertura manual pela equipe.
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
export const siteOf = (data: Pick<LocalData, 'company'>) => (hostSplit && areaUrls.loja ? areaUrls.loja : mergeCompany(data.company).site).replace(/^https?:\/\//, '').replace(/\/$/, '');
const zone = 'America/Sao_Paulo';
// Texto extra do item (turma, evento ou produto) no fim da mensagem de WhatsApp.
export const withNote = (message: { title: string; text: string }, ...notes: Array<string | undefined>) => {
  const extra = [...new Set(notes.map(item => item?.trim()).filter(Boolean))].join('\n\n');
  return extra ? { ...message, text: `${message.text}\n\n${extra}` } : message;
};
// Texto extra salvo pela equipe: até 600 caracteres, quebras de linha mantidas.
export const cleanNote = (value: unknown) => typeof value === 'string' ? value.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 600) || undefined : undefined;
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const orderCode = (id: number) => `CG-${String(id).padStart(4, '0')}`;
const when = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: zone }) : 'a confirmar';

export const accountWelcome = (data: Pick<LocalData, 'messageTemplates' | 'company'>, account: Account) =>
  renderMessage(data, 'boas-vindas-cadastro', { nome: firstName(account.profile.name), site: siteOf(data) });

export function enrollmentWelcome(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const site = siteOf(data);
  return withNote(renderMessage(data, 'ficha-inscricao', { nome: firstName(enrollment.participant.name), turma: group?.title ?? '', matricula: enrollment.qr, primeira_aula: when(group?.lessons[0]?.date),
    local: [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · '), ficha: `${site}/minha-conta/inscricoes/${enrollment.id}`, acesso: `${site}/minha-conta` }), group?.whatsappNote);
}

// Ingressos avulsos pagos: evento, data, local e os números emitidos (o QR fica na Minha Conta).
export function orderTicketsMessage(data: LocalData, order: LocalOrder, tickets: Ticket[]) {
  const event = data.events.find(item => item.id === tickets[0]?.eventId);
  const account = data.accounts.find(item => item.id === order.accountId);
  const numbers = tickets.map(item => ticketNumberLabel(item.number)).filter(Boolean);
  return withNote(renderMessage(data, 'ingressos-confirmados', { nome: firstName(account?.profile.name ?? tickets[0]?.holder ?? ''), evento: event?.title ?? 'Evento', data: when(event?.date),
    local: [event?.place, event?.city].filter(Boolean).join(' · '), quantidade: tickets.length, numeros: numbers.length ? `Nº ${numbers.join(', ')}` : 'na Minha Conta', acesso: `${siteOf(data)}/minha-conta/ingressos` }), event?.whatsappNote);
}

function queue(data: LocalData, notice: Omit<Notice, 'at' | 'status' | 'whatsapp'>, phone?: string) {
  // Número de preenchimento (cadastro provisório ou importação antiga) não recebe mensagem automática.
  const number = isGenericPhone(phone ?? '') ? '' : whatsappNumber(phone);
  if (!number || data.notices.some(item => item.key === notice.key)) return false;
  data.notices.unshift({ ...notice, at: new Date().toISOString(), status: 'REGISTRADA', whatsapp: { phone: number, status: 'PENDENTE', attempts: 0 } });
  return true;
}

export const queueAccountWelcome = (data: LocalData, account: Account) =>
  (emitDomainEvent(data, 'cliente.cadastrado', { accountId: account.id }), queue(data, { key: `boas-vindas:conta:${account.id}`, accountId: account.id, ...accountWelcome(data, account) }, account.profile.phone));

// Boas-vindas automática da inscrição (modelo "boas-vindas-inscricao"): sem o código da matrícula, que só vale
// depois de o aluno estar regular. A chave por matrícula impede a mensagem repetida.
const timeOf = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: zone }) : 'a confirmar';
const dateOf = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('pt-BR', { timeZone: zone }) : 'a confirmar';
export function enrollmentWelcomeAuto(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const first = group?.lessons[0]?.date;
  const schedule = [group?.details?.weekday, group?.details?.time].filter(Boolean).join(' às ');
  return withNote(renderMessage(data, 'boas-vindas-inscricao', { nome: firstName(enrollment.participant.name), curso: group?.title ?? '', turma: [group?.city, schedule].filter(Boolean).join(' · ') || group?.title || '',
    data_primeira_aula: dateOf(first), horario: first ? timeOf(first) : group?.details?.time || 'a confirmar', local: [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · ') || 'a confirmar', acesso: `${siteOf(data)}/minha-conta` }), group?.whatsappNote);
}

export const queueEnrollmentWelcome = (data: LocalData, enrollment: Enrollment) =>
  queue(data, { key: `boas-vindas:inscricao:${enrollment.id}`, enrollmentId: enrollment.id, ...enrollmentWelcomeAuto(data, enrollment) }, enrollment.participant.phone);

// Suspensão e reativação: uma mensagem por ocorrência (a chave leva o id do bloqueio).
export const queueEnrollmentBlocked = (data: LocalData, enrollment: Enrollment, blockId: string, reason: string) =>
  (emitDomainEvent(data, 'inscricao.bloqueada', { enrollmentId: enrollment.id }, { anchor: blockId }), queue(data, { key: `boas-vindas:bloqueio:${enrollment.id}:${blockId}`, enrollmentId: enrollment.id, ...renderMessage(data, 'aluno-bloqueado', { nome: firstName(enrollment.participant.name), turma: data.groups.find(item => item.id === enrollment.groupId)?.title ?? '', motivo: reason }) }, enrollment.participant.phone));
export const queueEnrollmentReactivated = (data: LocalData, enrollment: Enrollment, blockId: string) =>
  (emitDomainEvent(data, 'inscricao.desbloqueada', { enrollmentId: enrollment.id }, { anchor: blockId }), queue(data, { key: `boas-vindas:reativacao:${enrollment.id}:${blockId}`, enrollmentId: enrollment.id, ...renderMessage(data, 'aluno-reativado', { nome: firstName(enrollment.participant.name), turma: data.groups.find(item => item.id === enrollment.groupId)?.title ?? '', acesso: `${siteOf(data)}/minha-conta` }) }, enrollment.participant.phone));

// Um aviso por pedido e evento; só pedidos do site (com conta e telefone no cadastro).
export function queueOrderTickets(data: LocalData, order: LocalOrder, tickets: Ticket[]) {
  const account = data.accounts.find(item => item.id === order.accountId);
  if (!account || !tickets.length) return false;
  return queue(data, { key: `boas-vindas:pedido:${order.id}:${tickets[0].eventId}`, orderId: order.id, accountId: account.id, ...orderTicketsMessage(data, order, tickets) }, account.profile.phone);
}

// Quem fez o pedido: o telefone da conta; reserva da equipe sem conta, o da primeira pessoa inscrita.
const orderContact = (data: LocalData, order: LocalOrder) => {
  const account = data.accounts.find(item => item.id === order.accountId);
  return { account, name: firstName(account?.profile.name || order.participants?.[0]?.name || ''), phone: whatsappNumber(account?.profile.phone) || whatsappNumber(order.participants?.[0]?.phone) };
};

// Inscrição reservada (site ou link da equipe): valor, link de pagamento e validade da reserva.
export function queueEnrollmentReserved(data: LocalData, order: LocalOrder) {
  const group = data.groups.find(item => item.id === order.items[0]?.eventId);
  if (!group || order.items[0]?.itemType !== 'DANCE' || order.status !== 'PENDENTE' || order.total <= 0) return false;
  emitDomainEvent(data, 'inscricao.reservada', { orderId: order.id });
  const contact = orderContact(data, order);
  return queue(data, { key: `boas-vindas:whatsapp:inscricao:${order.id}`, orderId: order.id, ...withNote(renderMessage(data, 'whatsapp-inscricao-recebida', {
    nome: contact.name, turma: group.title, pedido: orderCode(order.id), valor: money(order.total), pagamento: paymentLink(data, order), validade: when(order.expiresAt),
    primeira_aula: when(group.lessons[0]?.date), local: [group.place, group.details?.address, group.city].filter(Boolean).join(' · ') || 'a confirmar' }), group.whatsappNote) }, contact.phone);
}

// Produtos e cursos online do pedido, um por linha, com o texto extra de cada produto.
function storeLines(data: LocalData, order: LocalOrder) {
  const items = order.items.filter(item => item.itemType === 'PRODUCT' || item.itemType === 'ONLINE_COURSE' || (item.courseId && item.itemType !== 'DANCE'));
  const notes = items.map(item => item.productId ? data.products?.find(product => product.id === item.productId)?.whatsappNote : undefined);
  return { items, lines: items.map(item => `• ${item.quantity > 1 ? `${item.quantity}× ` : ''}${item.name}`).join('\n'), notes };
}

export function queueStoreOrder(data: LocalData, order: LocalOrder) {
  const { items, lines, notes } = storeLines(data, order);
  if (!items.length) return false;
  const contact = orderContact(data, order);
  return queue(data, { key: `boas-vindas:whatsapp:pedido:${order.id}`, orderId: order.id, accountId: contact.account?.id, ...withNote(renderMessage(data, 'whatsapp-pedido-confirmado', {
    nome: contact.name, pedido: orderCode(order.id), itens: lines, acesso: `${siteOf(data)}/minha-conta/pedidos` }), ...notes) }, contact.phone);
}

export function queueOrderReady(data: LocalData, order: LocalOrder) {
  const { items, lines } = storeLines(data, order);
  if (!items.some(item => item.productId)) return false;
  emitDomainEvent(data, 'pedido.pronto', { orderId: order.id });
  const contact = orderContact(data, order);
  return queue(data, { key: `boas-vindas:whatsapp:pronto:${order.id}`, orderId: order.id, accountId: contact.account?.id, ...renderMessage(data, 'whatsapp-pedido-pronto', { nome: contact.name, pedido: orderCode(order.id), itens: lines }) }, contact.phone);
}

export const isWelcome = (notice: Pick<Notice, 'key'>) => notice.key.startsWith('boas-vindas:');
export const pendingWhatsapp = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => item.whatsapp?.status === 'PENDENTE');
