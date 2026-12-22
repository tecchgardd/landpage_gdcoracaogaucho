import { codeFor, nowIso } from './accounts';
import { eventAvailability } from './catalog';
import { LocalError } from './mode';
import type { LocalData, LocalEvent, Ticket } from './types';

// Emissão única dos ingressos (cotas, adicionais, cortesias e vendas do site/loja). Cada ingresso recebe:
//   code: código de validação aleatório (o que o QR leva e o check-in confere; nunca o número);
//   number: número sequencial do evento (001, 002 ... 999, 1000 ...), compartilhado entre cotas e avulsos;
//   issuedAt: data da emissão.
// A sequência fica em `event.ticketSeq` e só avança. Número de ingresso devolvido ou cancelado (nunca usado na
// portaria) fica livre: a emissão da plataforma preenche primeiro os números liberados de ingressos da plataforma e
// o bloco em papel pode registrar de novo o mesmo número para outra pessoa. O ingresso fechado guarda o número no
// histórico. No modo servidor toda gravação roda sob a mesma trava consultiva (server/db/state.ts) e o banco tem
// índice único (evento_id, numero) só para quem ocupa o número (o fechado grava numero nulo; server/db/tables.ts),
// então duas emissões simultâneas nunca recebem o mesmo número.
// Ingresso em papel (origin PAPEL): bloco impresso já numerado; a equipe registra o número do papel, que não se repete
// com os da plataforma (a emissão pula os números já ocupados). Na portaria ele entra pelo número digitado.
export type TicketDraft = Omit<Ticket, 'code' | 'eventId' | 'number' | 'issuedAt'>;
export const paperLimit = 300;

export const ticketNumberLabel = (value?: number) => value && value > 0 ? String(value).padStart(3, '0') : '';
// Rótulo para a tela: "Nº 015"; ingressos emitidos antes da numeração mostram o código.
export const ticketLabel = (ticket: Pick<Ticket, 'number' | 'code'>) => ticket.number ? `Nº ${ticketNumberLabel(ticket.number)}` : ticket.code;

export function lastTicketNumber(data: Pick<LocalData, 'tickets' | 'events'>, eventId: number) {
  const event = data.events.find(item => item.id === eventId);
  return data.tickets.reduce((max, ticket) => ticket.eventId === eventId && ticket.number && ticket.number > max ? ticket.number : max, event?.ticketSeq ?? 0);
}

// Ingresso devolvido ou cancelado sem uso na portaria não ocupa mais o número (fica só no histórico dele).
export const holdsNumber = (ticket: Pick<Ticket, 'finance' | 'access'>) => ticket.finance !== 'CANCELADO' || ticket.access === 'UTILIZADO';
// Números ocupados no evento: ingressos válidos, pagos ou em aberto, e os já usados na portaria.
export const usedNumbers = (data: Pick<LocalData, 'tickets'>, eventId: number) => new Set(data.tickets.filter(ticket => ticket.eventId === eventId && ticket.number && holdsNumber(ticket)).map(ticket => ticket.number!));
// Números liberados por ingressos da plataforma devolvidos ou cancelados, do menor para o maior. Os do papel ficam
// para o bloco impresso (o papel devolvido volta para outra pessoa com o mesmo número).
const releasedNumbers = (data: Pick<LocalData, 'tickets'>, eventId: number, used: Set<number>) => [...new Set(data.tickets
  .filter(ticket => ticket.eventId === eventId && ticket.number && ticket.origin !== 'PAPEL' && !holdsNumber(ticket) && !used.has(ticket.number))
  .map(ticket => ticket.number!))].sort((a, b) => a - b);
// Contador da plataforma: os números do papel não empurram a sequência, só são pulados quando ela chega neles.
const platformSeq = (data: Pick<LocalData, 'tickets'>, event: LocalEvent) => event.ticketSeq ?? data.tickets.reduce((max, ticket) => ticket.eventId === event.id && ticket.origin !== 'PAPEL' && ticket.number && ticket.number > max ? ticket.number : max, 0);

function uniqueCode(codes: Set<string>, prefix: string) {
  let code = codeFor(prefix);
  while (codes.has(code)) code = codeFor(prefix);
  codes.add(code);
  return code;
}

