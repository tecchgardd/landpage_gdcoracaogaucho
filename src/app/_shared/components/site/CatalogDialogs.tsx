'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCartShopping, faCheck, faClock, faCalendarDays, faLocationDot, faMinus, faPlus, faUserGroup, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { publicClassService } from '@/app/_shared/services/public/publicClassService';
import { eventSaleState, eventTimeZone } from '@/app/_shared/services/public/eventSales';
import { ticketService } from '@/app/_shared/services/public/ticketService';
import { storeService } from '@/app/_shared/services/store/storeService';
import { browserDataMode, localDataMode } from '@/app/_shared/services/local/mode';
import type { PublicClass, PublicEvent } from '@/app/_shared/services/public/types';
import { cartKey, useCart } from '@/app/_shared/components/providers/CartProvider';
import { MAX_CART_QUANTITY } from '@/app/_shared/services/store/types';
import { formatCurrency, formatEventDate, formatEventTime } from '@/app/_shared/utils/publicFormatters';
import { whatsappLink } from './whatsapp';
import styles from './CatalogPreview.module.css';

const secondaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gaucho-ink/25 px-4 py-2 text-sm font-bold text-gaucho-green hover:bg-gaucho-paper focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-gaucho-green';

function classDate(item: PublicClass) {
  return item.startsAt ? `${formatEventDate(item.startsAt, eventTimeZone)} às ${item.time ?? formatEventTime(item.startsAt, eventTimeZone)}` : item.time ?? 'Data e horário a confirmar';
}

function classPrice(item: PublicClass) {
  return item.signupFee == null ? 'Valor a confirmar' : item.signupFee === 0 ? 'Gratuita' : formatCurrency(item.signupFee);
}

function canEnroll(item: PublicClass) {
  return (!item.status || ['ATIVO', 'PUBLICADO'].includes(item.status)) && (item.availableSpots == null || item.availableSpots > 0);
}

function seatsLabel(item: PublicClass) {
  if (!canEnroll(item)) return item.availableSpots != null && item.availableSpots <= 0 ? 'Sem vagas' : 'Inscrições encerradas';
  if (item.availableSpots == null) return 'Vagas a confirmar';
  return `${item.availableSpots} ${item.availableSpots === 1 ? 'vaga disponível' : 'vagas disponíveis'}`;
}

function useResource<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ data: T } | { failed: true }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(data => { if (live) setResult({ data }); }, () => { if (live) setResult({ failed: true }); });
    return () => { live = false; };
  }, [load, attempt]);
  const retry = () => { setResult(undefined); setAttempt(current => current + 1); };
  return { result, retry };
}

export function CourseCatalog({ initialOnline = false, storeInMaintenance, onSelect, onClose }: {
  initialOnline?: boolean;
  storeInMaintenance: boolean;
  onSelect: (item: PublicClass) => void;
  onClose: () => void;
}) {
  const [online, setOnline] = useState(initialOnline);
  const hideDemo = storeInMaintenance && browserDataMode;

  return <div className="space-y-5">
    <div role="group" aria-label="Modalidade" className="inline-flex flex-wrap gap-1 rounded-xl border border-gaucho-ink/15 bg-white p-1">
      {[false, true].map(value => <button key={String(value)} type="button" aria-pressed={online === value} onClick={() => setOnline(value)} className={`min-h-11 rounded-lg px-3.5 text-sm font-bold ${online === value ? 'bg-gaucho-ink text-white' : 'text-gaucho-ink hover:bg-gaucho-paper'}`}>
        {value ? 'Cursos online' : 'Turmas presenciais'}
      </button>)}
    </div>
    {hideDemo ? <ContactNotice title={online ? 'Cursos online em preparação' : 'Inscrições online em manutenção'} text={online ? 'Fale com o grupo para saber sobre as aulas online.' : 'Fale com o grupo para consultar as próximas turmas e receber orientações sobre a inscrição.'} />
      : online ? <OnlineCourses storeInMaintenance={storeInMaintenance} onClose={onClose} /> : <ClassList onSelect={onSelect} />}
  </div>;
}

