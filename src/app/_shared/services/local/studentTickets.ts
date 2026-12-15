import type { Enrollment, Group, LocalData } from './types';
import { ticketNumberLabel } from './tickets';
import { ticketValues } from './documents';
import type { AccountEntitlements } from '../account/entitlements';

export const studentTicketsEnabled = (group: Group) => group.rules.studentTicketsEnabled === true;

export function studentQuotaEnrollments(data: LocalData, accountId = data.session) {
  return data.enrollments.filter(enrollment => Boolean(accountId) && enrollment.accountId === accountId && enrollment.status === 'ATIVA' &&
    data.groups.some(group => group.id === enrollment.groupId && studentTicketsEnabled(group)));
}

export function accountEntitlementsFromState(data: LocalData, accountId: string): AccountEntitlements {
  return {
    tickets: studentQuotaEnrollments(data, accountId).length > 0 || data.tickets.some(ticket => !ticket.enrollmentId && ticket.accountId === accountId && ticket.finance === 'PAGO'),
    onlineCourses: data.onlineAccess.some(access => access.accountId === accountId),
    enrollments: data.enrollments.some(enrollment => enrollment.accountId === accountId && enrollment.status === 'ATIVA')
  };
}

export function quotaSummary(data: LocalData, enrollment: Enrollment, group: Group) {
  const tickets = data.tickets.filter(ticket => ticket.enrollmentId === enrollment.id);
  const sales = tickets.filter(ticket => ticket.kind !== 'CORTESIA' && ticket.finance !== 'CANCELADO');
  const paid = sales.filter(ticket => ticket.finance === 'PAGO');
  const pending = sales.filter(ticket => ticket.finance !== 'PAGO');
  const commitment = enrollment.commitment ?? group.rules.quotaSize;
  return { tickets, paid, pending, commitment, remaining: Math.max(0, commitment - paid.length), balance: pending.reduce((sum, ticket) => sum + ticket.price, 0) };
}

// GET /api/me/tickets: montado no servidor com os dados de quem está logado. O QR e os dados do ingresso em PDF
// (documento) só acompanham ingresso pago e válido.
const ticketLabel = (ticket: LocalData['tickets'][number]) => ticket.access === 'UTILIZADO' ? 'Utilizado' : ticket.closed?.as === 'DEVOLVIDO' ? 'Devolvido' : ticket.access === 'INVALIDO' || ticket.finance === 'CANCELADO' ? 'Cancelado'
  : ticket.finance === 'PAGO' ? (ticket.kind === 'CORTESIA' ? 'Cortesia · válido' : 'Pago · válido para entrada') : ticket.finance === 'RESERVADO' ? 'Baixa em análise' : 'Aguardando baixa';
export function ticketsOf(data: LocalData, accountId: string) {
  const place = (eventId: number) => { const event = data.events.find(item => item.id === eventId); return { nome: event?.title, local: event?.place, cidade: event?.city, data: event?.date }; };
  const valid = (ticket: LocalData['tickets'][number]) => ticket.finance === 'PAGO' && ticket.access !== 'INVALIDO';
  const purchased = data.tickets.filter(ticket => !ticket.enrollmentId && ticket.accountId === accountId && ticket.finance === 'PAGO').map(ticket => ({
    id: ticket.code, numero: ticketNumberLabel(ticket.number), qrcode: ticket.code, holder: ticket.holder, status: ticket.access, statusLabel: ticketLabel(ticket), evento: place(ticket.eventId),
    documento: valid(ticket) ? ticketValues(data, ticket) ?? undefined : undefined
  }));
  const quotas = studentQuotaEnrollments(data, accountId).flatMap(enrollment => {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    if (!group) return [];
    const summary = quotaSummary(data, enrollment, group);
    return [{
      enrollmentId: enrollment.id, turma: group.title, aluno: enrollment.participant.name, issued: Boolean(enrollment.quotaIssued), evento: place(group.rules.eventId),
      commitment: summary.commitment, delivered: summary.tickets.filter(ticket => ticket.finance !== 'CANCELADO').length, paid: summary.paid.length,
      pending: summary.pending.length, remaining: summary.remaining, balance: summary.balance,
      tickets: summary.tickets.map(ticket => ({ id: ticket.code, numero: ticketNumberLabel(ticket.number), kind: ticket.kind ?? 'VENDA', price: ticket.price, finance: ticket.finance, status: ticket.access, statusLabel: ticketLabel(ticket), holder: ticket.holder, qrcode: valid(ticket) ? ticket.code : undefined,
        documento: valid(ticket) ? ticketValues(data, ticket, ticket.holder || enrollment.participant.name) ?? undefined : undefined }))
    }];
  });
  return { data: purchased, quotas };
}
