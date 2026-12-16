'use client';

import { Fragment, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward, faTriangleExclamation, faChair, faCheck, faGift, faPlus, faReceipt, faTicket, faTicketSimple, faXmark, faSliders, faListCheck, faSignature, faUser, faPen, faFileCsv } from '@fortawesome/free-solid-svg-icons';
import { reportCsv } from '@/app/_shared/services/local/reports';
import { ticketRelation, ticketRelationColumns } from '@/app/_shared/services/local/ticketRelation';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { commitmentOf, isCurrent } from '@/app/_shared/services/local/adminPeople';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { settleOrder } from '@/app/_shared/services/local/commerce';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { commandChanged } from '@/app/_shared/services/local/command';

async function refundByAsaas(orderId: number, reason: string) {
  const response = await fetch('/api/painel/asaas/estorno', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, reason }) });
  const body = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw new Error(body.message || 'Não foi possível estornar pelo Asaas.');
  window.dispatchEvent(new Event(commandChanged));
}
import { addExtraTickets, decideBenefit, orderMessageEmail } from '@/app/_shared/services/local/course';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { orderLabel } from '@/app/_shared/services/local/transport';
import { currentAcceptance, requestExpiry, settleQuotaManually, updateQuotaRequest } from '@/app/_shared/services/local/workflow';
import { staffPaymentLabels, type Benefit, type Enrollment, type Group, type LocalData, type LocalOrder, type OrderStatus, type QuotaRequest, type StaffPayment, type Ticket } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { PaymentLinkButton } from './PaymentLinkButton';
import { SendMessageLink } from './messages/SendMessageLink';
import { ActionsRow, ActionsToggle, card, chip, docHref, Empty, firstName, orderCode, plain, PrintLink, Search, SendButtons, small, Stat, tones } from './CourseKit';
import Link from 'next/link';
import { appHref } from '@/app/_shared/utils/hosts';
import { paymentLabel } from './StudentsPanel';
import { TicketDealDialog } from './TicketDealPanel';
import { DueChip } from './DeliveryDialogs';
import { TicketDeliveryDialog } from './TicketDeliveryDialog';
import { DealDialog, DeliveryChip } from './TicketDealView';
import { LinkAuditDialog } from './TicketAuditDialogs';
import { dealSummary, deliveryLesson, deliveryPending, settlementDeadline, termGate } from '@/app/_shared/services/local/courseRules';
import { PaperTicketsDialog } from './PaperTicketsDialog';
import { QuotaTicketsDialog } from './QuotaTicketsDialog';
import { dueLabel, quotaOverdue } from '@/app/_shared/services/local/deadlines';
import { financeSegments, itemSegment, type FinanceFilter } from '@/app/_shared/services/local/financeReporting';
import { numberRanges, ticketLabel } from '@/app/_shared/services/local/tickets';
import { enrollmentMatches, ticketMatches } from '@/app/_shared/services/local/search';

const statusTone: Record<OrderStatus, keyof typeof tones> = { PAGO: 'ok', PENDENTE: 'warn', EXPIRADO: 'off', FALHOU: 'bad', CANCELADO: 'off', ESTORNADO: 'bad' };
const buyerOf = (data: LocalData, order: LocalOrder) => { const account = data.accounts.find(item => item.id === order.accountId); const person = order.participants?.[0]; return { name: account?.profile.name ?? person?.name ?? 'Cliente', phone: account?.profile.phone || person?.phone || '', email: account?.profile.email || person?.email || '' }; };

export function receiptMessage(data: LocalData, order: LocalOrder) {
  const buyer = buyerOf(data, order);
  return renderMessage(data, 'recibo', { nome: firstName(buyer.name), pedido: orderCode(order.id), itens: order.items.map(item => `${item.quantity} × ${item.name} · ${brl(item.total)}`).join('\n'), total: brl(order.total), forma: paymentLabel(order), pago_em: order.paidAt ? localDate(order.paidAt) : '—' });
}

