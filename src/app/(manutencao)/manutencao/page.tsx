import { appHref } from '@/app/_shared/utils/hosts';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { whatsappLink } from '@/app/_shared/components/site/whatsapp';
import type { MaintenanceArea } from '@/app/_shared/utils/maintenance';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Em manutenção | Coração Gaúcho',
  robots: { index: false, follow: true }
};

type Notice = { title: string; description: string; message?: string };

const notices: Record<MaintenanceArea, Notice> = {
  loja: {
    title: 'A Loja está em manutenção',
    description: 'Estamos preparando o espaço onde você vai encontrar nossos bailes, cursos e produtos.',
    message: 'Olá! Vim pelo site do Coração Gaúcho e gostaria de informações sobre a Loja.'
  },
  aluno: {
    title: 'A Minha Conta está em manutenção',
    description: 'Estamos preparando o espaço onde você vai acompanhar suas aulas, inscrições e ingressos.',
    message: 'Olá! Vim pelo site do Coração Gaúcho e preciso de ajuda com a Minha Conta.'
  }
};

const generalNotice: Notice = {
  title: 'Em manutenção',
  description: 'Estamos preparando esta parte do site. Enquanto isso, você pode visitar a página inicial ou falar com a gente.'
};

export default async function MaintenancePage(props: { searchParams: Promise<{ area?: string | string[] }> }) {
  const searchParams = await props.searchParams;
  const area = searchParams.area;
  const notice = area === 'loja' || area === 'aluno' ? notices[area] : generalNotice;

  return (
    <main className={`${styles.page} paper text-gaucho-ink`}>
      <div className={styles.brand}>
        <div className={styles.seal}>
          <Image
            src="/assets/logo.jpg"
            alt="Grupo de Danças Coração Gaúcho"
            width={300}
            height={300}
            sizes="(max-width: 767px) 152px, 300px"
            priority
            className={styles.logo}
          />
        </div>
      </div>
      <section className={styles.content} aria-labelledby="maintenance-title">
        <h1 id="maintenance-title" className={styles.title}>{notice.title}</h1>
        <p className={styles.description}>{notice.description}</p>
        <div className={styles.actions}>
          <Link href={appHref('/')} className={styles.home}>
            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Voltar ao início
          </Link>
          <a
            href={whatsappLink(notice.message)}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contact}
          >
            <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> Falar pelo WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}
