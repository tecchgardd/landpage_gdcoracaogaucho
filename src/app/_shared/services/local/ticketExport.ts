import { dealSummary, settlementLabels } from './courseRules';
import { orderStatus } from './catalog';
import { holdsNumber, numberRanges, ticketNumberLabel } from './tickets';
import { currentAcceptance } from './workflow';
import type { Audit, Enrollment, Group, LocalData, LocalEvent, Ticket, TicketReceipt } from './types';

// Exportação dos ingressos (Ingressos e Auditoria de vínculos). A origem são os próprios ingressos (data.tickets):
// recibos, baixas, solicitações e auditoria só complementam. Nada é gravado, corrigido ou deduzido: o que não existe
// nos registros sai "Não registrado", e os números são só os emitidos (nunca preenchidos a partir de faixas).
// Recorte por evento, turma, aluno, intervalo ou seleção; filtros explícitos, todos "todas as situações" por padrão.
// A turma usa o vínculo com a inscrição (qualquer evento), como a tela; o evento usa o evento gravado no ingresso.
export const NR = 'Não registrado';
export type ExportFormat = 'CONSOLIDADO' | 'DETALHADO' | 'DIVERGENCIAS' | 'HISTORICO';
export type ExportScope = { kind: 'EVENTO' | 'TURMA' | 'ALUNO' | 'INTERVALO' | 'SELECAO'; eventId?: number; groupId?: number; enrollmentId?: string; from?: number; to?: number; selection?: string };
export type LinkState = 'VINCULADO' | 'VENDA' | 'AVULSO' | 'SEM_VINCULO' | 'DEVOLVIDO' | 'CANCELADO';
export type DeliveryState = 'ASSINADO' | 'SEM_RECIBO' | 'RECIBO_OUTRA' | 'DEVOLVIDO' | 'CANCELADO' | 'NAO_SE_APLICA';
export type FinanceState = 'PAGO' | 'ISENTO' | 'ABERTO' | 'ANALISE' | 'CANCELADO' | 'ESTORNADO';
export type Category = 'COMPROMISSO' | 'ADICIONAL' | 'BENEFICIO' | 'VENDA' | 'AVULSO';
export type ExportFilters = { link?: LinkState[]; delivery?: (DeliveryState | 'AGUARDANDO')[]; finance?: FinanceState[]; receipt?: 'ASSINADO' | 'SEM'; category?: Category[]; access?: ('VALIDO' | 'UTILIZADO' | 'INVALIDO')[]; divergence?: 'COM' | 'SEM' };

export const linkLabels: Record<LinkState, string> = { VINCULADO: 'Vinculado ao aluno', VENDA: 'Venda pelo site', AVULSO: 'Venda avulsa', SEM_VINCULO: 'Sem vínculo', DEVOLVIDO: 'Devolvido', CANCELADO: 'Cancelado' };
export const deliveryLabels: Record<DeliveryState | 'AGUARDANDO', string> = { ASSINADO: 'Entregue com recibo assinado', SEM_RECIBO: 'Vinculado sem recibo assinado', RECIBO_OUTRA: 'Recibo em outra inscrição', DEVOLVIDO: 'Devolvido', CANCELADO: 'Cancelado', NAO_SE_APLICA: 'Não se aplica (venda)', AGUARDANDO: 'Aguardando entrega (aluno sem ingressos)' };
export const financeLabels: Record<FinanceState, string> = { PAGO: 'Pago', ISENTO: 'Isento (benefício)', ABERTO: 'Em aberto', ANALISE: 'Em análise', CANCELADO: 'Cancelado', ESTORNADO: 'Estornado' };
export const categoryLabels: Record<Category, string> = { COMPROMISSO: 'Compromisso do aluno', ADICIONAL: 'Adicional do aluno', BENEFICIO: 'Benefício (cortesia)', VENDA: 'Venda pelo site', AVULSO: 'Avulso' };
export const accessLabels = { VALIDO: 'Válido (não utilizado)', UTILIZADO: 'Utilizado na portaria', INVALIDO: 'Inválido' } as const;
export const formatLabels: Record<ExportFormat, string> = { CONSOLIDADO: 'Consolidado por aluno', DETALHADO: 'Detalhado por ingresso', DIVERGENCIAS: 'Somente divergências', HISTORICO: 'Histórico de movimentações' };

export type TicketRecord = {
  ticket: Ticket; event?: LocalEvent; enrollment?: Enrollment; group?: Group; category: Category; link: LinkState; delivery: DeliveryState; finance: FinanceState;
  access: keyof typeof accessLabels; receipt?: TicketReceipt; receiptOther?: Enrollment; deliveredBy?: string; paidAt?: string; paidBy?: string; origin: string; history: Audit[]; divergences: string[];
};

