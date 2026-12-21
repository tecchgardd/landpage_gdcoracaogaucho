import type { ValidatedItem } from '../account/meService';
import { staffPaymentLabels, type LocalData, type LocalOrder } from './types';

export const financeSegments = { INSCRICOES: 'Inscrições', INGRESSOS: 'Ingressos', LOJA: 'Loja e cursos online', GERAL: 'Geral' } as const;
export type FinanceSegment = keyof typeof financeSegments;
export type FinanceFilter = { segment?: FinanceSegment | ''; groupId?: number; eventId?: number };
export type FinanceLine = { id: string; day: string; at: string; kind: 'ENTRADA' | 'SAIDA'; origin: 'Site' | 'Equipe' | 'Cota' | 'Manual' | 'Estorno'; segment: FinanceSegment; category: string; description: string; amount: number; method: string; sale: boolean; quantity: number; orderId?: number; groupId?: number; eventId?: number; manualId?: string; estimatedDate?: boolean };
export type FinanceRange = { start: string; end: string; previous: { start: string; end: string } };
export const financePeriods = { HOJE: 'Hoje', SEMANA: 'Esta semana', MES: 'Este mês', ANO: 'Este ano', DIAS90: 'Últimos 90 dias', PERSONALIZADO: 'Personalizado' } as const;
export type FinancePeriod = keyof typeof financePeriods;
const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const cents = (value: number) => Math.round((value + Number.EPSILON) * 100);
export const financeSum = (values: number[]) => values.reduce((total, value) => total + cents(value), 0) / 100;
export const financeDay = (value: string | Date = new Date()) => dateFormat.format(new Date(value));
export const addFinanceDays = (day: string, amount: number) => new Date(Date.parse(`${day}T12:00:00Z`) + amount * 86_400_000).toISOString().slice(0, 10);
export const validFinanceDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(`${day}T12:00:00Z`)) && new Date(`${day}T12:00:00Z`).toISOString().slice(0, 10) === day;
export const itemSegment = (item: Pick<ValidatedItem, 'itemType'>): FinanceSegment => item.itemType === 'DANCE' ? 'INSCRICOES' : item.itemType === 'EVENT' ? 'INGRESSOS' : 'LOJA';
export const lineMatches = (line: Pick<FinanceLine, 'segment' | 'groupId' | 'eventId'>, filter: FinanceFilter) => (!filter.segment || line.segment === filter.segment) && (!filter.groupId || line.groupId === filter.groupId) && (!filter.eventId || line.eventId === filter.eventId);
const methods: Record<string, string> = { PIX: 'Pix', CARTAO: 'Cartão', DINHEIRO: 'Dinheiro', TRANSFERENCIA: 'Transferência', OUTRO: 'Outro' };
const kinds: Record<string, string> = { DANCE: 'Inscrições presenciais', EVENT: 'Ingressos', PRODUCT: 'Produtos', COURSE: 'Cursos online', ONLINE_COURSE: 'Cursos online' };
const isDate = (value?: string): value is string => Boolean(value && Number.isFinite(Date.parse(value)));

export function financeRange(period: FinancePeriod, reference = new Date(), custom?: { start: string; end: string }): FinanceRange | null {
  const today = financeDay(reference);
  let start = today, end = today, previousStart = addFinanceDays(today, -1), previousEnd = previousStart;
  if (period === 'SEMANA') {
    const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
    start = addFinanceDays(today, -weekday); previousStart = addFinanceDays(start, -7); previousEnd = addFinanceDays(today, -7);
  } else if (period === 'MES') {
    start = `${today.slice(0, 7)}-01`;
    previousEnd = addFinanceDays(start, -1); previousStart = `${previousEnd.slice(0, 7)}-01`;
    previousEnd = `${previousEnd.slice(0, 7)}-${String(Math.min(Number(today.slice(8)), Number(previousEnd.slice(8)))).padStart(2, '0')}`;
  } else if (period === 'ANO') {
    start = `${today.slice(0, 4)}-01-01`; previousStart = `${Number(today.slice(0, 4)) - 1}-01-01`;
    previousEnd = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
    if (!validFinanceDay(previousEnd)) previousEnd = `${Number(today.slice(0, 4)) - 1}-02-28`;
  } else if (period === 'DIAS90') {
    start = addFinanceDays(today, -89); previousStart = addFinanceDays(start, -90); previousEnd = addFinanceDays(start, -1);
  } else if (period === 'PERSONALIZADO') {
    if (!custom || !validFinanceDay(custom.start) || !validFinanceDay(custom.end) || custom.start > custom.end || custom.end > today || custom.start < '2000-01-01') return null;
    start = custom.start; end = custom.end;
    const days = Math.round((Date.parse(`${end}T12:00Z`) - Date.parse(`${start}T12:00Z`)) / 86_400_000) + 1;
    previousStart = addFinanceDays(start, -days); previousEnd = addFinanceDays(start, -1);
  }
  return { start, end, previous: { start: previousStart, end: previousEnd } };
}

