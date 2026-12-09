'use client';
import { useAppPath } from '@/app/_shared/components/providers/AppPath';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { useSiteModals } from './SiteModals';

const hiddenOn = ['/admin', '/aulas', '/checkout', '/inscricao'];

// Botão único do WhatsApp (assistente que encaminha para a pessoa certa do grupo).
export function WhatsAppButton({ visible }: { visible: boolean }) {
  const pathname = useAppPath();
  const { open } = useSiteModals();
  const reduceMotion = useReducedMotion();
  const show = visible && !hiddenOn.some(route => pathname.startsWith(route));
  return <AnimatePresence initial={false}>
    {show && <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
      transition={{ duration: reduceMotion ? 0 : .2, ease: [.23, 1, .32, 1] }}
      className="cg-whatsapp-float fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[140] sm:right-6"
    >
      <button type="button" onClick={() => open({ type: 'whatsapp' })} aria-haspopup="dialog" aria-label="Falar com o Coração Gaúcho no WhatsApp"
        className="site-whatsapp flex size-12 items-center justify-center gap-2 rounded-full border border-white/25 shadow-[0_8px_25px_rgba(0,0,0,.24)] sm:w-auto sm:px-4">
        <FontAwesomeIcon icon={faWhatsapp} className="text-2xl" />
        <span className="hidden text-sm font-bold sm:inline">WhatsApp</span>
      </button>
    </motion.div>}
  </AnimatePresence>;
}
