'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faCreditCard, faLock, faTicket } from '@fortawesome/free-solid-svg-icons';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { brl, Feedback } from '@/app/_shared/components/local/LocalUi';
import type { LocalOrder } from '@/app/_shared/services/local/types';
import type { TicketHolder } from '@/app/_shared/services/store/types';
import { rememberCheckoutOrder } from '../../_services/checkoutRecovery';
import { TicketHolderFields, cleanHolders, fillHolders, holdersComplete } from './TicketHolders';

// Modo servidor com Asaas ligado: o cliente paga na fatura do Asaas (Pix ou cartão). Os dados do cartão nunca passam
// pelo site. O pedido é liberado quando o Asaas avisa o pagamento (webhook), e a volta cai em /checkout/sucesso.
let configured: Promise<boolean> | undefined;
export function useAsaas() {
  const [state, setState] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    configured ??= fetch('/api/pagamentos/asaas', { cache: 'no-store' }).then(response => response.json()).then((body: { data?: { configured?: boolean } }) => Boolean(body.data?.configured)).catch(() => false);
    void configured.then(value => { if (alive) setState(value); });
    return () => { alive = false; };
  }, []);
  return state;
}

export function AsaasPayment({ order, fallback }: { order: LocalOrder; fallback: ReactNode }) {
  const enabled = useAsaas();
  const eventItems = order.items.filter(item => item.itemType === 'EVENT' && item.eventId);
  const [holders, setHolders] = useState<Record<string, TicketHolder[]>>(() => Object.fromEntries(eventItems.map(item => [String(item.eventId), fillHolders(item.quantity, order.holders?.[String(item.eventId)] ?? item.holders)])));
  const [needsHolderForm] = useState(() => !eventItems.every(item => holdersComplete(fillHolders(item.quantity, order.holders?.[String(item.eventId)] ?? item.holders))));
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (enabled === null) return <div className="mt-8 h-64 animate-pulse rounded-3xl bg-black/10" />;
  if (!enabled) return <>{fallback}</>;
  const pay = async () => {
    if (!eventItems.every(item => holdersComplete(holders[String(item.eventId)] ?? []))) { setShowErrors(true); document.getElementById('portadores')?.scrollIntoView({ behavior: 'smooth' }); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/pagamentos/asaas', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, holders: Object.fromEntries(Object.entries(holders).map(([key, value]) => [key, cleanHolders(value)])) }) });
      const body = await response.json().catch(() => ({})) as { data?: { invoiceUrl?: string }; message?: string };
      if (!response.ok || !body.data?.invoiceUrl) throw new Error(body.message || 'Não foi possível abrir o pagamento.');
      rememberCheckoutOrder(order.id);
      window.location.assign(body.data.invoiceUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível abrir o pagamento.');
      setBusy(false);
    }
  };
  return <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
    <div className="space-y-5">
      {needsHolderForm && eventItems.length > 0 && <section id="portadores" className="scroll-mt-28 rounded-3xl bg-white p-5 shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-7"><h2 className="text-xl font-black">Quem vai usar os ingressos</h2><p className="mt-1 text-sm text-black/60">Nome completo e CPF de cada pessoa.</p><div className="mt-5 space-y-5">{eventItems.map(item => <fieldset key={item.eventId}><legend className="mb-3 flex items-center gap-2 font-black"><FontAwesomeIcon icon={faTicket} aria-hidden="true" className="text-gaucho-green" />{item.name}</legend><TicketHolderFields idPrefix={`asaas-${item.eventId}`} holders={holders[String(item.eventId)] ?? []} onChange={next => setHolders(current => ({ ...current, [String(item.eventId)]: next }))} showErrors={showErrors} /></fieldset>)}</div></section>}
      <section className="rounded-3xl bg-white p-5 shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-7">
        <h2 className="text-xl font-black">Pagamento seguro pelo Asaas</h2>
        <p className="mt-2 text-sm text-black/65">Você vai para a página de pagamento do Asaas e escolhe lá como pagar. Assim que o pagamento for confirmado, os itens são liberados na sua conta.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          <li className="flex items-center gap-4 rounded-2xl border border-black/10 p-4"><span className="flex size-11 items-center justify-center rounded-xl bg-gaucho-paper text-lg text-gaucho-green"><FontAwesomeIcon icon={faPix} aria-hidden="true" /></span><span><b className="block">Pix</b><span className="text-xs text-black/55">QR Code ou copia e cola, confirmação em instantes</span></span></li>
          <li className="flex items-center gap-4 rounded-2xl border border-black/10 p-4"><span className="flex size-11 items-center justify-center rounded-xl bg-gaucho-paper text-lg text-gaucho-green"><FontAwesomeIcon icon={faCreditCard} aria-hidden="true" /></span><span><b className="block">Cartão de crédito</b><span className="text-xs text-black/55">Os dados do cartão ficam só no Asaas</span></span></li>
        </ul>
        <button type="button" onClick={() => void pay()} disabled={busy} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gaucho-green px-6 font-black text-white hover:bg-gaucho-ink disabled:opacity-60 sm:w-auto">{busy ? 'Abrindo o pagamento…' : <>Pagar {brl(order.total)}<FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" /></>}</button>
        {error && <div className="mt-4"><Feedback error={error} /></div>}
        <p className="mt-4 text-xs text-black/55">Já pagou? A confirmação pode levar alguns instantes. Acompanhe em <Link href={`/minha-conta/pedidos/${order.id}`} className="font-bold text-gaucho-green underline">Meus pedidos</Link>.</p>
      </section>
    </div>
    <aside className="rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(40,30,15,0.12)] lg:sticky lg:top-28">
      <h2 className="text-xl font-black">Resumo do pedido</h2>
      <ul className="mt-5 space-y-2 border-b border-black/10 pb-4 text-sm">{order.items.map(item => <li key={item.key ?? item.name} className="flex justify-between gap-3"><span className="min-w-0 truncate text-black/70">{item.quantity} × {item.name}</span><b className="shrink-0">{brl(item.total)}</b></li>)}</ul>
      <p className="mt-4 flex items-end justify-between gap-4"><span className="font-bold">Total</span><b className="font-display text-3xl">{brl(order.total)}</b></p>
      <p className="mt-5 flex items-center gap-2 border-t border-black/10 pt-4 text-xs font-bold text-black/55"><FontAwesomeIcon icon={faLock} aria-hidden="true" className="text-gaucho-green" />Pagamento processado pelo Asaas.</p>
    </aside>
  </div>;
}
