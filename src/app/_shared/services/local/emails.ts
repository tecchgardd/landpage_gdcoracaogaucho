import type { OfficialDocument } from '../documents/layout';
import { enrollmentFormDocument } from '../documents/templates';
import { mergeCompany } from '../site/siteContent';
import { absoluteUrl } from '../../utils/hosts';
import { isValidEmail, onlyDigits } from '../../utils/validators';
import { enrollmentForm, formValues, orderLabel, paymentMethodLabel, purchaseReceipt } from './documents';
import { renderMessage, type MessageKey } from './messages';
import type { Enrollment, Group, LocalData, LocalOrder, Notice } from './types';

// E-mails da inscrição: ao reservar (ficha com "aguardando pagamento") e ao confirmar o pagamento (comprovante e ficha
// confirmada). Entram na fila de avisos com o e-mail PENDENTE; no modo servidor, server/email.ts envia depois da
// gravação (Gmail SMTP) e monta os PDFs. A chave do aviso garante um envio automático por pedido e por etapa.
const zone = 'America/Sao_Paulo';
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const when = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: zone }) : 'a confirmar';
const siteOf = (data: Pick<LocalData, 'company'>) => { const site = mergeCompany(data.company).site.trim().replace(/\/$/, ''); return /^https?:\/\//i.test(site) ? site : `https://${site}`; };

export const emailAddress = (value?: string) => {
  const email = value?.trim() ?? '';
  return email.length <= 254 && isValidEmail(email) && !/\.invalid$/i.test(email) ? email : '';
};

// Destinatário: o e-mail da conta que fez o pedido; reserva da equipe sem conta vai para o e-mail do aluno.
function recipientOf(data: LocalData, order: LocalOrder) {
  const account = data.accounts.find(item => item.id === order.accountId);
  return emailAddress(account?.profile.email) || (order.participants ?? []).map(item => emailAddress(item.email)).find(Boolean) || '';
}

const enrollmentOrder = (order: LocalOrder) => order.items[0]?.itemType === 'DANCE' && Boolean(order.participants?.length) && order.total > 0;
const groupOf = (data: LocalData, order: LocalOrder) => data.groups.find(item => item.id === order.items[0]?.eventId);
const placeOf = (group?: Group) => [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · ') || 'a confirmar';
const nameOf = (data: LocalData, order: LocalOrder) => firstName(data.accounts.find(item => item.id === order.accountId)?.profile.name || order.participants?.[0]?.name || '');

function queue(data: LocalData, key: string, order: LocalOrder, message: MessageKey, fields: Record<string, string>, documents: OfficialDocument[], enrollmentId?: string) {
  const to = recipientOf(data, order);
  if (!to || data.notices.some(item => item.key === key)) return false;
  data.notices.unshift({ key, orderId: order.id, ...(enrollmentId ? { enrollmentId } : {}), ...renderMessage(data, message, fields), at: new Date().toISOString(), status: 'REGISTRADA',
    email: { to, status: 'PENDENTE', attempts: 0, documents, files: documents.map(item => item.fileName) } } satisfies Notice);
  return true;
}

// Ficha antes da matrícula existir: os dados de cada pessoa do pedido, com "aguardando pagamento" marcado e o
// número do pedido no lugar do código da matrícula (o QR da matrícula nasce com a confirmação).
function pendingForm(data: LocalData, order: LocalOrder, person: NonNullable<LocalOrder['participants']>[number], group: Group) {
  const payer = data.accounts.find(item => item.id === order.accountId);
  const draft: Enrollment = { id: '', qr: orderLabel(order.id), groupId: group.id, orderId: order.id, participant: person, joinedAt: order.createdAt, attendance: {}, status: 'ATIVA', terms: [], quotaIssued: false,
    accountId: payer && onlyDigits(payer.profile.cpf) === onlyDigits(person.cpf ?? '') ? payer.id : undefined };
  const values = formValues(data, draft);
  return values && enrollmentFormDocument({ ...values, enrollment: { ...values.enrollment, confirmed: false } });
}

export const paymentLink = (data: LocalData, order: LocalOrder) => order.gateway?.invoiceUrl
  || (order.accountId.startsWith('equipe:') ? 'pelo link que a equipe do Coração Gaúcho vai enviar' : absoluteUrl(`/checkout/local/${order.id}`, siteOf(data)));

export function queueEnrollmentReceived(data: LocalData, order: LocalOrder) {
  const group = groupOf(data, order);
  if (!group || !enrollmentOrder(order) || order.status !== 'PENDENTE') return false;
  const documents = (order.participants ?? []).map(person => pendingForm(data, order, person, group)).filter((item): item is OfficialDocument => Boolean(item));
  return queue(data, `boas-vindas:email:inscricao:${order.id}`, order, 'email-inscricao-recebida', {
    nome: nameOf(data, order), turma: group.title, pedido: orderLabel(order.id), valor: money(order.total), primeira_aula: when(group.lessons[0]?.date), local: placeOf(group),
    pagamento: paymentLink(data, order), validade: when(order.expiresAt)
  }, documents);
}

// Depois da matrícula criada pelo pagamento: comprovante do pedido e a ficha confirmada de cada pessoa.
export function queueEnrollmentConfirmed(data: LocalData, order: LocalOrder, enrollments: Enrollment[]) {
  const group = groupOf(data, order);
  if (!group || !enrollmentOrder(order) || order.status !== 'PAGO' || !enrollments.length) return false;
  const receipt = purchaseReceipt(data, order, siteOf(data));
  const forms = enrollments.map(item => enrollmentForm(data, item)).filter((item): item is OfficialDocument => Boolean(item));
  return queue(data, `boas-vindas:email:confirmacao:${order.id}`, order, 'email-inscricao-confirmada', {
    nome: nameOf(data, order), turma: group.title, pedido: orderLabel(order.id), valor: money(order.total), forma: paymentMethodLabel(order),
    matricula: enrollments.map(item => enrollments.length > 1 ? `${item.participant.name}: ${item.qr}` : item.qr).join(' · '),
    primeira_aula: when(group.lessons[0]?.date), local: placeOf(group), acesso: absoluteUrl('/minha-conta/inscricoes', siteOf(data))
  }, receipt ? [receipt, ...forms] : forms, enrollments.length === 1 ? enrollments[0].id : undefined);
}

export const pendingEmail = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => item.email?.status === 'PENDENTE');
