'use client';

import { Fragment, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faReceipt } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { settleOrder } from '@/app/_shared/services/local/commerce';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { commandChanged } from '@/app/_shared/services/local/command';
import { orderMessageEmail } from '@/app/_shared/services/local/course';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { orderLabel } from '@/app/_shared/services/local/transport';
import { staffPaymentLabels, type LocalData, type LocalOrder, type OrderStatus, type StaffPayment } from '@/app/_shared/services/local/types';
import { financeSegments, itemSegment, type FinanceFilter } from '@/app/_shared/services/local/financeReporting';
import { AdminDialog } from './AdminDialog';
import { PaymentLinkButton } from './PaymentLinkButton';
import { ActionsRow, ActionsToggle, card, chip, docHref, Empty, firstName, orderCode, plain, PrintLink, Search, SendButtons, small, tones } from './CourseKit';
import { paymentLabel } from './StudentsPanel';

async function refundByAsaas(orderId: number, reason: string) {
  const response = await fetch('/api/painel/asaas/estorno', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, reason }) });
  const body = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw new Error(body.message || 'Não foi possível estornar pelo Asaas.');
  window.dispatchEvent(new Event(commandChanged));
}

// ?pedido=123 abre a baixa do pedido (links do financeiro e das mensagens). Lido uma vez, ao montar o painel.
const orderFromUrl = () => typeof window === 'undefined' ? 0 : Number(new URLSearchParams(window.location.search).get('pedido')) || 0;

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
  const [filter, setFilter] = useState<'PENDENTE' | 'PAGO' | 'todos'>(() => orderFromUrl() ? 'todos' : 'PENDENTE');
  const [settling, setSettling] = useState<number | null>(() => orderFromUrl() || null);
  const [expanded, setExpanded] = useState<number | null>(null);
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
