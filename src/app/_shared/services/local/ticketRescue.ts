import { nowIso, text } from './accounts';
import { audit } from './audit';
import { command } from './command';
import { closeTickets } from './course';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { ticketRecords, type TicketRecord } from './ticketExport';
import { holdsNumber, reissueTicket, ticketLabel, ticketNumberLabel } from './tickets';
import type { LocalData, Ticket } from './types';
import { findGroup, requireStaff } from './workflow';

// Consulta, resgate e transferência de um ingresso pela tela de Ingressos.
// Resgatar: o ingresso sai de quem está (fica DEVOLVIDO, com o motivo) e o número fica livre para uma nova entrega.
// Transferir: o ingresso sai de quem está e o mesmo número vai direto para outro aluno do baile, com código novo, como
// adicional: a cota de quem recebe continua na entrega individual com assinatura (RN04.04), sem ser marcada como entregue.
// Usado na portaria e baixa em análise não saem; venda pelo site sai pelo estorno do pedido (Financeiro).

// "615", "Nº 615", "nº615" ou o código do QR. Número: todos os ingressos que já tiveram esse número no baile
// (o válido primeiro, depois o histórico); código: o próprio ingresso.
export function lookupTickets(data: LocalData, eventId: number, query: string): TicketRecord[] {
  const typed = String(query ?? '').trim().toUpperCase().replace(/^N[ºO°]?\s*/, '');
  if (!typed) return [];
  const byNumber = /^\d{1,5}$/.test(typed) ? Number(typed) : undefined;
  const wanted = data.tickets.filter(ticket => ticket.eventId === eventId && (byNumber !== undefined ? ticket.number === byNumber : ticket.code === typed));
  if (!wanted.length) return [];
  const codes = new Set(wanted.map(ticket => ticket.code));
  return ticketRecords(data).filter(record => codes.has(record.ticket.code))
    .sort((a, b) => Number(holdsNumber(b.ticket)) - Number(holdsNumber(a.ticket)) || (b.ticket.issuedAt ?? '').localeCompare(a.ticket.issuedAt ?? ''));
}

const ownerName = (data: LocalData, ticket: Ticket) => ticket.enrollmentId ? data.enrollments.find(item => item.id === ticket.enrollmentId)?.participant.name ?? 'aluno' : ticket.holder ?? 'avulso';

// O que impede de resgatar ou transferir (vazio = pode). A tela usa a mesma regra para mostrar os botões.
export function rescueBlock(ticket: Ticket) {
  if (ticket.access === 'UTILIZADO') return 'Já usado na portaria: não pode ser resgatado.';
  if (ticket.finance === 'CANCELADO') return 'Já está devolvido ou cancelado: o número está livre para nova entrega.';
  if (ticket.finance === 'RESERVADO') return 'Tem baixa em análise: conclua ou recuse a solicitação antes.';
  if (ticket.orderId) return 'Venda pelo site: use o estorno do pedido no Financeiro.';
  return '';
}
export const transferBlock = (ticket: Ticket) => rescueBlock(ticket) || (ticket.finance !== 'ABERTO' ? 'Só ingresso em aberto (sem baixa) é transferido. Pago ou cortesia: resgate e entregue de novo.' : '');

function findTicket(data: LocalData, code: string) {
  const ticket = data.tickets.find(item => item.code === String(code ?? '').trim().toUpperCase());
  if (!ticket) throw new LocalError('Ingresso não encontrado.', 404);
  return ticket;
}

// Fecha o ingresso como devolvido. Ingresso de aluno usa a mesma regra da cota (pago vira estorno no financeiro);
// avulso em papel fecha aqui, com o mesmo registro.
function giveBack(data: LocalData, actor: ReturnType<typeof requireStaff>, ticket: Ticket, note: string) {
  if (ticket.enrollmentId) { closeTickets(data, actor, ticket.enrollmentId, [ticket], 'DEVOLVIDO', note); return; }
  const paid = ticket.finance === 'PAGO';
  Object.assign(ticket, { finance: 'CANCELADO', access: 'INVALIDO', closed: { as: 'DEVOLVIDO', at: nowIso(), by: actor, reason: note, ...(paid ? { previous: 'PAGO', ...(ticket.paidAt ? { paidAt: ticket.paidAt } : {}) } : {}) } });
}

function reasonOf(value: unknown) {
  const note = text(value).slice(0, 300);
  if (note.length < 5) throw new LocalError('Informe o motivo (mínimo de 5 caracteres).');
  return note;
}

export const rescueTicket = command('ingressos/resgatar', (code: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const ticket = findTicket(data, code);
  const blocked = rescueBlock(ticket);
  if (blocked) throw new LocalError(blocked, 409);
  const note = reasonOf(reason), owner = ownerName(data, ticket), label = ticketLabel(ticket);
  giveBack(data, actor, ticket, `Resgatado: ${note}`);
  audit(data, actor, 'Ingresso resgatado', ticket.code, { before: `${label} · ${owner}`, after: `${label} disponível para nova entrega`, reason: note });
  return label;
}));

export const transferTicket = command('ingressos/transferir', (code: string, enrollmentId: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const ticket = findTicket(data, code);
  const blocked = transferBlock(ticket);
  if (blocked) throw new LocalError(blocked, 409);
  if (!ticket.number) throw new LocalError('Ingresso sem número: numere os antigos antes de transferir.', 409);
  const target = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!target) throw new LocalError('Escolha um aluno com inscrição ativa.', 404);
  if (target.id === ticket.enrollmentId) throw new LocalError('O ingresso já está com este aluno.', 409);
  const eventId = target.conditions?.eventId ?? findGroup(data, target.groupId).rules.eventId;
  if (eventId !== ticket.eventId) throw new LocalError('O aluno escolhido é de uma turma de outro baile.', 409);
  const event = data.events.find(item => item.id === ticket.eventId);
  if (!event) throw new LocalError('Evento não encontrado.', 404);
  const note = reasonOf(reason), from = ownerName(data, ticket), label = ticketLabel(ticket);
  giveBack(data, actor, ticket, `Transferido: ${note}`);
  const fresh = reissueTicket(data, event, ticket.number, {
    enrollmentId: target.id, price: ticket.price, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'EXTRA',
    ...(ticket.origin ? { origin: ticket.origin } : {}),
    transfer: { from: ticket.code, fromName: from, at: nowIso(), by: String(actor), reason: note }
  });
  audit(data, actor, 'Ingresso transferido', fresh.code, { before: `${label} · ${from}`, after: `${label} · ${target.participant.name}`, reason: note });
  if (ticket.enrollmentId) audit(data, actor, 'Ingresso transferido', ticket.enrollmentId, { after: `${label} transferido para ${target.participant.name}`, reason: note });
  audit(data, actor, 'Ingresso transferido', target.id, { after: `${label} recebido de ${from} (nº ${ticketNumberLabel(ticket.number)})`, reason: note });
  return fresh.code;
}));
