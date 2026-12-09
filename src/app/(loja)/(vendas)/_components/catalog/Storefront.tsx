'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { Header } from '@/app/_shared/components/layout/Header';
import { Footer } from '@/app/_shared/components/layout/Footer';
import { EmptyState, SkeletonRow } from '@/app/_shared/components/ui/PublicDataState';
import { localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import { storeService } from '@/app/_shared/services/store/storeService';
import type { StoreCategory, StoreItem } from '@/app/_shared/services/store/types';
import { eventSaleState } from '@/app/_shared/services/public/eventSales';
import { StoreCard } from './StoreCard';

const categories = {
  ingressos: { title: 'Ingressos para bailes e eventos', label: 'Ingressos', empty: 'Assim que houver um novo baile ou evento à venda, ele aparece aqui.' },
  'cursos-presenciais': { title: 'Turmas presenciais', label: 'Turmas presenciais', empty: 'As próximas turmas de dança aparecem aqui quando as inscrições abrem.' },
  'cursos-online': { title: 'Cursos online', label: 'Cursos online', empty: 'Os cursos disponíveis aparecem aqui.' },
  produtos: { title: 'Produtos', label: 'Produtos', empty: 'Os produtos disponíveis aparecem aqui.' }
} satisfies Record<StoreCategory, { title: string; label: string; empty: string }>;

type CatalogResult = { collection: 'presencial' | 'cursos-online' | 'produtos'; items: StoreItem[]; error?: true };

function searchText(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export function Storefront() {
  return (
    <main className="cg-mobile-layout cg-store paper min-h-screen text-gaucho-ink">
      <Header active="loja" />
      <section className="relative isolate overflow-hidden bg-gaucho-night pb-12 pt-32 text-white sm:pb-16 sm:pt-36">
        <Image src="/assets/bg-hero.png" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-left opacity-40 lg:object-center" />
        <div aria-hidden="true" className="store-hero-shade absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <h1 className="max-w-[15ch] text-balance font-display text-[clamp(2.45rem,7vw,5.25rem)] font-extrabold leading-[.95] tracking-tight">Bailes e turmas presenciais</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">Garanta seu ingresso para o próximo baile ou encontre uma turma para aprender dança gaúcha de salão.</p>
        </div>
      </section>
      <Suspense fallback={<div className="mx-auto max-w-7xl p-8"><SkeletonRow className="h-72 w-72" /></div>}><Catalog /></Suspense>
      <Footer />
    </main>
  );
}

function Catalog() {
  const requested = useSearchParams().get('categoria');
  const category = requested && Object.prototype.hasOwnProperty.call(categories, requested) ? requested as StoreCategory : null;
  const collection = category === 'cursos-online' || category === 'produtos' ? category : 'presencial';
  const [catalog, setCatalog] = useState<CatalogResult>();
  const [search, setSearch] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Aba Buscar da navegação inferior (/loja#busca): abre a vitrine com o campo de busca em foco.
  useEffect(() => { if (window.location.hash === '#busca') document.getElementById('busca')?.focus(); }, []);

  useEffect(() => {
    let active = true;
    storeService.catalog(collection).then(
      items => { if (active) setCatalog({ collection, items }); },
      () => { if (active) setCatalog({ collection, items: [], error: true }); }
    );
    return () => { active = false; };
  }, [collection, attempt]);

  const result = catalog?.collection === collection ? catalog : undefined;
  const query = searchText(search);
  const matches = (result?.items ?? [])
    .filter(item => searchText([item.title, item.subtitle, item.city, item.place].filter(Boolean).join(' ')).includes(query))
    .sort((a, b) => Number(isUnavailable(a)) - Number(isUnavailable(b)) || eventOrder(a.date) - eventOrder(b.date));
  const visible: StoreCategory[] = category ? [category] : ['ingressos', 'cursos-presenciais'];
  const filters = [null, 'ingressos', 'cursos-presenciais', ...(collection !== 'presencial' ? [collection] : [])] as (StoreCategory | null)[];
  const emptySearch = Boolean(query && !matches.some(item => visible.includes(item.category)));

  return <>
    <div className="border-b border-gaucho-ink/10 bg-gaucho-snow">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between sm:px-8">
        <nav aria-label="Categorias da loja" className="flex flex-wrap gap-1">
          {filters.map(id => <Link
            key={id ?? 'tudo'}
            href={appHref(id ? `/loja?categoria=${id}` : '/loja')}
            scroll={false}
            aria-current={category === id ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-bold ${category === id ? 'bg-gaucho-ink text-white' : 'text-gaucho-ink/80 hover:bg-gaucho-paper'}`}
          >{id ? categories[id].label : 'Tudo'}</Link>)}
        </nav>
        <label className="relative block md:w-72">
          <span className="sr-only">Buscar na loja</span>
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gaucho-ink/50" />
          <input id="busca" type="search" enterKeyHint="search" aria-label="Buscar na loja" value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar pelo nome ou cidade" className="w-full rounded-full border border-gaucho-ink/20 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-gaucho-green focus:ring-2 focus:ring-gaucho-green/20" />
        </label>
      </div>
    </div>

    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-24 pt-8 sm:px-8 sm:pt-10" aria-busy={!result}>
      {localDataMode && !serverDataMode && <p className="border-l-4 border-gaucho-gold pl-3 text-sm text-gaucho-ink/80">Loja de demonstração. Os pagamentos são simulados.</p>}
      {!result ? <SkeletonRow count={3} className="h-80 w-72" /> : result.error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-900">
          <p>Não foi possível carregar a vitrine agora.</p>
          <button type="button" className="mt-2 min-h-11 font-bold underline underline-offset-4" onClick={() => { setCatalog(undefined); setAttempt(value => value + 1); }}>Tentar novamente</button>
        </div>
      ) : emptySearch ? (
        <div className="text-center">
          <EmptyState title="Nenhum resultado" text="Tente buscar por outro nome ou cidade." />
          <button type="button" onClick={() => setSearch('')} className="mt-3 min-h-11 font-bold text-gaucho-green underline underline-offset-4">Limpar busca</button>
        </div>
      ) : visible.map(id => {
        const items = matches.filter(item => item.category === id);
        if (query && !items.length) return null;
        const section = categories[id];
        return <section key={id} aria-labelledby={`catalogo-${id}`}>
          <h2 id={`catalogo-${id}`} className="mb-5 border-b border-gaucho-ink/15 pb-3 font-display text-2xl font-extrabold sm:text-3xl">{section.title}</h2>
          {items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(item => <StoreCard key={item.key} item={item} />)}</div> : <p className="rounded-xl border border-gaucho-ink/10 bg-white p-5 text-gaucho-ink/75">{section.empty}</p>}
        </section>;
      })}
    </div>
  </>;
}

function isUnavailable(item: StoreItem) {
  return item.event ? eventSaleState(item.event) !== 'open' : item.soldOut;
}

function eventOrder(date?: string) {
  return (date && Date.parse(date)) || Number.MAX_SAFE_INTEGER;
}
