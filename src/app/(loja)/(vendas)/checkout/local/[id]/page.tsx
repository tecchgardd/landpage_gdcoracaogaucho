'use client';

import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import { motion } from 'framer-motion';
import { useEffect, useState, use } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faClock, faCopy, faCreditCard, faLock, faTicket } from '@fortawesome/free-solid-svg-icons';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { brl, Feedback, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { simulatePayment } from '@/app/_shared/services/local/commerce';
import { localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import type { LocalOrder } from '@/app/_shared/services/local/types';
import type { TicketHolder } from '@/app/_shared/services/store/types';
import { AsaasPayment } from '@/app/(loja)/(vendas)/_components/checkout/AsaasPayment';
import { CheckoutShell } from '@/app/(loja)/(vendas)/_components/checkout/CheckoutLayout';
import { PaymentCard, PaymentOverlay, useStageMotion, type PaymentStage } from '@/app/(loja)/(vendas)/_components/checkout/PaymentCard';
import { TicketHolderFields, cleanHolders, fillHolders, holdersComplete } from '@/app/(loja)/(vendas)/_components/checkout/TicketHolders';

type Method = 'CARTAO' | 'PIX';
type Overlay = { method: Method; stage: PaymentStage; message?: string };
const code = (order: LocalOrder) => `CG-${String(order.id).padStart(4, '0')}`;
const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));
const DECLINED = '4000000000000002';

