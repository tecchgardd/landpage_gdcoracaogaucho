'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faChevronRight, faEllipsisVertical, faMoon, faPlus, faRightFromBracket, faSun, faUser, faUserPen, faXmark, type IconDefinition } from '@fortawesome/free-solid-svg-icons';

export type NavLeaf = { key: string; title: string; icon: IconDefinition; badge?: number; external?: string; comingSoon?: boolean };
export type NavEntry = NavLeaf | { group: string; title: string; icon: IconDefinition; children: NavLeaf[] } | { soon: string; title: string; icon: IconDefinition; text: string };
export type QuickAction = { href: string; title: string; icon: IconDefinition };
type Theme = 'light' | 'dark';
type Common = { entries: NavEntry[]; active?: string; roleLabel: string; theme: Theme; onTheme: () => void; onSignOut: () => void; busy: boolean; me?: { name: string; photo?: string }; onProfile?: () => void };

const isLeaf = (entry: NavEntry): entry is NavLeaf => 'key' in entry;
const href = (key: string) => appHref(key ? `/admin/${key}` : '/admin');
const leavesOf = (entries: NavEntry[]) => entries.flatMap(entry => isLeaf(entry) ? [entry] : 'children' in entry ? entry.children : []);

export function Badge({ value }: { value?: number }) {
  return value ? <span className="ml-auto rounded-full bg-gaucho-red px-1.5 py-0.5 text-[10px] font-black leading-none text-white">{value > 99 ? '99+' : value}</span> : null;
}

function ComingSoonBadge() {
  return <span className="shrink-0 whitespace-nowrap rounded-full bg-gaucho-gold px-2 py-0.5 text-[10px] font-bold text-gaucho-ink">Em breve</span>;
}

// Painel flutuante à direita da barra: posição fixa para não ser cortado pela rolagem do menu.
function useFlyout(open: boolean, onClose: () => void) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const row = trigger.current?.getBoundingClientRect();
    const bar = trigger.current?.closest('aside')?.getBoundingClientRect();
    if (!row || !bar) return;
    const height = panel.current?.offsetHeight ?? 0;
    setPos({ top: Math.max(12, Math.min(row.top - 8, window.innerHeight - height - 12)), left: bar.right + 10 });
  }, [open]);
  useEffect(() => { if (pos) panel.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus({ preventScroll: true }); }, [pos]);
  useEffect(() => {
    if (!open) return;
    const close = () => closeRef.current();
    const pointer = (event: PointerEvent) => { const target = event.target as Node; if (!panel.current?.contains(target) && !trigger.current?.contains(target)) close(); };
    const key = (event: KeyboardEvent) => {
      const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []);
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'Escape' || event.key === 'ArrowLeft') { event.preventDefault(); close(); trigger.current?.focus(); }
      else if (event.key === 'ArrowDown') { event.preventDefault(); items[(index + 1) % items.length]?.focus(); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); items[(index - 1 + items.length) % items.length]?.focus(); }
    };
    document.addEventListener('pointerdown', pointer); document.addEventListener('keydown', key); window.addEventListener('resize', close);
    return () => { document.removeEventListener('pointerdown', pointer); document.removeEventListener('keydown', key); window.removeEventListener('resize', close); };
  }, [open]);
  const style = pos ? { top: pos.top, left: pos.left } : { visibility: 'hidden' as const };
  return { trigger, panel, style };
}

const row = 'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gaucho-green/40';
const idle = 'text-[var(--ink-2)] hover:bg-[var(--soft)] hover:text-[var(--accent)]';
const on = 'bg-[image:var(--grad)] text-white shadow-[0_8px_20px_-10px_rgba(0,91,37,.8)]';
const flyoutBox = 'fixed z-[60] w-64 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] shadow-[0_24px_60px_-20px_rgba(11,26,18,.45)]';

function Leaf({ item, active, onNavigate, menuItem = false }: { item: NavLeaf; active?: string; onNavigate?: () => void; menuItem?: boolean }) {
  const current = item.key === active;
  if (item.external) return <a href={appHref(item.external)} target="_blank" rel="noopener" role={menuItem ? 'menuitem' : undefined} onClick={onNavigate} className={`${row} ${idle}`}>
    <FontAwesomeIcon icon={item.icon} className="w-[18px] text-[15px]" /><span className="min-w-0 flex-1 truncate">{item.title}</span><Badge value={item.badge} /><FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[11px] text-[var(--muted)]" aria-label="abre em outra guia" />
  </a>;
  return <Link href={href(item.key)} role={menuItem ? 'menuitem' : undefined} onClick={onNavigate} aria-current={current ? 'page' : undefined} className={`${row} ${current ? on : idle}`}>
    <FontAwesomeIcon icon={item.icon} className="w-[18px] text-[15px]" /><span className="min-w-0 flex-1 truncate">{item.title}</span>{item.comingSoon ? <ComingSoonBadge /> : <Badge value={item.badge} />}
  </Link>;
}