function orderLines(order: LocalOrder) {
  const items = order.items.filter(item => item.total > 0);
  const total = items.reduce((sum, item) => sum + cents(item.total), 0);
  let remaining = cents(order.total);
  return total > 0 ? items.map((item, index) => {
    const amount = index === items.length - 1 ? remaining : Math.min(remaining, Math.round(cents(order.total) * cents(item.total) / total));
    remaining -= amount;
    return { item, amount: amount / 100 };
  }) : [];
}

export function financialStatement(data: LocalData): { lines: FinanceLine[]; undatedTickets: number } {
  const lines: FinanceLine[] = [];
  let undatedTickets = 0;
  for (const order of data.orders) {
    if (!isDate(order.paidAt) || !['PAGO', 'ESTORNADO'].includes(order.status) || order.total <= 0) continue;
    const method = order.payment ? staffPaymentLabels[order.payment] : methods[order.method ?? ''] ?? 'Não informado';
    const refundAudit = order.status === 'ESTORNADO' ? data.audit.filter(entry => entry.action === 'Pedido atualizado' && entry.target === String(order.id) && entry.after === 'ESTORNADO').sort((a, b) => b.at.localeCompare(a.at))[0] : undefined;
    const refundAt = isDate(order.refundedAt) ? order.refundedAt : isDate(refundAudit?.at) ? refundAudit.at : order.paidAt;
    for (const [index, { item, amount }] of orderLines(order).entries()) {
      const base = { segment: itemSegment(item), category: kinds[item.itemType] ?? 'Outros', description: `${item.name} · pedido #${order.id}`, amount, method, quantity: item.quantity, orderId: order.id, groupId: item.itemType === 'DANCE' ? item.eventId : undefined, eventId: item.itemType === 'EVENT' ? item.eventId : undefined };
      lines.push({ ...base, id: `pedido-${order.id}-${index}`, at: order.paidAt, day: financeDay(order.paidAt), kind: 'ENTRADA', origin: order.createdBy || order.accountId.startsWith('equipe:') ? 'Equipe' : 'Site', sale: true });
      if (order.status === 'ESTORNADO') lines.push({ ...base, id: `estorno-${order.id}-${index}`, at: refundAt, day: financeDay(refundAt), kind: 'SAIDA', origin: 'Estorno', sale: false, estimatedDate: !isDate(order.refundedAt) && !isDate(refundAudit?.at), description: `Estorno · ${base.description}` });
    }
  }
  const requests = new Map(data.quotaRequests.filter(request => request.status === 'PAGA').flatMap(request => request.codes.map(code => [code, request] as const)));
  const manualDates = new Map(data.audit.filter(entry => entry.action === 'Baixa manual').map(entry => [entry.target, entry.at]));
  const enrollments = new Map(data.enrollments.map(enrollment => [enrollment.id, enrollment]));
  for (const ticket of data.tickets) {
    const refunded = ticket.finance === 'CANCELADO' && ticket.closed?.previous === 'PAGO';
    if (!ticket.enrollmentId || ticket.orderId || (ticket.finance !== 'PAGO' && !refunded) || ticket.kind === 'CORTESIA' || ticket.price <= 0) continue;
    const request = requests.get(ticket.code);
    const at = isDate(ticket.paidAt) ? ticket.paidAt : isDate(request?.paidAt) ? request.paidAt : refunded && isDate(ticket.closed?.paidAt) ? ticket.closed.paidAt : manualDates.get(ticket.code);
    if (!isDate(at)) { undatedTickets++; continue; }
    const enrollment = enrollments.get(ticket.enrollmentId);
    const base = { segment: 'INGRESSOS' as const, category: 'Ingressos dos alunos', description: `${ticket.kind === 'EXTRA' ? 'Ingresso adicional' : 'Ingresso do aluno'} · ${enrollment?.participant.name || 'Aluno'} · ${ticket.code}`, amount: ticket.price, method: ticket.paidWith ?? (request ? 'Baixa por solicitação' : 'Baixa manual'), quantity: 1, groupId: enrollment?.groupId, eventId: ticket.eventId };
    lines.push({ ...base, id: `cota-${ticket.code}`, at, day: financeDay(at), kind: 'ENTRADA', origin: 'Cota', sale: true });
    if (refunded && ticket.closed) lines.push({ ...base, id: `estorno-cota-${ticket.code}`, at: ticket.closed.at, day: financeDay(ticket.closed.at), kind: 'SAIDA', origin: 'Estorno', sale: false, description: `Estorno · ${base.description}${ticket.closed.reason ? ` · ${ticket.closed.reason}` : ''}` });
  }
  for (const entry of data.ledger ?? []) {
    if (entry.removed || !validFinanceDay(entry.date)) continue;
    lines.push({ id: entry.id, manualId: entry.id, at: `${entry.date}T12:00:00-03:00`, day: entry.date, kind: entry.kind, origin: 'Manual', segment: entry.segment ?? (entry.groupId ? 'INSCRICOES' : entry.eventId ? 'INGRESSOS' : 'GERAL'), category: entry.category, description: entry.description, amount: entry.amount, method: methods[entry.method], sale: false, quantity: 0, groupId: entry.groupId, eventId: entry.eventId });
  }
  return { lines: lines.sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id)), undatedTickets };
}

