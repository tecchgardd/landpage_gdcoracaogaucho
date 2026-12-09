import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import { primary } from '@/app/_shared/components/local/LocalUi';

export function ModuleComingSoon({ title }: { title: string }) {
  return <section aria-labelledby="module-coming-soon" className="grid justify-items-start gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
    <FontAwesomeIcon icon={faClock} aria-hidden="true" className="text-3xl text-[var(--accent)]" />
    <h2 id="module-coming-soon" className="font-display text-3xl font-black">Em breve</h2>
    <p className="max-w-xl text-[var(--muted)]">O módulo {title} está em preparação e será liberado em uma próxima atualização.</p>
    <Link href={appHref('/admin')} className={primary}>Voltar à visão geral</Link>
  </section>;
}
