import { commitmentOf } from '@/app/_shared/services/local/adminPeople';
import { enrollmentMatches, ticketMatches } from '@/app/_shared/services/local/search';
import type { Group, LocalData, QuotaRequest, Ticket } from '@/app/_shared/services/local/types';

export const quotaFilters = {
  SEM_COTA: 'Ingressos não entregues',
  EM_ABERTO: 'Com ingressos a pagar',
  EM_ANALISE: 'Aguardando confirmação',
  SOLICITACAO: 'Com solicitação de baixa',
  VENCIDA: 'Prazo vencido',
  SEM_RECIBO: 'Recibo pendente',
  CUMPRIDA: 'Compromisso cumprido',
};
export type QuotaFilter = '' | keyof typeof quotaFilters;

export function quotaRows(data: LocalData, group: Group, now = Date.now()) {
  const byStudent = new Map<string, Ticket[]>();
  for (const ticket of data.tickets) {
    if (!ticket.enrollmentId) continue;
    const history = byStudent.get(ticket.enrollmentId) ?? [];
    history.push(ticket);
    byStudent.set(ticket.enrollmentId, history);
  }
  return data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA')
    .sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'))
    .map(enrollment => {
      const history = byStudent.get(enrollment.id) ?? [];
      const valid = history.filter(item => item.finance !== 'CANCELADO');
      const receipts = new Set(enrollment.ticketReceipts?.flatMap(item => item.codes));
      const unsigned = valid.filter(item => !receipts.has(item.code)).length;
      const tickets = valid.filter(item => item.kind !== 'CORTESIA');
      const paid = tickets.filter(item => item.finance === 'PAGO').length;
      const open = tickets.filter(item => item.finance === 'ABERTO').length;
      const reserved = tickets.filter(item => item.finance === 'RESERVADO').length;
      const commitment = commitmentOf(group, enrollment);
      const requests = data.quotaRequests.filter(item => item.enrollmentId === enrollment.id && openRequestStatuses.includes(item.status));
      // Meta atingida, saldo em aberto e baixa em análise podem coexistir.
      const matches = {
        SEM_COTA: !enrollment.quotaIssued,
        EM_ABERTO: open > 0,
        EM_ANALISE: reserved > 0,
        SOLICITACAO: requests.length > 0,
        VENCIDA: open > 0 && Boolean(enrollment.quotaPlan && Date.parse(enrollment.quotaPlan.dueAt) < now),
        SEM_RECIBO: unsigned > 0,
        CUMPRIDA: enrollment.quotaIssued && commitment > 0 && paid >= commitment,
      };
      return { enrollment, history, tickets, paid, open, reserved, unsigned, matches, commitment, requests, delivered: tickets.length, courtesies: valid.length - tickets.length };
    });
}

