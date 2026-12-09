import Image from 'next/image';

// Tela de carregamento com a cara da abertura do site: logo no círculo e a barra nas cores da bandeira.
export function BrandLoader({ label = 'Carregando', fullScreen = true }: { label?: string; fullScreen?: boolean }) {
  return <div role="status" aria-live="polite" aria-label={label} className={`paper flex flex-col items-center justify-center gap-7 px-6 ${fullScreen ? 'fixed inset-0 z-[400]' : 'min-h-[60vh]'}`}>
    <span className="flex size-40 items-center justify-center rounded-full bg-gaucho-snow shadow-[0_24px_60px_rgba(0,0,0,.18)] loader-beat sm:size-48">
      <Image src="/assets/logo.jpg" alt="" width={180} height={180} priority className="h-[86%] w-[86%] object-contain mix-blend-multiply" />
    </span>
    <span className="flex h-2 w-52 overflow-hidden rounded-full bg-gaucho-ink/10"><span className="loading-bar flag-sash h-full" /></span>
    <span className="font-label text-xs font-bold uppercase tracking-[.35em] text-gaucho-ink/55">{label}…</span>
  </div>;
}
