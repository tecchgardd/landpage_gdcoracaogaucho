import { appHref } from '@/app/_shared/utils/hosts';
import { focusPosition, focusZoom } from '@/app/_shared/utils/imageFocus';
import Image from 'next/image';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCalendarDays, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import type { StoreItem } from '@/app/_shared/services/store/types';
import { formatCurrency, formatEventDate, formatEventTime } from '@/app/_shared/utils/publicFormatters';
import { eventSaleState, eventTimeZone } from '@/app/_shared/services/public/eventSales';
import { useSiteModals } from '@/app/_shared/components/site/SiteModals';

const cta = {
  ingressos: 'Ver ingressos',
  'cursos-presenciais': 'Ver turma',
  'cursos-online': 'Conhecer o curso',
  produtos: 'Ver produto'
} as const;

export function StoreCard({ item }: { item: StoreItem }) {
  const { open } = useSiteModals();
  const course = item.category === 'cursos-presenciais';
  const saleState = item.event ? eventSaleState(item.event) : item.soldOut ? 'sold-out' : 'open';
  const availability = saleState === 'closed' ? 'Vendas encerradas' : saleState === 'sold-out' ? (course ? 'Sem vagas' : 'Esgotado') : undefined;
  const date = item.event && (item.date || item.event.time)
    ? [formatEventDate(item.date, eventTimeZone), item.event.time ?? (item.date && formatEventTime(item.date, eventTimeZone))].filter(Boolean).join(' às ')
    : null;
  // Turma cuja primeira aula já passou e que ainda aceita inscrição: "em andamento", sem parecer data futura.
  const started = course && saleState === 'open' && Boolean(item.date && Date.parse(item.date) < Date.now());
  const address = [item.place, item.city].filter(Boolean).join(' • ');
  const art = item.image ?? '/assets/bg-hero.png';
  const imageClass = `motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 ${saleState !== 'open' ? 'grayscale' : ''}`;
  const price = item.event && item.event.startingPrice == null && !item.event.free ? 'Valor a confirmar' : item.price > 0 ? formatCurrency(item.price) : 'Gratuito';
  const action = availability ? 'Ver detalhes' : cta[item.category];
  const actionStyle = 'inline-flex min-h-11 items-center gap-2 rounded-lg bg-gaucho-green px-3.5 text-sm font-bold text-white hover:bg-gaucho-ink focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-gaucho-green';

  return <article className="group flex flex-col overflow-hidden rounded-xl border border-gaucho-ink/10 bg-white shadow-sm">
    <div className="relative aspect-[16/9] overflow-hidden bg-gaucho-ink">
      {item.imageFocus ? <div className="absolute inset-0" style={focusZoom(item.imageFocus)}><Image src={art} alt="" fill sizes="(max-width:719px) 100vw, (max-width:1023px) 45vw, 384px" style={focusPosition(item.imageFocus)} className={`object-cover ${imageClass}`} /></div>
        : <><Image src={art} alt="" fill aria-hidden="true" sizes="(max-width:719px) 100vw, (max-width:1023px) 45vw, 384px" className="scale-110 object-cover opacity-60 blur-xl" />
          <Image src={art} alt="" fill sizes="(max-width:719px) 100vw, (max-width:1023px) 45vw, 384px" className={`object-contain ${imageClass}`} /></>}
      <span className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold text-white ${course ? 'bg-gaucho-green' : 'bg-gaucho-ink'}`}>{started ? 'Turma em andamento' : item.badge}</span>
    </div>
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <h3 className="font-display text-xl font-extrabold leading-tight">{item.title}</h3>
      {item.subtitle && <p className="mt-1 text-sm text-gaucho-ink/75">{item.subtitle}</p>}
      {(date || address) && <div className="mt-3 space-y-1.5 text-sm text-gaucho-ink/80">
        {date && <p><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="mr-2 w-4 text-gaucho-green" />{started ? `Começou em ${date}` : date}</p>}
        {address && <p><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="mr-2 w-4 text-gaucho-green" />{address}</p>}
      </div>}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gaucho-ink/10 pt-4">
          <div>
            {item.compareAtPrice && item.compareAtPrice > item.price ? <p className="text-xs text-gaucho-ink/65 line-through">{formatCurrency(item.compareAtPrice)}</p> : null}
            <p className="font-display text-lg font-extrabold">{price}</p>
            {availability ? <p className="text-xs font-bold text-gaucho-red">{availability}</p> : course && <p className="text-xs text-gaucho-ink/70">por participante</p>}
          </div>
          {item.kind === 'EVENT' ? <button type="button" aria-haspopup="dialog" aria-label={`${action} de ${item.title}`} onClick={() => open({ type: course ? 'turma' : 'baile', slug: item.slug, title: item.title })} className={actionStyle}>
            {action}<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" className="text-xs" />
          </button> : <Link href={appHref(item.href)} aria-label={`${action} de ${item.title}`} className={actionStyle}>
            {action}<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" className="text-xs" />
          </Link>}
        </div>
      </div>
    </div>
  </article>;
}