// enforceCapacity: falso só para pedido pago, cuja vaga já foi reservada na criação do pedido (pagamento tardio
// não pode ser recusado depois do dinheiro recebido).
export function emitTickets(data: LocalData, event: LocalEvent, drafts: TicketDraft[], options: { prefix: string; enforceCapacity?: boolean }): Ticket[] {
  if (!drafts.length) return [];
  if (options.enforceCapacity !== false) {
    const free = eventAvailability(data, event);
    if (free < drafts.length) throw new LocalError(free ? `O evento tem só ${free} ingresso(s) livre(s) da capacidade de ${event.capacity}.` : `Os ${event.capacity} ingressos do evento já foram emitidos ou reservados.`, 409, 'INGRESSOS_ESGOTADOS');
  }
  const codes = new Set(data.tickets.map(ticket => ticket.code)), used = usedNumbers(data, event.id);
  // O número de um papel devolvido fica para o bloco impresso: a plataforma não usa ele.
  for (const ticket of data.tickets) if (ticket.eventId === event.id && ticket.origin === 'PAPEL' && ticket.number) used.add(ticket.number);
  const released = releasedNumbers(data, event.id, used);
  let next = platformSeq(data, event);
  const issuedAt = nowIso();
  const tickets = drafts.map(draft => {
    let number = released.shift();
    if (number === undefined) { do next += 1; while (used.has(next)); number = next; }
    used.add(number);
    return { ...draft, code: uniqueCode(codes, options.prefix), eventId: event.id, number, issuedAt };
  });
  data.tickets.push(...tickets);
  event.ticketSeq = Math.max(next, event.ticketSeq ?? 0);
  return tickets;
}

export const repeat = (count: number, draft: TicketDraft): TicketDraft[] => Array.from({ length: count }, () => ({ ...draft }));

// "011-020, 25, 30 a 32" → [11..20, 25, 30, 31, 32]. Recusa texto inválido, faixa invertida e número repetido.
export function parseTicketNumbers(input: string) {
  const numbers: number[] = [];
  const normalized = String(input ?? '').replace(/\s*(?:-|–|\ba\b|até)\s*/gi, '-');
  for (const part of normalized.split(/[,;\s]+/).filter(Boolean)) {
    const match = /^(\d{1,5})(?:-(\d{1,5}))?$/.exec(part);
    if (!match) throw new LocalError(`Não entendi "${part}". Use números e faixas, como 011-020, 025.`);
    const from = Number(match[1]), to = Number(match[2] ?? match[1]);
    if (from < 1 || to < from) throw new LocalError(`Faixa inválida: ${part}.`);
    if (numbers.length + to - from + 1 > paperLimit) throw new LocalError(`Registre no máximo ${paperLimit} ingressos por vez.`);
    for (let value = from; value <= to; value += 1) numbers.push(value);
  }
  if (!numbers.length) throw new LocalError('Informe os números dos ingressos em papel.');
  const repeated = numbers.filter((value, index) => numbers.indexOf(value) !== index);
  if (repeated.length) throw new LocalError(`Número informado duas vezes: ${[...new Set(repeated)].map(ticketNumberLabel).join(', ')}.`);
  return numbers.sort((a, b) => a - b);
}

// Faixas para exibir: [11..20, 25] → "011–020, 025".
export function numberRanges(numbers: number[]) {
  const sorted = [...new Set(numbers)].sort((a, b) => a - b), parts: string[] = [];
  for (let index = 0; index < sorted.length;) {
    let end = index;
    while (sorted[end + 1] === sorted[end] + 1) end += 1;
    parts.push(end > index ? `${ticketNumberLabel(sorted[index])}–${ticketNumberLabel(sorted[end])}` : ticketNumberLabel(sorted[index]));
    index = end + 1;
  }
  return parts.join(', ');
}

