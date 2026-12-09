'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useAppPath } from '@/app/_shared/components/providers/AppPath';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { BrushStroke } from '@/app/_shared/components/brand/BrushStroke';
import { publicAlbumService } from '@/app/_shared/services/public/publicAlbumService';
import type { PublicAlbumImage } from '@/app/_shared/services/public/types';
import { SiteDialog } from '@/app/_shared/components/ui/SiteDialog';
import { CourseCatalog, CourseDetails, EventPreview } from './CatalogDialogs';
import { whatsappLink, whatsappTopics } from './whatsapp';

export type SiteModal = { type: 'historia' } | { type: 'cursos'; online?: boolean } | { type: 'whatsapp' }
  | { type: 'album' | 'baile'; slug: string; title: string } | { type: 'turma'; slug: string; title: string; fromCatalog?: boolean };
const ModalContext = createContext<{ open: (modal: SiteModal) => void; close: () => void; storeInMaintenance: boolean } | null>(null);

export function SiteModalsProvider({ children, storeInMaintenance }: { children: React.ReactNode; storeInMaintenance: boolean }) {
  const pathname = useAppPath();
  const [modal, setModal] = useState<SiteModal | null>(null);
  const close = useCallback(() => setModal(null), []);
  const value = useMemo(() => ({ open: setModal, close, storeInMaintenance }), [close, storeInMaintenance]);
  useEffect(close, [pathname, close]);

  const title = modal?.type === 'historia' ? 'Nossa trajetória' : modal?.type === 'cursos' ? 'Cursos de dança gaúcha' : modal?.type === 'whatsapp' ? 'Fale com a gente' : modal?.title ?? '';
  return <ModalContext.Provider value={value}>
    {children}
    <SiteDialog open={Boolean(modal)} title={title} onClose={close} onBack={modal?.type === 'turma' && modal.fromCatalog ? () => setModal({ type: 'cursos' }) : undefined}>
      {modal?.type === 'historia' && <History />}
      {modal?.type === 'cursos' && <CourseCatalog initialOnline={modal.online} storeInMaintenance={storeInMaintenance} onClose={close} onSelect={item => setModal({ type: 'turma', slug: item.slug ?? item.id, title: item.title, fromCatalog: true })} />}
      {modal?.type === 'turma' && <CourseDetails slug={modal.slug} storeInMaintenance={storeInMaintenance} onClose={close} />}
      {modal?.type === 'baile' && <EventPreview slug={modal.slug} storeInMaintenance={storeInMaintenance} onClose={close} />}
      {modal?.type === 'whatsapp' && <WhatsApp />}
      {modal?.type === 'album' && <Album slug={modal.slug} />}
    </SiteDialog>
  </ModalContext.Provider>;
}

export function useSiteModals() { const value = useContext(ModalContext); if (!value) throw new Error('useSiteModals precisa do SiteModalsProvider'); return value; }

const timeline = [
  { mark: '2012', title: 'Nasce o Coração Gaúcho', text: 'O grupo é fundado pela paixão pela cultura e pela tradição do Rio Grande do Sul.' },
  { mark: 'Alan & Eliane', title: 'Quem conduz a roda', text: 'O professor Alan de Abreu conduz cada turma no tempo de cada aluno; Eliane transforma cada encontro num ambiente acolhedor e familiar.' },
  { mark: 'Turma a turma', title: 'Centenas de alunos formados', text: 'Cada curso termina num Baile de Formatura, com apresentação para familiares e amigos.' },
  { mark: 'Pelo Sul', title: 'Festivais e apresentações', text: 'Participações em festivais, eventos culturais e apresentações comunitárias, sempre levando o orgulho da tradição.' },
  { mark: 'Hoje', title: 'Do salão para a sua casa', text: 'Bailes, turmas presenciais, loja oficial e aulas online para quem quer começar de onde estiver.' }
];