// Pedidos e pagamentos: a baixa de inscrições com link, pedidos do site e o recibo do que já foi pago.
export function FinancePanel({ data }: { data: LocalData }) {
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<FinanceFilter['segment']>('');
  const [filter, setFilter] = useState<'PENDENTE' | 'PAGO' | 'todos'>('PENDENTE');
  const [settling, setSettling] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  useEffect(() => { const id = Number(new URLSearchParams(window.location.search).get('pedido')); if (id) { setSettling(id); setFilter('todos'); } }, []);
  const [notice, setNotice] = useState('');
  const [linkError, setLinkError] = useState('');
  const term = plain(query);
  const matching = data.orders.filter(order => (!segment || order.items.some(item => itemSegment(item) === segment)) && (!term || plain(`${orderCode(order.id)} ${buyerOf(data, order).name} ${order.participants?.map(item => item.name).join(' ') ?? ''} ${order.items.map(item => item.name).join(' ')}`).includes(term)));
  const counts = { PENDENTE: matching.filter(item => orderStatus(item) === 'PENDENTE').length, PAGO: matching.filter(item => orderStatus(item) === 'PAGO').length, todos: matching.length };
  const orders = matching.filter(order => filter === 'todos' || orderStatus(order) === filter)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const target = data.orders.find(item => item.id === settling);
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <div role="tablist" aria-label="Situação" className="grid grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full">
        {([['PENDENTE', 'A receber'], ['PAGO', 'Pagos'], ['todos', 'Todos']] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`rounded-md px-3 py-2 ${filter === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label} <span className="tabular-nums opacity-60">{counts[key]}</span></button>)}
      </div>
      <Search value={query} onChange={setQuery} label="Buscar pedido" placeholder="Código, nome ou item" />
      <label className="min-w-0 basis-52 max-sm:flex-1"><span className="sr-only">Atividade do pedido</span><select className={inputStyle} value={segment} onChange={event => setSegment(event.target.value as FinanceFilter['segment'])}><option value="">Todas as atividades</option>{Object.entries(financeSegments).filter(([key]) => key !== 'GERAL').map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    </section>
    {notice && <Feedback message={notice} />}
    {linkError && <Feedback error={linkError} />}
    {orders.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Pedidos" className="cg-mobile-table w-full min-w-[60rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Pedido</th><th className="px-3">Cliente</th><th className="px-3">Itens</th><th className="px-3">Pagamento</th><th className="px-3">Situação</th><th className="px-3 text-right">Total</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{orders.map(order => { const status = orderStatus(order); const buyer = buyerOf(data, order); const open = expanded === order.id; const actionsId = `acoes-pedido-${order.id}`; return <Fragment key={order.id}><tr className={`align-middle ${open ? 'bg-[var(--soft)]' : ''}`}>
        <td data-label="Pedido" className="py-3 pl-5"><b className="font-mono">{orderCode(order.id)}</b><span className="block text-xs text-[var(--muted)]">{localDate(order.createdAt)}</span></td>
        <td data-label="Cliente" className="px-3">{buyer.name}{order.participants && order.participants.length > 1 && <span className="block text-xs text-[var(--muted)]">+{order.participants.length - 1} participante(s)</span>}</td>
        <td data-label="Itens" className="px-3 text-xs">{order.items.map(item => <span key={item.key ?? item.name} className="block">{item.quantity} × {item.name}</span>)}</td>
        <td data-label="Pagamento" className="px-3 text-xs font-semibold">{status === 'PENDENTE' ? (order.method ? `${order.method === 'PIX' ? 'Pix' : 'Cartão'} escolhido no site` : 'A definir') : paymentLabel(order)}</td>
        <td data-label="Situação" className="px-3"><span className={`${chip} ${tones[statusTone[status]]}`}>{orderLabel(order)}</span></td>
        <td data-label="Total" className="px-3 text-right font-bold tabular-nums">{brl(order.total)}</td>
        <td data-label="Ações" className="pr-5 text-right"><ActionsToggle open={open} onToggle={() => setExpanded(open ? null : order.id)} controls={actionsId} label={`Ações do pedido ${orderCode(order.id)}`} /></td>
      </tr>
      {open && <ActionsRow id={actionsId} colSpan={7} note={status === 'PENDENTE' || status === 'PAGO' ? undefined : 'Pedido sem pagamento em aberto: sem ações disponíveis.'}>
        {status === 'PENDENTE' && order.total > 0 && <PaymentLinkButton className={small} order={order} onError={setLinkError} />}
        {(status === 'PENDENTE' || status === 'PAGO') && <button type="button" className={status === 'PENDENTE' ? `${small} border-gaucho-green text-gaucho-green` : small} onClick={() => { setNotice(''); setSettling(order.id); }}><FontAwesomeIcon icon={status === 'PENDENTE' ? faCheck : faReceipt} aria-hidden="true" />{status === 'PENDENTE' ? 'Dar baixa' : 'Estorno'}</button>}
        {status === 'PAGO' && <><PrintLink row href={docHref('recibo', { id: order.id })} label="Recibo" /><SendButtons row phone={buyer.phone} email={orderMessageEmail(data, order)} {...receiptMessage(data, order)} target={{ orderId: order.id }} /></>}
      </ActionsRow>}
      </Fragment>; })}</tbody>
    </table></section> : <Empty>{term ? 'Nenhum pedido nessa busca.' : filter === 'PENDENTE' ? 'Nenhum pagamento aguardando baixa.' : 'Nenhum pedido ainda.'}</Empty>}
    {target && <SettleDialog data={data} order={target} onClose={() => setSettling(null)} onDone={message => { setSettling(null); setNotice(message); }} />}
  </div>;
}

function SettleDialog({ data, order, onClose, onDone }: { data: LocalData; order: LocalOrder; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const status = orderStatus(order);
  const [operation, setOperation] = useState<'PAGO' | 'CANCELADO' | 'FALHOU' | 'ESTORNADO'>(status === 'PAGO' ? 'ESTORNADO' : 'PAGO');
  const [payment, setPayment] = useState<StaffPayment | ''>(order.method === 'PIX' ? 'PIX' : order.method === 'CARTAO' ? 'CREDITO' : '');
  const [reason, setReason] = useState('');
  const formId = 'baixa-pedido';
  const viaAsaas = serverDataMode && Boolean(order.gateway);
  const labels = { PAGO: 'Confirmar pagamento (baixa)', CANCELADO: 'Cancelar a reserva', FALHOU: 'Registrar falha no pagamento', ESTORNADO: 'Estornar pagamento' };
  return <AdminDialog title={`Pedido ${orderCode(order.id)}`} subtitle={`${buyerOf(data, order).name} · ${brl(order.total)}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Voltar</button><button form={formId} className={operation === 'PAGO' ? primary : `${primary} !bg-gaucho-red`} disabled={action.busy || !reason.trim() || (operation === 'PAGO' && order.total > 0 && !payment)}>{labels[operation]}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(async () => { if (operation === 'ESTORNADO' && viaAsaas) await refundByAsaas(order.id, reason); else await settleOrder(order.id, operation, reason, operation === 'PAGO' && payment ? payment : undefined); return true; }).then(ok => { if (ok) onDone(operation === 'PAGO' ? `Pagamento do pedido ${orderCode(order.id)} confirmado.${order.participants ? ' A inscrição está confirmada e a ficha já pode ser enviada.' : ''}` : `Pedido ${orderCode(order.id)} atualizado.`); }); }}>
      <ul className="rounded-xl bg-[var(--soft)] px-4 py-3 text-sm">{order.items.map(item => <li key={item.key ?? item.name} className="flex justify-between gap-3"><span>{item.quantity} × {item.name}</span><b className="tabular-nums">{brl(item.total)}</b></li>)}{order.participants && <li className="mt-1 text-xs text-[var(--muted)]">Participantes: {order.participants.map(item => item.name).join(', ')}</li>}</ul>
      <label className="grid gap-1.5 text-sm font-semibold">Operação<select className={inputStyle} value={operation} onChange={event => setOperation(event.target.value as typeof operation)}>
        {status === 'PENDENTE' ? (['PAGO', 'CANCELADO', 'FALHOU'] as const).map(key => <option key={key} value={key}>{labels[key]}</option>) : <option value="ESTORNADO">{labels.ESTORNADO}</option>}
      </select></label>
      {operation === 'PAGO' && order.total > 0 && <label className="grid gap-1.5 text-sm font-semibold">Como foi pago<select className={inputStyle} value={payment} required onChange={event => setPayment(event.target.value as StaffPayment)}><option value="" disabled>Selecione</option>{(Object.keys(staffPaymentLabels) as StaffPayment[]).filter(key => key !== 'CORTESIA').map(key => <option key={key} value={key}>{staffPaymentLabels[key]}</option>)}</select></label>}
      <Field label={operation === 'PAGO' ? 'Referência do comprovante' : 'Motivo'} required value={reason} onChange={event => setReason(event.target.value)} placeholder={operation === 'PAGO' ? 'Ex.: Pix 06/12 · final 4821' : 'Descreva o motivo'} />
      {operation === 'ESTORNADO' && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-900">O estorno cancela a inscrição e invalida os ingressos que ainda não foram pagos.{viaAsaas ? ' O valor é devolvido ao cliente pelo Asaas (Pix na hora; no cartão, até 10 dias úteis na fatura).' : ''}</p>}
      {viaAsaas && status === 'PENDENTE' && operation !== 'FALHOU' && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Este pedido tem uma cobrança aberta no Asaas. Se der baixa ou cancelar por aqui, exclua a cobrança no painel do Asaas para o cliente não pagar duas vezes.</p>}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

// Ingressos e cotas: combinado da turma, cotas por aluno (cada pessoa do par conta separado), baixas e benefícios.
export function QuotaPanel({ data }: { data: LocalData }) {
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const [picked, setPicked] = useState(0);
  const group = groups.find(item => item.id === picked) ?? groups.find(item => data.enrollments.some(entry => entry.groupId === item.id && entry.status === 'ATIVA')) ?? groups[0];
  const pendingBenefits = (data.benefits ?? []).filter(item => item.status === 'PENDENTE');
  const requests = data.quotaRequests.filter(item => !['PAGA', 'REJEITADA', 'EXPIRADA'].includes(item.status) && !requestExpiry(item));
  const [benefitOpen, setBenefitOpen] = useState(true);
  return <div className="grid gap-4">
    {pendingBenefits.length > 0 && <section role="alert" className={`${card} flex flex-wrap items-center justify-between gap-3 border-gaucho-gold bg-gaucho-gold/15 p-4`}><p className="flex items-start gap-2 text-sm font-bold"><FontAwesomeIcon icon={faAward} className="mt-0.5 text-gaucho-ink" aria-hidden="true" />{pendingBenefits.length === 1 ? '1 aluno bateu a meta de vendas e tem benefício para liberar.' : `${pendingBenefits.length} alunos bateram a meta de vendas e têm benefício para liberar.`}</p><button type="button" className={primary} onClick={() => setBenefitOpen(true)}>Ver benefícios</button></section>}
    <OverdueQuotas data={data} />
    {group ? <QuotaGroup key={group.id} data={data} group={group} groups={groups} onPick={setPicked} /> : <Empty>Nenhuma turma em andamento.</Empty>}
    {requests.length > 0 && <Panel title="Pedidos de baixa feitos pelos alunos">{requests.map(item => <RequestLine key={item.id} request={item} data={data} />)}</Panel>}
    {benefitOpen && pendingBenefits.length > 0 && <BenefitDialog data={data} benefits={pendingBenefits} onClose={() => setBenefitOpen(false)} />}
  </div>;
}

// Alerta à equipe: prazo de pagamento vencido com ingressos sem baixa (quando o alerta foi marcado na entrega).
function OverdueQuotas({ data }: { data: LocalData }) {
  const late = data.enrollments.filter(item => item.quotaPlan?.alertTeam && quotaOverdue(data, item));
  if (!late.length) return null;
  return <section role="alert" className={`${card} grid gap-3 border-red-300/70 bg-red-50/70 p-4 sm:p-5`}>
    <p className="flex items-start gap-2 font-bold text-red-900"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-1" aria-hidden="true" />{late.length === 1 ? '1 aluno passou do prazo de pagamento dos ingressos sem baixa.' : `${late.length} alunos passaram do prazo de pagamento dos ingressos sem baixa.`}</p>
    <ul className="grid gap-2">{late.map(item => { const open = data.tickets.filter(ticket => ticket.enrollmentId === item.id && ticket.finance === 'ABERTO' && ticket.kind !== 'CORTESIA'); return <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm"><span><b>{item.participant.name}</b><span className="block text-xs text-[var(--muted)]">{data.groups.find(entry => entry.id === item.groupId)?.title} · venceu {dueLabel(item.quotaPlan!)} · {open.length} sem baixa ({brl(open.reduce((sum, ticket) => sum + ticket.price, 0))})</span></span><SendButtons compact phone={item.participant.phone} email={item.participant.email} {...renderMessage(data, 'ingressos-sem-baixa', { nome: firstName(item.participant.name), quantidade: open.length, valor: brl(open.reduce((sum, ticket) => sum + ticket.price, 0)) })} target={{ enrollmentId: item.id }} /></li>; })}</ul>
  </section>;
}

// Faixa dos números dos ingressos da cota (Nº 001–007), para achar o aluno pelo ingresso em mãos.
function numberRange(tickets: Ticket[]) {
  const numbers = tickets.map(item => item.number).filter((value): value is number => Boolean(value)).sort((a, b) => a - b);
  if (!numbers.length) return '';
  return `Nº ${numberRanges(numbers)}`;
}

function quotaOf(data: LocalData, group: Group, enrollment: Enrollment) {
  // Devolvidos e cancelados saem da conta de entregues (ficam só no histórico do aluno, em Ingressos).
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind !== 'CORTESIA' && item.finance !== 'CANCELADO');
  const paid = tickets.filter(item => item.finance === 'PAGO').length;
  return { tickets, delivered: tickets.length, paid, open: tickets.filter(item => item.finance === 'ABERTO').length, reserved: tickets.filter(item => item.finance === 'RESERVADO').length, commitment: commitmentOf(group, enrollment), courtesies: data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind === 'CORTESIA' && item.finance !== 'CANCELADO').length };
}

// Relação dos ingressos do baile (CSV, um por número): vínculo, recibo, baixa e validade separados.
function downloadRelation(data: LocalData, eventId: number, title: string) {
  const text = reportCsv({ kind: 'ingressos', title: 'Relação dos ingressos', filters: '', columns: [...ticketRelationColumns], rows: ticketRelation(data, eventId) });
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `relacao-ingressos-${title.normalize('NFD').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv` });
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function QuotaGroup({ data, group, groups, onPick }: { data: LocalData; group: Group; groups: Group[]; onPick: (id: number) => void }) {
  const action = useLocalAction();
  const [settling, setSettling] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [paper, setPaper] = useState<string | null>(null);
  const [managing, setManaging] = useState<string | null>(null);
  const [receiptFor, setReceiptFor] = useState(false);
  const [editingDeal, setEditingDeal] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const [query, setQuery] = useState('');
  const [situation, setSituation] = useState<'' | 'SEM_COTA' | 'NAO_RECEBIDOS' | 'EM_ABERTO' | 'EM_ANALISE' | 'CUMPRIDA'>('');
  const all = students.map(enrollment => ({ enrollment, ...quotaOf(data, group, enrollment) }));
  // Situação dos ingressos a partir dos estados reais dos ingressos.
  // Mesma fonte das outras telas (dealSummary): recebido só com recibo; cumprido pelo compromisso mínimo.
  const situationOf = (row: typeof all[number]) => { const summary = dealSummary(data, row.enrollment); return summary.delivery === 'NAO_RECEBIDOS' ? 'NAO_RECEBIDOS' : !summary.linked ? 'SEM_COTA' : summary.settlement === 'CONCLUIDO' ? 'CUMPRIDA' : summary.reserved ? 'EM_ANALISE' : 'EM_ABERTO'; };
  // Busca por aluno (nome, CPF, telefone, matrícula) ou por ingresso da cota (número 015, código).
  const rows = all.filter(row => (!situation || situationOf(row) === situation) && (enrollmentMatches(query, row.enrollment) || row.tickets.some(ticket => ticketMatches(query, data, ticket))));
  const event = data.events.find(item => item.id === group.rules.eventId);
  const waiting = students.filter(item => !item.quotaIssued).length;
  const notReceived = students.filter(item => deliveryPending(data, item)).length;
  const dueAt = settlementDeadline(data, group);
  const totals = rows.reduce((sum, row) => ({ delivered: sum.delivered + row.delivered, paid: sum.paid + row.paid, open: sum.open + row.open }), { delivered: 0, paid: 0, open: 0 });
  const initial = group.details?.initialTickets ?? 10;
  const [summary, setSummary] = useState('');
  const [delivering, setDelivering] = useState<string | null>(null);
  const [auditing, setAuditing] = useState(false);
  const [deal, setDeal] = useState<string | null>(null);
  return <section className={`${card} grid gap-4 p-4 sm:p-6`}>
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.id} onChange={event => onPick(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>
      <button type="button" className={`${secondary} min-h-11 gap-2 max-sm:w-full`} aria-haspopup="dialog" onClick={() => setEditingDeal(true)}><FontAwesomeIcon icon={faSliders} aria-hidden="true" />Editar combinado</button>
      <Link href={appHref('/admin/turmas')} className={`${secondary} min-h-11 gap-2 max-sm:w-full`}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar turma</Link>
      <button type="button" className={`${secondary} min-h-11 gap-2 max-sm:w-full`} aria-haspopup="dialog" onClick={() => { setSummary(''); setAuditing(true); }}><FontAwesomeIcon icon={faListCheck} aria-hidden="true" />Auditar vínculos</button>
      <button type="button" className={`${secondary} min-h-11 gap-2 max-sm:w-full`} disabled={!event} title={event ? `Todos os ingressos do baile ${event.title}, um por número` : 'Defina o baile no combinado da turma'} onClick={() => event && downloadRelation(data, event.id, event.title)}><FontAwesomeIcon icon={faFileCsv} aria-hidden="true" />Relação dos ingressos (CSV)</button>
      <SendMessageLink data={data} category="INGRESSOS" groupIds={[group.id]} ids={rows.map(row => `i:${row.enrollment.id}`)} className={`${secondary} min-h-11 gap-2 max-sm:w-full`} />
    </div>
    {event ? <dl className="grid gap-x-4 gap-y-1 rounded-xl bg-[var(--soft)] p-3 text-sm sm:grid-cols-2">
      <div><dt className="inline text-[var(--muted)]">Baile: </dt><dd className="inline font-semibold">{event.title}</dd></div>
      <div><dt className="inline text-[var(--muted)]">Ingressos por aluno: </dt><dd className="inline font-semibold">{initial}, compromisso de {group.rules.quotaSize}</dd></div>
      <div><dt className="inline text-[var(--muted)]">Entrega: </dt><dd className="inline font-semibold">{deliveryLesson(group)}ª aula, com assinatura do recebimento</dd></div>
      <div><dt className="inline text-[var(--muted)]">Prazo de acerto: </dt><dd className="inline font-semibold">{dueAt ? localDate(dueAt) : 'data do baile não definida'}</dd></div>
      <div><dt className="inline text-[var(--muted)]">Termo: </dt><dd className="inline font-semibold">{group.rules.requireTerm && group.rules.termGates?.delivery !== false ? 'exigido para a entrega' : 'não segura a entrega'}</dd></div>
      <div><dt className="inline text-[var(--muted)]">Benefício: </dt><dd className="inline font-semibold">a cada {group.details?.courtesyEvery ?? 10} pagos</dd></div>
      <p className="text-xs text-[var(--muted)] sm:col-span-2">Mudanças no combinado valem para as novas inscrições; quem já confirmou mantém as condições aceitas.</p>
    </dl> : <p className="text-sm text-[var(--muted)]">Defina o baile dos ingressos em “Editar combinado” para configurar os ingressos.</p>}
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"><Stat label="Alunos" value={students.length} /><Stat label="Aguardando entrega" value={waiting} /><Stat label="Não recebidos" value={notReceived} tone={notReceived ? 'warn' : undefined} /><Stat label="Entregues" value={totals.delivered} /><Stat label="Pagos" value={totals.paid} tone="ok" /><Stat label="Sem baixa" value={totals.open} tone={totals.open ? 'warn' : undefined} /></dl>
    <Feedback error={action.error} message={summary} />
    <div className="flex flex-wrap items-center gap-3"><Search value={query} onChange={setQuery} label="Buscar ingressos" placeholder="Aluno, CPF, telefone ou nº do ingresso" />
      <label className="min-w-0 basis-52 max-sm:flex-1"><span className="sr-only">Situação dos ingressos</span><select className={inputStyle} value={situation} onChange={event => setSituation(event.target.value as typeof situation)}><option value="">Todas as situações</option><option value="SEM_COTA">Aguardando entrega</option><option value="NAO_RECEBIDOS">Não recebidos na aula da entrega</option><option value="EM_ABERTO">Ingressos em aberto</option><option value="EM_ANALISE">Baixa em análise</option><option value="CUMPRIDA">Compromisso cumprido</option></select></label>
      {(query || situation) && <span role="status" className="text-sm text-[var(--muted)]">{rows.length} de {all.length} aluno(s)</span>}</div>
    {rows.length ? <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-0"><table aria-label="Ingressos por aluno" className="cg-mobile-table w-full min-w-[52rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-3">Termo</th><th className="px-3 text-center">Entregues</th><th className="px-3 text-center">Pagos / compromisso</th><th className="px-3 text-center">Em aberto</th><th className="px-3 text-center">Em análise</th><th className="px-3">Prazo</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(row => { const signed = Boolean(currentAcceptance(data, row.enrollment)); const summary = dealSummary(data, row.enrollment); const met = summary.settled >= summary.commitment; const id = row.enrollment.id; const name = row.enrollment.participant.name;
        const unsigned = data.tickets.filter(ticket => ticket.enrollmentId === id && ticket.finance !== 'CANCELADO' && !(row.enrollment.ticketReceipts ?? []).some(item => item.codes.includes(ticket.code))).length;
        const hasTickets = data.tickets.some(ticket => ticket.enrollmentId === id);
        const blockedPaper = !event ? 'Defina o baile no combinado da turma' : !row.enrollment.quotaIssued ? 'Para a primeira entrega, use “Entregar com assinatura” (aceita os números do bloco)' : '';
        const open = expanded === id; const actionsId = `acoes-cota-${id}`;
        const gate = row.enrollment.quotaIssued ? undefined : termGate(data, group, row.enrollment, 'delivery');
        const note = !event ? 'Defina o baile dos ingressos em “Editar combinado” para entregar ingressos.' : gate === null ? 'Termo pendente: colete a assinatura do termo ou registre uma autorização excepcional na ficha do aluno antes de entregar.' : undefined;
        return <Fragment key={id}><tr className={`align-middle ${open ? 'bg-[var(--soft)]' : ''}`}>
        <td data-label="Aluno" className="py-3 pl-5"><b>{row.enrollment.participant.name}</b>{numberRange(row.tickets) && <span className="block text-xs tabular-nums text-[var(--muted)]">{numberRange(row.tickets)}</span>}{row.courtesies > 0 && <span className={`${chip} ${tones.ok} ml-2`}><FontAwesomeIcon icon={faGift} aria-hidden="true" />{row.courtesies} cortesia(s)</span>}</td>
        <td data-label="Termo" className="px-3">{signed ? <span className={`${chip} ${tones.ok}`}>Assinado</span> : group.rules.requireTerm ? <span className={`${chip} ${tones.warn}`}>Pendente</span> : <span className={`${chip} ${tones.off}`}>Não exigido</span>}</td>
        <td data-label="Entregues" className="px-3 text-center"><span className="grid justify-items-center gap-1"><DeliveryChip summary={summary} onOpen={() => setDeal(id)} />{summary.linked > 0 && <span className="text-xs tabular-nums text-[var(--muted)]">{summary.received} de {summary.linked} com recibo</span>}</span></td>
        <td data-label="Pagos / compromisso" className="px-3 text-center tabular-nums"><b className={met ? 'text-gaucho-green' : ''}>{summary.settled}</b> / {summary.commitment}</td>
        <td data-label="Em aberto" className="px-3 text-center tabular-nums">{row.open}</td>
        <td data-label="Em análise" className="px-3 text-center tabular-nums">{row.reserved}</td>
        <td data-label="Prazo" className="px-3">{row.open ? row.enrollment.quotaPlan ? <DueChip plan={row.enrollment.quotaPlan} /> : '—' : row.enrollment.quotaIssued ? <span className={`${chip} ${tones.ok}`}>Em dia</span> : '—'}</td>
        <td data-label="Ações" className="pr-5 text-right"><ActionsToggle open={open} onToggle={() => setExpanded(open ? null : id)} controls={actionsId} label={`Ações dos ingressos de ${name}`} /></td>
      </tr>
      {open && <ActionsRow id={actionsId} colSpan={8} note={note}>
        {!row.enrollment.quotaIssued && <button type="button" className={`${small} border-gaucho-green text-gaucho-green`} disabled={!event || gate === null} onClick={() => { setSummary(''); setDelivering(id); }}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Entregar com assinatura</button>}
        <button type="button" className={row.open ? `${small} border-gaucho-green text-gaucho-green` : small} disabled={!row.open} title={row.open ? `${row.open} ingresso(s) em aberto` : 'Nenhum ingresso em aberto'} onClick={() => setSettling(id)}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Dar baixa{row.open ? ` (${row.open})` : ''}</button>
        <button type="button" className={small} disabled={!row.enrollment.quotaIssued || !event} onClick={() => setAdding(id)}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Mais ingressos</button>
        <button type="button" className={small} disabled={Boolean(blockedPaper)} title={blockedPaper || 'Registrar os números do bloco impresso'} onClick={() => setPaper(id)}><FontAwesomeIcon icon={faTicketSimple} aria-hidden="true" />Em papel</button>
        <button type="button" className={small} disabled={!hasTickets} title="Ver, devolver, cancelar ou desfazer a entrega" onClick={() => { setReceiptFor(false); setManaging(id); }}><FontAwesomeIcon icon={faListCheck} aria-hidden="true" />Ingressos</button>
        <button type="button" className={small} disabled={!unsigned} title={unsigned ? `${unsigned} ingresso(s) sem recibo assinado` : 'Nenhum ingresso aguardando recibo'} onClick={() => { setReceiptFor(true); setManaging(id); }}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Assinar recebimento{unsigned ? ` (${unsigned})` : ''}</button>
        <button type="button" className={small} onClick={() => setDeal(id)}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Visualizar combinado</button>
        <Link href={appHref(`/admin/alunos/${id}`)} className={small}><FontAwesomeIcon icon={faUser} aria-hidden="true" />Ficha do aluno</Link>
        <SendButtons row phone={row.enrollment.participant.phone} email={row.enrollment.participant.email} {...renderMessage(data, 'cota-resumo', { nome: firstName(name), entregues: row.delivered, pagos: row.paid, abertos: row.open + row.reserved, compromisso: row.commitment, prazo: row.enrollment.quotaPlan ? dueLabel(row.enrollment.quotaPlan) : 'a combinar' })} target={{ enrollmentId: id }} />
      </ActionsRow>}
      </Fragment>; })}</tbody>
    </table></div> : <Empty>{all.length ? 'Nenhum aluno com essa busca ou situação.' : 'Nenhum aluno inscrito nesta turma.'}</Empty>}
    {settling && <QuotaSettleDialog data={data} enrollment={data.enrollments.find(item => item.id === settling)!} onClose={() => setSettling(null)} />}
    {editingDeal && <TicketDealDialog data={data} group={group} onClose={() => setEditingDeal(false)} onSaved={message => { setSummary(message); setEditingDeal(false); }} />}
    {delivering && <TicketDeliveryDialog data={data} group={group} enrollment={data.enrollments.find(item => item.id === delivering)!} onClose={() => setDelivering(null)} onDone={text => { setDelivering(null); setSummary(text); }} />}
    {deal && <DealDialog data={data} enrollment={data.enrollments.find(item => item.id === deal)!} onClose={() => setDeal(null)} />}
    {auditing && <LinkAuditDialog data={data} groupId={group.id} onClose={() => setAuditing(false)} onDone={text => { setAuditing(false); setSummary(text); }} />}
    {managing && <QuotaTicketsDialog data={data} enrollment={data.enrollments.find(item => item.id === managing)!} receipt={receiptFor} onClose={() => setManaging(null)} onDone={setSummary} />}
    {paper && event && <PaperTicketsDialog data={data} event={event} target={{ kind: 'cota', enrollment: data.enrollments.find(item => item.id === paper)! }} onClose={() => setPaper(null)} onDone={setSummary} />}
    {adding && <ExtraDialog enrollment={data.enrollments.find(item => item.id === adding)!} onClose={() => setAdding(null)} />}
  </section>;
}

function QuotaSettleDialog({ data, enrollment, onClose }: { data: LocalData; enrollment: Enrollment; onClose: () => void }) {
  const action = useLocalAction();
  const open = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO');
  const [codes, setCodes] = useState<string[]>([]);
  const [evidence, setEvidence] = useState('');
  const formId = 'baixa-cota';
  const toggle = (code: string) => setCodes(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
  return <AdminDialog title="Baixa de ingressos do aluno" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !codes.length || !evidence.trim()}>Dar baixa em {codes.length} ingresso(s) · {brl(open.filter(item => codes.includes(item.code)).reduce((sum, item) => sum + item.price, 0))}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => settleQuotaManually(enrollment.id, codes, evidence)).then(count => { if (count) onClose(); }); }}>
      <div className="flex items-center justify-between gap-3"><b className="text-sm">{open.length} ingresso(s) em aberto</b><button type="button" className={small} onClick={() => setCodes(codes.length === open.length ? [] : open.map(item => item.code))}>{codes.length === open.length ? 'Limpar' : 'Marcar todos'}</button></div>
      <ul className="grid max-h-64 gap-1.5 overflow-y-auto sm:grid-cols-2">{open.map(item => <li key={item.code}><label className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="checkbox" className="size-4 accent-[#005b25]" checked={codes.includes(item.code)} onChange={() => toggle(item.code)} /><span className="text-xs"><b className="tabular-nums">{ticketLabel(item)}</b>{item.number ? <span className="block font-mono text-[10px] text-[var(--muted)]">{item.code}</span> : null}</span><span className="ml-auto tabular-nums">{brl(item.price)}</span></label></li>)}</ul>
      <Field label="Forma de pagamento e referência do comprovante" required value={evidence} onChange={event => setEvidence(event.target.value)} placeholder="Ex.: Pix · comprovante de 06/12" />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function ExtraDialog({ enrollment, onClose }: { enrollment: Enrollment; onClose: () => void }) {
  const action = useLocalAction();
  const [quantity, setQuantity] = useState(5);
  const [reason, setReason] = useState('');
  const formId = 'ingressos-extras';
  return <AdminDialog title="Entregar mais ingressos" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || quantity < 1}>Entregar {quantity} ingresso(s)</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => addExtraTickets(enrollment.id, quantity, reason)).then(count => { if (count) onClose(); }); }}>
      <p className="text-sm text-[var(--muted)]">Para quando o aluno pede mais ingressos na aula ou pelo WhatsApp. Eles entram em aberto, para baixa.</p>
      <Field label="Quantidade" type="number" min={1} max={30} required value={quantity} onChange={event => setQuantity(Number(event.target.value))} />
      <Field label="Como foi pedido (opcional)" value={reason} onChange={event => setReason(event.target.value)} placeholder="Ex.: pediu na aula de 06/12" />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

