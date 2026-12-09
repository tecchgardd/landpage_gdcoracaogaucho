import { onlyDigits } from '../../utils/validators';
import { ticketNumberLabel } from './tickets';
import type { Account, Enrollment, LocalData, Student, Ticket } from './types';

// Busca única do painel (alunos, clientes, inscrições, ingressos e cotas). Sem acento e sem diferença de maiúsculas;
// cada palavra digitada precisa aparecer em algum campo, em qualquer ordem ("maria silva" acha "Maria da Silva").
// Palavra numérica (CPF com ou sem pontos, telefone, nº do ingresso) também compara só os dígitos, a partir de 3.
export const plainText = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const numeric = /^[\d.\-()/+\s]+$/;

export function matchesQuery(query: string, texts: Array<string | number | undefined | null>, numbers: Array<string | undefined | null> = []) {
  const words = plainText(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = plainText(texts.filter(item => item !== undefined && item !== null && item !== '').join(' '));
  const digits = numbers.map(item => onlyDigits(item ?? '')).filter(Boolean);
  // Busca só com números ("(48) 99999-1234", "529.982.247-25"): vale a sequência inteira de dígitos.
  const whole = onlyDigits(query);
  if (numeric.test(query) && whole.length >= 3 && digits.some(item => item.includes(whole))) return true;
  return words.every(word => {
    if (haystack.includes(word)) return true;
    const value = onlyDigits(word);
    return numeric.test(word) && value.length >= 3 && digits.some(item => item.includes(value));
  });
}
export const queryReady = (query: string) => plainText(query).replace(/\s+/g, '').length >= 2;

export const personMatches = (query: string, person: { name?: string; email?: string; cpf?: string; phone?: string; username?: string; code?: string }) =>
  matchesQuery(query, [person.name, person.email?.endsWith('.invalid') ? '' : person.email, person.username, person.code], [person.cpf, person.phone]);
export const accountMatches = (query: string, account: Account) =>
  personMatches(query, { name: account.profile.name, email: account.profile.email, cpf: account.profile.cpf, phone: account.profile.phone, username: account.username });
export const studentMatches = (query: string, student: Student) => personMatches(query, student);
export const enrollmentMatches = (query: string, enrollment: Enrollment) =>
  personMatches(query, { ...enrollment.participant, code: enrollment.qr });

// Ingresso: número (015 ou 15), código de validação, portador e CPF, aluno responsável pela cota e evento.
export function ticketMatches(query: string, data: Pick<LocalData, 'enrollments' | 'events'>, ticket: Ticket) {
  const owner = ticket.enrollmentId ? data.enrollments.find(item => item.id === ticket.enrollmentId) : undefined;
  const event = data.events.find(item => item.id === ticket.eventId);
  const number = ticketNumberLabel(ticket.number);
  return matchesQuery(query, [number, number && `nº${number}`, ticket.code, ticket.holder, owner?.participant.name, event?.title, ticket.orderId && `#${ticket.orderId}`],
    [ticket.holderCpf, owner?.participant.cpf, owner?.participant.phone]);
}
