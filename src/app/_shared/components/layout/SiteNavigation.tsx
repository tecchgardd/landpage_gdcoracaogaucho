'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInstagram, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { faArrowRight, faArrowUpRightFromSquare, faBagShopping, faGraduationCap, faXmark } from '@fortawesome/free-solid-svg-icons';
import { INSTAGRAM_URL, YOUTUBE_URL, whatsappLink } from '@/app/_shared/components/site/whatsapp';
import styles from './SiteNavigation.module.css';

const sections = [
  { label: 'Início', id: 'inicio' },
  { label: 'Bailes e cursos', id: 'viver' },
  { label: 'Turmas', id: 'turmas' },
  { label: 'Nossa história', id: 'historia' },
  { label: 'Contato', id: 'contato' }
] as const;

const socialLinks = [
  { label: 'Instagram', href: INSTAGRAM_URL, icon: faInstagram },
  { label: 'YouTube', href: YOUTUBE_URL, icon: faYoutube }
];

const bookingUrl = whatsappLink('Olá! Gostaria de contratar uma apresentação do Grupo de Danças Coração Gaúcho.');

export function SiteNavigation() {
  const pathname = usePathname();
  const home = pathname === '/';
  const drawer = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<(typeof sections)[number]>(sections[0]);

  useEffect(() => {
    if (!home) return;
    const targets = sections.map(section => ({ section, element: document.getElementById(section.id) }));
    let frame = 0;
    const sync = () => {
      frame = 0;
      const line = Math.max(88, window.innerHeight * .28);
      const active = targets.findLast(({ element }) => element && element.getBoundingClientRect().top <= line);
      setScrolled(window.scrollY > 32);
      setCurrent(active?.section ?? sections[0]);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    sync();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [home]);

  useEffect(() => { drawer.current?.close(); }, [pathname]);

  const closeMenu = () => drawer.current?.close();

  return (
    <header role="banner" className={styles.header} data-light={home && !scrolled}>
      <nav aria-label="Navegação principal" className={styles.bar}>
        <div className={styles.start}>
          <button
            type="button"
            className={styles.trigger}
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-navigation-menu"
            onClick={event => {
              if (!drawer.current || drawer.current.open) return;
              drawer.current.dataset.motion = event.detail ? 'pointer' : 'keyboard';
              drawer.current.showModal();
              setMenuOpen(true);
            }}
          >
            <span aria-hidden="true" className={styles.menuGlyph}><i /><i /><i /></span>
            <span>Menu</span>
          </button>
          {home && <span className={styles.position}>{current.label}</span>}
        </div>

        <Link href={home ? '#inicio' : '/'} aria-label="Coração Gaúcho — início" className={styles.brand}>
          <span className={styles.seal}><Image src="/assets/logo.jpg" alt="" width={54} height={54} /></span>
          <span className={styles.wordmark}>
            <span>Grupo de Danças</span>
            <strong>Coração Gaúcho</strong>
          </span>
        </Link>

        <div className={styles.end}>
          <Link href="/loja" className={styles.store}>Loja<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>
          <BookingLink className={styles.headerBooking} />
          <div className={styles.headerSocials}><SocialLinks /></div>
        </div>
      </nav>

      <dialog
        ref={drawer}
        id="site-navigation-menu"
        aria-labelledby="site-navigation-title"
        className={styles.drawer}
        onClose={() => setMenuOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget && event.clientX >= event.currentTarget.getBoundingClientRect().right) closeMenu();
        }}
      >
        <div className={styles.drawerContent}>
          <div className={styles.drawerHeading}>
            <h2 id="site-navigation-title">Menu</h2>
            <button type="button" className={styles.close} aria-label="Fechar menu" onClick={closeMenu}>
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Seções do site" className={styles.sectionLinks}>
            {sections.map(section => {
              const active = home && current.id === section.id;
              const props = {
                className: styles.sectionLink,
                'aria-current': active ? 'location' as const : undefined,
                onClick: closeMenu,
                children: <>{section.label}<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></>
              };
              return home
                ? <a key={section.id} href={`#${section.id}`} {...props} />
                : <Link key={section.id} href={`/#${section.id}`} {...props} />;
            })}
          </nav>

          <div className={styles.shortcuts}>
            <Link href="/loja" onClick={closeMenu}><FontAwesomeIcon icon={faBagShopping} aria-hidden="true" />Loja</Link>
            <Link href="/minha-conta/cursos" onClick={closeMenu}><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" />Área do aluno</Link>
          </div>

          <div className={styles.drawerFooter}>
            <BookingLink className={styles.drawerBooking} />
            <SocialLinks />
          </div>
        </div>
      </dialog>
    </header>
  );
}

function BookingLink({ className }: { className: string }) {
  return <a className={className} href={bookingUrl} target="_blank" rel="noopener noreferrer">
    Contratar apresentação<FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />
  </a>;
}

function SocialLinks() {
  return <div className={styles.socials}>
    {socialLinks.map(({ label, href, icon }) => <a key={label} aria-label={label} href={href} target="_blank" rel="noopener noreferrer">
      <FontAwesomeIcon icon={icon} aria-hidden="true" />
    </a>)}
  </div>;
}
