'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppPath } from '@/app/_shared/components/providers/AppPath';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBagShopping, faCartShopping, faChevronDown, faClipboardList, faGraduationCap, faHouse, faIdCard, faMinus, faPlus, faTicket, faTrash, faUsers } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../providers/AuthProvider';
import { useCart } from '../providers/CartProvider';
import type { SessionUser } from '@/app/_shared/services/account/authService';
import { singleUnit, type CartItem } from '../providers/CartProvider';
import { SiteNavigation } from './SiteNavigation';
import { accountEntitlementsFromState, emptyAccountEntitlements, loadAccountEntitlements, type AccountEntitlements } from '@/app/_shared/services/account/entitlements';
import { useLocalData } from '../local/LocalUi';
import { localDataMode } from '@/app/_shared/services/local/mode';

export type HeaderVariant = 'institutional' | 'ticketing';

type Section = 'loja' | 'aluno';
const sectionOf = (pathname: string): Section | null => /^\/(minha-conta|aulas)(\/|$)/.test(pathname) ? 'aluno' : /^\/(loja|carrinho|checkout|pagamento|inscricao)(\/|$)/.test(pathname) ? 'loja' : null;

export function Header(_props: { active?: string; variant?: HeaderVariant }) {
  const pathname = useAppPath();
  const section = sectionOf(pathname);
  return section ? <AccountStoreHeader section={section} pathname={pathname} /> : <SiteNavigation />;
}

function AccountStoreHeader({ section, pathname }: { section: Section; pathname: string }) {
  const { user, signOut } = useAuth();
  return (
    <header role="banner" className="cg-commerce-header fixed inset-x-0 top-0 z-[100] px-4 pt-4 sm:px-5">
      <div className="relative mx-auto max-w-7xl rounded-[34px] border border-white/10 bg-gaucho-ink/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex h-16 items-center justify-between gap-2 px-2">
          <Link href={appHref('/')} aria-label="Coração Gaúcho — início" className="flex min-w-0 shrink items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-gold">
            <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gaucho-snow"><Image src="/assets/logo.jpg" alt="" width={44} height={44} className="size-10 object-contain mix-blend-multiply" /></span>
            <span className="hidden min-w-0 leading-none sm:block">
              <span className="block truncate font-display text-[15px] font-bold text-gaucho-snow sm:text-lg">Coração Gaúcho</span>
              <span className="mt-0.5 block font-label text-[11px] font-bold uppercase tracking-[.16em] text-gaucho-gold">{section === 'loja' ? 'Loja oficial' : 'Minha conta'}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href={appHref(section === 'aluno' ? '/loja' : '/')} className="group flex h-12 items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-bold text-white/85 transition hover:border-white/40 hover:bg-white/10 hover:text-white sm:px-5"><FontAwesomeIcon icon={faArrowLeft} className="transition group-hover:-translate-x-0.5" /><span className="sm:hidden">{section === 'aluno' ? 'Loja' : 'Site'}</span><span className="hidden sm:inline">{section === 'aluno' ? 'Voltar para a loja' : 'Voltar para o site'}</span></Link>
            {section === 'loja' && <div className="hidden sm:block"><CartMenu user={user} /></div>}
            {user && <ProfileMenu user={user} signOut={signOut} />}
            {section === 'loja' && !user && <Link href={`/login?returnTo=${encodeURIComponent(pathname)}`} className="flex h-12 items-center rounded-full border border-white/20 px-4 text-sm font-bold hover:border-white">Entrar</Link>}
          </div>
        </div>
      </div>
    </header>
  );
}

const popoverMotion = {
  initial: { opacity: 0, scale: 0.96, y: -8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: -6 },
  transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const }
};

function useSmartPopover() {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const historyEntry = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const close = () => { pinned.current = false; setOpen(false); if (historyEntry.current) { historyEntry.current = false; history.back(); } };
  const toggle = () => {
    if (open) return close();
    pinned.current = true; setOpen(true);
    if (window.matchMedia('(hover: none)').matches) { history.pushState({ cgPopover: true }, '', location.href); historyEntry.current = true; }
  };
  useEffect(() => {
    const outside = (event: MouseEvent | TouchEvent) => { if (open && !containerRef.current?.contains(event.target as Node)) close(); };
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    const back = () => { if (historyEntry.current) { historyEntry.current = false; pinned.current = false; setOpen(false); } };
    document.addEventListener('mousedown', outside); document.addEventListener('touchstart', outside); document.addEventListener('keydown', keyboard); window.addEventListener('popstate', back);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('touchstart', outside); document.removeEventListener('keydown', keyboard); window.removeEventListener('popstate', back); clearTimeout(openTimer.current); clearTimeout(closeTimer.current); };
  }, [open]);
  return { open, close, toggle, containerRef, hover: { onMouseEnter: () => { clearTimeout(closeTimer.current); openTimer.current = setTimeout(() => setOpen(true), 180); }, onMouseLeave: () => { clearTimeout(openTimer.current); if (!pinned.current) closeTimer.current = setTimeout(() => setOpen(false), 220); } } };
}

