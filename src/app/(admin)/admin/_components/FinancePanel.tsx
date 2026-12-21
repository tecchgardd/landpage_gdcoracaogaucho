'use client';

import { Fragment, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward, faTriangleExclamation, faChair, faCheck, faGift, faReceipt, faXmark , faPrint } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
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
import { decideBenefit, orderMessageEmail } from '@/app/_shared/services/local/course';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { orderLabel } from '@/app/_shared/services/local/transport';
import { requestExpiry, updateQuotaRequest } from '@/app/_shared/services/local/workflow';
import { staffPaymentLabels, type Benefit, type LocalData, type LocalOrder, type OrderStatus, type QuotaRequest, type StaffPayment } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { QuotaGroup } from './TicketGroupPanel';
import { PaymentLinkButton } from './PaymentLinkButton';
import { card, chip, docHref, Empty, firstName, orderCode, plain, PrintLink, Search, SendButtons, small, tones } from './CourseKit';
import { paymentLabel } from './StudentsPanel';
import { RowMenu, rowMenuButton } from './RowMenu';
import { dueLabel, quotaOverdue } from '@/app/_shared/services/local/deadlines';
import { financeSegments, itemSegment, type FinanceFilter } from '@/app/_shared/services/local/financeReporting';
import { FilterBar, FilterSelect, sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

const statusTone: Record<OrderStatus, keyof typeof tones> = { PAGO: 'ok', PENDENTE: 'warn', EXPIRADO: 'off', FALHOU: 'bad', CANCELADO: 'off', ESTORNADO: 'bad' };
const buyerOf = (data: LocalData, order: LocalOrder) => { const account = data.accounts.find(item => item.id === order.accountId); const person = order.participants?.[0]; return { name: account?.profile.name ?? person?.name ?? 'Cliente', phone: account?.profile.phone || person?.phone || '', email: account?.profile.email || person?.email || '' }; };

const orderSortColumns = [['pedido', 'Pedido'], ['cliente', 'Cliente'], ['itens', 'Itens'], ['pagamento', 'Pagamento'], ['situacao', 'Situação'], ['total', 'Total']] as const;
type OrderSortKey = typeof orderSortColumns[number][0];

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
  const { sort, sortBy, choose } = useSort<OrderSortKey>('pedido', true);
  useEffect(() => { const id = Number(new URLSearchParams(window.location.search).get('pedido')); if (id) { setSettling(id); setFilter('todos'); } }, []);
  const [notice, setNotice] = useState('');
  const [linkError, setLinkError] = useState('');
  const term = plain(query);
  const matching = data.orders.filter(order => (!segment || order.items.some(item => itemSegment(item) === segment)) && (!term || plain(`${orderCode(order.id)} ${buyerOf(data, order).name} ${order.participants?.map(item => item.name).join(' ') ?? ''} ${order.items.map(item => item.name).join(' ')}`).includes(term)));
  const counts = { PENDENTE: matching.filter(item => orderStatus(item) === 'PENDENTE').length, PAGO: matching.filter(item => orderStatus(item) === 'PAGO').length, todos: matching.length };
  const orders = sortRows(matching.filter(order => filter === 'todos' || orderStatus(order) === filter), sort, (order, key) => {
    const status = orderStatus(order);
    return { pedido: Date.parse(order.createdAt), cliente: buyerOf(data, order).name, itens: order.items[0]?.name, pagamento: status === 'PENDENTE' ? 'A definir' : paymentLabel(order), situacao: orderLabel(order), total: order.total }[key];
  }, (a, b) => b.id - a.id);
  const target = data.orders.find(item => item.id === settling);
  return <div className="grid gap-4">
    <section className={`${card} grid gap-3 p-3 sm:p-4`}>
      <div role="tablist" aria-label="Situação" className="grid w-fit grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full">
        {([['PENDENTE', 'A receber'], ['PAGO', 'Pagos'], ['todos', 'Todos']] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`rounded-md px-3 py-2 ${filter === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label} <span className="tabular-nums opacity-60">{counts[key]}</span></button>)}
      </div>
      <FilterBar>
        <Search value={query} onChange={setQuery} label="Buscar pedido" placeholder="Código, nome ou item" />
        <FilterSelect label="Atividade do pedido" value={segment ?? ''} onChange={value => setSegment(value as FinanceFilter['segment'])}><option value="">Todas as atividades</option>{Object.entries(financeSegments).filter(([key]) => key !== 'GERAL').map(([key, label]) => <option key={key} value={key}>{label}</option>)}</FilterSelect>
        <SortSelect columns={orderSortColumns} sort={sort} onChange={choose} />
      </FilterBar>
    </section>
    {notice && <Feedback message={notice} />}
    {linkError && <Feedback error={linkError} />}
    {orders.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Pedidos" className="cg-mobile-table w-full min-w-[60rem] text-sm">
      <thead className={theadClass}><tr className={theadRow}>{orderSortColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} align={key === 'total' ? 'right' : 'left'} />)}<th scope="col" className="pr-5"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{orders.map(order => { const status = orderStatus(order); const buyer = buyerOf(data, order); return <Fragment key={order.id}><tr className="align-middle">
        <td data-label="Pedido" className="py-3 pl-5"><b className="font-mono">{orderCode(order.id)}</b><span className="block text-xs text-[var(--muted)]">{localDate(order.createdAt)}</span></td>
        <td data-label="Cliente" className="px-3">{buyer.name}{order.participants && order.participants.length > 1 && <span className="block text-xs text-[var(--muted)]">+{order.participants.length - 1} participante(s)</span>}</td>
        <td data-label="Itens" className="px-3 text-xs">{order.items.map(item => <span key={item.key ?? item.name} className="block">{item.quantity} × {item.name}</span>)}</td>
        <td data-label="Pagamento" className="px-3 text-xs font-semibold">{status === 'PENDENTE' ? (order.method ? `${order.method === 'PIX' ? 'Pix' : 'Cartão'} escolhido no site` : 'A definir') : paymentLabel(order)}</td>
        <td data-label="Situação" className="px-3"><span className={`${chip} ${tones[statusTone[status]]}`}>{orderLabel(order)}</span></td>
        <td data-label="Total" className="px-3 text-right font-bold tabular-nums">{brl(order.total)}</td>
        <td data-label="Ações" className="pr-3 text-right"><RowMenu label={`Ações do pedido ${orderCode(order.id)}`} title={`Pedido ${orderCode(order.id)} · ${buyer.name}`}
          note={status === 'PENDENTE' || status === 'PAGO' ? undefined : 'Pedido sem pagamento em aberto: sem ações disponíveis.'}
          items={[
            (status === 'PENDENTE' || status === 'PAGO') && { label: status === 'PENDENTE' ? 'Dar baixa' : 'Estorno', icon: status === 'PENDENTE' ? faCheck : faReceipt, strong: status === 'PENDENTE', onSelect: () => { setNotice(''); setSettling(order.id); } },
            status === 'PAGO' && { label: 'Recibo', icon: faPrint, href: docHref('recibo', { id: order.id }), newTab: true }
          ]}>
          {status === 'PENDENTE' && order.total > 0 && <PaymentLinkButton className={rowMenuButton} order={order} onError={setLinkError} />}
          {status === 'PAGO' && <SendButtons row phone={buyer.phone} email={orderMessageEmail(data, order)} {...receiptMessage(data, order)} target={{ orderId: order.id }} />}
        </RowMenu></td>
      </tr>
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
  const [benefitOpen, setBenefitOpen] = useState(false);
  return <div className="grid gap-4">
    {pendingBenefits.length > 0 && <section role="alert" className={`${card} flex flex-wrap items-center justify-between gap-3 border-gaucho-gold bg-gaucho-gold/15 p-4`}><p className="flex items-start gap-2 text-sm font-bold"><FontAwesomeIcon icon={faAward} className="mt-0.5 text-gaucho-ink" aria-hidden="true" />{pendingBenefits.length === 1 ? '1 aluno bateu a meta de vendas e tem benefício para liberar.' : `${pendingBenefits.length} alunos bateram a meta de vendas e têm benefício para liberar.`}</p><button type="button" className={primary} onClick={() => setBenefitOpen(true)}>Ver benefícios</button></section>}
    <OverdueQuotas data={data} />
    {group ? <QuotaGroup key={group.id} data={data} group={group} groups={groups} onPick={setPicked} /> : <Empty>Nenhuma turma em andamento.</Empty>}
    {requests.length > 0 && <Panel title="Pedidos de baixa e links de pagamento">{requests.map(item => <RequestLine key={item.id} request={item} data={data} />)}</Panel>}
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
    <p className="text-sm"><b>{owner?.participant.name ?? 'Matrícula'}</b> · {request.codes.length} ingresso(s) · {brl(request.total)} · {request.gateway ? 'link do Asaas aguardando pagamento' : request.status.replace('_', ' ').toLowerCase()} · {localDate(request.createdAt)}{request.createdBy ? ` · gerado por ${request.createdBy}` : ''}</p>
    {request.gateway?.invoiceUrl && <a href={request.gateway.invoiceUrl} target="_blank" rel="noreferrer" className="break-all text-xs font-semibold text-[var(--accent)] underline">{request.gateway.invoiceUrl}</a>}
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