const zone = 'America/Sao_Paulo';
export const dateTime = (iso?: string) => iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleString('pt-BR', { timeZone: zone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).replace(',', '') : '';
export const dateOnly = (iso?: string) => iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleDateString('pt-BR', { timeZone: zone }) : '';
const formatCpf = (value?: string, mask = false) => { const d = String(value ?? '').replace(/\D/g, ''); return d.length !== 11 ? d : mask ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4'); };
const formatPhone = (value?: string) => { const d = String(value ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : d; };
const byNumber = (a: Ticket, b: Ticket) => (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER) || (a.issuedAt ?? '').localeCompare(b.issuedAt ?? '') || a.code.localeCompare(b.code);
const list = (tickets: Ticket[]) => tickets.filter(item => item.number).sort(byNumber).map(item => ticketNumberLabel(item.number)).join(', ');
const moveActions = /ingress|cota|baixa|recebimento|benefício|compromisso|portaria|check-in/i;
const linkActions = /Ingressos (entregues ao aluno|adicionais entregues|em papel registrados)|Benefício liberado/;
const enrollmentEvent = (enrollment?: Enrollment, group?: Group) => enrollment?.conditions?.eventId ?? group?.rules.eventId;

// Um registro por ingresso, com as mesmas regras do combinado (dealSummary) e da auditoria de vínculos.
export function ticketRecords(data: LocalData): TicketRecord[] {
  const events = new Map(data.events.map(item => [item.id, item]));
  const enrollments = new Map(data.enrollments.map(item => [item.id, item]));
  const groups = new Map(data.groups.map(item => [item.id, item]));
  const orders = new Map(data.orders.map(item => [item.id, item]));
  const receipts = new Map<string, { enrollment: Enrollment; receipt: TicketReceipt }>();
  for (const enrollment of data.enrollments) for (const receipt of enrollment.ticketReceipts ?? []) for (const code of receipt.codes) receipts.set(code, { enrollment, receipt });
  const paidRequests = new Map(data.quotaRequests.filter(item => item.status === 'PAGA').flatMap(item => item.codes.map(code => [code, item] as const)));
  const reviewRequests = new Set(data.quotaRequests.filter(item => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status)).flatMap(item => item.codes));
  const auditBy = new Map<string, Audit[]>();
  for (const entry of data.audit) { const key = entry.target.split('/')[0]; auditBy.set(key, [...(auditBy.get(key) ?? []), entry]); }
  const manualPaid = new Map(data.audit.filter(item => /^Baixa/.test(item.action)).map(item => [item.target, item]));
  const numbers = new Map<string, number>(), codes = new Map<string, number>();
  for (const ticket of data.tickets) { codes.set(ticket.code, (codes.get(ticket.code) ?? 0) + 1); if (ticket.number && holdsNumber(ticket)) numbers.set(`${ticket.eventId}:${ticket.number}`, (numbers.get(`${ticket.eventId}:${ticket.number}`) ?? 0) + 1); }

  return data.tickets.map(ticket => {
    const enrollment = ticket.enrollmentId ? enrollments.get(ticket.enrollmentId) : undefined;
    const group = enrollment ? groups.get(enrollment.groupId) : undefined;
    const closed = ticket.closed;
    const category: Category = ticket.kind === 'COTA' ? 'COMPROMISSO' : ticket.kind === 'EXTRA' ? 'ADICIONAL' : ticket.kind === 'CORTESIA' ? 'BENEFICIO' : ticket.orderId ? 'VENDA' : 'AVULSO';
    const link: LinkState = closed ? (closed.as === 'DEVOLVIDO' ? 'DEVOLVIDO' : 'CANCELADO') : ticket.enrollmentId ? 'VINCULADO' : ticket.orderId ? 'VENDA' : ticket.holder ? 'AVULSO' : 'SEM_VINCULO';
    const signed = receipts.get(ticket.code);
    const receipt = signed && signed.enrollment.id === ticket.enrollmentId ? signed.receipt : undefined;
    const delivery: DeliveryState = !ticket.enrollmentId ? 'NAO_SE_APLICA' : closed ? (closed.as === 'DEVOLVIDO' ? 'DEVOLVIDO' : 'CANCELADO') : receipt ? 'ASSINADO' : signed ? 'RECIBO_OUTRA' : 'SEM_RECIBO';
    const finance: FinanceState = ticket.finance === 'PAGO' ? (ticket.kind === 'CORTESIA' || ticket.price === 0 ? 'ISENTO' : 'PAGO')
      : ticket.finance === 'CANCELADO' ? (closed?.previous === 'PAGO' ? 'ESTORNADO' : 'CANCELADO')
      : ticket.finance === 'RESERVADO' || reviewRequests.has(ticket.code) ? 'ANALISE' : 'ABERTO';
    const access = ticket.access === 'UTILIZADO' ? 'UTILIZADO' : ticket.access === 'INVALIDO' || ticket.finance === 'CANCELADO' ? 'INVALIDO' : 'VALIDO';
    const wasPaid = ticket.finance === 'PAGO' || closed?.previous === 'PAGO';
    const request = paidRequests.get(ticket.code), manual = manualPaid.get(ticket.code);
    const paidAt = wasPaid ? ticket.paidAt ?? closed?.paidAt ?? request?.paidAt ?? manual?.at : undefined;
    const paidBy = wasPaid ? (request?.operator ? String(request.operator) : manual ? manual.by ?? String(manual.actor) : ticket.orderId ? 'Pagamento do pedido' : undefined) : undefined;
    const deliveredBy = receipt ? data.audit.find(item => item.target === enrollment?.id && item.action === 'Recebimento de ingressos assinado' && Math.abs(Date.parse(item.at) - Date.parse(receipt.at)) < 60_000)?.by ?? String(receipt.by) : undefined;
    const history = [...(auditBy.get(ticket.code) ?? []), ...(ticket.enrollmentId ? (auditBy.get(ticket.enrollmentId) ?? []).filter(item => moveActions.test(item.action)) : [])].sort((a, b) => b.at.localeCompare(a.at));
    const firstLink = ticket.enrollmentId ? (auditBy.get(ticket.enrollmentId) ?? []).filter(item => linkActions.test(item.action)).sort((a, b) => a.at.localeCompare(b.at))[0] : undefined;
    const origin = ticket.origin === 'PAPEL' ? (ticket.enrollmentId ? 'Bloco em papel registrado no aluno' : 'Venda avulsa em papel')
      : ticket.orderId ? `Venda pelo site (pedido ${ticket.orderId})` : ticket.kind === 'CORTESIA' ? 'Benefício por vendas'
      : !ticket.enrollmentId ? NR : receipt ? 'Entrega individual com assinatura' : !firstLink ? NR
      : firstLink.actor === 'sistema' ? 'Entrega automática do sistema (sem assinatura)' : `${firstLink.action} sem assinatura${firstLink.by ? ` (${firstLink.by})` : ''}`;
    // Divergências: só o que os próprios registros mostram; nada é corrigido aqui.
    const divergences: string[] = [];
    if (!ticket.number) divergences.push('Ingresso sem número');
    else if (holdsNumber(ticket) && (numbers.get(`${ticket.eventId}:${ticket.number}`) ?? 0) > 1) divergences.push(`Número ${ticketNumberLabel(ticket.number)} repetido no evento`);
    if ((codes.get(ticket.code) ?? 0) > 1) divergences.push('Código repetido');
    if (!events.has(ticket.eventId)) divergences.push(`Evento #${ticket.eventId} não encontrado`);
    if (ticket.enrollmentId && !enrollment) divergences.push('Inscrição vinculada não encontrada');
    const expected = enrollmentEvent(enrollment, group);
    if (enrollment && expected && ticket.eventId !== expected) divergences.push(`Evento do ingresso diferente do baile da turma (${events.get(ticket.eventId)?.title ?? `#${ticket.eventId}`})`);
    if (enrollment && enrollment.status !== 'ATIVA' && !closed) divergences.push('Inscrição cancelada com ingresso ativo');
    if (delivery === 'SEM_RECIBO') divergences.push('Vinculado sem recibo assinado');
    if (delivery === 'RECIBO_OUTRA') divergences.push(`Recibo assinado em outra inscrição (${signed!.enrollment.participant.name})`);
    if (wasPaid && !paidAt && finance !== 'ISENTO') divergences.push('Pago sem data da baixa');
    if (closed && ticket.finance !== 'CANCELADO') divergences.push('Devolvido/cancelado com situação financeira ativa');
    if (!closed && ticket.finance === 'CANCELADO' && ticket.enrollmentId) divergences.push('Cancelado sem registro de devolução ou cancelamento');
    if (ticket.access === 'UTILIZADO' && ticket.finance === 'CANCELADO') divergences.push('Utilizado na portaria e cancelado');
    if (ticket.access === 'UTILIZADO' && finance === 'ABERTO') divergences.push('Utilizado na portaria sem baixa');
    if (ticket.orderId && !orders.has(ticket.orderId)) divergences.push(`Pedido ${ticket.orderId} não encontrado`);
    else if (ticket.orderId && finance === 'PAGO' && orderStatus(orders.get(ticket.orderId)!) !== 'PAGO' && !orders.get(ticket.orderId)!.refundedAt) divergences.push('Ingresso pago com pedido não pago');
    return { ticket, event: events.get(ticket.eventId), enrollment, group, category, link, delivery, finance, access, receipt, receiptOther: receipt ? undefined : signed?.enrollment, deliveredBy, paidAt, paidBy, origin, history, divergences };
  });
}

// Números e códigos de "Ingressos selecionados": "501-505, 510, COTA-AB12". Sem limite de faixa artificial além de 5.000.
export function parseSelection(input = '') {
  const numbers = new Set<number>(), codes = new Set<string>();
  for (const part of String(input).replace(/\s*(?:–|\ba\b|até)\s*/gi, '-').split(/[,;\s]+/).filter(Boolean)) {
    const match = /^(\d{1,6})(?:-(\d{1,6}))?$/.exec(part);
    if (!match) { codes.add(part.toUpperCase()); continue; }
    const from = Number(match[1]), to = Number(match[2] ?? match[1]);
    for (let value = Math.min(from, to); value <= Math.max(from, to) && numbers.size < 5000; value += 1) numbers.add(value);
  }
  return { numbers, codes };
}

// Inscrições do recorte (inclui quem ainda não tem ingressos, para "aguardando entrega" e "alunos sem ingressos").
function scopedEnrollments(data: LocalData, scope: ExportScope, tickets: TicketRecord[]) {
  const withTickets = new Set(tickets.flatMap(item => item.enrollment ? [item.enrollment.id] : []));
  if (scope.kind === 'ALUNO') return data.enrollments.filter(item => item.id === scope.enrollmentId);
  if (scope.kind === 'TURMA') return data.enrollments.filter(item => item.groupId === scope.groupId);
  if (scope.kind === 'EVENTO') return data.enrollments.filter(item => withTickets.has(item.id) || enrollmentEvent(item, data.groups.find(group => group.id === item.groupId)) === scope.eventId);
  return data.enrollments.filter(item => withTickets.has(item.id));
}

function inScope(record: TicketRecord, scope: ExportScope, selection?: ReturnType<typeof parseSelection>) {
  const { ticket } = record;
  if (scope.kind === 'ALUNO') return ticket.enrollmentId === scope.enrollmentId;
  if (scope.kind === 'TURMA') return record.enrollment?.groupId === scope.groupId;
  if (ticket.eventId !== scope.eventId) return false;
  if (scope.kind === 'INTERVALO') return Boolean(ticket.number && ticket.number >= (scope.from ?? 1) && ticket.number <= (scope.to ?? Number.MAX_SAFE_INTEGER));
  if (scope.kind === 'SELECAO') return Boolean(selection && ((ticket.number && selection.numbers.has(ticket.number)) || selection.codes.has(ticket.code.toUpperCase())));
  return true;
}

const has = <T,>(values: T[] | undefined, value: T) => !values?.length || values.includes(value);
const matches = (record: TicketRecord, filters: ExportFilters) => has(filters.link, record.link) && has(filters.delivery, record.delivery) && has(filters.finance, record.finance) && has(filters.category, record.category) && has(filters.access, record.access)
  && (!filters.receipt || (filters.receipt === 'ASSINADO') === Boolean(record.receipt))
  && (!filters.divergence || (filters.divergence === 'COM') === record.divergences.length > 0);
const ticketFiltered = (filters: ExportFilters) => Boolean(filters.link?.length || filters.delivery?.some(item => item !== 'AGUARDANDO') || filters.finance?.length || filters.receipt || filters.category?.length || filters.access?.length || filters.divergence);

export type StudentRow = { enrollment: Enrollment; group?: Group; tickets: TicketRecord[]; divergences: string[] };
export type ExportSelection = { records: TicketRecord[]; students: StudentRow[]; unlinked: TicketRecord[] };

// Recorte + filtros. As mesmas linhas alimentam a prévia, o detalhado e o consolidado (conciliação garantida).
export function selectTickets(data: LocalData, scope: ExportScope, filters: ExportFilters = {}, all = ticketRecords(data)): ExportSelection {
  const selection = scope.kind === 'SELECAO' ? parseSelection(scope.selection) : undefined;
  const scoped = all.filter(item => inScope(item, scope, selection));
  const records = scoped.filter(item => matches(item, filters)).sort((a, b) => (a.event?.title ?? '').localeCompare(b.event?.title ?? '', 'pt-BR') || a.ticket.eventId - b.ticket.eventId || byNumber(a.ticket, b.ticket));
  const byEnrollment = new Map<string, TicketRecord[]>();
  for (const record of records) if (record.enrollment) byEnrollment.set(record.enrollment.id, [...(byEnrollment.get(record.enrollment.id) ?? []), record]);
  const waitingOnly = filters.delivery?.length && filters.delivery.every(item => item === 'AGUARDANDO');
  const keepEmpty = !ticketFiltered(filters) && !(['INTERVALO', 'SELECAO'] as string[]).includes(scope.kind);
  const students = scopedEnrollments(data, scope, scoped).map(enrollment => {
    const tickets = byEnrollment.get(enrollment.id) ?? [];
    return { enrollment, group: data.groups.find(item => item.id === enrollment.groupId), tickets, divergences: studentDivergences(data, enrollment, all.filter(item => item.ticket.enrollmentId === enrollment.id)) };
  }).filter(row => waitingOnly ? !row.tickets.length && !scoped.some(item => item.ticket.enrollmentId === row.enrollment.id && item.link === 'VINCULADO') && dealSummary(data, row.enrollment).expected > 0
    : row.tickets.length > 0 || (keepEmpty && !filters.delivery?.length))
    .sort((a, b) => (a.group?.title ?? '').localeCompare(b.group?.title ?? '', 'pt-BR') || a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR'));
  return { records: waitingOnly ? [] : records, students, unlinked: waitingOnly ? [] : records.filter(item => !item.enrollment) };
}

function studentDivergences(data: LocalData, enrollment: Enrollment, records: TicketRecord[]) {
  const summary = dealSummary(data, enrollment);
  const active = records.filter(item => item.link === 'VINCULADO' && item.category === 'COMPROMISSO');
  const found: string[] = [];
  if (enrollment.quotaIssued && !active.length) found.push('Entrega marcada sem ingressos vinculados');
  if (!enrollment.quotaIssued && active.length) found.push('Ingressos vinculados sem a entrega marcada');
  if (active.length && summary.expected && active.length !== summary.expected) found.push(`Vinculados (${active.length}) diferente do previsto (${summary.expected})`);
  const tickets = new Set(records.map(item => item.ticket.code));
  const orphan = (enrollment.ticketReceipts ?? []).flatMap(item => item.codes).filter(code => !tickets.has(code));
  if (orphan.length) found.push(`Recibo com ${orphan.length} código(s) que não estão vinculados à inscrição`);
  return found;
}

export type Cell = string | number | null;
export type Column = { label: string; type?: 'text' | 'int' | 'money' };
export type Sheet = { title: string; columns: Column[]; rows: Cell[][] };
const money = (value: number) => Math.round(value * 100) / 100;
const or = (value: string | undefined, fallback = NR) => value ? value : fallback;
const termLabel = (data: LocalData, enrollment: Enrollment, group?: Group) => currentAcceptance(data, enrollment) ? 'Aceito/assinado' : group && !group.rules.requireTerm ? 'Não exigido' : 'Pendente';
const enrollmentStatus = (enrollment: Enrollment) => enrollment.status === 'ATIVA' ? 'Ativa' : 'Cancelada';

export const detailedColumns: Column[] = [
  { label: 'Identificador interno' }, { label: 'Número' }, { label: 'Código (QR/barras)' }, { label: 'Evento' }, { label: 'Turma' }, { label: 'Aluno responsável' }, { label: 'CPF' }, { label: 'WhatsApp' },
  { label: 'Inscrição' }, { label: 'Tipo de ingresso' }, { label: 'Origem do ingresso' }, { label: 'Situação do vínculo' }, { label: 'Situação da entrega' }, { label: 'Forma de entrega' },
  { label: 'Recebimento assinado' }, { label: 'Recibo' }, { label: 'Data de vinculação' }, { label: 'Data de entrega' }, { label: 'Responsável pela entrega' }, { label: 'Situação financeira' },
  { label: 'Valor unitário', type: 'money' }, { label: 'Valor pago', type: 'money' }, { label: 'Data da baixa' }, { label: 'Responsável pela baixa' }, { label: 'Utilização na portaria' }, { label: 'Utilizado em' },
  { label: 'Data de devolução' }, { label: 'Data de cancelamento' }, { label: 'Última movimentação' }, { label: 'Divergências' }, { label: 'Observações' }
];

function detailedRow(record: TicketRecord, maskCpf: boolean): Cell[] {
  const { ticket, enrollment, receipt } = record;
  const person = enrollment?.participant;
  const last = record.history[0];
  const closed = ticket.closed;
  const notes = [closed?.reason, record.receiptOther ? `Recibo assinado na inscrição de ${record.receiptOther.participant.name}` : '', ticket.holder && enrollment ? `Portador: ${ticket.holder}` : ''].filter(Boolean).join(' · ');
  return [
    ticket.code, ticket.number ? ticketNumberLabel(ticket.number) : NR, ticket.code, record.event?.title ?? `Evento #${ticket.eventId}`, record.group?.title ?? '',
    person?.name ?? ticket.holder ?? '', formatCpf(person?.cpf ?? ticket.holderCpf, maskCpf), formatPhone(person?.phone), enrollment?.id ?? '',
    categoryLabels[record.category], record.origin, linkLabels[record.link], deliveryLabels[record.delivery], ticket.origin === 'PAPEL' ? 'Papel' : 'Digital',
    !ticket.enrollmentId ? 'Não se aplica' : receipt ? 'Sim' : 'Não', receipt?.id ?? '', or(dateTime(ticket.issuedAt)), ticket.enrollmentId ? or(dateTime(receipt?.at)) : '', receipt ? or(record.deliveredBy) : '',
    financeLabels[record.finance], money(ticket.price), money(record.finance === 'PAGO' ? ticket.price : 0),
    record.paidAt ? dateTime(record.paidAt) : record.finance === 'PAGO' ? NR : '', record.paidAt || record.finance === 'PAGO' ? or(record.paidBy) : '',
    accessLabels[record.access], dateTime(ticket.usedAt), closed?.as === 'DEVOLVIDO' ? dateTime(closed.at) : '', closed?.as === 'CANCELADO' ? dateTime(closed.at) : '',
    last ? `${dateTime(last.at)} · ${last.action}${last.by ? ` (${last.by})` : last.actor === 'sistema' ? ' (sistema)' : ''}` : NR, record.divergences.join(' | '), notes
  ];
}

export const consolidatedColumns: Column[] = [
  { label: 'Aluno' }, { label: 'CPF' }, { label: 'WhatsApp' }, { label: 'Turma' }, { label: 'Evento' }, { label: 'Inscrição' }, { label: 'Situação da inscrição' },
  { label: 'Numeração inicial' }, { label: 'Numeração final' }, { label: 'Numerações vinculadas' }, { label: 'Numerações entregues' }, { label: 'Numerações com recibo assinado' }, { label: 'Numerações pagas' },
  { label: 'Numerações em aberto' }, { label: 'Numerações em análise' }, { label: 'Numerações devolvidas' }, { label: 'Numerações canceladas' },
  { label: 'Quantidade prevista', type: 'int' }, { label: 'Quantidade vinculada', type: 'int' }, { label: 'Quantidade entregue', type: 'int' }, { label: 'Recebimento assinado', type: 'int' },
  { label: 'Compromisso mínimo', type: 'int' }, { label: 'Pagos', type: 'int' }, { label: 'Em aberto', type: 'int' }, { label: 'Em análise', type: 'int' }, { label: 'Devolvidos', type: 'int' }, { label: 'Cancelados', type: 'int' },
  { label: 'Adicionais e benefícios', type: 'int' }, { label: 'Total de ingressos na linha', type: 'int' },
  { label: 'Valor unitário', type: 'money' }, { label: 'Valor total vinculado', type: 'money' }, { label: 'Valor do compromisso', type: 'money' }, { label: 'Valor pago', type: 'money' }, { label: 'Valor em aberto', type: 'money' },
  { label: 'Situação do acerto' }, { label: 'Prazo de acerto' }, { label: 'Termo de compromisso' }, { label: 'Recibo de recebimento' }, { label: 'Divergências' }
];

function consolidatedRow(data: LocalData, row: StudentRow, maskCpf: boolean): Cell[] {
  const { enrollment, group, tickets } = row;
  const summary = dealSummary(data, enrollment);
  const of = (test: (item: TicketRecord) => boolean) => tickets.filter(test).map(item => item.ticket);
  const linked = of(item => item.link === 'VINCULADO');
  // Entregues como na tela (vinculados ao aluno, sem os benefícios); recibo assinado à parte (regra do combinado).
  const delivered = of(item => item.link === 'VINCULADO' && item.category !== 'BENEFICIO'), signed = of(item => item.delivery === 'ASSINADO');
  const paid = of(item => item.link === 'VINCULADO' && (item.finance === 'PAGO' || item.finance === 'ISENTO'));
  const open = of(item => item.link === 'VINCULADO' && item.finance === 'ABERTO'), review = of(item => item.link === 'VINCULADO' && item.finance === 'ANALISE');
  const returned = of(item => item.link === 'DEVOLVIDO'), canceled = of(item => item.link === 'CANCELADO');
  const numbers = linked.flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b);
  const prices = [...new Set(linked.map(item => item.price))];
  const sum = (items: Ticket[]) => money(items.reduce((total, item) => total + item.price, 0));
  const eventTitles = [...new Set(tickets.map(item => item.event?.title ?? `#${item.ticket.eventId}`))];
  const receipts = enrollment.ticketReceipts ?? [];
  const receiptState = !linked.length ? (receipts.length ? 'Recibo sem ingressos ativos' : 'Sem entrega') : signed.length === linked.length ? 'Assinado' : signed.length ? `Parcial (${signed.length} de ${linked.length})` : 'Não assinado';
  const counts = new Map<string, number>();
  for (const text of tickets.flatMap(item => item.divergences)) counts.set(text, (counts.get(text) ?? 0) + 1);
  const divergences = [...row.divergences, ...(numbers.length > 1 && numbers.at(-1)! - numbers[0] + 1 !== numbers.length ? ['Numeração não consecutiva'] : []), ...[...counts].map(([text, count]) => `${text} (${count} ingresso${count > 1 ? 's' : ''})`)];
  return [
    enrollment.participant.name, formatCpf(enrollment.participant.cpf, maskCpf), formatPhone(enrollment.participant.phone), group?.title ?? '', eventTitles.join(', ') || summary.event?.title || '', enrollment.id, enrollmentStatus(enrollment),
    numbers.length ? ticketNumberLabel(numbers[0]) : '', numbers.length ? ticketNumberLabel(numbers.at(-1)) : '', list(linked), list(delivered), list(signed), list(paid), list(open), list(review), list(returned), list(canceled),
    summary.expected, linked.length, delivered.length, signed.length, summary.commitment, paid.length, open.length, review.length, returned.length, canceled.length,
    tickets.filter(item => item.category !== 'COMPROMISSO').length, tickets.length,
    prices.length === 1 ? money(prices[0]) : null, sum(linked), money(summary.commitmentValue), sum(of(item => item.finance === 'PAGO' && item.link === 'VINCULADO')), sum([...open, ...review]),
    settlementLabels[summary.settlement], or(dateOnly(summary.dueAt), summary.dueAt ? NR : 'Não definido'), termLabel(data, enrollment, group), receiptState, divergences.join(' | ')
  ];
}

// Linha do consolidado para os ingressos sem aluno (avulsos, vendas, sem vínculo): contados separados, por evento.
function unlinkedRow(event: string, records: TicketRecord[]): Cell[] {
  const tickets = records.map(item => item.ticket);
  const of = (test: (item: TicketRecord) => boolean) => records.filter(test).map(item => item.ticket);
  const paid = of(item => item.finance === 'PAGO' || item.finance === 'ISENTO'), open = of(item => item.finance === 'ABERTO'), review = of(item => item.finance === 'ANALISE');
  const numbers = tickets.flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b);
  const sum = (items: Ticket[]) => money(items.reduce((total, item) => total + item.price, 0));
  return ['(Sem aluno: avulsos, vendas e sem vínculo)', '', '', '', event, '', '', numbers.length ? ticketNumberLabel(numbers[0]) : '', numbers.length ? ticketNumberLabel(numbers.at(-1)) : '', list(tickets), '', '', list(paid), list(open), list(review),
    list(of(item => item.link === 'DEVOLVIDO')), list(of(item => item.link === 'CANCELADO')), null, 0, 0, 0, null, paid.length, open.length, review.length, of(item => item.link === 'DEVOLVIDO').length, of(item => item.link === 'CANCELADO').length,
    tickets.length, tickets.length, null, sum(tickets.filter(item => item.finance !== 'CANCELADO')), null, sum(of(item => item.finance === 'PAGO')), sum([...open, ...review]), '', '', '', '', records.filter(item => item.divergences.length).length ? `${records.filter(item => item.divergences.length).length} ingresso(s) com divergência` : ''];
}

export const historyColumns: Column[] = [{ label: 'Data e hora' }, { label: 'Ação' }, { label: 'Aluno' }, { label: 'Turma' }, { label: 'Inscrição' }, { label: 'Ingresso' }, { label: 'Antes' }, { label: 'Depois' }, { label: 'Motivo' }, { label: 'Responsável' }];
export const divergenceColumns: Column[] = [{ label: 'Registro' }, { label: 'Referência' }, { label: 'Número' }, { label: 'Evento' }, { label: 'Turma' }, { label: 'Aluno' }, { label: 'Inscrição' }, { label: 'Divergência' }];

export type ExportOptions = { format: ExportFormat; scope: ExportScope; filters?: ExportFilters; maskCpf?: boolean };
export type ExportPreview = { students: number; tickets: number; unlinked: number; rows: number; value: number; consolidatedTickets: number };

export function buildTicketExport(data: LocalData, options: ExportOptions, all = ticketRecords(data)): { sheet: Sheet; preview: ExportPreview } {
  const picked = selectTickets(data, options.scope, options.filters, all);
  const mask = Boolean(options.maskCpf);
  const value = money(picked.records.filter(item => item.ticket.finance !== 'CANCELADO').reduce((total, item) => total + item.ticket.price, 0));
  const base = { students: picked.students.length, tickets: picked.records.length, unlinked: picked.unlinked.length, value, consolidatedTickets: picked.students.reduce((total, row) => total + row.tickets.length, 0) + picked.unlinked.length };
  let sheet: Sheet;
  if (options.format === 'DETALHADO') sheet = { title: 'Ingressos', columns: detailedColumns, rows: picked.records.map(item => detailedRow(item, mask)) };
  else if (options.format === 'CONSOLIDADO') {
    const unlinked = new Map<string, TicketRecord[]>();
    for (const item of picked.unlinked) { const key = item.event?.title ?? `Evento #${item.ticket.eventId}`; unlinked.set(key, [...(unlinked.get(key) ?? []), item]); }
    sheet = { title: 'Por aluno', columns: consolidatedColumns, rows: [...picked.students.map(row => consolidatedRow(data, row, mask)), ...[...unlinked].map(([event, items]) => unlinkedRow(event, items))] };
  } else if (options.format === 'DIVERGENCIAS') {
    const rows: Cell[][] = [];
    for (const row of picked.students) for (const text of row.divergences) rows.push(['Aluno', row.enrollment.participant.name, '', '', row.group?.title ?? '', row.enrollment.participant.name, row.enrollment.id, text]);
    for (const item of picked.records) for (const text of item.divergences) rows.push(['Ingresso', item.ticket.code, item.ticket.number ? ticketNumberLabel(item.ticket.number) : NR, item.event?.title ?? `#${item.ticket.eventId}`, item.group?.title ?? '', item.enrollment?.participant.name ?? item.ticket.holder ?? '', item.enrollment?.id ?? '', text]);
    sheet = { title: 'Divergências', columns: divergenceColumns, rows };
  } else {
    const codes = new Map(picked.records.map(item => [item.ticket.code, item]));
    const students = new Map(picked.students.map(row => [row.enrollment.id, row]));
    const entries = data.audit.filter(entry => { const key = entry.target.split('/')[0]; return codes.has(key) || (students.has(key) && moveActions.test(entry.action)); }).sort((a, b) => a.at.localeCompare(b.at));
    sheet = { title: 'Histórico', columns: historyColumns, rows: entries.map(entry => {
      const key = entry.target.split('/')[0], record = codes.get(key), enrollment = record?.enrollment ?? students.get(key)?.enrollment;
      return [dateTime(entry.at), entry.action, enrollment?.participant.name ?? record?.ticket.holder ?? '', data.groups.find(item => item.id === enrollment?.groupId)?.title ?? '', enrollment?.id ?? '',
        record ? (record.ticket.number ? ticketNumberLabel(record.ticket.number) : record.ticket.code) : '', entry.before ?? '', entry.after ?? '', entry.reason ?? '', entry.by ?? (entry.actor === 'sistema' ? 'Sistema' : String(entry.actor))];
    }) };
  }
  return { sheet, preview: { ...base, rows: sheet.rows.length } };
}

// CSV para o Excel em português: BOM, ";", CRLF, valores com vírgula decimal e fórmulas neutralizadas.
// Números negativos ("-30,00") não são fórmula; o resto que começa com = + - @ ganha um apóstrofo.
export function sheetCsv(sheet: Sheet) {
  const text = (value: string) => { const safe = /^[=+@\t\r]/.test(value) || (/^-/.test(value) && !/^-\d+(,\d+)?$/.test(value)) ? `'${value}` : value; return /[;"\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
  const cell = (value: Cell, column?: Column) => value === null || value === undefined ? '' : typeof value === 'number' ? (column?.type === 'money' ? value.toFixed(2).replace('.', ',') : String(value)) : text(value);
  return '﻿' + [sheet.columns.map(item => text(item.label)), ...sheet.rows.map(row => row.map((value, index) => cell(value, sheet.columns[index])))].map(row => row.join(';')).join('\r\n') + '\r\n';
}

export const exportFileName = (format: ExportFormat, label: string, extension: 'csv' | 'xlsx', now = new Date()) =>
  `ingressos-${format.toLowerCase()}-${label.normalize('NFD').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'recorte'}-${new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(now)}.${extension}`;

// Para os testes e a conferência: faixas dos números (501–510) de uma lista.
export const rangesOf = (tickets: Ticket[]) => numberRanges(tickets.flatMap(item => item.number ? [item.number] : []));