// Pop-up do benefício: o aluno vendeu 10 ingressos (ou o múltiplo configurado) e a equipe decide cortesia, mesa ou recusa.
function BenefitDialog({ data, benefits, onClose }: { data: LocalData; benefits: Benefit[]; onClose: () => void }) {
  const action = useLocalAction();
  const [note, setNote] = useState('');
  const benefit = benefits[0];
  const enrollment = data.enrollments.find(item => item.id === benefit.enrollmentId);
  const group = data.groups.find(item => item.id === benefit.groupId);
  const decide = (decision: 'CORTESIA' | 'MESA' | 'RECUSADO') => void action.run(() => decideBenefit(benefit.id, decision, note), decision === 'CORTESIA' ? 'Cortesia liberada.' : decision === 'MESA' ? 'Mesa liberada.' : 'Benefício recusado.').then(() => setNote(''));
  return <AdminDialog title="Benefício por vendas" subtitle={benefits.length > 1 ? `1 de ${benefits.length} pendentes` : 'Meta de vendas atingida'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={() => decide('RECUSADO')}><FontAwesomeIcon icon={faXmark} className="mr-2" aria-hidden="true" />Recusar</button><button type="button" className={secondary} disabled={action.busy} onClick={() => decide('MESA')}><FontAwesomeIcon icon={faChair} className="mr-2" aria-hidden="true" />Liberar mesa</button><button type="button" className={primary} disabled={action.busy} onClick={() => decide('CORTESIA')}><FontAwesomeIcon icon={faGift} className="mr-2" aria-hidden="true" />Liberar cortesia</button></>}>
    <div className="grid gap-4">
      <div className="flex items-center gap-4 rounded-2xl bg-gaucho-gold/20 p-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-2xl text-gaucho-ink"><FontAwesomeIcon icon={faAward} aria-hidden="true" /></span><p><b className="block font-display text-xl">{enrollment?.participant.name}</b><span className="text-sm">vendeu <b>{benefit.milestone} ingressos</b> com baixa em {group?.title}. Libere o benefício combinado.</span></p></div>
      <Field label="Observação (obrigatória para recusar)" value={note} onChange={event => setNote(event.target.value)} />
      <Feedback error={action.error} message={action.message} />
    </div>
  </AdminDialog>;
}

