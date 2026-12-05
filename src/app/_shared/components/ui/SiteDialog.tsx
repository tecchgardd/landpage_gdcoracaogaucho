'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './SiteDialog.module.css';

export function SiteDialog({ open, title, onClose, onBack, busy = false, children, footer }: {
  open: boolean;
  title: string;
  onClose: () => void;
  onBack?: () => void;
  busy?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!open) {
      if (element.open) element.close();
      return;
    }
    if (!element.open) element.showModal();
    if (body.current) body.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [open, title]);

  return <dialog ref={dialog} aria-labelledby={titleId} className={`${styles.dialog} paper text-gaucho-ink`}
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => {
      if (busy || event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }}
  >
    <header className={styles.header}>
      {onBack && <button type="button" onClick={onBack} disabled={busy} aria-label="Voltar às turmas" className={styles.iconButton}><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /></button>}
      <h2 id={titleId} ref={heading} tabIndex={-1} className="min-w-0 flex-1 font-display text-xl font-extrabold leading-tight outline-none sm:text-2xl">{title}</h2>
      <button type="button" onClick={onClose} disabled={busy} aria-label="Fechar" className={styles.iconButton}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button>
    </header>
    <div ref={body} className={styles.body}>{children}</div>
    {footer && <footer className={styles.footer}>{footer}</footer>}
  </dialog>;
}