const onlyDigits = (value: string) => value.replace(/\D/g, '');
const brandOf = (d: string) => /^3[47]/.test(d) ? 'Amex' : /^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(d) ? 'Elo' : /^(606282|3841)/.test(d) ? 'Hipercard' : /^4/.test(d) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : '';
const luhn = (d: string) => { let sum = 0; for (let i = 0; i < d.length; i += 1) { let n = Number(d[d.length - 1 - i]); if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; } return d.length >= 13 && sum % 10 === 0; };
const formatNumber = (value: string) => { const d = onlyDigits(value); return brandOf(d) === 'Amex' ? d.slice(0, 15).replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' ')) : d.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); };
const formatExpiry = (value: string) => { const d = onlyDigits(value).slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const expiryValid = (value: string) => { const [m, y] = value.split('/').map(Number); if (!m || m > 12 || !y || value.length !== 5) return false; return new Date(2000 + y, m, 1) > new Date(); };

export default function LocalPayment(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const { user, loading } = useAuth();
  const { data, error } = useLocalData();
  const order = data?.orders.find(item => item.id === Number(params.id) && item.accountId === user?.id);
  const [celebrating, setCelebrating] = useState(false);
  const paid = order ? orderStatus(order) === 'PAGO' && !celebrating : false;
  return <CheckoutShell step={paid ? 3 : 2} back={{ href: '/minha-conta/pedidos', label: 'Meus pedidos' }} eyebrow={order ? `Pedido ${code(order)}` : 'Pagamento'} title={paid ? 'Pagamento confirmado' : 'Pagamento'}>
    {!localDataMode ? <div className="mt-8"><Feedback error="Este fluxo está disponível apenas no modo local." /></div>
      : error ? <div className="mt-8"><Feedback error={error} /></div>
      : loading || !data ? <div className="mt-8 h-80 animate-pulse rounded-3xl bg-black/10" />
      : !user ? <Link className="mt-8 inline-block rounded-xl bg-gaucho-green px-6 py-3 font-black text-white" href={`/login?returnTo=${encodeURIComponent(`/checkout/local/${params.id}`)}`}>Entrar para consultar o pedido</Link>
      : !order ? <div className="mt-8"><Feedback error="Pedido não encontrado nesta conta." /></div>
      : paid ? <Paid order={order} />
      : serverDataMode ? <AsaasPayment order={order} fallback={<AwaitingStaff order={order} />} />
      : <PaymentForm key={order.id} order={order} buyer={user.name ?? ''} onCelebrate={setCelebrating} />}
  </CheckoutShell>;
}

function Paid({ order }: { order: LocalOrder }) {
  return <section className="mt-8 rounded-3xl bg-white p-7 shadow-[0_18px_50px_rgba(40,30,15,.1)] sm:p-10"><span className="flex size-14 items-center justify-center rounded-full bg-gaucho-green text-2xl text-white"><FontAwesomeIcon icon={faCheck} aria-hidden="true" /></span><h2 className="mt-6 font-display text-3xl font-black">Tudo certo com o pedido {code(order)}</h2><p className="mt-3 max-w-xl text-black/60">{order.method === 'PIX' ? 'Pix recebido.' : 'Pagamento com cartão aprovado.'} Os itens já estão liberados na sua conta.{serverDataMode ? '' : ' Pagamento simulado no ambiente de demonstração.'}</p><div className="mt-7 flex flex-wrap gap-3">{order.participants ? <Link href="/minha-conta/inscricoes" className="rounded-xl bg-gaucho-green px-6 py-3 font-black text-white">Ver minhas inscrições</Link> : order.items.some(item => item.itemType === 'EVENT') && <Link href="/minha-conta/ingressos" className="rounded-xl bg-gaucho-green px-6 py-3 font-black text-white">Ver meus ingressos</Link>}{order.items.some(item => item.courseId) && <Link href="/minha-conta/cursos" className="rounded-xl border border-gaucho-green px-6 py-3 font-black text-gaucho-green">Abrir meus cursos</Link>}<Link href={`/minha-conta/pedidos/${order.id}`} className="rounded-xl border border-black/15 px-6 py-3 font-black">Ver pedido</Link></div></section>;
}

function AwaitingStaff({ order }: { order: LocalOrder }) {
  return <section className="mt-8 rounded-3xl bg-white p-7 shadow-[0_18px_50px_rgba(40,30,15,.1)] sm:p-10"><span className="flex size-14 items-center justify-center rounded-full bg-gaucho-gold text-2xl text-gaucho-ink"><FontAwesomeIcon icon={faLock} aria-hidden="true" /></span><h2 className="mt-6 font-display text-3xl font-black">Pedido {code(order)} reservado</h2><p className="mt-3 max-w-xl text-black/65">Total de <b>{brl(order.total)}</b>. Pague por Pix, cartão ou dinheiro com a equipe do Coração Gaúcho. Assim que o pagamento for confirmado, {order.participants ? 'a inscrição é liberada' : 'os itens são liberados'} na sua conta e você recebe o comprovante.</p><div className="mt-7 flex flex-wrap gap-3"><Link href={`/minha-conta/pedidos/${order.id}`} className="rounded-xl bg-gaucho-green px-6 py-3 font-black text-white">Acompanhar pedido</Link><Link href="/minha-conta/pedidos" className="rounded-xl border border-black/15 px-6 py-3 font-black">Meus pedidos</Link></div></section>;
}

function PaymentForm({ order, buyer, onCelebrate }: { order: LocalOrder; buyer: string; onCelebrate: (value: boolean) => void }) {
  const [method, setMethod] = useState<Method | null>(null);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const eventItems = order.items.filter(item => item.itemType === 'EVENT' && item.eventId);
  const [holders, setHolders] = useState<Record<string, TicketHolder[]>>(() => Object.fromEntries(eventItems.map(item => [String(item.eventId), fillHolders(item.quantity, order.holders?.[String(item.eventId)] ?? item.holders)])));
  const [showHolderErrors, setShowHolderErrors] = useState(false);
  const holdersOk = eventItems.every(item => holdersComplete(holders[String(item.eventId)] ?? []));
  const [needsHolderForm] = useState(!holdersOk);

  const pay = async (chosen: Method) => {
    if (!holdersOk) { setShowHolderErrors(true); document.getElementById('portadores')?.scrollIntoView({ behavior: 'smooth' }); return; }
    setOverlay({ method: chosen, stage: 'processing' });
    try {
      if (chosen === 'CARTAO' && onlyDigits(card.number) === DECLINED) { await wait(2200); throw new Error('O cartão foi recusado pela operadora (simulação). Tente outro cartão ou pague com Pix.'); }
      onCelebrate(true);
      await Promise.all([simulatePayment(order.id, chosen, Object.fromEntries(Object.entries(holders).map(([key, value]) => [key, cleanHolders(value)]))), wait(2200)]);
      setOverlay({ method: chosen, stage: 'success' });
      await wait(1800);
      onCelebrate(false);
    } catch (caught) {
      onCelebrate(false);
      setOverlay({ method: chosen, stage: 'error', message: caught instanceof Error ? caught.message : 'Não foi possível concluir o pagamento.' });
    }
  };

  const copy = overlay ? overlayCopy(overlay) : null;
  return <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
    {overlay && copy && <PaymentOverlay stage={overlay.stage} title={copy.title} detail={copy.detail}
      visual={overlay.method === 'CARTAO' ? <PaymentCard stage={overlay.stage} holder={card.name} number={card.number} expiry={card.expiry} brand={brandOf(onlyDigits(card.number))} className="w-full" /> : <PixVisual stage={overlay.stage} />}>
      {overlay.stage === 'error' && <button type="button" autoFocus onClick={() => setOverlay(null)} className="mt-6 rounded-xl bg-white px-6 py-3 font-black text-gaucho-ink">Tentar novamente</button>}
    </PaymentOverlay>}

    <div className="space-y-5">
      {needsHolderForm && eventItems.length > 0 && <section id="portadores" className="scroll-mt-28 rounded-3xl bg-white p-5 shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-7"><h2 className="text-xl font-black">Quem vai usar os ingressos</h2><p className="mt-1 text-sm text-black/60">Nome completo e CPF de cada pessoa.</p><div className="mt-5 space-y-5">{eventItems.map(item => <fieldset key={item.eventId}><legend className="mb-3 flex items-center gap-2 font-black"><FontAwesomeIcon icon={faTicket} aria-hidden="true" className="text-gaucho-green" />{item.name}</legend><TicketHolderFields idPrefix={`pagamento-${item.eventId}`} holders={holders[String(item.eventId)] ?? []} onChange={next => setHolders(current => ({ ...current, [String(item.eventId)]: next }))} showErrors={showHolderErrors} /></fieldset>)}</div></section>}

      <section className="rounded-3xl bg-white p-5 shadow-[0_12px_35px_rgba(40,30,15,0.08)] sm:p-7">
        <h2 className="text-xl font-black">Como você quer pagar?</h2>
        <div role="radiogroup" aria-label="Forma de pagamento" className="mt-5 grid gap-3 sm:grid-cols-2">
          <MethodOption active={method === 'CARTAO'} onSelect={() => setMethod('CARTAO')} icon={faCreditCard} title="Cartão de crédito" detail="Aprovação na hora" />
          <MethodOption active={method === 'PIX'} onSelect={() => setMethod('PIX')} icon={faPix} title="Pix" detail="QR Code ou copia e cola" />
        </div>
        {method === 'CARTAO' && <CardForm key="cartao" card={card} onChange={setCard} total={order.total} buyer={buyer} onSubmit={() => void pay('CARTAO')} />}
        {method === 'PIX' && <PixPanel key="pix" order={order} onConfirm={() => void pay('PIX')} />}
        {!method && <p className="mt-5 text-sm text-black/55">Escolha uma opção para continuar.</p>}
      </section>
    </div>

    <aside className="rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(40,30,15,0.12)] lg:sticky lg:top-28">
      <h2 className="text-xl font-black">Resumo do pedido</h2>
      <ul className="mt-5 space-y-2 border-b border-black/10 pb-4 text-sm">{order.items.map(item => <li key={item.key ?? item.name} className="flex justify-between gap-3"><span className="min-w-0 truncate text-black/70">{item.quantity} × {item.name}</span><b className="shrink-0">{brl(item.total)}</b></li>)}</ul>
      <p className="mt-4 flex items-end justify-between gap-4"><span className="font-bold">Total</span><b className="font-display text-3xl">{brl(order.total)}</b></p>
      <p className="mt-5 flex items-center gap-2 border-t border-black/10 pt-4 text-xs font-bold text-black/55"><FontAwesomeIcon icon={faLock} aria-hidden="true" className="text-gaucho-green" />Ambiente de demonstração: nenhum dado de pagamento é salvo ou enviado.</p>
    </aside>
  </div>;
}

function overlayCopy({ method, stage, message }: Overlay) {
  if (stage === 'error') return { title: method === 'CARTAO' ? 'Pagamento recusado' : 'Pix não confirmado', detail: message ?? '' };
  if (stage === 'success') return method === 'CARTAO' ? { title: 'Pagamento aprovado!', detail: 'Seus itens já estão liberados na sua conta.' } : { title: 'Pix recebido!', detail: 'Seus itens já estão liberados na sua conta.' };
  return method === 'CARTAO' ? { title: 'Processando pagamento…', detail: 'Confirmando os dados do cartão com a operadora. Não feche esta página.' } : { title: 'Confirmando seu Pix…', detail: 'Aguardando a confirmação do banco. Não feche esta página.' };
}

function MethodOption({ active, onSelect, icon, title, detail }: { active: boolean; onSelect: () => void; icon: typeof faPix; title: string; detail: string }) {
  return <button type="button" role="radio" aria-checked={active} onClick={onSelect} className={`flex min-h-16 items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${active ? 'border-gaucho-green bg-gaucho-green/5 ring-2 ring-gaucho-green/20' : 'border-black/10 hover:border-gaucho-green/40'}`}>
    <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg ${active ? 'bg-gaucho-green text-white' : 'bg-gaucho-paper text-gaucho-green'}`}><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
    <span><b className="block">{title}</b><span className="block text-xs text-black/55">{detail}</span></span>
    <span aria-hidden="true" className={`ml-auto flex size-5 items-center justify-center rounded-full border-2 ${active ? 'border-gaucho-green bg-gaucho-green text-[10px] text-white' : 'border-black/20'}`}>{active && <FontAwesomeIcon icon={faCheck} />}</span>
  </button>;
}

const input = 'min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-base outline-none transition-colors focus:border-gaucho-green focus:ring-2 focus:ring-gaucho-green/20 aria-[invalid=true]:border-red-500';

function CardForm({ card, onChange, total, buyer, onSubmit }: { card: { number: string; name: string; expiry: string; cvv: string }; onChange: (card: { number: string; name: string; expiry: string; cvv: string }) => void; total: number; buyer: string; onSubmit: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [installments, setInstallments] = useState(1);
  const digits = onlyDigits(card.number);
  const brand = brandOf(digits);
  const cvvLength = brand === 'Amex' ? 4 : 3;
  const errors = { number: luhn(digits) ? '' : 'Número de cartão inválido.', name: card.name.trim().split(/\s+/).length >= 2 ? '' : 'Como está impresso no cartão.', expiry: expiryValid(card.expiry) ? '' : 'Validade inválida.', cvv: card.cvv.length === cvvLength ? '' : `${cvvLength} dígitos no verso.` };
  const maxInstallments = Math.min(6, Math.max(1, Math.floor(total / 10)));
  const set = (key: keyof typeof card, value: string) => onChange({ ...card, [key]: value });
  const show = (key: keyof typeof errors) => touched[key] && errors[key];
  const submit = (event: React.FormEvent) => { event.preventDefault(); setTouched({ number: true, name: true, expiry: true, cvv: true }); if (Object.values(errors).some(Boolean)) { document.querySelector<HTMLInputElement>('#cartao [aria-invalid="true"]')?.focus(); return; } onSubmit(); };
  const blur = (key: string) => () => setTouched(current => ({ ...current, [key]: true }));

  return (
    <motion.form id="cartao" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} noValidate className="mt-6 grid gap-6 border-t border-black/10 pt-6 md:grid-cols-[minmax(0,1fr)_280px] md:items-start">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-bold">Número do cartão</span><input className={input} inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={card.number} onChange={event => set('number', formatNumber(event.target.value))} onBlur={blur('number')} aria-invalid={Boolean(show('number'))} />{show('number') && <small className="text-xs font-bold text-red-700">{errors.number}</small>}</label>
        <label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-bold">Nome impresso no cartão</span><input className={`${input} uppercase`} autoComplete="cc-name" placeholder={buyer || 'Nome completo'} value={card.name} onChange={event => set('name', event.target.value.replace(/[^\p{L}\s'.-]/gu, '').slice(0, 26))} onBlur={blur('name')} aria-invalid={Boolean(show('name'))} />{show('name') && <small className="text-xs font-bold text-red-700">{errors.name}</small>}</label>
        <label className="grid gap-1.5"><span className="text-sm font-bold">Validade</span><input className={input} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={card.expiry} onChange={event => set('expiry', formatExpiry(event.target.value))} onBlur={blur('expiry')} aria-invalid={Boolean(show('expiry'))} />{show('expiry') && <small className="text-xs font-bold text-red-700">{errors.expiry}</small>}</label>
        <label className="grid gap-1.5"><span className="text-sm font-bold">CVV</span><input className={input} inputMode="numeric" autoComplete="cc-csc" placeholder={'0'.repeat(cvvLength)} value={card.cvv} onChange={event => set('cvv', onlyDigits(event.target.value).slice(0, cvvLength))} onFocus={() => setFlipped(true)} onBlur={() => { setFlipped(false); blur('cvv')(); }} aria-invalid={Boolean(show('cvv'))} />{show('cvv') && <small className="text-xs font-bold text-red-700">{errors.cvv}</small>}</label>
        <label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-bold">Parcelas</span><select className={input} value={installments} onChange={event => setInstallments(Number(event.target.value))}>{Array.from({ length: maxInstallments }, (_, index) => index + 1).map(n => <option key={n} value={n}>{n}x de {brl(total / n)} sem juros</option>)}</select></label>
        <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gaucho-red px-6 font-black uppercase tracking-wide text-white transition-colors hover:bg-red-700 sm:col-span-2"><FontAwesomeIcon icon={faLock} aria-hidden="true" />Pagar {brl(total)}</button>
        <p className="text-xs leading-5 text-black/50 sm:col-span-2">Demonstração: use qualquer número válido, como 4111 1111 1111 1111. O final 0002 (4000 0000 0000 0002) simula recusa.</p>
      </div>
      <PaymentCard holder={card.name.toUpperCase()} number={digits} expiry={card.expiry} cvv={card.cvv} brand={brand} flipped={flipped} className="order-first mx-auto w-full max-w-[300px] md:order-none" />
    </motion.form>
  );
}

function PixPanel({ order, onConfirm }: { order: LocalOrder; onConfirm: () => void }) {
  const [src, setSrc] = useState('');
  const [left, setLeft] = useState(15 * 60);
  const [copied, setCopied] = useState(false);
  const [round, setRound] = useState(0);
  const payload = `00020126580014br.gov.bcb.pix0136coracaogaucho-demo-${order.id}-${round}520400005303986540${String(order.total.toFixed(2)).length}${order.total.toFixed(2)}5802BR5916GD CORACAO GAUCH6007PALHOCA62110507${code(order).replace('-', '')}6304DEMO`;
  useEffect(() => { QRCode.toDataURL(payload, { width: 220, margin: 1 }).then(setSrc).catch(() => setSrc('')); }, [payload]);
  useEffect(() => { setLeft(15 * 60); const timer = window.setInterval(() => setLeft(value => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [round]);
  const expired = left === 0;
  const copyCode = async () => { try { await navigator.clipboard.writeText(payload); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } };
  return <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 grid gap-6 border-t border-black/10 pt-6 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center">
    <div className={`relative mx-auto size-[220px] overflow-hidden rounded-2xl border border-black/10 bg-white p-2 ${expired ? 'opacity-30' : ''}`}>{src ? <Image src={src} alt="QR Code Pix do pedido" width={220} height={220} unoptimized /> : <div className="h-full w-full animate-pulse rounded-xl bg-black/10" />}</div>
    <div>
      <p className={`flex items-center gap-2 text-sm font-bold ${expired ? 'text-red-700' : 'text-black/60'}`}><FontAwesomeIcon icon={faClock} aria-hidden="true" />{expired ? 'Código expirado' : `Expira em ${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`}</p>
      <ol className="mt-3 space-y-1 text-sm text-black/70"><li>1. Abra o app do seu banco e escolha Pix.</li><li>2. Leia o QR Code ou cole o código.</li><li>3. Confira o valor de <b>{brl(order.total)}</b> e confirme.</li></ol>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-black/10 bg-gaucho-paper/60 p-2"><code className="min-w-0 flex-1 truncate px-2 text-xs text-black/60">{payload}</code><button type="button" onClick={() => void copyCode()} disabled={expired} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-white px-3 text-sm font-black text-gaucho-green shadow-sm disabled:opacity-40"><FontAwesomeIcon icon={copied ? faCheck : faCopy} aria-hidden="true" />{copied ? 'Copiado!' : 'Copiar'}</button></div>
      {expired ? <button type="button" onClick={() => setRound(value => value + 1)} className="mt-4 min-h-12 w-full rounded-xl border border-gaucho-green font-black text-gaucho-green">Gerar novo código</button>
        : <button type="button" onClick={onConfirm} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gaucho-green font-black uppercase tracking-wide text-white transition-colors hover:bg-gaucho-ink"><FontAwesomeIcon icon={faPix} aria-hidden="true" />Já fiz o pagamento</button>}
      <p className="mt-2 text-xs text-black/50">Demonstração: nenhum Pix real é gerado. O botão simula a confirmação do banco.</p>
    </div>
  </motion.div>;
}

function PixVisual({ stage }: { stage: PaymentStage }) {
  const stageMotion = useStageMotion(stage);
  return <motion.div {...stageMotion} aria-hidden="true" className="flex aspect-[1.586] w-full flex-col items-center justify-center gap-3 rounded-[1.4rem] bg-[linear-gradient(135deg,#06110b_0%,#0b3a1f_55%,#005b25_100%)] text-white">
    <span className="flex size-20 items-center justify-center rounded-2xl bg-white text-5xl text-[#32bcad]"><FontAwesomeIcon icon={faPix} /></span>
    <p className="font-script text-2xl text-gaucho-gold">Coração Gaúcho</p>
  </motion.div>;
}
