'use client';
import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInstagram, faWhatsapp, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { faClock, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { BrushStroke } from '@/app/_shared/components/brand/BrushStroke';
import { PublicCompaniesCarousel } from '@/app/_shared/components/catalog/PublicCompaniesCarousel';
import { useSiteModals } from '@/app/_shared/components/site/SiteModals';
import { useConsent } from '@/app/_shared/components/consent/ConsentProvider';
import { INSTAGRAM_URL, YOUTUBE_URL, whatsappLink } from '@/app/_shared/components/site/whatsapp';
import { useSiteContent } from '@/app/_shared/services/site/useSiteContent';
import { formatWhatsapp, isDataImage } from '@/app/_shared/services/site/siteContent';

// No celular cada link ganha 44 px de altura de toque (as listas do rodapé ficam com o espaçamento do toque).
const linkClass = 'flex min-h-11 w-fit items-center text-left text-white/85 transition hover:text-gaucho-brushgold sm:block sm:min-h-0';

export function Footer() {
  const { open } = useSiteModals(); const { openPreferences } = useConsent();
  const { content: { footer }, company } = useSiteContent();
  return <footer id="rodape" className="relative overflow-hidden bg-gaucho-ink pb-32 pt-20 text-white">
    <div className="absolute inset-x-0 top-0 -rotate-[1.5deg]"><BrushStroke seed={101} color="green" className="h-3" /><BrushStroke seed={103} color="red" delay={0.15} className="-mt-1 h-3" /><BrushStroke seed={107} color="gold" delay={0.3} className="-mt-1 h-3" /></div>
    <div className="mx-auto max-w-[1400px] px-4 md:px-8">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-12">
        <div className="col-span-2 md:col-span-1"><span className="flex h-20 w-20 items-center justify-center rounded-full bg-gaucho-snow"><Image src={company.logo} alt={company.name} width={80} height={80} unoptimized={isDataImage(company.logo)} className="h-[72px] w-[72px] object-contain mix-blend-multiply" /></span><p className="mt-5 max-w-xs text-white/80">{footer.about}</p><div className="mt-6 flex gap-2">{[[whatsappLink(), faWhatsapp, 'WhatsApp'], [company.instagramUrl || INSTAGRAM_URL, faInstagram, 'Instagram'], [company.youtubeUrl || YOUTUBE_URL, faYoutube, 'YouTube']].map(([href, icon, label]) => <a key={label as string} href={href as string} target="_blank" rel="noopener noreferrer" aria-label={label as string} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg transition hover:-translate-y-1 hover:bg-gaucho-brushred"><FontAwesomeIcon icon={icon as typeof faWhatsapp} /></a>)}</div></div>
        <nav aria-label="Loja" className="flex flex-col sm:gap-3"><p className="font-label text-sm font-bold uppercase tracking-[.3em] text-gaucho-brushgold">Loja</p><Link href={appHref('/loja?categoria=ingressos')} className={linkClass}>Bailes e eventos</Link><Link href={appHref('/loja?categoria=cursos-presenciais')} className={linkClass}>Turmas presenciais</Link><Link href={appHref('/loja?categoria=cursos-online')} className={linkClass}>Cursos online</Link><Link href={appHref('/loja?categoria=produtos')} className={linkClass}>Produtos</Link></nav>
        <nav aria-label="Minha conta" className="flex flex-col sm:gap-3"><p className="font-label text-sm font-bold uppercase tracking-[.3em] text-gaucho-brushgold">Minha conta</p><Link href="/minha-conta/cursos" className={linkClass}>Meus cursos</Link><Link href="/minha-conta/ingressos" className={linkClass}>Meus ingressos</Link><Link href="/minha-conta/pedidos" className={linkClass}>Meus pedidos</Link><button onClick={() => open({ type: 'historia' })} className={linkClass}>Nossa trajetória</button></nav>
        <div className="col-span-2 flex flex-col sm:gap-3 md:col-span-1"><p className="font-label text-sm font-bold uppercase tracking-[.3em] text-gaucho-brushgold">Atendimento</p><button onClick={() => open({ type: 'whatsapp' })} className={`${linkClass} font-bold text-white`}><FontAwesomeIcon icon={faWhatsapp} className="mr-2 text-[#25d366]" />{formatWhatsapp(company.whatsapp)}</button><p className="text-white/85"><FontAwesomeIcon icon={faEnvelope} className="mr-2" />{company.email}</p><p className="text-white/85"><FontAwesomeIcon icon={faClock} className="mr-2" />{company.hours}</p></div>
      </div>
      <div className="mt-16"><p className="mb-4 font-label text-sm font-bold uppercase tracking-[.3em] text-white/40">Quem caminha com a gente</p><PublicCompaniesCarousel /></div>
      <p aria-hidden="true" className="mt-12 select-none text-center font-script text-[clamp(4rem,15vw,13rem)] leading-none text-white/[.07]">Coração Gaúcho</p>
      <nav aria-label="Documentos legais" className="mt-6 flex flex-wrap justify-center gap-x-5 text-xs text-white/60 sm:gap-y-2 [&>*]:flex [&>*]:min-h-11 [&>*]:items-center sm:[&>*]:min-h-0"><Link href="/privacidade" className="hover:text-gaucho-brushgold">Política de Privacidade</Link><Link href="/termos" className="hover:text-gaucho-brushgold">Termos de Uso</Link><Link href="/cookies" className="hover:text-gaucho-brushgold">Política de Cookies</Link><button onClick={openPreferences} className="hover:text-gaucho-brushgold">Preferências de cookies</button></nav>
      <p className="mt-4 text-center text-xs text-white/40">© {new Date().getFullYear()} Grupo de Danças Coração Gaúcho. Desenvolvido por Gardsoft.</p>
    </div>
  </footer>;
}