function ClassList({ onSelect }: { onSelect: (item: PublicClass) => void }) {
  const { result, retry } = useResource(publicClassService.listAvailable);
  if (!result) return <p role="status" className="rounded-xl border border-gaucho-ink/15 bg-white p-4">Carregando turmas…</p>;
  if ('failed' in result) return <LoadError text="Não foi possível carregar as turmas." onRetry={retry} />;
  if (!result.data.length) return <ContactNotice title="Novas turmas em breve" text="Fale com o grupo para saber quando abrem as próximas inscrições." />;

  return <>
    <p className="text-sm text-gaucho-ink/75">Compare datas, locais e valores. Selecione uma turma para ver como se inscrever.</p>
    <ul className="grid gap-3">
      {result.data.map(item => <li key={item.id} className="grid gap-3 rounded-xl border border-gaucho-ink/15 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-extrabold">{item.title}</h3>
          <p className="mt-1 flex items-baseline gap-2 text-sm text-gaucho-ink/80"><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="w-4 shrink-0 text-gaucho-green" />{classDate(item)}</p>
          <p className="mt-1 flex items-baseline gap-2 text-sm text-gaucho-ink/80"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="w-4 shrink-0 text-gaucho-green" />{[item.place, item.city].filter(Boolean).join(' · ') || 'Local a confirmar'}</p>
          <p className="mt-2 text-sm"><b>{classPrice(item)}</b><span className="ml-2 text-gaucho-ink/75">{seatsLabel(item)}</span></p>
        </div>
        <button type="button" aria-label={`Ver turma ${item.title}`} onClick={() => onSelect(item)} className={`${secondaryClass} justify-self-start`}>Ver turma<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></button>
      </li>)}
    </ul>
  </>;
}

