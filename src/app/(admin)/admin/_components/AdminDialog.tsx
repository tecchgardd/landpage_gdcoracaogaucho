'use client';

import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

// Modal do painel: segue o tema (claro/escuro) e vira folha inferior no celular. Monte só quando for abrir.
// O corpo usa flex-auto (base pelo conteúdo): com flex-1 (base 0) o Safari esmaga o conteúdo, porque o modal só tem altura máxima.
const EmbeddedDialogContext = createContext<((busy: boolean) => void) | null>(null);
export function EmbeddedDialogs({ children, onBusyChange }: { children: ReactNode; onBusyChange: (busy: boolean) => void }) {
  return <EmbeddedDialogContext.Provider value={onBusyChange}>{children}</EmbeddedDialogContext.Provider>;
}

// side: painel preso à direita na altura toda (no celular continua folha inferior).
export function AdminDialog({ title, subtitle, onClose, busy = false, wide = false, side = false, children, footer }: { title: string; subtitle?: string; onClose: () => void; busy?: boolean; wide?: boolean; side?: boolean; children: ReactNode; footer?: ReactNode }) {
  const embedded = useContext(EmbeddedDialogContext);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  useEffect(() => { if (embedded) { embedded(busy); return () => embedded(false); } }, [embedded, busy]);
  useEffect(() => {
    if (embedded) return;
    const element = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    if (!element) return;
    const viewport = window.visualViewport;
    const fit = () => { element.style.setProperty('--cg-dialog-viewport-height', `${viewport?.height ?? window.innerHeight}px`); element.style.setProperty('--cg-dialog-viewport-top', `${viewport?.offsetTop ?? 0}px`); };
    fit();
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    if (!element.open) element.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => { viewport?.removeEventListener('resize', fit); viewport?.removeEventListener('scroll', fit); if (element.open) element.close(); previous?.focus?.({ preventScroll: true }); };
  }, [embedded]);
  if (embedded) return <section aria-labelledby={titleId} className="grid min-w-0 gap-4">
    <header><h3 id={titleId} className="font-display text-xl font-black">{title}</h3>{subtitle && <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>}</header>
    {children}
    {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-[var(--line)] pt-4">{footer}</footer>}
  </section>;
  return <dialog ref={dialog} aria-labelledby={titleId} className={`cg-adm-dialog ${wide ? 'cg-adm-dialog--wide' : ''} ${side ? 'cg-adm-dialog--side' : ''}`}
    onCancel={event => { if (event.target !== event.currentTarget) return; event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => { if (busy || event.target !== event.currentTarget) return; const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose(); }}>
    <header className="flex shrink-0 items-start gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-6">
      <div className="min-w-0 flex-1"><h2 id={titleId} ref={heading} tabIndex={-1} className="font-display text-xl font-black leading-tight outline-none sm:text-2xl">{title}</h2>{subtitle && <p className="mt-0.5 text-sm text-[var(--muted)]">{subtitle}</p>}</div>
      <button type="button" onClick={onClose} disabled={busy} aria-label="Fechar" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] hover:bg-[var(--soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:opacity-45"><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button>
    </header>
    <div className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">{children}</div>
    {footer && <footer className="cg-adm-dialog-footer flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--line)] bg-[var(--soft)] px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 sm:gap-3 sm:px-6">{footer}</footer>}
  </dialog>;
}
