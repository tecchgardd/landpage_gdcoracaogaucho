import type { OfficialDocument } from '../documents/layout';
import { automationOutcome, builtinHold, type Outcome } from './automations';
import { campaignOutcome, refreshCampaigns } from './campaigns';
import { dealSummary } from './courseRules';
import { enrollmentForm, purchaseReceipt } from './documents';
import { receiveInbound } from './inbox';
import { brasiliaClock, originLabel, pushHistory, settingsOf, withinHours } from './messaging';
import { renderMessage, templateOf, type MessageKey } from './messages';
import { accessLinkMarker, type Enrollment, type LocalData, type Notice } from './types';
import { automaticInvite, inviteCandidate } from './clients';
import { siteOf, whatsappNumber, withNote } from './welcome';
import { currentAcceptance } from './workflow';
import { automaticTermRequest } from './termAcceptance';
import { termLinkMarker } from './messaging';

// Fila do WhatsApp automático (Evolution API, modo servidor). Sai o aviso com WhatsApp PENDENTE e também os avisos
// agendados da cota e do termo (entrega, lembretes de prazo e prazo vencido), quando chega a hora de cada um.
// O texto da cota é refeito na hora do envio: ingressos ainda sem baixa e o que falta na inscrição valem para aquele dia.
// Aviso parado há mais de 48 h não sai mais (fica como estava, para o envio manual), e a pendência resolvida dispensa o envio.
const automaticPrefixes = ['cota:', 'cota-prazo:', 'termo:', 'termo-prazo:', 'acesso:'];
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
// RN12.08: a cobrança considera o saldo obrigatório (compromisso − acertados), não todos os ingressos sem baixa.
const owes = (data: LocalData, enrollment: Enrollment) => dealSummary(data, enrollment).pendingCommitment > 0;

// Campos das mensagens da cota (os mesmos no aviso da Minha Conta e no WhatsApp).
export function quotaValues(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = data.events.find(item => item.id === group?.rules.eventId);
  const open = openTickets(data, enrollment);
  const deal = dealSummary(data, enrollment);
  return {
    saldo_compromisso: deal.pendingCommitment === 1 ? '1 ingresso' : `${deal.pendingCommitment} ingressos`, valor_pendente: money(deal.balance), compromisso: String(deal.commitment), acertados: String(deal.settled),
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
  // Convite da 1ª aula: só para quem ainda não criou a senha (e com o cadastro ativo).
  if (kind === 'acesso') return inviteCandidate(data, enrollment) ? notice : null;
  if (!openTickets(data, enrollment).length) return null;
  // Lembrete e prazo vencido só para quem ainda deve o compromisso mínimo (excedentes sem baixa não são cobrados).
  if (kind === 'cota-prazo' && !owes(data, enrollment)) return null;
  if (kind === 'cota-prazo') return step === 'vencido' ? quotaMessage(data, 'cota-prazo-vencido', enrollment) : quotaMessage(data, 'cota-lembrete', enrollment, { quando: whenLabel(Number(step) || 0) });
  const plan = enrollment.quotaPlan;
  if (!plan) return notice;
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const event = data.events.find(item => item.id === group?.rules.eventId);
  return withNote(quotaMessage(data, 'cota-entregue', enrollment, { quantidade: plan.quantity, valor: money(plan.price) }), event?.whatsappNote);
}

// Telefone do aviso: o da matrícula (sempre o atual do cadastro), senão o guardado no aviso, senão o da conta.
export function noticePhone(data: LocalData, notice: Notice) {
  const enrollment = notice.enrollmentId ? data.enrollments.find(item => item.id === notice.enrollmentId) : undefined;
  const order = notice.orderId ? data.orders.find(item => item.id === notice.orderId) : undefined;
  const account = data.accounts.find(item => item.id === (notice.accountId ?? order?.accountId));
  return whatsappNumber(enrollment?.participant.phone) || whatsappNumber(notice.whatsapp?.phone) || whatsappNumber(account?.profile.phone) || whatsappNumber(order?.participants?.[0]?.phone);
}

// Na vez: WhatsApp pendente, e-mail esperando liberação e os avisos de automações/disparos (revalidados na claim).
// Atendimento humano não passa por aqui; dentro da fila, automações e avisos do sistema vêm antes dos disparos.
export function dueWhatsapp(data: Pick<LocalData, 'notices'>, now = Date.now()) {
  return data.notices.filter(notice => {
    const at = Date.parse(notice.at);
    if (notice.status === 'CANCELADA' || !Number.isFinite(at) || at > now || now - at > whatsappWindowMs) return false;
    if (notice.source && notice.status === 'AGENDADA') return true;
    if (notice.email?.status === 'AGENDADA') return true;
    if (notice.whatsapp?.retryAt && Date.parse(notice.whatsapp.retryAt) > now) return false;
    return notice.whatsapp ? notice.whatsapp.status === 'PENDENTE' : notice.status === 'AGENDADA' && automaticWhatsapp(notice);
  }).sort((a, b) => (a.source === 'CAMPANHA' ? 1 : 0) - (b.source === 'CAMPANHA' ? 1 : 0) || Date.parse(a.at) - Date.parse(b.at));
}

// Documentos individuais do aviso (ficha e comprovante de quem recebe; nunca de outra inscrição).
export const platformDocuments = { FICHA: 'Ficha de inscrição (PDF)', COMPROVANTE: 'Comprovante de pagamento (PDF)' } as const;
export function noticeDocuments(data: LocalData, notice: Notice): OfficialDocument[] {
  const enrollment = notice.enrollmentId ? data.enrollments.find(item => item.id === notice.enrollmentId) : undefined;
  const order = data.orders.find(item => item.id === (enrollment?.orderId ?? notice.orderId));
  return (notice.docs ?? []).map(kind => kind === 'FICHA' && enrollment ? enrollmentForm(data, enrollment) : kind === 'COMPROVANTE' && order?.status === 'PAGO' ? purchaseReceipt(data, order, `https://${siteOf(data)}`) : undefined)
    .filter((item): item is OfficialDocument => Boolean(item));
}

// Envio que deixou de valer: registra o motivo em todos os canais ainda abertos.
function cancelNotice(notice: Notice, reason: string) {
  if (notice.source) notice.status = 'CANCELADA';
  if (notice.whatsapp && ['PENDENTE', 'ENVIANDO'].includes(notice.whatsapp.status)) notice.whatsapp = { ...notice.whatsapp, status: 'DISPENSADA', error: reason };
  if (notice.email && ['AGENDADA', 'PENDENTE'].includes(notice.email.status)) notice.email = { ...notice.email, status: 'CANCELADA', error: reason };
  pushHistory(notice, 'CANCELADA', reason);
}
// Automação e disparo parados há mais de 48 h (fora da janela): não saem mais, ficam no histórico como expirados.
export function expireStale(data: LocalData, now = Date.now()) {
  for (const notice of data.notices) {
    if (!notice.source || notice.status !== 'AGENDADA' || now - Date.parse(notice.at) <= whatsappWindowMs) continue;
    if (notice.source === 'CAMPANHA' && data.campaigns?.find(item => item.id === notice.campaignId)?.status === 'PAUSADA') continue;
    cancelNotice(notice, 'Expirou sem envio (mais de 48 h fora do horário, pausado ou sem conexão).');
  }
}

export type WhatsappJob = { key: string; phone: string; text: string; record?: string; documents?: OfficialDocument[]; termLink?: string; origin?: 'AUTOMACAO' | 'CAMPANHA'; author?: string };
export type WhatsappResult = { key: string; ok: true; externalId: string; text: string; phone: string } | { key: string; ok: false; error: string; permanent?: boolean; hold?: boolean };

const sameDay = (value: string | undefined, now: number) => Boolean(value) && new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(value!)) === new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(now));