export function filterQuotaRows(data: LocalData, rows: ReturnType<typeof quotaRows>, query: string, filter: QuotaFilter) {
  const term = query.trim();
  const number = /^(?:#|n[º°o]?)\s*(\d+)$/i.exec(term);
  return rows.filter(row => {
    if (filter && !row.matches[filter]) return false;
    if (number) return row.history.some(ticket => ticket.number === Number(number[1]));
    return !term || enrollmentMatches(term, row.enrollment) || row.history.some(ticket => ticketMatches(term, data, ticket));
  });
}

// Glossário único dos ingressos (painel, ficha do aluno e Minha Conta). Os nomes internos (cotas/*, ABERTO,
// RESERVADO, LINK_ENVIADO) não aparecem na tela.
export const quotaGlossary = {
  ENTREGUE: 'Entregue',
  ABERTO: 'A pagar',
  RESERVADO: 'Aguardando confirmação',
  PAGO: 'Pago',
  DEVOLVIDO: 'Devolvido',
  CANCELADO: 'Cancelado',
  UTILIZADO: 'Usado na entrada',
} as const;
export type QuotaStatusKey = keyof typeof quotaGlossary;

// Situação de um ingresso da turma pelo glossário: devolvido e cancelado vêm do fechamento; usado só na portaria.
export function quotaStatusKey(ticket: Pick<Ticket, 'finance' | 'access' | 'closed'>): QuotaStatusKey {
  if (ticket.access === 'UTILIZADO') return 'UTILIZADO';
  if (ticket.closed?.as === 'DEVOLVIDO') return 'DEVOLVIDO';
  if (ticket.finance === 'CANCELADO' || ticket.access === 'INVALIDO') return 'CANCELADO';
  if (ticket.finance === 'PAGO') return 'PAGO';
  if (ticket.finance === 'RESERVADO') return 'RESERVADO';
  return 'ABERTO';
}
export const quotaStatusLabel = (ticket: Pick<Ticket, 'finance' | 'access' | 'closed'>) => quotaGlossary[quotaStatusKey(ticket)];
export const quotaStatusTone: Record<QuotaStatusKey, 'ok' | 'warn' | 'bad' | 'off'> = { ENTREGUE: 'off', ABERTO: 'warn', RESERVADO: 'warn', PAGO: 'ok', DEVOLVIDO: 'off', CANCELADO: 'bad', UTILIZADO: 'off' };

// Solicitação de baixa: Recebida enquanto a equipe confere; depois Paga, Devolvida ou Expirada.
export const openRequestStatuses: readonly QuotaRequest['status'][] = ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'];
export const quotaRequestLabel = (status: QuotaRequest['status']) => status === 'PAGA' ? 'Paga' : status === 'REJEITADA' ? 'Devolvida' : status === 'EXPIRADA' ? 'Expirada' : 'Recebida';
// Para o aluno: a solicitação fica pendente até a equipe responder (EXPIRADA só aparece no histórico antigo).
export const quotaRequestStudentLabel = (status: QuotaRequest['status']) => openRequestStatuses.includes(status) ? 'Aguardando resposta da equipe' : quotaRequestLabel(status);
// Etapa da conferência, sem expor o nome interno: aprovada = falta só confirmar o pagamento.
export const quotaRequestStep = (status: QuotaRequest['status']) => status === 'LINK_ENVIADO' ? 'aprovada, falta confirmar o pagamento' : status === 'EM_ANALISE' ? 'em conferência' : status === 'NOVA' ? 'nova' : '';

// Há quanto tempo a solicitação espera a equipe ("há 5 h", "há 2 dias"). A solicitação não expira mais.
export function waitingFor(since: string, now: number) {
  const elapsed = now - Date.parse(since);
  if (!Number.isFinite(elapsed) || elapsed < 60_000) return 'agora';
  const minutes = Math.floor(elapsed / 60_000), hours = Math.floor(minutes / 60), days = Math.floor(hours / 24);
  return days >= 1 ? `há ${days} ${days === 1 ? 'dia' : 'dias'}` : hours >= 1 ? `há ${hours} h` : `há ${minutes} min`;
}
// Solicitação aguardando há mais de 2 dias ganha destaque na caixa de entrada.
export const waitingLong = (since: string, now: number) => now - Date.parse(since) > 2 * 86_400_000;

const dayOf = (time: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(time));
const shift = (day: string, days: number) => new Date(Date.parse(`${day}T12:00:00-03:00`) + days * 86_400_000).toISOString().slice(0, 10);

// Prazo sugerido para o pagamento: 15 dias, mas nunca depois da véspera do baile (nem antes de hoje).
export function defaultDueDate(eventDate: string | undefined, now: number) {
  const today = dayOf(now);
  const standard = shift(today, 15);
  const eventTime = eventDate ? Date.parse(eventDate) : NaN;
  if (!Number.isFinite(eventTime)) return standard;
  const eve = shift(dayOf(eventTime), -1);
  if (eve < today) return today;
  return eve < standard ? eve : standard;
}
