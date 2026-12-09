'use client';
import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faCartShopping, faLocationDot, faMinus, faPlus, faTicket, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { singleUnit, useCart, type CartItem } from '@/app/_shared/components/providers/CartProvider';
import { formatCurrency } from '@/app/_shared/utils/publicFormatters';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { MAX_CART_QUANTITY } from '@/app/_shared/services/store/types';
import { needsHolders } from '@/app/(loja)/(vendas)/_components/checkout/TicketHolders';
import { CheckoutShell, MobileBar, SummaryPanel } from '@/app/(loja)/(vendas)/_components/checkout/CheckoutLayout';

const typeLabel = (item: CartItem) => item.kind === 'PRODUCT' ? 'Produto' : item.kind === 'COURSE' ? 'Curso online' : item.snapshot.type === 'CURSO' ? 'Turma presencial' : item.snapshot.type === 'BAILE' ? 'Baile' : 'Evento';
const itemDate = (value?: string) => { const date = value ? new Date(value) : null; return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: localDataMode ? 'America/Sao_Paulo' : 'UTC' }) : 'Data a confirmar'; };
const unitLabel = (item: CartItem) => item.kind === 'PRODUCT' ? 'un.' : item.kind === 'COURSE' || item.snapshot.type === 'CURSO' ? 'inscrição' : 'ingresso';
const unitPrice = (item: CartItem) => Number(item.snapshot.startingPrice ?? 0);

export default function CartPage() {
  const cart = useCart(); const { user } = useAuth(); const router = useRouter();
  const [confirmClear, setConfirmClear] = useState(false);
  const total = formatCurrency(cart.subtotal);
  const action = { label: 'Continuar', onClick: () => router.push(user ? '/checkout' : '/login?returnTo=/checkout') };
  const tickets = cart.items.filter(needsHolders).reduce((sum, item) => sum + item.quantity, 0);

  return <CheckoutShell step={0} back={{ href: '/loja', label: 'Continuar comprando' }} eyebrow="Loja Coração Gaúcho" title="Seu carrinho">
    {cart.error && <p role="status" className="mt-6 rounded-xl border border-gaucho-red/20 bg-gaucho-red/10 p-4 text-sm font-bold text-gaucho-red">{cart.error}</p>}
    {!cart.ready ? <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="h-64 animate-pulse rounded-3xl bg-black/10" /><div className="h-72 animate-pulse rounded-3xl bg-black/10" /></div>
      : cart.items.length === 0 ? <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-[0_12px_35px_rgba(40,30,15,0.08)]"><span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gaucho-paper text-2xl text-gaucho-green"><FontAwesomeIcon icon={faCartShopping} aria-hidden="true" /></span><h2 className="mt-5 text-2xl font-black">Seu carrinho está vazio</h2><p className="mt-2 text-black/60">Escolha um baile, uma turma ou um produto para começar.</p><Link href={appHref('/loja')} className="mt-6 inline-block rounded-xl bg-gaucho-red px-7 py-3 font-black text-white">Explorar a loja</Link></div>
      : <>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="rounded-3xl bg-white shadow-[0_12px_35px_rgba(40,30,15,0.08)]">
            <header className="flex items-center justify-between gap-3 border-b border-black/10 px-5 py-4 sm:px-6"><h2 className="font-black">{cart.count} {cart.count === 1 ? 'item' : 'itens'}</h2>
              {confirmClear ? <span role="group" aria-label="Confirmar esvaziar carrinho" className="flex items-center gap-3 text-sm"><b>Remover tudo?</b><button type="button" onClick={() => { cart.clear(); setConfirmClear(false); }} className="min-h-11 font-black text-gaucho-red">Sim</button><button type="button" onClick={() => setConfirmClear(false)} className="min-h-11 font-bold text-black/60">Não</button></span>
                : <button type="button" onClick={() => setConfirmClear(true)} className="min-h-11 text-sm font-bold text-black/50 hover:text-gaucho-red">Esvaziar carrinho</button>}
            </header>
            <ul className="divide-y divide-black/10">{cart.items.map(item => <CartLine key={item.key} item={item} />)}</ul>
            {tickets > 0 && <p className="flex items-center gap-3 rounded-b-3xl bg-gaucho-green/5 px-5 py-4 text-sm text-black/70 sm:px-6"><FontAwesomeIcon icon={faTicket} aria-hidden="true" className="text-gaucho-green" />Na próxima etapa você informa nome e CPF de quem vai usar {tickets === 1 ? 'o ingresso' : `os ${tickets} ingressos`}.</p>}
          </div>
          <SummaryPanel lines={cart.items.map(item => ({ key: item.key, label: `${item.quantity} × ${item.snapshot.title}`, value: unitPrice(item) ? formatCurrency(unitPrice(item) * item.quantity) : 'Gratuito' }))}
            rows={[{ key: 'sub', label: 'Subtotal', value: total }, { key: 'tax', label: cart.items.some(item => item.kind === 'PRODUCT') ? 'Frete e taxas' : 'Taxas', value: 'Na revisão' }]} totalLabel="Total estimado" total={total} action={action}>
            <p className="mt-3 text-center text-xs leading-5 text-black/55">{user ? 'Valores e disponibilidade são confirmados na revisão.' : 'Você entra na sua conta antes da revisão. O carrinho fica salvo.'}</p>
          </SummaryPanel>
        </div>
        <MobileBar totalLabel="Total estimado" total={total} action={action} />
      </>}
  </CheckoutShell>;
}

