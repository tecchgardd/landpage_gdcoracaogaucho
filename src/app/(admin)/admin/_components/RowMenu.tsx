'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

// Ações da linha nas tabelas do painel: botão ⋮ que abre o mesmo menu da conta na barra lateral.
// items fecham o menu ao escolher (abrem uma janela ou um link); children ficam numa área à parte e o menu continua aberto,
// para botões que mostram o resultado ali mesmo (link de pagamento copiado, convite, WhatsApp/e-mail).
export type RowMenuItem = { label: string; icon?: IconDefinition; onSelect?: () => void; href?: string; newTab?: boolean; danger?: boolean; disabled?: string; strong?: boolean };

const box = 'fixed z-[60] w-72 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 text-left text-[var(--ink)] shadow-[0_24px_60px_-20px_rgba(11,26,18,.45)] max-sm:!left-4 max-sm:!right-4 max-sm:!top-auto max-sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-sm:w-auto max-sm:max-h-[70dvh] max-sm:overflow-y-auto';
const itemClass = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[var(--ink-2)] outline-none hover:bg-[var(--soft)] focus-visible:bg-[var(--soft)] disabled:cursor-not-allowed disabled:opacity-50';

export function RowMenu({ label, title, items = [], note, children }: { label: string; title?: string; items?: Array<RowMenuItem | false | null | undefined>; note?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<Element | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = items.filter((item): item is RowMenuItem => Boolean(item));
  const close = useCallback((focus = false) => { setOpen(false); setPos(null); if (focus) trigger.current?.focus(); }, []);
  const place = useCallback(() => {
    const anchor = trigger.current?.getBoundingClientRect();
    if (!anchor) return;
    const width = panel.current?.offsetWidth ?? 288, height = panel.current?.offsetHeight ?? 0;
    const below = anchor.bottom + 6, above = anchor.top - height - 6;
    const top = below + height <= window.innerHeight - 12 || above < 12 ? Math.min(below, Math.max(12, window.innerHeight - height - 12)) : above;
    setPos({ top, left: Math.max(12, Math.min(anchor.right - width, window.innerWidth - width - 12)) });
  }, []);
  useLayoutEffect(() => { if (open) place(); }, [open, place]);
  const ready = open && pos !== null;
  useEffect(() => { if (ready) panel.current?.querySelector<HTMLElement>('[role=menuitem]:not(:disabled)')?.focus({ preventScroll: true }); }, [ready]);
  useEffect(() => {
    if (!open) return;
    const pointer = (event: PointerEvent) => { const target = event.target as Node; if (!panel.current?.contains(target) && !trigger.current?.contains(target)) close(); };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(true); return; }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      const all = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role=menuitem]:not(:disabled)') ?? []);
      if (!all.length) return;
      event.preventDefault();
      const index = all.indexOf(document.activeElement as HTMLElement);
      all[(index + (event.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
    };
    const move = () => place();
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', move);
    window.addEventListener('scroll', move, true);
    return () => { document.removeEventListener('pointerdown', pointer); document.removeEventListener('keydown', key); window.removeEventListener('resize', move); window.removeEventListener('scroll', move, true); };
  }, [open, close, place]);
  if (!list.length && !children && !note) return null;
  const pick = (item: RowMenuItem) => { close(); item.onSelect?.(); };
  return <>
    <button ref={trigger} type="button" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={event => { if (open) return close(); setHost(event.currentTarget.closest('.cg-adm') ?? document.body); setOpen(true); }}
      className={`cg-row-menu inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-[var(--muted)] outline-none transition-colors hover:bg-[var(--soft)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-gaucho-green/40 ${open ? 'bg-[var(--soft)] text-[var(--ink)]' : ''}`}>
      <FontAwesomeIcon icon={faEllipsisVertical} aria-hidden="true" />
    </button>
    {open && host && createPortal(<div ref={panel} style={pos ?? { top: 0, left: 0, visibility: 'hidden' }} className={box}>
      {title && <p className="mb-1 truncate border-b border-[var(--line)] px-3 pb-2 pt-1 text-xs font-bold text-[var(--muted)]">{title}</p>}
      {list.length > 0 && <div role="menu" aria-label={label} className="grid">{list.map(item => {
        const content = <><FontAwesomeIcon icon={item.icon ?? faArrowUpRightFromSquare} className={`w-[18px] ${item.icon ? '' : 'opacity-0'}`} aria-hidden="true" /><span className="min-w-0 flex-1">{item.label}{item.disabled && <span className="block text-xs font-normal text-[var(--muted)]">{item.disabled}</span>}</span>{item.newTab && <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[11px] text-[var(--muted)]" aria-label="abre em outra guia" />}</>;
        const tone = `${itemClass} ${item.danger ? '!text-red-600 hover:bg-red-500/10' : ''} ${item.strong ? '!font-bold !text-[var(--accent)]' : ''}`;
        if (item.href && !item.disabled) return item.newTab
          ? <a key={item.label} role="menuitem" href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => pick(item)} className={tone}>{content}</a>
          : <Link key={item.label} role="menuitem" href={item.href} onClick={() => pick(item)} className={tone}>{content}</Link>;
        return <button key={item.label} role="menuitem" type="button" disabled={Boolean(item.disabled)} onClick={() => pick(item)} className={tone}>{content}</button>;
      })}</div>}
      {children && <div className={`grid gap-2 px-1 pb-1 pt-2 ${list.length ? 'mt-1 border-t border-[var(--line)]' : ''}`}>{children}</div>}
      {note && <p className="mt-1 border-t border-[var(--line)] px-3 pb-1 pt-2 text-xs text-[var(--muted)]">{note}</p>}
    </div>, host)}
  </>;
}

// Classe para botões com estado dentro do menu (área children), no mesmo tamanho dos itens.
export const rowMenuButton = 'inline-flex min-h-11 w-full items-center gap-3 rounded-xl border border-[var(--line)] px-3 text-left text-sm font-semibold hover:bg-[var(--soft)] disabled:opacity-60';
