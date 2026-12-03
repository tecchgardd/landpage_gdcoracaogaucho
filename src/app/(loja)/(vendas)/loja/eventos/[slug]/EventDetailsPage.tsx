'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCalendarDays, faCheck, faClock, faCopy, faLocationDot, faMinus, faPlus, faShareNodes, faTicket, faTriangleExclamation, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Header } from '@/app/_shared/components/layout/Header';
import { Footer } from '@/app/_shared/components/layout/Footer';
import { EventCard, type EventCardData } from '@/app/_shared/components/ui/EventCard';
import { PublicCompaniesCarousel } from '@/app/_shared/components/catalog/PublicCompaniesCarousel';
import { cartKey, useCart } from '@/app/_shared/components/providers/CartProvider';
import { ticketService } from '@/app/_shared/services/public/ticketService';
import { publicEventService } from '@/app/(loja)/(vendas)/_services/publicEventService';
import type { PublicEvent } from '@/app/_shared/services/public/types';
import { formatCurrency, formatEventDate, formatEventTime, formatPrice, formatShortDate } from '@/app/_shared/utils/publicFormatters';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { MAX_CART_QUANTITY } from '@/app/_shared/services/store/types';
import { eventSaleState, eventTimeZone } from '@/app/_shared/services/public/eventSales';
import type { TicketHolder } from '@/app/_shared/services/store/types';

