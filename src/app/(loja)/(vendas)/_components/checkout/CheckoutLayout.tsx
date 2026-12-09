'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck, faLock } from '@fortawesome/free-solid-svg-icons';
import { Header } from '@/app/_shared/components/layout/Header';

const STEPS = ['Carrinho', 'Revisão', 'Pagamento'];

// Estrutura comum de /carrinho e /checkout: voltar, título, etapas, conteúdo + resumo e barra fixa no celular.
export function CheckoutShell({ step, back, eyebrow, title, children }: { step: number; back: { href: string; label: string }; eyebrow: string; title: string; children: React.ReactNode }) {
  return <main className="cg-mobile-layout cg-checkout min-h-screen bg-gaucho-paper text-black"><Header active="loja" />
    <section className="cg-mobile-content mx-auto max-w-6xl px-4 pb-36 pt-28 sm:px-6 sm:pt-36 lg:pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href={appHref(back.href)} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-black/60 hover:text-gaucho-green"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />{back.label}</Link>
        <CheckoutSteps current={step} />
      </div>
      <p className="eyebrow mt-4 text-gaucho-red">{eyebrow}</p>
      <h1 className="mt-2 font-display text-4xl font-black sm:text-5xl">{title}</h1>
      {children}
    </section>
  </main>;
}

export function CheckoutSteps({ current }: { current: number }) {
  return <ol aria-label="Etapas da compra" className="flex items-center gap-2 text-xs font-bold sm:gap-3 sm:text-sm">
    {STEPS.map((label, index) => { const done = index < current; const active = index === current; return <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
      {index > 0 && <i aria-hidden="true" className={`h-0.5 w-5 rounded-full sm:w-10 ${index <= current ? 'bg-gaucho-green' : 'bg-black/15'}`} />}
      <span className={`flex size-6 items-center justify-center rounded-full text-[10px] ${done ? 'bg-gaucho-green text-white' : active ? 'bg-gaucho-green text-white ring-4 ring-gaucho-green/20' : 'bg-black/10 text-black/50'}`}>{done ? <FontAwesomeIcon icon={faCheck} aria-hidden="true" /> : index + 1}</span>
      <span className={`${active ? 'text-black' : done ? 'text-gaucho-green' : 'text-black/45'} ${active ? '' : 'hidden sm:inline'}`}>{label}</span>
    </li>; })}
  </ol>;
}

export type SummaryLine = { key: string; label: string; value: string };

export function SummaryPanel({ lines, rows, totalLabel, total, action, notice, children }: { lines: SummaryLine[]; rows: SummaryLine[]; totalLabel: string; total: string; action: { label: string; onClick: () => void; disabled?: boolean }; notice?: React.ReactNode; children?: React.ReactNode }) {
  return <aside className="rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(40,30,15,0.12)] lg:sticky lg:top-28">
    <h2 className="text-xl font-black">Resumo do pedido</h2>
    {lines.length > 0 && <ul className="mt-5 space-y-2 border-b border-black/10 pb-4 text-sm">{lines.map(line => <li key={line.key} className="flex justify-between gap-3"><span className="min-w-0 truncate text-black/70">{line.label}</span><span className="shrink-0 font-bold">{line.value}</span></li>)}</ul>}
    <div className="mt-4 space-y-2 text-sm">{rows.map(row => <p key={row.key} className="flex justify-between gap-4"><span className="text-black/60">{row.label}</span><b>{row.value}</b></p>)}</div>
    <p className="mt-4 flex items-end justify-between gap-4 border-t border-black/10 pt-4"><span className="font-bold">{totalLabel}</span><b className="font-display text-3xl">{total}</b></p>
    {notice}
    <PrimaryButton {...action} className="mt-6 hidden lg:flex" />
    {children}
  </aside>;
}

export function MobileBar({ totalLabel, total, action }: { totalLabel: string; total: string; action: { label: string; onClick: () => void; disabled?: boolean } }) {
  return <div className="cg-checkout-mobile-bar fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white/95 px-5 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_rgba(40,30,15,.12)] backdrop-blur lg:hidden">
    <div className="mx-auto flex max-w-xl items-center gap-4"><p className="shrink-0"><span className="block text-[11px] font-bold uppercase tracking-wider text-black/50">{totalLabel}</span><b className="font-display text-2xl">{total}</b></p><PrimaryButton {...action} className="flex min-h-12 flex-1 px-4 text-sm" /></div>
  </div>;
}

function PrimaryButton({ label, onClick, disabled = false, className = '' }: { label: string; onClick: () => void; disabled?: boolean; className?: string }) {
  return <button type="button" disabled={disabled} onClick={onClick} className={`w-full items-center justify-center gap-2 rounded-xl bg-gaucho-red py-4 font-black uppercase tracking-wide text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale ${className}`}><FontAwesomeIcon icon={faLock} aria-hidden="true" />{label}</button>;
}