// Reserva os envios da vez (ENVIANDO) dentro da gravação; o envio em si acontece fora dela. Cada aviso é revalidado
// aqui: termo assinado, pagamento feito, entrega registrada, aula cancelada, disparo pausado... (RN15.01).
// whatsapp: false quando o canal está desconectado (o e-mail e a central seguem; o WhatsApp espera).
export function claimWhatsapp(data: LocalData, limit = 10, now = Date.now(), options: { whatsapp?: boolean; tokens?: Array<{ token: string; hash: string }>; inviteTokens?: Array<{ token: string; hash: string }>; origin?: string } = {}): WhatsappJob[] {
  const jobs: WhatsappJob[] = [];
  const settings = settingsOf(data);
  const inHours = withinHours(data, now);
  let campaignToday = data.notices.filter(item => item.source === 'CAMPANHA' && sameDay(item.whatsapp?.sentAt, now)).length;
  expireStale(data, now);
  let handled = 0;
  for (const notice of dueWhatsapp(data, now)) {
    if (jobs.length >= limit || handled >= limit * 10) break;
    handled += 1;
    const outcome: Outcome | null = notice.source === 'AUTOMACAO' ? (data.commSettings?.pauseAutomations ? { hold: 'Automações pausadas.' } : automationOutcome(data, notice))
      : notice.source === 'CAMPANHA' ? campaignOutcome(data, notice) : builtinHold(data, notice);
    if (outcome && 'hold' in outcome) continue;
    if (outcome && 'cancel' in outcome) { cancelNotice(notice, outcome.cancel); continue; }
    // Horário autorizado: automações, disparos e lembretes agendados esperam; confirmações de pagamento saem na hora.
    if ((notice.source || automaticWhatsapp(notice)) && !inHours) continue;
    if (notice.source === 'CAMPANHA' && notice.whatsapp?.status === 'PENDENTE' && campaignToday >= settings.dailyLimit) continue;
    let message: { title: string; text: string } | null;
    if (outcome && 'message' in outcome) { message = outcome.message; notice.title = message.title.slice(0, 140); notice.text = message.text.slice(0, 4000); }
    else message = whatsappMessage(data, notice);
    if (!message) {
      const reason = 'A pendência foi resolvida antes da hora do envio.';
      if (!notice.whatsapp && !notice.source) notice.whatsapp = { phone: noticePhone(data, notice), status: 'DISPENSADA', attempts: 0, error: reason };
      cancelNotice(notice, reason);
      continue;
    }
    if (notice.email?.status === 'AGENDADA') { const docs = noticeDocuments(data, notice); notice.email = { ...notice.email, status: 'PENDENTE', ...(docs.length ? { documents: docs } : {}) }; pushHistory(notice, 'E-MAIL LIBERADO'); }
    if (notice.source && notice.status === 'AGENDADA') { notice.status = 'REGISTRADA'; pushHistory(notice, 'LIBERADO', 'Revalidado na hora do envio.'); }
    const pending = notice.whatsapp ? notice.whatsapp.status === 'PENDENTE' : notice.status === 'AGENDADA' && automaticWhatsapp(notice);
    if (!pending || options.whatsapp === false) continue;
    const phone = noticePhone(data, notice);
    const base = notice.whatsapp ?? { phone, status: 'PENDENTE' as const, attempts: 0 };
    if (!phone) { notice.whatsapp = { ...base, phone: '', status: 'DISPENSADA', error: 'Sem WhatsApp válido no cadastro.' }; continue; }
    notice.whatsapp = { ...base, phone, status: 'ENVIANDO' };
    if (notice.source === 'CAMPANHA') campaignToday += 1;
    const documents = noticeDocuments(data, notice);
    const record = `*${message.title.trim()}*\n\n${message.text.trim()}`;
    // Link individual do termo: token novo só no texto enviado; o histórico e a central guardam o marcador.
    let text = record;
    if (record.includes(termLinkMarker)) {
      const token = options.tokens?.pop();
      const link = token && notice.enrollmentId ? automaticTermRequest(data, notice.enrollmentId, token, originLabel(data, notice), options.origin) : null;
      text = record.split(termLinkMarker).join(link ?? `${siteOf(data)}/minha-conta`);
    }
    // Convite de acesso: convite novo (o anterior deixa de valer) e o link só no texto enviado.
    if (record.includes(accessLinkMarker)) {
      const token = options.inviteTokens?.pop();
      const link = token && notice.enrollmentId ? automaticInvite(data, notice.enrollmentId, token, options.origin) : null;
      text = text.split(accessLinkMarker).join(link ?? `${siteOf(data)}/recuperar-senha`);
    }
    jobs.push({ key: notice.key, phone, text, ...(text !== record ? { record } : {}), ...(documents.length ? { documents } : {}),
      ...(outcome && 'message' in outcome && outcome.termLink && notice.enrollmentId ? { termLink: notice.enrollmentId } : {}),
      ...(notice.source ? { origin: notice.source === 'CAMPANHA' ? 'CAMPANHA' as const : 'AUTOMACAO' as const, author: originLabel(data, notice) } : {}) });
  }
  refreshCampaigns(data, now);
  return jobs;
}
export const clockLabel = brasiliaClock;