export function EventDetailsPage({ slug }: { slug: string }) {
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    ticketService.getEvent(slug).then(
      item => { if (active) setEvent(item); },
      reason => { if (active) setError(reason instanceof Error ? reason.message : 'Evento não encontrado.'); }
    ).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    let active = true;
    publicEventService.list().then(list => { if (active) setEvents(list); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  if (loading) return <PageState text="Carregando detalhes do evento..."/>;
  if (error || !event) return <PageState text={error || 'Evento não encontrado.'} error/>;
  const currentEvent = event;
  const enroll = localDataMode && event.type === 'CURSO';
  const unavailable = eventSaleState(event) !== 'open';
  const parsed = event.type === 'CURSO' ? { about: event.description ? [event.description] : [], important: [], rules: [] } : parseDescription(event.description);
  const address = [event.place, event.city].filter(Boolean).join(' • ');
  const related = events.filter(other => other.id !== event.id && (other.type === event.type || other.city === event.city)).slice(0, 3);
  async function share() { const payload = { title: currentEvent.title, text: `${formatEventDate(currentEvent.date, eventTimeZone)} • ${address}`, url: window.location.href }; try { if (navigator.share) await navigator.share(payload); else { await navigator.clipboard.writeText(payload.url); setFeedback('Link copiado.'); } } catch { /* Native share cancelled. */ } }
  async function copyAddress() { try { await navigator.clipboard.writeText(address); setFeedback('Endereço copiado.'); } catch { setFeedback('Não foi possível copiar o endereço.'); } }
  return <main className="min-h-screen overflow-x-hidden bg-[#030705] text-white"><Header active="loja"/><div className="relative px-4 pb-20 pt-32 md:px-6"><div className="pointer-events-none absolute inset-x-0 top-0 h-[650px] overflow-hidden"><Image src={event.image ?? '/assets/bg-hero.png'} alt="" fill priority sizes="100vw" className="object-cover opacity-20 blur-2xl"/><div className="absolute inset-0 bg-gradient-to-b from-black/80 via-[#030705]/90 to-[#030705]"/></div><div className="relative mx-auto max-w-[1560px]"><Link href="/loja" className="inline-flex items-center rounded-full border border-white/15 bg-black/30 px-5 py-3 text-sm font-black hover:border-gaucho-gold"><FontAwesomeIcon icon={faArrowLeft} className="mr-2"/>Voltar para a Loja</Link>
    <section className="mt-6 overflow-hidden rounded-[28px] border border-gaucho-gold/20 bg-[#07100b]/95 shadow-2xl"><div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><EventPoster event={event}/><div className="p-5 md:p-8 lg:p-10"><h1 className="font-display text-4xl font-black leading-tight md:text-5xl">{event.title}</h1><p className="mt-3 text-sm font-black uppercase tracking-[.2em] text-gaucho-gold">Informações do evento</p><Summary event={event}/><Location address={address} onCopy={copyAddress}/><div className="mt-5 grid gap-5 xl:grid-cols-2">{parsed.important.length > 0 && <ListCard title="INFORMAÇÕES IMPORTANTES" items={parsed.important} positive/>}{event.type !== 'CURSO' && parsed.rules.length > 0 && <ListCard title="REGRAS DO EVENTO" items={parsed.rules}/>}</div></div></div></section>
    {enroll ? <section className="mt-8 rounded-3xl border border-white/10 bg-[#07100b] p-6"><h2 className="font-display text-3xl font-black">Inscrição na turma</h2><p className="mt-2 text-white/75">{unavailable ? "Inscrições indisponíveis." : "Escolha a turma e informe os dados de quem vai participar."}</p>{!unavailable && <Link href={`/inscricao?turma=${event.id}`} className="mt-5 inline-block rounded-lg bg-gaucho-gold px-5 py-3 font-bold text-gaucho-ink">Fazer inscrição</Link>}</section> : <TicketPurchase key={event.id} event={event} onShare={share} />}
    {feedback && <p role="status" className="mt-4 text-sm text-gaucho-gold">{feedback}</p>}
    {(parsed.about.length > 0 || event.program) && <div className="mt-8 space-y-6 rounded-3xl border border-white/10 bg-[#07100b] p-6 md:p-9">
      {parsed.about.length > 0 && <section><h2 className="font-display text-3xl font-black">{event.type === 'CURSO' ? 'Sobre o curso' : event.type === 'BAILE' ? 'Sobre o baile' : 'Sobre o evento'}</h2>
        <div className="mt-3 max-w-3xl space-y-3 whitespace-pre-line leading-7 text-white/80">{parsed.about.map((text, index) => <p key={index}>{text}</p>)}</div></section>}
      {event.program && <section><h2 className="font-display text-2xl font-bold">{event.type === 'CURSO' ? 'O que você vai aprender' : 'Programação'}</h2>
        <p className="mt-3 max-w-3xl whitespace-pre-line leading-7 text-white/80">{event.program}</p></section>}
    </div>}
    {related.length > 0 && <section className="mt-12"><h2 className="font-display text-3xl font-black">Eventos relacionados</h2><div className="mt-6 flex flex-wrap justify-center gap-5">{related.map((item) => <div key={item.id} className="w-[min(88vw,340px)]"><EventCard event={toCard(item)} detailsHref={`/loja/eventos/${item.slug ?? item.id}`} buyHref={`/loja/eventos/${item.slug ?? item.id}`}/></div>)}</div></section>}
    <section className="mt-12"><h2 className="text-center font-display text-3xl font-black">Nossos apoiadores</h2><div className="mt-6"><PublicCompaniesCarousel/></div></section></div></div><Footer/></main>;
}

function TicketPurchase({ event, onShare }: { event: PublicEvent; onShare: () => Promise<void> }) {
  const cart = useCart();
  const course = event.type === 'CURSO';
  const state = eventSaleState(event);
  const limit = course ? 1 : MAX_CART_QUANTITY;
  const max = state === 'open' ? Math.min(event.available ?? limit, limit) : 0;
  const savedItem = cart.items.find(item => item.key === cartKey.event(event.id));
  const saved = savedItem?.quantity;
  const [selected, setSelected] = useState<number>();
  const quantity = Math.min(selected ?? saved ?? 1, max);
  const [holders, setHolders] = useState<TicketHolder[]>(() => Array.from({ length: quantity }, (_, index) => savedItem?.holders?.[index] ?? { name: '', cpf: '' }));
  const [adding, setAdding] = useState(false);
  const [result, setResult] = useState<'success' | 'error'>();
  const [holderError, setHolderError] = useState('');
  const price = event.startingPrice;
  const total = price == null && !event.free ? 'A confirmar' : formatCurrency((price ?? 0) * quantity);
  const availability = state === 'sold-out' ? (course ? 'Não há vagas disponíveis.' : 'Os ingressos estão esgotados.') : 'Vendas encerradas ou indisponíveis.';

  useEffect(() => { setHolders(current => Array.from({ length: quantity }, (_, index) => current[index] ?? savedItem?.holders?.[index] ?? { name: '', cpf: '' })); }, [quantity, savedItem?.holders]);

  async function addToCart() {
    if (adding || !cart.ready || quantity < 1) return;
    if (!course && holders.some(holder => holder.name.trim().split(/\s+/).length < 2 || holder.cpf.replace(/\D/g, '').length !== 11)) {
      setHolderError('Informe o nome completo e o CPF de cada portador.');
      return;
    }
    setHolderError('');
    setAdding(true);
    setResult(undefined);
    try {
      setResult(await cart.add(event, quantity, course ? undefined : holders) ? 'success' : 'error');
    } finally {
      setAdding(false);
    }
  }

  function select(value: number) {
    setSelected(value);
    setResult(undefined);
  }

  return <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
    <div className="rounded-3xl border border-white/10 bg-[#07100b] p-5 md:p-8">
      <h2 className="font-display text-3xl font-black">{course ? 'Inscrição na turma' : 'Escolha seus ingressos'}</h2>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-5">
        <div>
          <h3 className="text-lg font-bold">{course ? 'Vaga individual' : 'Ingresso individual'}</h3>
          <p className="mt-1 text-sm text-white/75">{state === 'open' ? (price ? formatCurrency(price) : event.free || price === 0 ? 'Gratuito' : 'Valor a confirmar') : availability}</p>
        </div>
        {!course && max > 0 && <div className="flex items-center gap-2">
          <button type="button" aria-label="Diminuir quantidade" disabled={quantity <= 1 || adding} onClick={() => select(quantity - 1)} className="size-11 rounded-lg border border-white/25 hover:bg-white/10 disabled:opacity-35"><FontAwesomeIcon icon={faMinus} aria-hidden="true" /></button>
          <output aria-label="Quantidade de ingressos" className="w-9 text-center text-xl font-bold">{quantity}</output>
          <button type="button" aria-label="Aumentar quantidade" disabled={quantity >= max || adding} onClick={() => select(quantity + 1)} className="size-11 rounded-lg border border-white/25 hover:bg-white/10 disabled:opacity-35"><FontAwesomeIcon icon={faPlus} aria-hidden="true" /></button>
        </div>}
      </div>
      {!course && max > 0 && <p className="mt-5 text-sm text-white/70">Os ingressos confirmados ficam na Área do Aluno, com um QR code por ingresso.</p>}
      {!course && max > 0 && <fieldset className="mt-5 rounded-2xl border border-gaucho-gold/25 bg-white/5 p-4"><legend className="px-1 text-sm font-black text-gaucho-gold">Portadores dos ingressos</legend><p className="mt-1 text-sm text-white/70">Informe o nome e o CPF de quem usará cada ingresso.</p><div className="mt-4 grid gap-3">{holders.map((holder, index) => <div key={index} className="grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-2"><label className="grid gap-1 text-xs font-bold">Ingresso {index + 1} · nome<input value={holder.name} onChange={e => setHolders(current => current.map((entry, position) => position === index ? { ...entry, name: e.target.value } : entry))} className="rounded-lg border-0 bg-white px-3 py-2 text-sm font-normal text-black outline-none" placeholder="Nome completo" /></label><label className="grid gap-1 text-xs font-bold">CPF<input value={holder.cpf} onChange={e => setHolders(current => current.map((entry, position) => position === index ? { ...entry, cpf: e.target.value } : entry))} className="rounded-lg border-0 bg-white px-3 py-2 text-sm font-normal text-black outline-none" inputMode="numeric" placeholder="000.000.000-00" /></label></div>)}</div>{holderError && <p role="alert" className="mt-3 text-sm font-bold text-red-200">{holderError}</p>}</fieldset>}
    </div>
    <aside className="h-fit rounded-3xl border border-gaucho-gold/25 bg-[#07100b] p-6">
      <h2 className="text-xl font-black">Resumo da compra</h2>
      <dl className="mt-5 space-y-3"><div className="flex justify-between"><dt>Quantidade</dt><dd className="font-bold">{quantity}</dd></div><div className="flex justify-between"><dt>Total</dt><dd className="font-bold text-gaucho-gold">{total}</dd></div></dl>
      {max > 0 && <button type="button" disabled={!cart.ready || adding} onClick={() => void addToCart()} className="mt-5 min-h-12 w-full rounded-xl bg-gaucho-gold px-4 font-bold text-gaucho-ink hover:bg-gaucho-snow disabled:opacity-40">
        {adding ? 'Salvando…' : saved ? 'Atualizar carrinho' : 'Adicionar ao carrinho'}
      </button>}
      {result === 'success' && <p role="status" className="mt-3 text-sm text-gaucho-gold">Carrinho atualizado.</p>}
      {result === 'error' && <p role="alert" className="mt-3 text-sm text-red-200">Não foi possível salvar a quantidade. Tente novamente.</p>}
      {!!saved && !adding && <Link href="/carrinho" className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-white/30 px-4 font-bold text-white hover:bg-white/10">Ver carrinho</Link>}
      <button type="button" onClick={() => void onShare()} className="mt-3 min-h-11 w-full rounded-xl border border-white/20 text-sm font-bold hover:bg-white/10"><FontAwesomeIcon icon={faShareNodes} aria-hidden="true" className="mr-2" />Compartilhar</button>
    </aside>
  </section>;
}

function EventPoster({ event }: { event: PublicEvent }) { return <div className="relative aspect-[4/3] bg-black lg:aspect-auto lg:min-h-[510px]"><Image src={event.image ?? '/assets/bg-hero.png'} alt={`Banner oficial de ${event.title}`} fill priority sizes="(max-width:1024px) 100vw, 620px" className="object-contain"/><span className="absolute left-5 top-5 rounded-full bg-gaucho-red px-4 py-2 text-xs font-black">{event.type ?? 'EVENTO'}</span></div>; }
function Summary({ event }: { event: PublicEvent }) { const cards = [{icon:faCalendarDays,label:'DATA',value:formatEventDate(event.date, eventTimeZone)},{icon:faClock,label:'HORÁRIO',value:(event.time ?? formatEventTime(event.date, eventTimeZone))},{icon:faTicket,label:'VALOR',value:formatPrice(event.startingPrice,event.type==='CURSO'?'Taxa':'Entrada')},{icon:faUsers,label:'DISPONIBILIDADE',value:event.soldOut?'Esgotado':event.available==null?'Vagas limitadas':`${event.available} disponíveis`}]; return <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{cards.map((card)=><div key={card.label} className="rounded-2xl border border-white/10 bg-white/5 p-4"><FontAwesomeIcon icon={card.icon} className="text-gaucho-gold"/><span className="ml-2 text-[10px] font-black text-white/45">{card.label}</span><p className="mt-2 text-sm font-black">{card.value}</p></div>)}</div>; }
function Location({ address,onCopy }:{address:string;onCopy:()=>void}) { const maps=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`; return <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5"><h2 className="text-xs font-black tracking-[.18em] text-gaucho-gold"><FontAwesomeIcon icon={faLocationDot} className="mr-2"/>LOCAL DO EVENTO</h2><p className="mt-3 text-lg font-black">{address||'Local a confirmar'}</p>{address&&<div className="mt-4 flex flex-wrap gap-3"><a href={maps} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-gaucho-gold px-4 py-3 text-xs font-black text-black">VER NO MAPA</a><button onClick={onCopy} className="rounded-lg border border-white/20 px-4 py-3 text-xs font-black"><FontAwesomeIcon icon={faCopy} className="mr-2"/>COPIAR ENDEREÇO</button></div>}</div>; }
function ListCard({title,items,positive=false}:{title:string;items:string[];positive?:boolean}) { return <div className={`rounded-2xl border p-5 ${positive?'border-green-500/25 bg-green-950/20':'border-red-500/25 bg-red-950/20'}`}><h2 className={`text-xs font-black tracking-[.16em] ${positive?'text-green-400':'text-red-400'}`}>{title}</h2><ul className="mt-4 space-y-3 text-sm text-white/75">{items.map((item)=><li key={item}><FontAwesomeIcon icon={positive?faCheck:faTriangleExclamation} className={`mr-2 ${positive?'text-green-400':'text-red-400'}`}/>{item}</li>)}</ul></div>; }
function parseDescription(value?:string){const parts=(value??'').split(/\n|;/).map(x=>x.trim()).filter(Boolean);const rules=parts.filter(x=>/não |proibid|menor|regata|chinelo|drogas|fumar/i.test(x)&&!/se beber/i.test(x));const important=parts.filter(x=>!rules.includes(x)&&/preço|antecip|estacionamento|whatsapp|telefone|venda|internet|wi-fi|reembolso/i.test(x));return{rules,important,about:parts.filter(x=>!rules.includes(x)&&!important.includes(x)&&!/se beber/i.test(x))};}
function toCard(event:PublicEvent):EventCardData{const short=formatShortDate(event.date, eventTimeZone);return{id:event.id,title:event.title,city:event.city??'',place:event.place??'',date:short.day,month:short.month,time:(event.time ?? formatEventTime(event.date, eventTimeZone)),price:event.startingPrice??0,remain:event.available??undefined,image:event.image??'/assets/bg-hero.png',type:event.type??'EVENTO'};}
function PageState({text,error=false}:{text:string;error?:boolean}){return <main className="min-h-screen bg-[#030705] text-white"><Header active="loja"/><div className="mx-auto max-w-3xl px-6 pt-44 text-center"><h1 className={`font-display text-4xl font-black ${error?'text-red-400':''}`}>{text}</h1><Link href="/loja" className="mt-8 inline-block rounded-xl bg-gaucho-red px-6 py-4 font-black">Voltar para a Loja</Link></div></main>;}
