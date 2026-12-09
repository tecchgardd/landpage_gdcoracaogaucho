'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCartShopping, faCheck, faLock, faRotateRight, faTicket, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { useCart, type CartItem } from '@/app/_shared/components/providers/CartProvider';
import { meService, validatedKey, type CartValidation, type CheckoutResult, type Profile, type ValidatedItem } from '@/app/_shared/services/account/meService';
import { ApiError, newIdempotencyKey } from '@/app/_shared/services/public/apiClient';
import { rememberCheckoutOrder } from '@/app/(loja)/(vendas)/_services/checkoutRecovery';
import { TicketHolderFields, cleanHolders, fillHolders, holdersComplete, needsHolders } from '@/app/(loja)/(vendas)/_components/checkout/TicketHolders';
import { localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import { PaymentOverlay } from '@/app/(loja)/(vendas)/_components/checkout/PaymentCard';
import { CheckoutShell, MobileBar, SummaryPanel } from '@/app/(loja)/(vendas)/_components/checkout/CheckoutLayout';
import type { TicketHolder } from '@/app/_shared/services/store/types';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const emptyProfile = (user: { id: string; name?: string; email?: string }): Profile => ({
  userId: user.id, name: user.name ?? '', email: user.email ?? '', cpf: '', phone: '', birthDate: '', gender: '', cep: '', address: '',
  number: '', complement: '', neighborhood: '', state: '', city: '', complete: false
});

function hasCompleteProfile(profile: Profile | null) {
  if (localDataMode) return Boolean(profile?.complete);
  return Boolean(profile?.name && profile.cpf && profile.phone && profile.birthDate && profile.gender && profile.cep && profile.address && profile.number && profile.neighborhood && profile.state && profile.city);
}

function formatPhone(value?: string) {
  const digits = (value ?? '').replace(/\D/g, '');
  return digits.length > 10 ? digits.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3') : digits.replace(/^(\d{2})(\d{4})(\d{4}).*/, '($1) $2-$3');
}

function itemDate(value?: string) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: localDataMode ? 'America/Sao_Paulo' : 'UTC' }) : '';
}

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const cart = useCart();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [validation, setValidation] = useState<CartValidation | null>(null);
  const [profileError, setProfileError] = useState('');
  const [validationError, setValidationError] = useState('');
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [confirmedChanges, setConfirmedChanges] = useState(false);
  const [holders, setHolders] = useState<Record<string, TicketHolder[]>>({});
  const [showHolderErrors, setShowHolderErrors] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [paying, setPaying] = useState(false);
  const attemptKey = useRef('');
  const itemsRef = useRef(cart.items);
  itemsRef.current = cart.items;
  const lines = cart.items.map(item => `${item.key}*${item.quantity}`).join('|');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login?returnTo=/checkout');
  }, [authLoading, user, router]);

  useEffect(() => {
    setHolders(current => Object.fromEntries(itemsRef.current.filter(needsHolders).map(item => [item.key, fillHolders(item.quantity, current[item.key] ?? item.holders)])));
  }, [lines]);

  useEffect(() => {
    if (!user) return;
    setProfile((current) => current ?? emptyProfile(user));
    if (!cart.ready) return;
    attemptKey.current = newIdempotencyKey();
    const items = itemsRef.current;
    if (!items.length) { setLoading(false); return; }

    let active = true;
    setLoading(true); setProfileError(''); setValidationError(''); setValidation(null); setConfirmedChanges(false);
    Promise.allSettled([meService.profile(), meService.validateCart(items)])
      .then(([profileResult, validationResult]) => {
        if (!active) return;
        if (profileResult.status === 'fulfilled') setProfile(profileResult.value);
        else setProfileError(profileResult.reason instanceof Error ? profileResult.reason.message : 'Não foi possível carregar seus dados salvos.');
        if (validationResult.status === 'fulfilled') setValidation(validationResult.value);
        else setValidationError(validationResult.reason instanceof Error ? validationResult.reason.message : 'Não foi possível validar os itens do carrinho.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, lines, cart.ready, attempt]);

  const ticketItems = cart.items.filter(needsHolders);
  const holdersOk = ticketItems.every(item => holdersComplete(holders[item.key] ?? fillHolders(item.quantity, item.holders)));
  const images = useMemo(() => new Map(cart.items.map(item => [item.key, item.snapshot.image])), [cart.items]);
  const profileComplete = hasCompleteProfile(profile);
  const hasInvalidItems = Boolean(validation?.invalidItems.length);
  const itemsOk = Boolean(validation?.validItems.length) && !hasInvalidItems && (!validation?.changed || confirmedChanges);
  const canSubmit = profileComplete && itemsOk && !loading && !submitting;
  const free = validation?.total === 0;
  const buttonLabel = loading ? 'Validando…' : localDataMode ? 'Confirmar pedido' : free ? 'Confirmar pedido gratuito' : 'Ir para o pagamento';

  const editHolders = (key: string, next: TicketHolder[]) => { setHolders(current => ({ ...current, [key]: next })); attemptKey.current = newIdempotencyKey(); };
  const checkoutItems = (): CartItem[] => cart.items.map(item => needsHolders(item) ? { ...item, holders: cleanHolders(holders[item.key] ?? fillHolders(item.quantity, item.holders)) } : item);

  const finish = async () => {
    if (!canSubmit) return;
    if (!holdersOk) {
      setShowHolderErrors(true);
      document.getElementById('portadores')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => document.querySelector<HTMLInputElement>('#portadores [aria-invalid="true"]')?.focus({ preventScroll: true }), 350);
      return;
    }
    setActionError(''); setSubmitting(true); setLoading(true); setPaying(true);
    try {
      const checkout = await meService.checkout(checkoutItems(), attemptKey.current || newIdempotencyKey());
      rememberCheckoutOrder(checkout.orderId);
      setResult(checkout);
      if (checkout.checkoutUrl && localDataMode) router.push(checkout.checkoutUrl);
      else if (checkout.checkoutUrl) window.location.assign(checkout.checkoutUrl);
      else if (checkout.status === 'PAGO') { cart.clear(); router.push('/checkout/sucesso'); }
      else setPaying(false);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 422) { router.push('/minha-conta/perfil?returnTo=/checkout&incompleto=1'); return; }
      setPaying(false);
      setActionError(caught instanceof Error ? caught.message : 'Não foi possível concluir o pedido.');
    } finally { setLoading(false); setSubmitting(false); }
  };

  const shell = (children: React.ReactNode) => <CheckoutShell step={paying || result ? 2 : 1} back={{ href: '/carrinho', label: 'Voltar ao carrinho' }} eyebrow="Finalização da compra" title="Revisão do pedido">{children}</CheckoutShell>;
  if (authLoading || !cart.ready || (!profile && loading)) return shell(<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="space-y-5"><div className="h-40 animate-pulse rounded-3xl bg-black/10" /><div className="h-64 animate-pulse rounded-3xl bg-black/10" /></div><div className="h-80 animate-pulse rounded-3xl bg-black/10" /></div>);
  if (!cart.items.length && !result) return shell(<div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-[0_12px_35px_rgba(40,30,15,0.08)]"><span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gaucho-paper text-2xl text-gaucho-green"><FontAwesomeIcon icon={faCartShopping} aria-hidden="true" /></span><h2 className="mt-5 text-2xl font-black">Seu carrinho está vazio</h2><p className="mt-2 text-black/60">Escolha um baile, uma turma ou um produto para iniciar seu pedido.</p><Link href={appHref('/loja')} className="mt-6 inline-block rounded-xl bg-gaucho-red px-7 py-3 font-black text-white">Explorar a loja</Link></div>);

  const totalLabel = validation ? money.format(validation.total) : '—';
  const action = { label: buttonLabel, onClick: () => void finish(), disabled: !canSubmit };

  return shell(<>
    {paying && <PaymentOverlay visual={<span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-white/10 text-3xl text-gaucho-gold"><FontAwesomeIcon icon={faLock} /></span>} title={result?.checkoutUrl ? 'Indo para o pagamento…' : free ? 'Confirmando seu pedido…' : 'Registrando seu pedido…'} detail={result?.checkoutUrl ? 'Na próxima tela você escolhe cartão ou Pix.' : 'Não feche esta página enquanto concluímos a operação.'} />}
    {result?.checkoutUrl ? (
      <div role="status" className="mt-8 rounded-3xl bg-white p-8 text-center shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-12"><h2 className="text-2xl font-black">Abrindo o pagamento</h2><p className="mt-2 text-black/65">Seu pedido foi registrado. Continue para escolher a forma de pagamento.</p><a href={result.checkoutUrl} className="mt-5 inline-block font-bold text-gaucho-green underline underline-offset-4">Continuar para o pagamento</a></div>
    ) : result ? (
      <div className="mt-8 rounded-3xl bg-white p-8 text-center shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-12"><span className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-2xl text-gaucho-green"><FontAwesomeIcon icon={faCheck} aria-hidden="true" /></span><h2 className="mt-5 text-3xl font-black">Pedido confirmado!</h2><p className="mt-2 text-black/60">Seu pedido gratuito foi concluído.</p><Link href="/minha-conta" className="mt-6 inline-block rounded-xl bg-gaucho-green px-7 py-4 font-black text-white">Ir para a minha conta</Link></div>
    ) : <>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Card number="1" done={profileComplete} title="Seus dados" action={profileComplete ? <Link href="/minha-conta/perfil?returnTo=/checkout" className="text-sm font-bold text-gaucho-green underline-offset-4 hover:underline">Editar</Link> : undefined}>
            {profileError ? <Alert>Não foi possível verificar seus dados: {profileError}</Alert> : profileComplete && profile ? <BuyerSummary profile={profile} /> : <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-5"><div><h3 className="font-black text-amber-950">Seu cadastro ainda está incompleto</h3><p className="mt-1 text-sm leading-6 text-amber-900/80">Preencha os dados pessoais e o endereço para liberar a confirmação. Seu carrinho fica salvo.</p></div><Link href="/minha-conta/perfil?returnTo=/checkout" className="mt-4 inline-block shrink-0 rounded-xl bg-gaucho-green px-5 py-3 text-sm font-black text-white sm:mt-0">Completar dados</Link></div>}
          </Card>

          <Card number="2" done={itemsOk} title="Itens" subtitle={`${cart.count} ${cart.count === 1 ? 'item' : 'itens'} · valores confirmados pelo sistema`} action={<Link href="/carrinho" className="text-sm font-bold text-gaucho-green underline-offset-4 hover:underline">Alterar</Link>}>
            {validationError && <div className="mb-3 space-y-2"><Alert>Não foi possível validar preços e disponibilidade: {validationError}</Alert><button type="button" onClick={() => setAttempt(value => value + 1)} className="inline-flex min-h-11 items-center gap-2 text-sm font-black text-gaucho-green"><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />Tentar novamente</button></div>}
            {loading && !validation ? <div className="space-y-3" role="status"><div className="h-20 animate-pulse rounded-2xl bg-black/5" /><p className="text-center text-xs font-bold text-black/50">Validando disponibilidade e valores…</p></div> : validation ? <ul className="divide-y divide-black/10">
              {validation.validItems.map((item) => <ValidItem key={validatedKey(item)} item={item} image={images.get(validatedKey(item)) ?? item.banner} />)}
              {validation.invalidItems.map((item) => <li key={validatedKey(item)} className="my-2 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4"><div><span className="text-[10px] font-black uppercase tracking-wider text-red-700">Indisponível</span><h3 className="mt-1 font-black text-red-900">{item.name ?? 'Item do carrinho'}</h3><p className="mt-1 text-sm text-red-800">{item.reason}</p></div><button type="button" onClick={() => cart.remove(validatedKey(item))} className="mt-3 min-h-11 text-sm font-black text-red-700 underline underline-offset-4 sm:mt-0">Remover item</button></li>)}
            </ul> : null}
          </Card>

          {ticketItems.length > 0 && <Card id="portadores" number="3" done={holdersOk} title="Quem vai usar os ingressos" subtitle="Cada ingresso gera um QR code no nome do portador.">
            <div className="space-y-6">{ticketItems.map(item => <fieldset key={item.key}><legend className="mb-3 flex items-center gap-2 font-black"><FontAwesomeIcon icon={faTicket} aria-hidden="true" className="text-gaucho-green" />{item.snapshot.title}<span className="text-sm font-bold text-black/50">· {item.quantity} {item.quantity === 1 ? 'ingresso' : 'ingressos'}</span></legend><TicketHolderFields idPrefix={`checkout-${item.key}`} holders={holders[item.key] ?? fillHolders(item.quantity, item.holders)} onChange={next => editHolders(item.key, next)} onCommit={next => cart.setHolders(item.key, next)} showErrors={showHolderErrors} /></fieldset>)}</div>
            {showHolderErrors && !holdersOk && <p role="alert" className="mt-4 flex items-center gap-2 text-sm font-bold text-red-700"><FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />Revise os campos destacados para continuar.</p>}
          </Card>}
        </div>

        <SummaryPanel lines={validation ? validation.validItems.map(item => ({ key: validatedKey(item), label: `${item.quantity} × ${item.name}`, value: money.format(item.total) })) : []}
          rows={[{ key: 'sub', label: 'Subtotal', value: validation ? money.format(validation.subtotal) : '—' }, { key: 'fee', label: 'Taxa de serviço', value: validation ? (validation.fee ? money.format(validation.fee) : 'Grátis') : '—' }]}
          totalLabel="Total" total={totalLabel} action={action}
          notice={<>{validation?.changed && !confirmedChanges && <ChangedNotice onConfirm={() => setConfirmedChanges(true)} />}{actionError && <div className="mt-4"><Alert>{actionError}</Alert></div>}</>}>
          <CheckoutHint loading={loading} validation={validation} profileComplete={profileComplete} holdersOk={holdersOk} confirmedChanges={confirmedChanges} />
          <PaymentInfo free={free} />
        </SummaryPanel>
      </div>
      <MobileBar totalLabel="Total" total={totalLabel} action={action} />
    </>}
  </>);
}

function ValidItem({ item, image }: { item: ValidatedItem; image?: string }) {
  const details = [item.type, itemDate(item.startsAt), [item.venue, item.city].filter(Boolean).join(' · ')].filter(Boolean).join(' • ');
  return <li className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center">
    <div className="relative size-16 overflow-hidden rounded-xl bg-gaucho-paper sm:size-[72px]">{image && <Image src={image} alt="" fill sizes="80px" className="object-cover" />}</div>
    <div className="min-w-0"><h3 className="font-black leading-tight">{item.name}</h3><p className="mt-1 text-xs text-black/60">{details}</p><p className="mt-1 text-sm text-black/70">{item.quantity} × {item.free || !item.unitPrice ? 'Gratuito' : money.format(item.unitPrice)}</p>{item.itemType === 'ONLINE_COURSE' && <p className="mt-1 text-xs font-bold text-gaucho-green">Acesso liberado na Área do aluno após a confirmação do pagamento.</p>}{item.quantityAdjusted && <p className="mt-1 text-xs font-bold text-amber-800">Quantidade ajustada de {item.requestedQuantity} para {item.quantity} pela disponibilidade.</p>}</div>
    <b className="col-start-2 text-lg sm:col-start-auto sm:text-right">{money.format(item.total)}</b>
  </li>;
}
function Card({ id, number, done = false, title, subtitle, action, children }: { id?: string; number: string; done?: boolean; title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) { return <section id={id} className="scroll-mt-28 rounded-3xl border border-black/5 bg-white p-5 shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-7"><header className="mb-5 flex items-start justify-between gap-4"><div className="flex items-center gap-3"><span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${done ? 'bg-gaucho-green text-white' : 'bg-gaucho-gold/25 text-gaucho-green'}`}>{done ? <FontAwesomeIcon icon={faCheck} aria-hidden="true" /> : number}</span><div><h2 className="text-xl font-black">{title}</h2>{subtitle && <p className="mt-0.5 text-xs text-black/55">{subtitle}</p>}</div></div>{action}</header>{children}</section>; }
function Alert({ children }: { children: React.ReactNode }) { return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{children}</p>; }
function ChangedNotice({ onConfirm }: { onConfirm: () => void }) { return <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><b className="flex items-center gap-2"><FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />Valores ou quantidades mudaram</b><p className="mt-1">Revise os itens com os valores oficiais antes de continuar.</p><button type="button" onClick={onConfirm} className="mt-2 min-h-11 font-black underline underline-offset-4">Revisei e confirmo as alterações</button></div>; }
function BuyerSummary({ profile }: { profile: Profile }) { const firstLine = [profile.address, profile.number].filter(Boolean).join(', '); const city = [profile.city, profile.state].filter(Boolean).join('/'); const secondLine = [profile.neighborhood, city].filter(Boolean).join(' • '); return <div className="grid gap-4 sm:grid-cols-2"><Info label="Contato" value={profile.name} detail={`${profile.email} • ${formatPhone(profile.phone)}`} /><Info label="Endereço de cadastro" value={firstLine} detail={secondLine} /></div>; }
function Info({ label, value, detail }: { label: string; value: string; detail: string }) { return <div className="rounded-2xl bg-black/[0.035] p-4"><span className="text-[10px] font-black uppercase tracking-wider text-black/50">{label}</span><p className="mt-1 font-black">{value}</p><p className="mt-1 break-words text-sm text-black/60">{detail}</p></div>; }
function PaymentInfo({ free }: { free: boolean }) { return <div className="mt-5 border-t pt-4 text-xs text-black/55"><p className="flex items-center gap-2 font-bold"><FontAwesomeIcon icon={faLock} aria-hidden="true" className="text-gaucho-green" />{localDataMode ? (serverDataMode ? 'Pagamento confirmado pela equipe (Pix, cartão ou dinheiro)' : 'Pagamento simulado (demonstração)') : free ? 'Pedido gratuito: sem pagamento' : 'Pagamento em ambiente seguro'}</p>{!free && !localDataMode && <p className="mt-2 flex flex-wrap gap-1.5">{['Pix', 'Cartão', 'Boleto'].map(method => <span key={method} className="rounded-md bg-black/5 px-2 py-1 font-bold text-black/70">{method}</span>)}</p>}<p className="mt-3 leading-5">Ao confirmar, você concorda com os <Link href="/termos" className="underline underline-offset-2">Termos de uso</Link> e a <Link href="/privacidade" className="underline underline-offset-2">Política de privacidade</Link>.</p></div>; }
function CheckoutHint({ loading, validation, profileComplete, holdersOk, confirmedChanges }: { loading: boolean; validation: CartValidation | null; profileComplete: boolean; holdersOk: boolean; confirmedChanges: boolean }) { let text = ''; if (loading) text = 'Aguarde a validação dos itens.'; else if (!profileComplete) text = 'Complete seus dados para continuar.'; else if (!validation) text = 'Não foi possível validar o carrinho.'; else if (validation.invalidItems.length) text = 'Remova os itens indisponíveis para continuar.'; else if (!validation.validItems.length) text = 'Seu carrinho não possui itens válidos.'; else if (validation.changed && !confirmedChanges) text = 'Confirme as alterações do carrinho para continuar.'; else if (!holdersOk) text = 'Falta informar os portadores dos ingressos.'; return text ? <p className="mt-3 text-center text-xs font-bold leading-5 text-black/55">{text}</p> : null; }