function Group({ entry, active, open, setOpen }: { entry: Extract<NavEntry, { group: string }>; active?: string; open: boolean; setOpen: (value: string | null) => void }) {
  const close = () => setOpen(null);
  const { trigger, panel, style } = useFlyout(open, close);
  const inside = entry.children.some(child => child.key === active);
  const pending = entry.children.reduce((sum, child) => sum + (child.badge ?? 0), 0);
  const comingSoon = entry.children.every(child => child.comingSoon);
  return <div>
    <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(open ? null : entry.group)} onKeyDown={event => { if (event.key === 'ArrowRight' && !open) { event.preventDefault(); setOpen(entry.group); } }}
      className={`${row} ${inside ? 'bg-[var(--soft)] text-[var(--accent)]' : open ? 'bg-[var(--soft)] text-[var(--ink)]' : idle}`}>
      <FontAwesomeIcon icon={entry.icon} className="w-[18px] text-[15px]" /><span className="min-w-0 flex-1 truncate">{entry.title}</span>
      {comingSoon ? <ComingSoonBadge /> : pending > 0 && <i role="img" aria-label={`${pending} pendências`} className="size-2 rounded-full bg-gaucho-red" />}
      <FontAwesomeIcon icon={faChevronRight} className="text-[10px] opacity-60" />
    </button>
    {open && <div ref={panel} role="menu" aria-label={entry.title} style={style} className={flyoutBox}>
      <p className="flex items-center gap-2 px-3 pb-2 pt-1.5 text-xs font-bold uppercase tracking-wider text-[var(--muted)]"><FontAwesomeIcon icon={entry.icon} />{entry.title}</p>
      {entry.children.map(child => <Leaf key={child.key} item={child} active={active} onNavigate={close} menuItem />)}
    </div>}
  </div>;
}

// Recurso previsto no documento mestre: aparece com "Em breve" e um balão explicando.
function Soon({ entry }: { entry: Extract<NavEntry, { soon: string }> }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; below: boolean } | null>(null);
  const show = () => { const rect = box.current?.getBoundingClientRect(); if (rect) setPos(rect.right + 300 < window.innerWidth ? { top: rect.top + rect.height / 2, left: rect.right + 12, below: false } : { top: rect.bottom + 8, left: rect.left, below: true }); };
  const id = `em-breve-${entry.soon}`;
  return <div ref={box} tabIndex={0} role="note" aria-describedby={pos ? id : undefined} onMouseEnter={show} onMouseLeave={() => setPos(null)} onFocus={show} onBlur={() => setPos(null)}
    className={`${row} cursor-default text-[var(--muted)] hover:bg-[var(--soft)]`}>
    <FontAwesomeIcon icon={entry.icon} className="w-[18px] text-[15px] opacity-70" /><span className="min-w-0 flex-1 truncate">{entry.title}</span>
    <span className="rounded-full bg-gaucho-gold/30 px-2 py-0.5 text-[10px] font-bold text-[var(--ink)]">Em breve</span>
    {pos && <div id={id} role="tooltip" style={{ top: pos.top, left: pos.left }} className={`fixed z-[70] w-72 rounded-xl bg-gaucho-ink p-4 text-sm text-white shadow-2xl ${pos.below ? '' : '-translate-y-1/2'}`}>
      <b className="flex items-center gap-2">{entry.title}<span className="rounded-full bg-gaucho-gold px-2 py-0.5 text-[10px] text-gaucho-ink">Em breve</span></b>
      <p className="mt-1.5 leading-5 text-white/80">{entry.text}</p>
    </div>}
  </div>;
}