function OnlineCourses({ storeInMaintenance, onClose }: { storeInMaintenance: boolean; onClose: () => void }) {
  const { result, retry } = useResource(storeService.courses);
  if (!result) return <p role="status" className="rounded-xl border border-gaucho-ink/15 bg-white p-4">Carregando cursos online…</p>;
  if ('failed' in result) return <LoadError text="Não foi possível carregar os cursos online." onRetry={retry} />;
  if (!result.data.length) return <ContactNotice title="Cursos online em breve" text="Fale com o grupo para saber sobre as próximas aulas." />;

  return <ul className="grid gap-3">
    {result.data.map(course => <li key={course.id} className="grid items-start gap-3 rounded-xl border border-gaucho-ink/15 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div>
        <h3 className="font-display text-lg font-extrabold">{course.title}</h3>
        {course.subtitle && <p className="mt-1 text-sm text-gaucho-ink/75">{course.subtitle}</p>}
        <p className="mt-2 text-sm font-bold">{course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'} · {formatCurrency(course.price)}</p>
      </div>
      {storeInMaintenance ? <WhatsAppCourse message={`Olá! Gostaria de informações sobre o curso online ${course.title}.`} /> : <Link href={appHref(`/loja/cursos/${encodeURIComponent(course.slug)}`)} onClick={onClose} className={`${secondaryClass} justify-self-start`}>Ver curso<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}
    </li>)}
  </ul>;
}

export function CourseDetails({ slug, storeInMaintenance, onClose }: { slug: string; storeInMaintenance: boolean; onClose: () => void }) {
  if (storeInMaintenance && browserDataMode) return <ContactNotice title="Inscrições online em manutenção" text="Fale com o grupo para consultar as próximas turmas." />;
  return <ClassBySlug key={slug} slug={slug} storeInMaintenance={storeInMaintenance} onClose={onClose} />;
}

function ClassBySlug({ slug, storeInMaintenance, onClose }: { slug: string; storeInMaintenance: boolean; onClose: () => void }) {
  const load = useCallback(() => publicClassService.getBySlug(slug), [slug]);
  const { result, retry } = useResource(load);
  if (!result) return <p role="status">Carregando informações da turma…</p>;
  if ('failed' in result) return <LoadError text="Não foi possível carregar as informações da turma." onRetry={retry} />;
  return <ClassDetails item={result.data} storeInMaintenance={storeInMaintenance} onClose={onClose} />;
}

function ClassDetails({ item, storeInMaintenance, onClose }: { item: PublicClass; storeInMaintenance: boolean; onClose: () => void }) {
  const detailsHref = `/loja/eventos/${encodeURIComponent(item.slug ?? item.id)}`;
  const quickAdd = !storeInMaintenance && !localDataMode && canEnroll(item) && item.signupFee != null;
  return <FlyerLayout image={item.image} title={item.title} priceLabel="Inscrição por pessoa" price={classPrice(item)}
    detailsHref={localDataMode ? undefined : detailsHref} onClose={onClose}
    booking={quickAdd ? <QuickAdd event={classAsEvent(item)} priceLabel="Inscrição por pessoa" onClose={onClose} /> : undefined}
    sections={[
      { title: 'Sobre o curso', text: item.description },
      { title: 'O que você vai aprender', text: item.program },
      { title: 'Como se inscrever', text: localDataMode && canEnroll(item) ? 'Você pode se inscrever ou incluir outras pessoas no mesmo pedido. Separe o CPF de cada participante. Depois da confirmação, cada pessoa recebe a própria matrícula.' : undefined }
    ]}
    action={storeInMaintenance ? <WhatsAppCourse message={`Olá! Gostaria de saber como me inscrever na turma ${item.title}.`} /> : canEnroll(item) &&
      <Link href={localDataMode ? `/inscricao?turma=${encodeURIComponent(item.id)}` : detailsHref} onClick={onClose} className={styles.action}>Continuar inscrição<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}>
    <Detail icon={faCalendarDays} label="Primeira aula" value={classDate(item)} />
    <Detail icon={faLocationDot} label="Local" value={[item.place, item.city].filter(Boolean).join(' · ') || 'Local a confirmar'} />
    {item.lessons != null && <Detail icon={faClock} label="Duração" value={`${item.lessons} ${item.lessons === 1 ? 'aula' : 'aulas'}`} />}
    <Detail icon={faUserGroup} label="Inscrições" value={storeInMaintenance ? 'Inscrições online em manutenção' : seatsLabel(item)} />
  </FlyerLayout>;
}

export function EventPreview({ slug, storeInMaintenance, onClose }: { slug: string; storeInMaintenance: boolean; onClose: () => void }) {
  if (storeInMaintenance && browserDataMode) return <ContactNotice title="Venda online em manutenção" text="Fale com o grupo para consultar os próximos bailes." message="Olá! Gostaria de informações sobre os próximos bailes do Coração Gaúcho." />;
  return <EventBySlug key={slug} slug={slug} storeInMaintenance={storeInMaintenance} onClose={onClose} />;
}

function EventBySlug({ slug, storeInMaintenance, onClose }: { slug: string; storeInMaintenance: boolean; onClose: () => void }) {
  const load = useCallback(() => ticketService.getEvent(slug), [slug]);
  const { result, retry } = useResource(load);
  if (!result) return <p role="status">Carregando informações do evento…</p>;
  if ('failed' in result) return <LoadError text="Não foi possível carregar o evento." onRetry={retry} />;

  const event = result.data;
  const state = eventSaleState(event);
  const price = event.startingPrice == null ? (event.free ? 'Gratuita' : 'Valor a confirmar') : (event.startingPrice === 0 ? 'Gratuita' : formatCurrency(event.startingPrice));
  const detailsHref = `/loja/eventos/${encodeURIComponent(event.slug ?? event.id)}`;
  const priceLabel = event.startingPrice != null && event.startingPrice > 0 ? 'Ingressos a partir de' : 'Entrada';
  const quickAdd = !storeInMaintenance && state === 'open' && (event.startingPrice != null || Boolean(event.free));
  return <FlyerLayout image={event.image} title={event.title} detailsHref={detailsHref} onClose={onClose}
    booking={quickAdd ? <QuickAdd event={event} priceLabel={event.type === 'CURSO' ? 'Inscrição por pessoa' : 'Ingresso individual'} onClose={onClose} /> : undefined} sections={[
    { title: event.type === 'BAILE' ? 'Sobre o baile' : 'Sobre o evento', text: event.description },
    { title: 'Programação', text: event.program },
    { title: 'Como entrar no evento', text: 'Cada ingresso tem um QR code individual. Depois da confirmação do pedido, abra Meus ingressos na Minha Conta e apresente o código na portaria.' }
  ]}
    priceLabel={priceLabel} price={price}
    action={storeInMaintenance ? <WhatsAppCourse message={`Olá! Gostaria de informações sobre o evento ${event.title}.`} /> :
      <Link href={appHref(detailsHref)} onClick={onClose} className={styles.action}>{state === 'open' ? 'Continuar para os ingressos' : 'Ver detalhes do evento'}<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}>
    <Detail icon={faCalendarDays} label="Data" value={formatEventDate(event.date, eventTimeZone)} />
    <Detail icon={faClock} label="Horário" value={event.time ?? formatEventTime(event.date, eventTimeZone)} />
    <Detail icon={faLocationDot} label="Local" value={[event.place, event.city].filter(Boolean).join(' · ') || 'Local a confirmar'} />
    <Detail icon={faUserGroup} label="Ingressos" value={storeInMaintenance ? 'Venda online em manutenção' : state === 'sold-out' ? 'Ingressos esgotados' : state === 'closed' ? 'Venda de ingressos indisponível' : event.available == null ? 'À venda' : `${event.available} ${event.available === 1 ? 'ingresso disponível' : 'ingressos disponíveis'}`} />
  </FlyerLayout>;
}

function FlyerLayout({ image, title, sections, children, priceLabel, price, action, booking, detailsHref, onClose }: {
  image?: string; title: string; sections: { title: string; text?: string }[];
  children: ReactNode; priceLabel: string; price: string; action: ReactNode; booking?: ReactNode; detailsHref?: string; onClose?: () => void;
}) {
  return <div data-catalog-preview className={styles.preview}>
    <div className={styles.scroll}>
      <div className={image ? styles.columns : styles.single}>
        {image && <Image src={image} alt={`Flyer de ${title}`} width={900} height={900} sizes="(max-width: 719px) 95vw, 460px" className={styles.flyer} />}
        <dl className={styles.facts}>{children}</dl>
      </div>
      {sections.map(section => section.text?.trim() && <section key={section.title} className={styles.reading}>
        <h3>{section.title}</h3><p className={styles.description}>{section.text}</p>
      </section>)}
      {detailsHref && booking && <p className={styles.reading}><Link href={appHref(detailsHref)} onClick={onClose} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gaucho-green underline underline-offset-4">Ver página completa<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link></p>}
    </div>
    <footer className={styles.booking}>
      {booking ?? <><p className={styles.price}><span>{priceLabel}</span><strong>{price}</strong></p>{action}</>}
    </footer>
  </div>;
}

function classAsEvent(item: PublicClass): PublicEvent {
  return { id: item.id, slug: item.slug, title: item.title, type: 'CURSO', image: item.image, date: item.startsAt, time: item.time, place: item.place, city: item.city, startingPrice: item.signupFee, free: item.signupFee === 0, available: item.availableSpots ?? null, status: 'ATIVO' };
}

function QuickAdd({ event, priceLabel, onClose }: { event: PublicEvent; priceLabel: string; onClose: () => void }) {
  const cart = useCart();
  const course = event.type === 'CURSO';
  const saved = cart.items.find(item => item.key === cartKey.event(event.id));
  const max = Math.max(1, Math.min(event.available ?? MAX_CART_QUANTITY, course ? 1 : MAX_CART_QUANTITY));
  const [quantity, setQuantity] = useState(() => Math.min(saved?.quantity ?? 1, max));
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const unit = event.startingPrice ?? 0;
  const unchanged = saved?.quantity === quantity;
  const label = (count: number) => course ? 'inscrição' : count === 1 ? 'ingresso' : 'ingressos';
  const add = async () => {
    if (status === 'saving' || !cart.ready) return;
    setStatus('saving');
    setStatus(await cart.add(event, quantity, saved?.holders) ? 'done' : 'error');
  };
  const change = (value: number) => { setQuantity(Math.max(1, Math.min(max, value))); setStatus('idle'); };

  if (status === 'done') return <div role="status" className="flex w-full flex-wrap items-center justify-between gap-3">
    <p className="flex items-center gap-3 font-bold text-gaucho-green"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-green text-white"><FontAwesomeIcon icon={faCheck} aria-hidden="true" /></span><span>{course ? 'Inscrição no carrinho' : `${quantity} ${label(quantity)} no carrinho`}<span className="block text-xs font-normal text-gaucho-ink/70">{course ? 'Finalize para garantir a vaga.' : 'Nome e CPF de cada portador são pedidos no checkout.'}</span></span></p>
    <div className="flex flex-1 flex-wrap justify-end gap-2"><button type="button" onClick={onClose} className={secondaryClass}>Continuar comprando</button><Link href="/carrinho" onClick={onClose} className={styles.action}><FontAwesomeIcon icon={faCartShopping} aria-hidden="true" />Ver carrinho</Link></div>
  </div>;

  return <div className="flex w-full flex-wrap items-center justify-between gap-3">
    <p className={styles.price}><span>{priceLabel}{!course && quantity > 1 && ` · ${quantity} × ${formatCurrency(unit)}`}</span><strong aria-live="polite">{unit > 0 ? formatCurrency(unit * quantity) : 'Gratuito'}</strong></p>
    <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
      {!course && max > 1 && <div className="flex h-[46px] items-center rounded-lg border border-gaucho-ink/20 bg-white">
        <button type="button" aria-label="Diminuir quantidade" disabled={quantity <= 1 || status === 'saving'} onClick={() => change(quantity - 1)} className="h-full w-11 rounded-l-lg hover:bg-gaucho-paper disabled:opacity-30"><FontAwesomeIcon icon={faMinus} aria-hidden="true" /></button>
        <output aria-label="Quantidade de ingressos" className="w-8 text-center font-display text-lg font-extrabold">{quantity}</output>
        <button type="button" aria-label="Aumentar quantidade" disabled={quantity >= max || status === 'saving'} onClick={() => change(quantity + 1)} className="h-full w-11 rounded-r-lg hover:bg-gaucho-paper disabled:opacity-30"><FontAwesomeIcon icon={faPlus} aria-hidden="true" /></button>
      </div>}
      {saved && unchanged ? <Link href="/carrinho" onClick={onClose} className={styles.action}><FontAwesomeIcon icon={faCartShopping} aria-hidden="true" />Já está no carrinho</Link>
        : <button type="button" disabled={!cart.ready || status === 'saving'} onClick={() => void add()} className={`${styles.action} disabled:opacity-50`}><FontAwesomeIcon icon={faCartShopping} aria-hidden="true" />{status === 'saving' ? 'Adicionando…' : saved ? 'Atualizar carrinho' : course ? 'Garantir minha vaga' : 'Adicionar ao carrinho'}</button>}
    </div>
    {status === 'error' && <p role="alert" className="basis-full text-sm font-bold text-gaucho-red">Não foi possível adicionar agora. Tente novamente.</p>}
    {!course && max <= 3 && <p className="basis-full text-xs font-bold text-gaucho-red">{max === 1 ? 'Último ingresso disponível!' : `Restam apenas ${max} ingressos.`}</p>}
  </div>;
}

function Detail({ icon, label, value }: { icon: IconDefinition; label: string; value: string }) {
  return <div className={styles.fact}>
    <dt><FontAwesomeIcon icon={icon} aria-hidden="true" className={styles.factIcon} />{label}</dt>
    <dd>{value}</dd>
  </div>;
}

function LoadError({ text, onRetry }: { text: string; onRetry: () => void }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"><p>{text}</p><button type="button" onClick={onRetry} className="min-h-11 font-bold underline underline-offset-4">Tentar novamente</button></div>;
}

function ContactNotice({ title, text, message }: { title: string; text: string; message?: string }) {
  return <div className="space-y-2 rounded-xl border border-gaucho-ink/15 bg-white p-4">
    <h3 className="font-display text-lg font-extrabold">{title}</h3><p className="text-sm text-gaucho-ink/80">{text}</p>
    <WhatsAppCourse message={message ?? 'Olá! Gostaria de saber mais sobre os cursos de dança do Coração Gaúcho.'} />
  </div>;
}

function WhatsAppCourse({ message }: { message: string }) {
  return <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={`${secondaryClass} justify-self-start`}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />Falar pelo WhatsApp</a>;
}
