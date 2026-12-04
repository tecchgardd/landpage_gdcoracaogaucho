'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faWifi, faXmark } from '@fortawesome/free-solid-svg-icons';

export type PaymentStage = 'idle' | 'processing' | 'success' | 'error';

const GLOW: Record<PaymentStage, string> = {
  idle: '0 25px 60px rgba(6,17,11,.35)',
  processing: '0 0 0 2px rgba(246,197,69,.55), 0 0 55px rgba(246,197,69,.45), 0 25px 60px rgba(6,17,11,.4)',
  success: '0 0 0 2px rgba(74,222,128,.7), 0 0 60px rgba(74,222,128,.55), 0 25px 60px rgba(6,17,11,.4)',
  error: '0 0 0 2px rgba(207,22,22,.7), 0 0 50px rgba(207,22,22,.45), 0 25px 60px rgba(6,17,11,.4)'
};

// Movimento único por estado: pulsa enquanto processa e assenta no resultado.
export function useStageMotion(stage: PaymentStage) {
  const reduce = useReducedMotion();
  if (reduce || stage === 'idle' || stage === 'error') return { animate: { scale: 1, boxShadow: GLOW[stage] } };
  if (stage === 'processing') return { animate: { scale: [1, 1.025, 1], boxShadow: GLOW.processing }, transition: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' as const } };
  return { animate: { scale: [1.025, 1], boxShadow: GLOW.success }, transition: { duration: 0.5, ease: 'easeOut' as const } };
}

const face = 'absolute inset-0 overflow-hidden rounded-[1.4rem] bg-[linear-gradient(135deg,#06110b_0%,#0b3a1f_55%,#005b25_100%)] text-white [backface-visibility:hidden]';

function Brush() {
  return <>
    <span aria-hidden="true" className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-gaucho-gold/15 blur-2xl" />
    <span aria-hidden="true" className="absolute -bottom-6 left-0 h-10 w-[120%] -rotate-6 bg-gaucho-red/80 [clip-path:polygon(0_40%,8%_10%,30%_30%,55%_0,80%_25%,100%_5%,100%_70%,75%_100%,45%_75%,20%_95%,0_80%)]" />
    <span aria-hidden="true" className="absolute -bottom-1 left-0 h-6 w-[115%] -rotate-3 bg-gaucho-gold/90 [clip-path:polygon(0_30%,15%_0,40%_35%,65%_5%,90%_40%,100%_20%,100%_80%,70%_100%,35%_70%,10%_100%,0_75%)]" />
  </>;
}

// Prévia do cartão. Só exibe o que a pessoa digita: nada é salvo nem enviado.
export function PaymentCard({ stage = 'idle', holder, number, expiry, brand, cvv = '', flipped = false, className = '' }: { stage?: PaymentStage; holder: string; number?: string; expiry?: string; brand?: string; cvv?: string; flipped?: boolean; className?: string }) {
  const stageMotion = useStageMotion(stage);
  const reduce = useReducedMotion();
  const digits = (number ?? '').replace(/\D/g, '');
  const shown = (digits + '•'.repeat(Math.max(0, 16 - digits.length))).replace(/(.{4})/g, '$1 ').trim();
  return <div aria-hidden="true" className={`[perspective:1200px] ${className}`}>
    <motion.div {...stageMotion} style={{ boxShadow: GLOW[stage] }} className="relative aspect-[1.586] w-full rounded-[1.4rem]">
      <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.6, ease: 'easeInOut' }} className="relative h-full w-full [transform-style:preserve-3d]">
        <div className={`${face} p-5 sm:p-6`}>
          <Brush />
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between"><p className="font-script text-2xl leading-none text-gaucho-gold sm:text-3xl">Coração Gaúcho</p><span className="font-label text-sm font-bold uppercase tracking-[0.2em] text-white/80">{brand ?? ''}</span></div>
            <div className="mt-4 flex items-center gap-3"><span className="grid h-8 w-11 grid-cols-3 gap-px overflow-hidden rounded-md bg-gradient-to-br from-[#f6d77a] to-[#c9972b] p-1"><i className="col-span-3 rounded-sm bg-black/10" /><i className="rounded-sm bg-black/10" /><i className="rounded-sm bg-black/5" /><i className="rounded-sm bg-black/10" /></span><FontAwesomeIcon icon={faWifi} className="rotate-90 text-white/60" /></div>
            <p className="mt-auto font-mono text-base tracking-[0.14em] text-white/90 sm:text-lg">{shown}</p>
            <div className="mt-2 flex items-end justify-between gap-3 pb-3">
              <p className="min-w-0"><span className="block text-[9px] font-bold uppercase tracking-widest text-white/50">Titular</span><span className="block truncate text-sm font-bold uppercase tracking-wide">{holder || 'Nome no cartão'}</span></p>
              <p className="shrink-0 text-right"><span className="block text-[9px] font-bold uppercase tracking-widest text-white/50">Validade</span><span className="block font-mono text-sm font-bold">{expiry || 'MM/AA'}</span></p>
            </div>
          </div>
        </div>
        <div className={`${face} [transform:rotateY(180deg)]`}>
          <span className="absolute inset-x-0 top-6 h-11 bg-black/80" />
          <div className="absolute inset-x-5 top-24 flex items-center gap-3"><span className="h-9 flex-1 rounded bg-white/85 [background-image:repeating-linear-gradient(90deg,transparent_0_6px,rgba(0,0,0,.06)_6px_8px)]" /><span className="flex h-9 w-16 items-center justify-center rounded bg-white font-mono text-sm font-black text-black">{cvv || '•••'}</span></div>
          <p className="absolute bottom-10 left-5 font-script text-xl text-gaucho-gold">Coração Gaúcho</p>
          <Brush />
        </div>
      </motion.div>
    </motion.div>
  </div>;
}

export function StageIcon({ stage }: { stage: PaymentStage }) {
  if (stage === 'success') return <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.2 }} className="flex size-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white"><FontAwesomeIcon icon={faCheck} /></motion.span>;
  if (stage === 'error') return <span className="flex size-14 items-center justify-center rounded-full bg-gaucho-red text-2xl text-white"><FontAwesomeIcon icon={faXmark} /></span>;
  return null;
}

// Tela cheia durante a confirmação. O visual (cartão ou Pix) recebe o mesmo estágio.
export function PaymentOverlay({ stage = 'processing', visual, title, detail, children }: { stage?: PaymentStage; visual: React.ReactNode; title: string; detail: string; children?: React.ReactNode }) {
  return <div className="fixed inset-0 z-[250] flex items-center justify-center bg-gaucho-night/85 px-5 backdrop-blur-md" role="status" aria-live="polite" aria-busy={stage === 'processing'}>
    <div className="flex w-full max-w-sm flex-col items-center text-center text-white">
      {visual}
      {stage !== 'processing' && <div className="mt-7"><StageIcon stage={stage} /></div>}
      <p className="mt-6 font-display text-2xl font-black">{title}</p>
      <p className="mt-2 text-sm text-white/65">{detail}</p>
      {children}
    </div>
  </div>;
}
