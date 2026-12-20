import { receiveInbound } from './inbox';
import { renderMessage, templateOf, type MessageKey } from './messages';
import type { Enrollment, LocalData, Notice } from './types';
import { whatsappNumber, withNote } from './welcome';
import { currentAcceptance } from './workflow';

// Fila do WhatsApp automático (Evolution API, modo servidor). Sai o aviso com WhatsApp PENDENTE e também os avisos
// agendados da cota e do termo (entrega, lembretes de prazo e prazo vencido), quando chega a hora de cada um.
// O texto da cota é refeito na hora do envio: ingressos ainda sem baixa e o que falta na inscrição valem para aquele dia.
// Aviso parado há mais de 48 h não sai mais (fica como estava, para o envio manual), e a pendência resolvida dispensa o envio.
const automaticPrefixes = ['cota:', 'cota-prazo:', 'termo:', 'termo-prazo:'];
export const automaticWhatsapp = (notice: Pick<Notice, 'key'>) => automaticPrefixes.some(prefix => notice.key.startsWith(prefix));
export const whatsappWindowMs = 48 * 60 * 60_000;
export const whatsappMaxAttempts = 3;
export const automaticAuthor = 'Mensagem automática';

const zone = 'America/Sao_Paulo';
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dayLabel = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('pt-BR', { timeZone: zone }) : 'a confirmar';
const joinList = (items: string[]) => items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : items[0] ?? '';

// O que falta na inscrição para os professores completarem: par, padrinhos e endereço (o e-mail é opcional).
export function missingDetails(enrollment: Enrollment) {
  const person = enrollment.participant;
  const sponsors = [person.sponsorOne, person.sponsorTwo].filter(item => item?.trim()).length;
  return [
    !person.partner?.trim() && 'o nome do seu par',
    sponsors === 0 ? 'o nome dos padrinhos' : sponsors === 1 ? 'o nome do segundo padrinho ou madrinha' : '',
    !(person.address?.trim() && person.city?.trim()) && 'o seu endereço'
  ].filter((item): item is string => Boolean(item));
}
export const missingText = (enrollment: Enrollment) => {
  const list = missingDetails(enrollment);
  return list.length ? `\n\nNa sua inscrição ainda falta ${joinList(list)}. Responda esta mensagem com esses dados para os professores atualizarem a sua inscrição.` : '';
};

const openTickets = (data: LocalData, enrollment: Enrollment) => data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO' && item.kind !== 'CORTESIA');

// Campos das mensagens da cota (os mesmos no aviso da Minha Conta e no WhatsApp).
export function quotaValues(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = data.events.find(item => item.id === group?.rules.eventId);
  const open = openTickets(data, enrollment);
  return {
    nome: firstName(enrollment.participant.name), turma: group?.title ?? '', baile: event?.title ?? 'baile', data_baile: dayLabel(event?.date),
    em_aberto: open.length === 1 ? '1 ingresso' : `${open.length} ingressos`, valor_aberto: money(open.reduce((sum, item) => sum + (item.price ?? 0), 0)),
    pendencias: missingText(enrollment), prazo: dayLabel(enrollment.quotaPlan?.dueAt)
  };
}

// Mensagem da cota com os campos do dia. Modelo editado sem {pendencias}: as pendências entram no fim do texto.
function quotaMessage(data: LocalData, key: MessageKey, enrollment: Enrollment, extra: Record<string, string | number> = {}) {
  const values = { ...quotaValues(data, enrollment), ...extra };
  const message = renderMessage(data, key, values);
  return templateOf(data, key).text.includes('{pendencias}') ? message : { ...message, text: message.text + values.pendencias };
}

const whenLabel = (days: number) => days === 0 ? 'hoje' : days === 1 ? 'amanhã' : `em ${days} dias`;

// Texto que sai agora, ou null quando o envio não faz mais sentido (cota paga, termo aceito, inscrição cancelada).
export function whatsappMessage(data: LocalData, notice: Notice): { title: string; text: string } | null {
  if (!automaticWhatsapp(notice)) return notice;
  const [kind, enrollmentId, , step] = notice.key.split(':');
  const enrollment = data.enrollments.find(item => item.id === (notice.enrollmentId ?? enrollmentId));
  if (!enrollment || enrollment.status !== 'ATIVA') return null;
  if (kind === 'termo' || kind === 'termo-prazo') return currentAcceptance(data, enrollment) ? null : notice;
  if (!openTickets(data, enrollment).length) return null;
  if (kind === 'cota-prazo') return step === 'vencido' ? quotaMessage(data, 'cota-prazo-vencido', enrollment) : quotaMessage(data, 'cota-lembrete', enrollment, { quando: whenLabel(Number(step) || 0) });
  const plan = enrollment.quotaPlan;
  if (!plan) return notice;
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = data.events.find(item => item.id === group?.rules.eventId);
  return withNote(quotaMessage(data, 'cota-entregue', enrollment, { quantidade: plan.quantity, valor: money(plan.price) }), event?.whatsappNote);
}

