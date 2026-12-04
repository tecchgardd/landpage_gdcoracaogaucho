'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

// Folha inferior no estilo iOS: o fundo recua (escala 0,92 + cantos arredondados), escurece, e a folha fecha ao arrastar a alça.
const SPRING = { type: 'spring', damping: 26, stiffness: 260, mass: 1 } as const;
const BACK_SCALE = 0.92;
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 800; // px/s (equivale a 0,8 px/ms do PanResponder)

export function BottomSheetLayout({ open, onClose, label, sheet, children }: { open: boolean; onClose: () => void; label: string; sheet: ReactNode; children: ReactNode }) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(800);
  const [settledClosed, setSettledClosed] = useState(true);

  const animateTo = (value: 0 | 1, velocity = 0) => {
    if (value === 1) setSettledClosed(false);
    animate(progress, value, reduce ? { duration: 0 } : { ...SPRING, velocity }).then(() => { if (value === 0 && progress.get() === 0) setSettledClosed(true); });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { animateTo(open ? 1 : 0); }, [open]);

  useEffect(() => {
    const measure = () => setHeight(sheetRef.current?.offsetHeight || window.innerHeight);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    const focus = setTimeout(() => (sheetRef.current?.querySelector<HTMLElement>('input') ?? sheetRef.current?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true }), 250);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', key); clearTimeout(focus); previous?.focus?.(); };
  }, [open, onClose]);

  const scale = useTransform(progress, [0, 1], [1, BACK_SCALE]);
  const dim = useTransform(progress, [0, 1], [0, 0.35]);
  const y = useTransform(progress, value => Math.max(0, (1 - value) * height));

  // Arrasto pela alça com captura do ponteiro (equivalente ao PanResponder): acompanha o dedo e decide por distância ou velocidade.
  const drag = useRef<{ id: number; start: number; last: number; at: number; velocity: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    progress.stop();
    drag.current = { id: event.pointerId, start: event.clientY, last: event.clientY, at: performance.now(), velocity: 0 };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    const now = performance.now();
    state.velocity = (event.clientY - state.last) / Math.max(1, now - state.at) * 1000;
    state.last = event.clientY; state.at = now;
    progress.set(1 - Math.max(0, event.clientY - state.start) / height);
  };
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    const distance = event.clientY - state.start;
    if (Math.abs(distance) < 4) return;
    if (distance > DISMISS_DISTANCE || state.velocity > DISMISS_VELOCITY) onClose();
    else animateTo(1, -state.velocity / height);
  };

  return <div className="relative min-h-screen overflow-hidden bg-black">
    <motion.div style={{ scale, borderRadius: settledClosed ? 0 : 28 }} className="relative min-h-screen origin-top overflow-hidden" aria-hidden={open || undefined}>
      {children}
    </motion.div>
    <motion.div style={{ opacity: dim }} className={`fixed inset-0 z-[180] bg-black ${open ? '' : 'pointer-events-none'}`} onClick={onClose} aria-hidden />
    <motion.div ref={sheetRef} role="dialog" aria-modal="true" aria-label={label} style={{ y, visibility: settledClosed && !open ? 'hidden' : 'visible' }}
      className="fixed inset-x-0 bottom-0 top-[calc(env(safe-area-inset-top)+12px)] z-[190] flex flex-col rounded-t-[28px] bg-gaucho-snow shadow-[0_-20px_60px_rgba(0,0,0,.35)]">
      <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className="flex shrink-0 cursor-grab touch-none select-none justify-center pb-3 pt-3 active:cursor-grabbing">
        <span aria-hidden className="h-1.5 w-12 rounded-full bg-gaucho-ink/25" />
      </div>
      <button type="button" onClick={onClose} className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-3 focus:rounded focus:bg-white focus:px-3 focus:py-1 focus:text-sm focus:font-bold">Fechar</button>
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-[calc(env(safe-area-inset-bottom)+24px)]">{sheet}</div>
    </motion.div>
  </div>;
}