function CartLine({ item }: { item: CartItem }) {
  const cart = useCart();
  const unit = unitPrice(item);
  const href = item.snapshot.href ?? '/loja';
  const place = [item.snapshot.place, item.snapshot.city].filter(Boolean).join(' · ');
  return <li className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 p-5 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:p-6">
    <Link href={appHref(href)} className="relative aspect-square overflow-hidden rounded-2xl bg-gaucho-paper">{item.snapshot.image && <Image src={item.snapshot.image} alt={item.snapshot.title} fill sizes="96px" className="object-cover" />}</Link>
    <div className="min-w-0">
      <span className="text-[11px] font-black uppercase tracking-wider text-gaucho-green">{typeLabel(item)}</span>
      <h3 className="mt-0.5 text-lg font-black leading-tight"><Link href={appHref(href)} className="hover:text-gaucho-green">{item.snapshot.title}</Link></h3>
      <div className="mt-1 space-y-0.5 text-sm text-black/60">
        {item.kind === 'EVENT' && <p><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="mr-2 w-3.5 text-gaucho-green" />{itemDate(item.snapshot.date)}</p>}
        {item.kind === 'EVENT' && place && <p className="truncate"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="mr-2 w-3.5 text-gaucho-green" />{place}</p>}
        {item.kind === 'PRODUCT' && item.variantLabel && <p>Tamanho {item.variantLabel}</p>}
        {item.kind === 'COURSE' && <p>Acesso liberado na Minha conta após o pagamento</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {singleUnit(item) ? <span className="text-sm font-bold text-black/55">1 {unitLabel(item)}</span> : <div className="flex h-10 items-center rounded-xl border border-black/15">
          <button type="button" aria-label={`Diminuir quantidade de ${item.snapshot.title}`} disabled={item.quantity <= 1} onClick={() => cart.setQuantity(item.key, item.quantity - 1)} className="h-full w-10 rounded-l-xl hover:bg-gaucho-paper disabled:opacity-30"><FontAwesomeIcon icon={faMinus} aria-hidden="true" /></button>
          <output aria-label="Quantidade" className="w-8 text-center font-display text-lg font-extrabold">{item.quantity}</output>
          <button type="button" aria-label={`Aumentar quantidade de ${item.snapshot.title}`} disabled={item.quantity >= MAX_CART_QUANTITY} onClick={() => cart.setQuantity(item.key, item.quantity + 1)} className="h-full w-10 rounded-r-xl hover:bg-gaucho-paper disabled:opacity-30"><FontAwesomeIcon icon={faPlus} aria-hidden="true" /></button>
        </div>}
        <button type="button" aria-label={`Remover ${item.snapshot.title}`} onClick={() => cart.remove(item.key)} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-black/50 hover:bg-red-50 hover:text-red-700"><FontAwesomeIcon icon={faTrash} aria-hidden="true" />Remover</button>
      </div>
    </div>
    <p className="col-span-2 flex items-baseline justify-between gap-2 sm:col-span-1 sm:block sm:text-right"><b className="font-display text-xl sm:block">{unit > 0 ? formatCurrency(unit * item.quantity) : 'Gratuito'}</b>{unit > 0 && <span className="text-xs text-black/50">{formatCurrency(unit)} / {unitLabel(item)}</span>}</p>
  </li>;
}