// Telefone do aviso: o da matrícula (sempre o atual do cadastro), senão o guardado no aviso, senão o da conta.
// Aviso de matrícula vai só para o aluno (nunca para o comprador ou outro participante do mesmo pedido).
export function noticePhone(data: LocalData, notice: Notice) {
  if (notice.enrollmentId) {
    const enrollment = data.enrollments.find(item => item.id === notice.enrollmentId);
    const own = enrollment?.accountId ? data.accounts.find(item => item.id === enrollment.accountId) : undefined;
    return whatsappNumber(enrollment?.participant.phone) || whatsappNumber(notice.whatsapp?.phone) || whatsappNumber(own?.profile.phone);
  }
  const order = notice.orderId ? data.orders.find(item => item.id === notice.orderId) : undefined;
  const account = data.accounts.find(item => item.id === (notice.accountId ?? order?.accountId));
  // Sem telefone na conta, o participante só serve quando é o próprio comprador (mesmo CPF) ou o único do pedido.
  const participants = order?.participants ?? [];
  const buyer = participants.find(person => account?.profile.cpf && person.cpf === account.profile.cpf) ?? (participants.length === 1 ? participants[0] : undefined);
  return whatsappNumber(notice.whatsapp?.phone) || whatsappNumber(account?.profile.phone) || whatsappNumber(buyer?.phone);
}

export function dueWhatsapp(data: Pick<LocalData, 'notices'>, now = Date.now()) {
  return data.notices.filter(notice => {
    const at = Date.parse(notice.at);
    if (notice.status === 'CANCELADA' || !Number.isFinite(at) || at > now || now - at > whatsappWindowMs) return false;
    return notice.whatsapp ? notice.whatsapp.status === 'PENDENTE' : notice.status === 'AGENDADA' && automaticWhatsapp(notice);
  }).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

export type WhatsappJob = { key: string; phone: string; text: string };
export type WhatsappResult = { key: string; ok: true; externalId: string; text: string; phone: string } | { key: string; ok: false; error: string; permanent?: boolean; hold?: boolean };

// Reserva os envios da vez (ENVIANDO) dentro da gravação; o envio em si acontece fora dela.
export function claimWhatsapp(data: LocalData, limit = 10, now = Date.now()): WhatsappJob[] {
  const jobs: WhatsappJob[] = [];
  for (const notice of dueWhatsapp(data, now)) {
    if (jobs.length >= limit) break;
    const phone = noticePhone(data, notice);
    const base = notice.whatsapp ?? { phone, status: 'PENDENTE' as const, attempts: 0 };
    const message = whatsappMessage(data, notice);
    if (!message) { notice.whatsapp = { ...base, status: 'DISPENSADA', error: 'A pendência foi resolvida antes da hora do envio.' }; continue; }
    if (!phone) { notice.whatsapp = { ...base, phone: '', status: 'DISPENSADA', error: 'Sem WhatsApp válido no cadastro.' }; continue; }
    notice.whatsapp = { ...base, phone, status: 'ENVIANDO' };
    jobs.push({ key: notice.key, phone, text: `*${message.title.trim()}*\n\n${message.text.trim()}` });
  }
  return jobs;
}

// Resultado dos envios: ENVIADA (e a mensagem entra na conversa da central), ou nova tentativa até 3 vezes.
// hold: aparelho desconectado; volta para a fila sem gastar tentativa.
export function settleWhatsapp(data: LocalData, results: WhatsappResult[], now = new Date()) {
  for (const result of results) {
    const notice = data.notices.find(item => item.key === result.key);
    if (notice?.whatsapp?.status !== 'ENVIANDO') continue;
    if (!result.ok && result.hold) { notice.whatsapp = { ...notice.whatsapp, status: 'PENDENTE', error: result.error }; continue; }
    const attempts = notice.whatsapp.attempts + 1;
    if (result.ok) {
      const { error, ...delivery } = notice.whatsapp;
      void error;
      notice.whatsapp = { ...delivery, status: 'ENVIADA', attempts, sentAt: now.toISOString(), externalId: result.externalId };
      receiveInbound(data, { channel: 'WHATSAPP', externalId: result.externalId, at: now.toISOString(), fromMe: true, automatic: true, text: result.text, phone: result.phone });
    } else notice.whatsapp = { ...notice.whatsapp, attempts, status: result.permanent || attempts >= whatsappMaxAttempts ? 'FALHOU' : 'PENDENTE', error: result.error };
  }
}
