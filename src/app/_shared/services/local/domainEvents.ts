import type { LocalData } from './types';

// Eventos de domínio: a operação avisa na mesma gravação e as automações (automations.ts) decidem o que agendar.
// Sem dependências, para que qualquer regra possa emitir sem ciclos de importação.
export type EventSubject = { enrollmentId?: string; accountId?: string; orderId?: number };
export type EventContext = { lessonId?: string; lessonNumber?: number; anchor?: string };
type Listener = (data: LocalData, event: string, subject: EventSubject, ctx: EventContext) => void;
const listeners: Listener[] = [];
export const onDomainEvent = (listener: Listener) => { if (!listeners.includes(listener)) listeners.push(listener); };
export function emitDomainEvent(data: LocalData, event: string, subject: EventSubject, ctx: EventContext = {}) {
  for (const listener of listeners) listener(data, event, subject, ctx);
}
