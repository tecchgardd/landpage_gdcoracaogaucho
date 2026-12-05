import type { LocalData, Group, LocalEvent, LocalOrder } from './types';
import { poster, trialProduct } from './seed';

export const moneyTotal = (value: number) => Math.round(value * 100) / 100;
export const orderStatus = (order: LocalOrder) => order.status === 'PENDENTE' && Date.parse(order.expiresAt) <= Date.now() ? 'EXPIRADO' : order.status;
const reserved = (order: LocalOrder) => ['PENDENTE', 'PAGO'].includes(orderStatus(order));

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

export function publicLocalEvents(data: LocalData) {
  return [
    ...data.events.filter(item => item.status === 'PUBLICADO').map(item => {
      const available = eventAvailability(data, item);
      return { ...item, status: 'ATIVO', type: item.type ?? 'BAILE', image: item.image ?? poster, available, soldOut: available === 0, ticketAvailable: available > 0 };
    }),
    ...data.groups.filter(item => item.status === 'PUBLICADO').map(item => {
      const available = groupAvailability(data, item);
      return { ...item, status: 'ATIVO', type: 'CURSO', image: item.image ?? poster, startsAt: item.lessons[0]?.date, lessons: item.lessons.length,
        signupHref: `/inscricao?turma=${item.id}`, ticketAvailable: available > 0, available, soldOut: available === 0 };
    })
  ];
}