// Resultado dos envios: ENVIADA (e a mensagem entra na conversa da central), ou nova tentativa até 3 vezes.
// hold: aparelho desconectado; volta para a fila sem gastar tentativa.
export function settleWhatsapp(data: LocalData, results: WhatsappResult[], now = new Date()) {
  for (const result of results) {
    const notice = data.notices.find(item => item.key === result.key);
    if (notice?.whatsapp?.status !== 'ENVIANDO') continue;
    if (!result.ok && result.hold) { notice.whatsapp = { ...notice.whatsapp, status: 'PENDENTE', error: result.error }; continue; }
    const attempts = notice.whatsapp.attempts + 1;
    if (result.ok) {
      const { error, retryAt, ...delivery } = notice.whatsapp;
      void error; void retryAt;
      notice.whatsapp = { ...delivery, status: 'ENVIADA', attempts, sentAt: now.toISOString(), externalId: result.externalId };
      pushHistory(notice, 'ENVIADA', 'O WhatsApp aceitou a mensagem (entrega depende da confirmação do aparelho).', now.toISOString());
      receiveInbound(data, { channel: 'WHATSAPP', externalId: result.externalId, at: now.toISOString(), fromMe: true, automatic: true, text: result.text, phone: result.phone,
        origin: notice.source === 'CAMPANHA' ? 'CAMPANHA' : 'AUTOMACAO', author: notice.source ? originLabel(data, notice) : undefined, noticeKey: notice.key });
    } else {
      const max = Math.max(1, Math.min(5, data.commSettings?.maxAttempts ?? whatsappMaxAttempts));
      notice.whatsapp = { ...notice.whatsapp, attempts, status: result.permanent || attempts >= max ? 'FALHOU' : 'PENDENTE', error: result.error };
      // Nova tentativa com intervalo progressivo (2, 4, 8... minutos) para não insistir num erro passageiro.
      if (notice.whatsapp.status === 'PENDENTE') notice.whatsapp.retryAt = new Date(now.getTime() + 2 ** attempts * 60_000).toISOString();
      pushHistory(notice, notice.whatsapp.status === 'FALHOU' ? 'FALHOU' : 'NOVA TENTATIVA', result.error, now.toISOString());
    }
  }
  refreshCampaigns(data, now.getTime());
}