export function Avatar({ label, photo, size = 'size-9' }: { label: string; photo?: string; size?: string }) {
  return <span aria-hidden="true" className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-[image:var(--grad)] font-display text-sm font-black text-white`}>{photo ? <Image src={photo} alt="" fill sizes="96px" className="object-cover object-[50%_22%]" unoptimized /> : label.charAt(0)}</span>;
}

function Account({ roleLabel, theme, onTheme, onSignOut, busy, me, onProfile, open, setOpen }: Omit<Common, 'entries' | 'active'> & { open: boolean; setOpen: (value: string | null) => void }) {
  const close = () => setOpen(null);
  const { trigger, panel, style } = useFlyout(open, close);
  const item = 'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[var(--ink-2)] outline-none hover:bg-[var(--soft)] focus-visible:bg-[var(--soft)]';
  return <div className="border-t border-[var(--line)] pt-3">
    <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(open ? null : 'conta')} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left outline-none transition-colors hover:bg-[var(--soft)] focus-visible:ring-2 focus-visible:ring-gaucho-green/40 ${open ? 'bg-[var(--soft)]' : ''}`}>
      <Avatar label={me?.name ?? roleLabel} photo={me?.photo} /><span className="min-w-0 flex-1"><b className="block truncate text-sm text-[var(--ink)]">{me?.name.split(' ')[0] ?? 'Equipe CG'}</b><span className="block truncate text-xs text-[var(--muted)]">{roleLabel}</span></span>
      <FontAwesomeIcon icon={faEllipsisVertical} className="px-1 text-[var(--muted)]" />
    </button>
    {open && <div ref={panel} role="menu" aria-label="Sua conta" style={style} className={flyoutBox}>
      <div className="mb-1 flex items-center gap-3 border-b border-[var(--line)] px-2 pb-3 pt-1"><Avatar label={me?.name ?? roleLabel} photo={me?.photo} size="size-10" /><span className="min-w-0"><b className="block truncate text-sm">{me?.name ?? 'Equipe Coração Gaúcho'}</b><span className="block truncate text-xs text-[var(--muted)]">{roleLabel}</span></span></div>
      {onProfile && <button role="menuitem" type="button" onClick={() => { close(); onProfile(); }} className={item}><FontAwesomeIcon icon={faUserPen} className="w-[18px]" />Meu perfil</button>}
      <Link role="menuitem" href={appHref('/minha-conta')} onClick={close} className={item}><FontAwesomeIcon icon={faUser} className="w-[18px]" />Ver como aluno</Link>
      <button role="menuitem" type="button" onClick={onTheme} className={item}><FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} className="w-[18px]" />{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</button>
      <a role="menuitem" href={appHref('/')} target="_blank" rel="noopener noreferrer" onClick={close} className={item}><FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-[18px]" />Ver site</a>
      <hr className="my-1 border-[var(--line)]" />
      <button role="menuitem" type="button" disabled={busy} onClick={onSignOut} className={`${item} !text-red-600 hover:bg-red-500/10`}><FontAwesomeIcon icon={faRightFromBracket} className="w-[18px]" />Sair</button>
    </div>}
  </div>;
}

function Brand() {
  return <Link href={appHref('/admin')} className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-gaucho-green/40" aria-label="Coração Gaúcho · início do painel">
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gaucho-snow ring-1 ring-[var(--line)]"><Image src="/assets/logo.jpg" alt="" width={40} height={40} className="size-9 object-contain mix-blend-multiply" /></span>
    <span className="leading-none"><span className="block font-display text-[15px] font-black tracking-tight text-[var(--ink)]">Coração</span><span className="block font-script text-lg text-gaucho-red">Gaúcho</span></span>
    <span className="rounded-full border border-[var(--line)] bg-[var(--soft)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">Painel</span>
  </Link>;
}

export function AdminSidebar(props: Common & { quick: QuickAction[]; tabs: string[] }) {
  const { entries, active } = props;
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setOpen(null), [active]);
  return <>
    <aside className="sticky top-0 z-40 hidden h-dvh w-[216px] shrink-0 flex-col gap-1.5 border-r border-[var(--line)] bg-[var(--surface)] px-3 py-5 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-[image:var(--flag)] sm:flex xl:w-[252px] xl:px-4">
      <div className="px-2 pb-4"><Brand /></div>
      <nav aria-label="Módulos administrativos" className="cg-admin-scroll grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto">
        {entries.map(entry => isLeaf(entry) ? <Leaf key={entry.key} item={entry} active={active} />
          : 'children' in entry ? <Group key={entry.group} entry={entry} active={active} open={open === entry.group} setOpen={setOpen} />
          : <Soon key={entry.soon} entry={entry} />)}
      </nav>
      <Account {...props} open={open === 'conta'} setOpen={setOpen} />
    </aside>
    <MobileNav {...props} />
  </>;
}