// Registra ingressos em papel com os números impressos. Cada número é ocupado por um ingresso válido por vez no evento
// (o de um ingresso devolvido ou cancelado pode ser registrado de novo) e cabe na capacidade.
export function emitPaperTickets(data: LocalData, event: LocalEvent, numbers: number[], draft: TicketDraft): Ticket[] {
  const over = numbers.filter(value => value > event.capacity);
  if (over.length) throw new LocalError(`A capacidade do baile vai até o nº ${ticketNumberLabel(event.capacity)}: ${numberRanges(over)} fica(m) de fora. Ajuste a capacidade no cadastro do evento.`);
  const taken = data.tickets.filter(ticket => ticket.eventId === event.id && ticket.number && holdsNumber(ticket) && numbers.includes(ticket.number));
  if (taken.length) throw new LocalError(`Número já registrado neste baile: ${numberRanges(taken.map(ticket => ticket.number!))}.`, 409, 'NUMERO_OCUPADO');
  const free = eventAvailability(data, event);
  if (free < numbers.length) throw new LocalError(`O baile tem só ${free} ingresso(s) livre(s) da capacidade de ${event.capacity}.`, 409, 'INGRESSOS_ESGOTADOS');
  const codes = new Set(data.tickets.map(ticket => ticket.code)), issuedAt = nowIso();
  const tickets = numbers.map(number => ({ ...draft, code: uniqueCode(codes, 'PAPEL'), eventId: event.id, number, issuedAt, origin: 'PAPEL' as const }));
  data.tickets.push(...tickets);
  return tickets;
}

// Emite um ingresso novo com um número já conhecido (transferência: o número sai de um ingresso fechado e vai para
// outra pessoa). Código novo, mesma origem (papel ou plataforma). Não mexe na capacidade: quem chama fecha o anterior.
export function reissueTicket(data: LocalData, event: LocalEvent, number: number, draft: TicketDraft & { origin?: Ticket['origin'] }): Ticket {
  if (data.tickets.some(ticket => ticket.eventId === event.id && ticket.number === number && holdsNumber(ticket))) throw new LocalError(`O nº ${ticketNumberLabel(number)} ainda está com outro ingresso válido.`, 409, 'NUMERO_OCUPADO');
  const codes = new Set(data.tickets.map(ticket => ticket.code));
  const ticket: Ticket = { ...draft, code: uniqueCode(codes, draft.origin === 'PAPEL' ? 'PAPEL' : 'TRANSF'), eventId: event.id, number, issuedAt: nowIso() };
  data.tickets.push(ticket);
  return ticket;
}

// Ingressos emitidos antes da numeração recebem os menores números livres, na ordem de emissão. O código continua
// o mesmo (o QR já enviado segue valendo). Só numera quem não tem número; repetir não muda nada.
export function numberLegacyTickets(data: LocalData, eventId: number) {
  const event = data.events.find(item => item.id === eventId);
  if (!event) throw new LocalError('Evento não encontrado.', 404);
  const used = usedNumbers(data, eventId), legacy = data.tickets.filter(ticket => ticket.eventId === eventId && !ticket.number);
  let next = 0;
  for (const ticket of legacy) { do next += 1; while (used.has(next)); ticket.number = next; used.add(next); }
  if (legacy.length) event.ticketSeq = Math.max(platformSeq(data, event), next);
  return legacy.map(ticket => ticket.number!);
}

// Diagnóstico (só leitura): números repetidos no mesmo evento, códigos repetidos e ingressos anteriores à numeração.
// Não corrige nada: renumerar ingressos já entregues depende de decisão da equipe.
export function ticketDiagnosis(data: Pick<LocalData, 'tickets' | 'events'>) {
  const byCode = new Map<string, number>(), byNumber = new Map<string, string[]>();
  for (const ticket of data.tickets) {
    byCode.set(ticket.code, (byCode.get(ticket.code) ?? 0) + 1);
    if (ticket.number && holdsNumber(ticket)) { const key = `${ticket.eventId}:${ticket.number}`; byNumber.set(key, [...(byNumber.get(key) ?? []), ticket.code]); }
  }
  return {
    total: data.tickets.length,
    duplicatedCodes: [...byCode].filter(([, count]) => count > 1).map(([code]) => code),
    duplicatedNumbers: [...byNumber].filter(([, codes]) => codes.length > 1).map(([key, codes]) => ({ eventId: Number(key.split(':')[0]), number: Number(key.split(':')[1]), codes })),
    withoutNumber: data.events.map(event => ({ eventId: event.id, title: event.title, count: data.tickets.filter(ticket => ticket.eventId === event.id && !ticket.number).length })).filter(item => item.count > 0),
    overCapacity: data.events.filter(event => data.tickets.filter(ticket => ticket.eventId === event.id && (ticket.finance !== 'CANCELADO' || ticket.access === 'UTILIZADO')).length > event.capacity).map(event => event.id)
  };
}