export const selectFinanceLines = (lines: FinanceLine[], range: Pick<FinanceRange, 'start' | 'end'>, filter: FinanceFilter = {}) => lines.filter(line => line.day >= range.start && line.day <= range.end && lineMatches(line, filter));
export function financeTotals(lines: FinanceLine[]) {
  const income = financeSum(lines.filter(line => line.kind === 'ENTRADA').map(line => line.amount));
  const expense = financeSum(lines.filter(line => line.kind === 'SAIDA').map(line => line.amount));
  const sales = financeSum(lines.filter(line => line.sale).map(line => line.amount));
  const refunds = financeSum(lines.filter(line => line.origin === 'Estorno').map(line => line.amount));
  return { income, expense, sales, refunds, balance: financeSum([income, -expense]), quantity: lines.filter(line => line.sale).reduce((total, line) => total + line.quantity, 0) };
}

export function financeReceivable(data: LocalData, filter: FinanceFilter = {}, reference = new Date()) {
  const orders = data.orders.filter(order => order.status === 'PENDENTE' && Date.parse(order.expiresAt) > reference.getTime()).flatMap(order => orderLines(order).filter(({ item }) => lineMatches({ segment: itemSegment(item), groupId: item.itemType === 'DANCE' ? item.eventId : undefined, eventId: item.itemType === 'EVENT' ? item.eventId : undefined }, filter)).map(({ amount }) => amount));
  const enrollments = new Map(data.enrollments.map(enrollment => [enrollment.id, enrollment]));
  const tickets = data.tickets.filter(ticket => ticket.enrollmentId && !ticket.orderId && ['ABERTO', 'RESERVADO'].includes(ticket.finance) && ticket.price > 0 && ticket.kind !== 'CORTESIA' && lineMatches({ segment: 'INGRESSOS', groupId: enrollments.get(ticket.enrollmentId)?.groupId, eventId: ticket.eventId }, filter));
  return { total: financeSum([...orders, ...tickets.map(ticket => ticket.price)]), tickets: tickets.length };
}

export type FinancePoint = { start: string; end: string; label: string; income: number; expense: number; sales: number; cumulative: number };
export function financeSeries(lines: FinanceLine[], range: Pick<FinanceRange, 'start' | 'end'>): FinancePoint[] {
  const count = Math.round((Date.parse(`${range.end}T12:00Z`) - Date.parse(`${range.start}T12:00Z`)) / 86_400_000) + 1;
  const interval = count > 120 ? 'MES' : count > 31 ? 'SEMANA' : 'DIA';
  const points: FinancePoint[] = [];
  let start = range.start;
  while (start <= range.end) {
    const next = interval === 'MES' ? `${new Date(Date.UTC(Number(start.slice(0, 4)), Number(start.slice(5, 7)), 1)).toISOString().slice(0, 7)}-01` : addFinanceDays(start, interval === 'SEMANA' ? 7 : 1);
    const end = next > range.end ? range.end : addFinanceDays(next, -1);
    const values = financeTotals(lines.filter(line => line.day >= start && line.day <= end));
    points.push({ start, end, label: interval === 'MES' ? `${start.slice(5, 7)}/${start.slice(2, 4)}` : `${start.slice(8)}/${start.slice(5, 7)}`, income: values.income, expense: values.expense, sales: values.sales, cumulative: financeSum([points.at(-1)?.cumulative ?? 0, values.sales]) });
    start = next;
  }
  return points;
}

export function parseFinanceAmount(value: string) {
  const clean = value.trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean)) return Number(clean.replaceAll('.', '').replace(',', '.'));
  if (/^\d+([.,]\d{1,2})?$/.test(clean)) return Number(clean.replace(',', '.'));
  return NaN;
}

export function financeCsv(lines: FinanceLine[]) {
  const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) && !/^-?\d+(,\d+)?$/.test(value) ? "'" : '') + value.replaceAll('"', '""')}"`;
  return '\uFEFF' + [['Data', 'Tipo', 'Atividade', 'Origem', 'Categoria', 'Descrição', 'Forma', 'Valor (R$)'], ...lines.map(line => [line.day, line.kind === 'ENTRADA' ? 'Entrada' : 'Saída', financeSegments[line.segment], line.origin, line.category, line.description, line.method, (line.kind === 'SAIDA' ? -line.amount : line.amount).toFixed(2).replace('.', ',')])].map(row => row.map(cell).join(';')).join('\r\n');
}