function History() {
  const { open } = useSiteModals();
  return <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
    <div><div className="relative aspect-[4/5]"><BrushStroke trigger="mount" seed={21} className="absolute inset-0"><Image src="/assets/Foto_sobre_1.jpg" alt="Professor Alan de Abreu e Eliane" fill sizes="400px" className="object-cover" /></BrushStroke></div><p className="mt-4 font-display text-lg font-bold leading-snug">“Mais do que professores, referência para centenas de alunos que encontraram no grupo um lugar para aprender e criar memórias.”</p></div>
    <div>
      <h2 className="font-display text-4xl font-extrabold leading-none tracking-tight">Mais de 13 anos mantendo viva a tradição gaúcha.</h2>
      <p className="mt-4 leading-7 text-black/80">Cada ensaio, apresentação e evento é mais do que uma coreografia: é a chance de manter viva uma cultura que atravessa gerações, unindo técnica, emoção e identidade em cada passo.</p>
      <ol className="relative mt-8 space-y-6 border-l-4 border-dashed border-gaucho-brushred/30 pl-6">{timeline.map((item, index) => <motion.li key={item.mark} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + index * 0.08 }} className="relative"><span className={`absolute -left-[34px] top-1 h-4 w-4 rounded-full ring-4 ring-gaucho-snow ${['bg-gaucho-brushgreen', 'bg-gaucho-brushred', 'bg-gaucho-brushgold'][index % 3]}`} /><p className="font-label text-sm font-bold uppercase tracking-widest text-gaucho-brushred">{item.mark}</p><b className="block text-lg">{item.title}</b><p className="text-black/80">{item.text}</p></motion.li>)}</ol>
      <button type="button" aria-haspopup="dialog" onClick={() => open({ type: 'cursos' })} className="btn-premium mt-8 inline-flex items-center gap-3 rounded-full bg-gaucho-ink px-6 py-4 font-bold text-white">Quero fazer parte<FontAwesomeIcon icon={faArrowRight} /></button>
    </div>
  </div>;
}

function WhatsApp() {
  return <div className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center">
    <div><span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#25d366] text-3xl text-white"><FontAwesomeIcon icon={faWhatsapp} /></span><h2 className="mt-5 font-display text-4xl font-extrabold leading-none">Dúvida? Chama no WhatsApp.</h2><p className="mt-4 leading-7 text-black/80">Nosso assistente responde na hora, a qualquer hora, e encaminha você para a pessoa certa do grupo. Escolha o assunto para começar a conversa.</p></div>
    <ul className="grid gap-2">{whatsappTopics.map((topic) => <li key={topic.id}><a href={whatsappLink(topic.text)} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-2xl bg-white p-4 font-bold ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-[#25d366]"><span className="text-2xl">{topic.emoji}</span><span className="flex-1">{topic.label}</span><FontAwesomeIcon icon={faArrowRight} className="text-black/30 transition group-hover:translate-x-1 group-hover:text-[#25d366]" /></a></li>)}</ul>
  </div>;
}

function Album({ slug }: { slug: string }) {
  const [photos, setPhotos] = useState<PublicAlbumImage[] | null>(null);
  useEffect(() => { publicAlbumService.getPhotos(slug, undefined, 24).then((page) => setPhotos(page.data)).catch(() => setPhotos([])); }, [slug]);
  if (!photos) return <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="aspect-square animate-pulse rounded-2xl bg-black/5" />)}</div>;
  if (!photos.length) return <p className="text-black/80">As fotos deste álbum ainda não foram publicadas.</p>;
  return <div><div className="columns-2 gap-3 md:columns-3">{photos.map((photo, index) => <motion.div key={photo.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 12) * 0.04 }} className="relative mb-3 overflow-hidden rounded-2xl"><Image src={photo.thumbnailUrl ?? photo.url} alt={photo.alt ?? ''} width={photo.width ?? 600} height={photo.height ?? 600} sizes="(max-width:768px) 45vw, 280px" className="h-auto w-full" /></motion.div>)}</div><Link href={`/blog/${encodeURIComponent(slug)}`} className="mt-4 inline-flex items-center gap-2 font-bold text-gaucho-green">Abrir galeria completa<FontAwesomeIcon icon={faArrowRight} /></Link></div>;
}
