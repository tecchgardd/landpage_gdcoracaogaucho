'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faCalendarDays, faHouse, faMagnifyingGlass, faTicket, faUser, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { useAppPath } from '@/app/_shared/components/providers/AppPath';
import { useCart } from '@/app/_shared/components/providers/CartProvider';
import { appHref } from '@/app/_shared/utils/hosts';

// Navegação inferior do celular (< 720 px) no site, na loja e na Minha Conta, no lugar dos atalhos do topo.
// O painel tem a sua (AdminSidebar › MobileNav). Some nos fluxos com barra de ação própria (checkout, inscrição) e
// no login, para não disputar espaço com o teclado; também some enquanto um campo está em foco (globals.css).
type Tab = { label: string; href: string; icon: IconDefinition; active: (path: string) => boolean; badge?: number; onClick?: (event: React.MouseEvent) => void };

// Buscar na própria vitrine: foca o campo em vez de recarregar a página.
const focusSearch = (event: React.MouseEvent) => { const field = document.getElementById('busca'); if (!field) return; event.preventDefault(); field.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true }); };

const hidden = /^\/(admin|termo|acesso|checkout|pagamento|inscricao|login|cadastro|recuperar-senha|manutencao|aulas)(\/|$)/;
const inStore = /^\/(loja|carrinho|minha-conta)(\/|$)/;

export function MobileTabBar() {
  const path = useAppPath();
  const { count } = useCart();
  if (hidden.test(path)) return null;
  const store = inStore.test(path);
  const account: Tab = { label: 'Conta', href: '/minha-conta', icon: faUser, active: p => p.startsWith('/minha-conta') && !p.startsWith('/minha-conta/ingressos') };
  const tabs: Tab[] = store ? [
    { label: 'Início', href: '/loja', icon: faHouse, active: p => p === '/loja' || p.startsWith('/loja/') },
    { label: 'Buscar', href: '/loja#busca', icon: faMagnifyingGlass, active: () => false, onClick: focusSearch },
    { label: 'Carrinho', href: '/carrinho', icon: faBagShopping, active: p => p === '/carrinho', badge: count },
    { label: 'Ingressos', href: '/minha-conta/ingressos', icon: faTicket, active: p => p.startsWith('/minha-conta/ingressos') },
    account
  ] : [
    { label: 'Início', href: '/', icon: faHouse, active: p => p === '/' },
    { label: 'Eventos', href: '/loja?categoria=ingressos', icon: faCalendarDays, active: () => false },
    { label: 'Loja', href: '/loja', icon: faBagShopping, active: () => false },
    account
  ];
  return <nav aria-label="Navegação principal" className="cg-tabbar fixed inset-x-0 bottom-0 z-[150] border-t border-black/10 bg-gaucho-snow/95 text-gaucho-ink shadow-[0_-8px_24px_rgba(0,0,0,.08)] backdrop-blur sm:hidden">
    <ul className="mx-auto flex max-w-xl px-[max(.25rem,env(safe-area-inset-left))] pb-[env(safe-area-inset-bottom)]">
      {tabs.map(tab => { const on = tab.active(path); return <li key={tab.label} className="min-w-0 flex-1">
        <Link href={appHref(tab.href)} onClick={tab.onClick} aria-current={on ? 'page' : undefined} className={`relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-bold leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gaucho-green ${on ? 'text-gaucho-green' : 'text-gaucho-ink/60 hover:text-gaucho-ink'}`}>
          <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${on ? 'bg-gaucho-green/12' : ''}`}><FontAwesomeIcon icon={tab.icon} className="text-[17px]" aria-hidden="true" /></span>
          <span className="max-w-full truncate">{tab.label}</span>
          {tab.badge ? <span className="absolute right-[calc(50%-1.4rem)] top-1.5 min-w-5 rounded-full bg-gaucho-red px-1 text-center text-[10px] leading-5 text-white" aria-label={`${tab.badge} no carrinho`}>{tab.badge > 99 ? '99+' : tab.badge}</span> : null}
        </Link>
      </li>; })}
    </ul>
  </nav>;
}
