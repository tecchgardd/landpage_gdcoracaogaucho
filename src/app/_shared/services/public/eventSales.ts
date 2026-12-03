import { localDataMode } from '@/app/_shared/services/local/mode';
import type { PublicEvent } from './types';

export const eventTimeZone = localDataMode ? 'America/Sao_Paulo' : 'UTC';

export function eventSaleState(event: PublicEvent) {
  if (event.soldOut || (event.available != null && event.available <= 0)) return 'sold-out';
  if (event.status !== 'ATIVO' || event.ticketAvailable === false ||
    (event.type !== 'CURSO' && event.salesEndAt && Date.parse(event.salesEndAt) <= Date.now())) {
    return 'closed';
  }
  return 'open';
}
