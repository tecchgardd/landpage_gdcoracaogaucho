import { ticketNumberLabel } from './tickets';
import type { Audit, Enrollment, LocalData, Ticket } from './types';

// Relação dos ingressos de um baile, um por linha e na ordem da numeração (auditoria, item 16 do pedido de auditoria).
// Vínculo, recebimento, financeiro e validade ficam em colunas separadas: vínculo sem recibo assinado aparece como
// "Recebimento não comprovado", nunca como entregue. O termo de compromisso não entra: a prova é o recibo da entrega.
// O que não existe nos registros sai como "não registrado"; nada é deduzido nem preenchido retroativamente.
export const NOT_RECORDED = 'não registrado';
export const ticketRelationColumns = [
  'Nº', 'Código (QR/barras)', 'Evento', 'Turma', 'Aluno / titular', 'CPF', 'Inscrição', 'Situação da inscrição', 'Tipo',
  'Vínculo', 'Recebimento', 'Recebido em', 'Assinado por', 'Registrado por (equipe)', 'Financeiro', 'Baixa em', 'Valor',
  'Validade', 'Utilizado em', 'Devolução/cancelamento', 'Origem', 'Última movimentação'
] as const;

const maskCpf = (cpf?: string) => { const d = String(cpf ?? '').replace(/\D/g, ''); return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : ''; };
const when = (iso?: string) => iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const kindLabels: Record<NonNullable<Ticket['kind']>, string> = { COTA: 'Combinado do aluno', EXTRA: 'Adicional', CORTESIA: 'Cortesia (benefício)' };
const linkActions = /Ingressos (entregues ao aluno|adicionais entregues|em papel registrados)|Recebimento de ingressos assinado|Benefício liberado/;
const moveActions = /ingress|cota|baixa|recebimento|benefício/i;

export function ticketRelation(data: LocalData, eventId: number): string[][] {
  const event = data.events.find(item => item.id === eventId);
  const enrollments = new Map(data.enrollments.map(item => [item.id, item]));
  const groups = new Map(data.groups.map(item => [item.id, item]));
  const receipts = new Map<string, { enrollment: Enrollment; receipt: NonNullable<Enrollment['ticketReceipts']>[number] }>();
  for (const enrollment of data.enrollments) for (const receipt of enrollment.ticketReceipts ?? []) for (const code of receipt.codes) receipts.set(code, { enrollment, receipt });
  const paidRequests = new Map(data.quotaRequests.filter(item => item.status === 'PAGA').flatMap(item => item.codes.map(code => [code, item] as const)));
  const reviewRequests = new Set(data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status)).flatMap(item => item.codes));
  const auditBy = new Map<string, Audit[]>();
  for (const entry of data.audit) { const key = entry.target.split('/')[0]; auditBy.set(key, [...(auditBy.get(key) ?? []), entry]); }
  const manualPaid = new Map(data.audit.filter(item => item.action === 'Baixa manual').map(item => [item.target, item]));

  const tickets = data.tickets.filter(item => item.eventId === eventId)
    .sort((a, b) => (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER) || (a.issuedAt ?? '').localeCompare(b.issuedAt ?? '') || a.code.localeCompare(b.code));
  return tickets.map(ticket => {
    const enrollment = ticket.enrollmentId ? enrollments.get(ticket.enrollmentId) : undefined;
    const group = enrollment ? groups.get(enrollment.groupId) : undefined;
    const signed = receipts.get(ticket.code);
    const signedHere = signed && signed.enrollment.id === ticket.enrollmentId ? signed.receipt : undefined;
    const closed = ticket.closed;
    const link = closed ? (closed.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado') : ticket.enrollmentId ? 'Vinculado ao aluno' : ticket.orderId ? 'Venda (pedido)' : ticket.holder ? 'Venda avulsa' : 'Sem vínculo';
    const receipt = !ticket.enrollmentId ? '—' : closed ? (closed.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado') : signedHere ? 'Recebimento assinado'
      : signed ? `Recibo em outra inscrição (${signed.enrollment.participant.name})` : 'Recebimento não comprovado';
    const finance = ticket.finance === 'PAGO' ? (ticket.kind === 'CORTESIA' || ticket.price === 0 ? 'Isento (cortesia)' : 'Pago')
      : ticket.finance === 'RESERVADO' || reviewRequests.has(ticket.code) ? 'Baixa em análise'
      : ticket.finance === 'CANCELADO' ? (closed?.previous === 'PAGO' ? 'Estornado' : 'Cancelado') : 'Sem baixa';
    const paidAt = ticket.finance === 'PAGO' || closed?.previous === 'PAGO' ? ticket.paidAt ?? closed?.paidAt ?? paidRequests.get(ticket.code)?.paidAt ?? manualPaid.get(ticket.code)?.at : undefined;
    const history = [...(auditBy.get(ticket.code) ?? []), ...(ticket.enrollmentId ? (auditBy.get(ticket.enrollmentId) ?? []).filter(item => moveActions.test(item.action)) : [])].sort((a, b) => b.at.localeCompare(a.at));
    const firstLink = ticket.enrollmentId ? (auditBy.get(ticket.enrollmentId) ?? []).filter(item => linkActions.test(item.action)).sort((a, b) => a.at.localeCompare(b.at))[0] : undefined;
    const origin = ticket.origin === 'PAPEL' ? (ticket.enrollmentId ? 'Bloco em papel registrado no aluno' : 'Venda avulsa em papel')
      : ticket.orderId ? `Venda pelo site (pedido ${ticket.orderId})`
      : ticket.kind === 'CORTESIA' ? 'Benefício por vendas'
      : !ticket.enrollmentId ? NOT_RECORDED
      : signedHere ? 'Entrega individual com assinatura'
      : !firstLink ? NOT_RECORDED
      : firstLink.actor === 'sistema' ? 'Entrega automática do sistema (sem assinatura)'
      : `${firstLink.action} sem assinatura${firstLink.by ? ` (${firstLink.by})` : ''}`;
    const last = history[0];
    return [
      ticket.number ? ticketNumberLabel(ticket.number) : NOT_RECORDED, ticket.code, event?.title ?? String(eventId), group?.title ?? '',
      enrollment?.participant.name ?? ticket.holder ?? '', maskCpf(enrollment?.participant.cpf ?? ticket.holderCpf), enrollment?.id ?? '', enrollment ? (enrollment.status === 'ATIVA' ? 'Ativa' : 'Cancelada') : '',
      ticket.kind ? kindLabels[ticket.kind] : ticket.orderId ? 'Venda' : ticket.holder ? 'Avulso' : '',
      link, receipt, signedHere ? when(signedHere.at) : ticket.enrollmentId && !closed ? NOT_RECORDED : '', signedHere?.signer ?? '', signedHere ? String(signedHere.by) : '',
      finance, paidAt ? when(paidAt) : ticket.finance === 'PAGO' ? NOT_RECORDED : '', ticket.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
      ticket.access === 'UTILIZADO' ? 'Utilizado' : ticket.access === 'INVALIDO' || ticket.finance === 'CANCELADO' ? 'Cancelado' : 'Válido', when(ticket.usedAt),
      closed ? `${closed.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado'} em ${when(closed.at)}${closed.reason ? ` · ${closed.reason}` : ''}` : '',
      origin, last ? `${when(last.at)} · ${last.action}${last.by ? ` (${last.by})` : last.actor === 'sistema' ? ' (sistema)' : ''}` : NOT_RECORDED
    ];
  });
}
