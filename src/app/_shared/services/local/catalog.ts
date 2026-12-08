import type { LocalData, Group, LocalEvent, LocalOrder } from './types';
import { poster, trialProduct } from './seed';

export const moneyTotal = (value: number) => Math.round(value * 100) / 100;
export const orderStatus = (order: LocalOrder) => order.status === 'PENDENTE' && Date.parse(order.expiresAt) <= Date.now() ? 'EXPIRADO' : order.status;
const reserved = (order: LocalOrder) => ['PENDENTE', 'PAGO'].includes(orderStatus(order));

export const defaultSignupLesson = 3;
export const signupLesson = (group: Group) => Math.max(1, Math.min(group.rules?.signupUntilLesson ?? defaultSignupLesson, group.lessons.length || 1));
// Prazo de inscrição: até o fim do dia (horário de Brasília) da aula-limite.
export function signupDeadline(group: Group) {
  const lesson = group.lessons[signupLesson(group) - 1];
  if (!lesson) return null;
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(lesson.date));
  return new Date(`${day}T23:59:59-03:00`);
}
export const signupExpired = (group: Group, now = Date.now()) => { const deadline = signupDeadline(group); return Boolean(deadline && now > deadline.getTime()); };
export const signupOpen = (group: Group) => group.status === 'PUBLICADO' && !group.details?.archived && !signupExpired(group);
export const deadlineLabel = (group: Group) => signupDeadline(group)?.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }) ?? '';

export function groupAvailability(data: LocalData, group: Group) {
  const active = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA').length;
  const pending = data.orders.filter(order => orderStatus(order) === 'PENDENTE' && order.participants && order.items[0]?.eventId === group.id)
    .reduce((total, order) => total + (order.participants?.length ?? 0), 0);
  return Math.max(0, group.capacity - active - pending);
}

export function eventAvailability(data: LocalData, event: LocalEvent) {
  const occupied = data.tickets.filter(ticket => ticket.eventId === event.id && (ticket.finance !== 'CANCELADO' || ticket.access === 'UTILIZADO')).length;
  const pending = data.orders.filter(order => orderStatus(order) === 'PENDENTE')
    .flatMap(order => order.items).filter(item => item.itemType === 'EVENT' && item.eventId === event.id)
    .reduce((total, item) => total + item.quantity, 0);
  return Math.max(0, event.capacity - occupied - pending);
}

export function localProduct(data: LocalData) {
  const base = data.product ?? trialProduct;
  const items = data.orders.filter(reserved).flatMap(order => order.items).filter(item => item.productId === base.id);
  const variants = base.variants.map(variant => ({
    ...variant, available: Math.max(0, variant.available - items.filter(item => item.variantId === variant.id).reduce((sum, item) => sum + item.quantity, 0))
  }));
  return { ...base, variants, available: variants.reduce((sum, variant) => sum + variant.available, 0) };
}

// Vitrine do site e da loja: eventos à venda que ainda não passaram e turmas com inscrição aberta, por data.
export function publicLocalEvents(data: LocalData) {
  const recent = Date.now() - 6 * 3_600_000;
  const when = (item: { date?: string; startsAt?: string }) => Date.parse(item.startsAt ?? item.date ?? '') || Infinity;
  return [
    ...data.events.filter(item => item.status === 'PUBLICADO' && Date.parse(item.date) > recent).map(item => {
      const available = eventAvailability(data, item);
      return { ...item, status: 'ATIVO', type: item.type ?? 'BAILE', image: item.image ?? poster, available, soldOut: available === 0, ticketAvailable: available > 0 };
    }),
    ...data.groups.filter(signupOpen).map(item => {
      const available = groupAvailability(data, item);
      return { ...item, status: 'ATIVO', type: 'CURSO', image: item.image ?? poster, startsAt: item.lessons[0]?.date, lessons: item.lessons.length,
        signupHref: `/inscricao?turma=${item.id}`, ticketAvailable: available > 0, available, soldOut: available === 0 };
    })
  ].sort((a, b) => when(a) - when(b));
}