// Celular: barra superior com a marca e barra inferior com atalhos, "Criar novo" e o menu completo.
function MobileNav({ entries, active, roleLabel, theme, onTheme, onSignOut, busy, me, onProfile, quick, tabs }: Common & { quick: QuickAction[]; tabs: string[] }) {
  const [sheet, setSheet] = useState<'criar' | 'menu' | null>(null);
  useEffect(() => setSheet(null), [active]);
  useEffect(() => { const desktop = window.matchMedia('(min-width: 720px)'); const close = () => { if (desktop.matches) setSheet(null); }; desktop.addEventListener('change', close); return () => desktop.removeEventListener('change', close); }, []);
  const leaves = leavesOf(entries);
  const tabItems = tabs.map(key => leaves.find(item => item.key === key)).filter((item): item is NavLeaf => Boolean(item));
  const labels: Record<string, string> = { '': 'Início', alunos: 'Alunos', turmas: 'Turmas', 'check-in': 'Check-in' };
  const tab = (item: NavLeaf) => <Link key={item.key} href={href(item.key)} title={item.title} aria-label={item.title} aria-current={item.key === active ? 'page' : undefined} className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-semibold ${item.key === active ? 'bg-[var(--soft)] text-[var(--accent)]' : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={item.icon} className="text-lg" /><span>{labels[item.key] ?? item.title}</span>{item.badge ? <i className="absolute right-[28%] top-2 size-2 rounded-full bg-gaucho-red" /> : null}</Link>;
  return <>
    <div className="cg-admin-mobile-header sticky z-40 mx-4 flex items-center justify-between overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-[image:var(--flag)] sm:hidden"><Brand /></div>
    <nav aria-label="Navegação principal" className="cg-admin-tabbar fixed z-40 flex items-stretch gap-1 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow)] sm:hidden">
      {tabItems.slice(0, 2).map(tab)}
      {quick.length > 0 && <button type="button" aria-label="Criar novo" aria-haspopup="dialog" aria-expanded={sheet === 'criar'} onClick={() => setSheet('criar')} className="flex min-w-0 flex-1 items-center justify-center rounded-xl"><span className="flex size-11 items-center justify-center rounded-xl bg-[image:var(--grad)] text-white"><FontAwesomeIcon icon={faPlus} /></span></button>}
      {tabItems.slice(2).map(tab)}
      <button type="button" aria-label="Menu e perfil" aria-haspopup="dialog" aria-expanded={sheet === 'menu'} onClick={() => setSheet('menu')} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold ${active && !tabItems.some(item => item.key === active) ? 'bg-[var(--soft)] text-[var(--accent)]' : 'text-[var(--muted)]'}`}><Avatar label={me?.name ?? roleLabel} photo={me?.photo} size="size-6" />Menu</button>
    </nav>
    <Sheet open={sheet === 'criar'} title="Criar novo" onClose={() => setSheet(null)}>
      <div className="grid grid-cols-3 gap-3">{quick.map(action => <Link key={action.title} href={appHref(action.href)} onClick={() => setSheet(null)} className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--line)] p-3 text-center text-xs font-semibold"><span className="flex size-11 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--accent)]"><FontAwesomeIcon icon={action.icon} /></span>{action.title}</Link>)}</div>
    </Sheet>
    <Sheet open={sheet === 'menu'} title="Menu" onClose={() => setSheet(null)}>
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[var(--soft)] p-3"><Avatar label={me?.name ?? roleLabel} photo={me?.photo} size="size-11" /><span className="min-w-0 flex-1"><b className="block truncate">{me?.name ?? 'Equipe Coração Gaúcho'}</b><span className="block truncate text-xs text-[var(--muted)]">{roleLabel}</span></span>{onProfile && <button type="button" onClick={() => { setSheet(null); onProfile(); }} className="min-h-10 shrink-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold"><FontAwesomeIcon icon={faUserPen} className="mr-1.5" />Meu perfil</button>}</div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Geral</p>
      <div className="grid gap-1">{entries.filter(isLeaf).map(item => <Leaf key={item.key} item={item} active={active} onNavigate={() => setSheet(null)} />)}</div>
      {entries.map(entry => 'children' in entry ? <section key={entry.group} className="mt-4"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{entry.title}</p><div className="grid gap-1">{entry.children.map(item => <Leaf key={item.key} item={item} active={active} onNavigate={() => setSheet(null)} />)}</div></section> : null)}
      <div className="mt-4 grid gap-1 border-t border-[var(--line)] pt-3">
        <button type="button" onClick={onTheme} className={`${row} ${idle}`}><FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} className="w-[18px]" />{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</button>
        <a href={appHref('/')} target="_blank" rel="noopener noreferrer" className={`${row} ${idle}`}><FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-[18px]" />Ver site</a>
        <button type="button" disabled={busy} onClick={onSignOut} className={`${row} text-red-600 hover:bg-red-500/10`}><FontAwesomeIcon icon={faRightFromBracket} className="w-[18px]" />Sair</button>
      </div>
    </Sheet>
  </>;
}

function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); if (!open && dialog.open) dialog.close(); }, [open]);
  return <dialog ref={ref} aria-label={title} onClose={onClose} onClick={event => { if (event.target === ref.current) onClose(); }} className="cg-admin-sheet m-0 mt-auto max-h-[85dvh] max-w-none overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-0 text-[var(--ink)] backdrop:bg-black/50 sm:hidden">
    <div className="sticky top-0 z-10 flex items-center justify-between bg-[var(--surface)] px-4 pb-2 pt-4"><span aria-hidden="true" className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-[var(--line)]" /><h2 className="font-display text-lg font-black">{title}</h2><button type="button" onClick={onClose} aria-label="Fechar" className="flex size-11 items-center justify-center rounded-xl hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faXmark} /></button></div>
    <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
  </dialog>;
}