function CartMenu({ user }: { user: SessionUser | null }) {
  const cart = useCart(); const menu = useSmartPopover(); const router = useRouter();
  const estimated = cart.subtotal;
  const badge = cart.count > 99 ? '99+' : String(cart.count);
  const finish = () => { menu.close(); router.push(user ? '/checkout' : '/login?returnTo=/checkout'); };
  return <div ref={menu.containerRef} {...menu.hover} className="relative"><button onClick={menu.toggle} aria-haspopup="menu" aria-expanded={menu.open} aria-label={`Abrir carrinho com ${cart.count} itens`} className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"><FontAwesomeIcon icon={faCartShopping} />{cart.count > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gaucho-red px-1 text-[10px] font-black text-white">{badge}</span>}</button><AnimatePresence>{menu.open && <motion.div {...popoverMotion} role="menu" aria-label="Resumo do carrinho" className="fixed inset-x-3 top-[84px] z-[160] origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-[#07130d]/98 text-white shadow-2xl backdrop-blur-md md:absolute md:inset-x-auto md:right-0 md:top-14 md:w-[430px]"><div className="border-b border-white/10 px-5 py-4"><h2 className="text-lg font-black">Meu Carrinho</h2><p className="text-xs text-white/60">{cart.count} {cart.count === 1 ? 'item' : 'itens'} no total</p></div>{cart.items.length ? <><div className="max-h-[46vh] space-y-1 overflow-y-auto p-3">{cart.items.map((item) => <CartRow key={item.key} item={item} setQuantity={cart.setQuantity} remove={cart.remove} />)}</div><div className="border-t border-white/10 p-4 text-sm"><p className="flex justify-between"><span>Subtotal</span><b>{money(estimated)}</b></p><p className="mt-2 flex justify-between text-white/60"><span>Taxas estimadas</span><span>Calculadas no checkout</span></p><p className="mt-3 flex justify-between border-t border-white/10 pt-3 text-base"><b>Total estimado</b><b className="text-gaucho-gold">{money(estimated)}</b></p><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => { menu.close(); router.push(appHref('/loja')); }} className="rounded-lg border border-white/20 px-3 py-3 text-xs font-black transition-colors hover:border-gaucho-gold">Continuar comprando</button><Link href="/carrinho" onClick={menu.close} className="rounded-lg border border-gaucho-gold px-3 py-3 text-center text-xs font-black text-gaucho-gold transition-colors hover:bg-gaucho-gold hover:text-black">Ver carrinho</Link><button onClick={finish} className="btn-premium col-span-2 rounded-lg bg-gaucho-red px-3 py-3 text-xs font-black uppercase">Finalizar compra</button></div></div></> : <div className="p-8 text-center"><FontAwesomeIcon icon={faCartShopping} className="text-4xl text-gaucho-gold/70" /><h3 className="mt-4 text-lg font-black">Seu carrinho está vazio.</h3><p className="mt-2 text-sm text-white/60">Escolha um baile, curso ou produto para começar.</p><button onClick={() => { menu.close(); router.push(appHref('/loja')); }} className="mt-5 rounded-lg bg-gaucho-red px-6 py-3 text-sm font-black transition-colors hover:bg-red-700">Explorar a loja</button></div>}</motion.div>}</AnimatePresence></div>;
}

function CartRow({ item, setQuantity, remove }: { item: CartItem; setQuantity: (key: string, quantity: number) => void; remove: (key: string) => void }) {
  const unit = Number(item.snapshot.startingPrice ?? 0);
  const date = item.snapshot.date ? new Date(item.snapshot.date) : null;
  return <div role="menuitem" tabIndex={0} className="cg-cart-menu-row grid grid-cols-[64px_1fr_auto] gap-3 rounded-xl p-2 hover:bg-white/5"><div className="relative h-16 overflow-hidden rounded-lg bg-white/10">{item.snapshot.image && <Image src={item.snapshot.image} alt="" fill sizes="64px" className="object-cover" />}</div><div className="min-w-0"><b className="block truncate text-sm">{item.snapshot.title}</b><p className="truncate text-[11px] text-white/55">{cartItemDetail(item, date)}</p><div className="mt-2 flex items-center gap-2"><button aria-label="Diminuir quantidade" onClick={() => setQuantity(item.key, item.quantity - 1)} className="flex h-7 w-7 items-center justify-center rounded border border-white/20"><FontAwesomeIcon icon={faMinus} /></button><b className="text-xs">{item.quantity}</b><button aria-label="Aumentar quantidade" disabled={singleUnit(item)} onClick={() => setQuantity(item.key, item.quantity + 1)} className="flex h-7 w-7 items-center justify-center rounded border border-white/20 disabled:opacity-30"><FontAwesomeIcon icon={faPlus} /></button></div></div><div className="text-right"><button aria-label={`Remover ${item.snapshot.title}`} onClick={() => remove(item.key)} className="p-2 text-white/50 hover:text-red-400"><FontAwesomeIcon icon={faTrash} /></button><p className="mt-1 text-[11px] text-white/50">{money(unit)} un.</p><b className="text-xs text-gaucho-gold">{money(unit * item.quantity)}</b></div></div>;
}