function RequestLine({ request, data }: { request: QuotaRequest; data: LocalData }) {
  const action = useLocalAction();
  const owner = data.enrollments.find(item => item.id === request.enrollmentId);
  return <div className="grid gap-3 rounded-xl border border-[var(--line)] p-4">
    <p className="text-sm"><b>{owner?.participant.name ?? 'Matrícula'}</b> · {request.codes.length} ingresso(s) · {brl(request.total)} · {request.status.replace('_', ' ').toLowerCase()} · {localDate(request.createdAt)}</p>
    <form className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(() => updateQuotaRequest(request.id, fields.get('status') as 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA', String(fields.get('evidence'))), 'Solicitação atualizada.');
    }}>
      <Field name="evidence" label="Referência ou justificativa" required={request.status === 'LINK_ENVIADO'} />
      <label className="grid gap-1.5 text-sm font-semibold">Operação<select className={inputStyle} name="status" defaultValue={request.status === 'LINK_ENVIADO' ? 'PAGA' : 'LINK_ENVIADO'}>
        {request.status === 'NOVA' && <option value="EM_ANALISE">Colocar em análise</option>}
        {request.status === 'LINK_ENVIADO' ? <option value="PAGA">Confirmar pagamento</option> : <option value="LINK_ENVIADO">Aprovar cobrança</option>}
        <option value="REJEITADA">Devolver solicitação</option>
      </select></label>
      <button className={`${secondary} w-fit`} disabled={action.busy}>Atualizar</button>
    </form>
    <Feedback error={action.error} message={action.message} />
  </div>;
}