export function cartItemDetail(item: CartItem, date = item.snapshot.date ? new Date(item.snapshot.date) : null) {
  if (item.kind === 'PRODUCT') return ['Produto', item.variantLabel && `Tamanho ${item.variantLabel}`].filter(Boolean).join(' • ');
  if (item.kind === 'COURSE') return 'Curso online • acesso na Minha conta';
  return [item.snapshot.type ?? 'EVENTO', item.snapshot.city, date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR') : 'Data a confirmar'].filter(Boolean).join(' • ');
}

function money(value: number) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value); }

const accountLinks = [
  { label: 'Loja', href: '/loja', icon: faBagShopping },
  { label: 'Visão geral', href: '/minha-conta', icon: faHouse },
  { label: 'Meus cursos online', href: '/minha-conta/cursos', icon: faGraduationCap, access: 'onlineCourses' as const },
  { label: 'Ingressos e cotas', href: '/minha-conta/ingressos', icon: faTicket, access: 'tickets' as const },
  { label: 'Inscrições em turmas', href: '/minha-conta/inscricoes', icon: faUsers, access: 'enrollments' as const },
  { label: 'Meus pedidos', href: '/minha-conta/pedidos', icon: faClipboardList },
  { label: 'Meus dados', href: '/minha-conta/perfil', icon: faIdCard }
];

function ProfileMenu({ user, signOut }: { user: SessionUser; signOut: () => Promise<void> }) {
  const menu = useSmartPopover();
  const router = useRouter();
  const pathname = useAppPath();
  const [entitlements, setEntitlements] = useState<AccountEntitlements>(emptyAccountEntitlements);
  const local = useLocalData();
  useEffect(() => {
    if (localDataMode) return;
    let active = true;
    void loadAccountEntitlements(user).then(value => { if (active) setEntitlements(value); });
    return () => { active = false; };
  }, [user]);
  const access = localDataMode ? (local.data ? accountEntitlementsFromState(local.data, user.id) : emptyAccountEntitlements) : entitlements;
  const initials = user.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const visibleLinks = accountLinks.filter(link => !('access' in link) || Boolean(access[link.access as keyof AccountEntitlements]));
  const logout = async () => { menu.close(); await signOut(); router.push(appHref('/')); };
  const itemClass = "flex items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-white/10 focus:bg-white/10 focus:outline-none";
  return <div ref={menu.containerRef} {...menu.hover} className="relative"><button onClick={menu.toggle} aria-haspopup="menu" aria-expanded={menu.open} aria-label="Abrir menu da conta" className="flex h-12 items-center gap-1 rounded-full p-1 pr-2 text-white transition-colors hover:bg-white/10"><span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gaucho-gold text-xs font-black text-black">{user.image ? <Image src={user.image} alt="Foto do perfil" width={32} height={32} className="h-full w-full object-cover" /> : initials}</span><FontAwesomeIcon icon={faChevronDown} className={`text-[10px] transition-transform ${menu.open ? 'rotate-180' : ''}`} /></button><AnimatePresence>{menu.open && <motion.div {...popoverMotion} role="menu" aria-label="Menu da conta" className="fixed inset-x-3 top-[84px] z-[160] origin-top-right overflow-hidden rounded-xl border border-white/10 bg-[#07130d]/98 p-3 text-white shadow-2xl backdrop-blur-md md:absolute md:inset-x-auto md:right-0 md:top-14 md:w-72"><div className="flex items-center gap-3 border-b border-white/10 px-2 pb-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gaucho-gold text-sm font-black text-black">{user.image ? <Image src={user.image} alt="Foto do perfil" width={44} height={44} className="h-full w-full object-cover" /> : initials}</span><div className="min-w-0"><b className="block truncate">{user.name}</b><span className="block truncate text-xs text-white/60">{user.email}</span></div></div><div className="mt-2 grid gap-0.5">{visibleLinks.map(({ label, href, icon }) => { const active = href === '/minha-conta' ? pathname === href : pathname.startsWith(href) || (href === '/minha-conta/cursos' && pathname.startsWith('/aulas')); return <Link key={href} role="menuitem" href={appHref(href)} onClick={menu.close} aria-current={active ? 'page' : undefined} className={`${itemClass} ${active ? 'bg-gaucho-gold/15 font-bold text-gaucho-gold' : ''}`}><FontAwesomeIcon icon={icon} className="w-4 text-gaucho-gold" />{label}</Link>; })}</div><button role="menuitem" onClick={logout} className={`mt-1 w-full border-t border-white/10 text-left text-white/70 ${itemClass}`}><FontAwesomeIcon icon={faArrowLeft} className="w-4" />Sair</button></motion.div>}</AnimatePresence></div>;
}
