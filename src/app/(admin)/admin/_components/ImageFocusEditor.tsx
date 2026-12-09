'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsUpDownLeftRight, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { focusDefault, focusPosition, focusZoom, imageFocus, type ImageFocus } from '@/app/_shared/utils/imageFocus';
import { isDataImage } from '@/app/_shared/services/site/siteContent';

// Enquadramento da foto nos cartões recortados: arraste (ou use as setas) para escolher o que aparece e ajuste o zoom.
export function ImageFocusEditor({ image, value, onChange, label = 'Enquadramento nos cartões' }: { image: string; value?: ImageFocus; onChange: (focus: ImageFocus | undefined) => void; label?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; focus: ImageFocus } | null>(null);
  const focus = value ?? focusDefault;
  const set = (next: Partial<ImageFocus>) => onChange(imageFocus({ ...focus, ...next }));
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current, box = frame.current?.getBoundingClientRect();
    if (!start || !box) return;
    const speed = 100 / start.focus.zoom;
    set({ x: start.focus.x - (event.clientX - start.x) / box.width * speed, y: start.focus.y - (event.clientY - start.y) / box.height * speed });
  };
  const keys: Record<string, Partial<ImageFocus>> = { ArrowLeft: { x: focus.x - 2 }, ArrowRight: { x: focus.x + 2 }, ArrowUp: { y: focus.y - 2 }, ArrowDown: { y: focus.y + 2 } };
  return <div className="grid gap-2">
    <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">{label}</span>
      <button type="button" onClick={() => onChange(undefined)} disabled={!value} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-[var(--muted)] hover:bg-[var(--soft)] disabled:opacity-40"><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Centralizar</button></div>
    <div ref={frame} tabIndex={0} role="group" aria-label="Enquadramento da foto: arraste ou use as setas do teclado"
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, focus }; }}
      onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onKeyDown={event => { const next = keys[event.key]; if (next) { event.preventDefault(); set(next); } }}
      className="relative aspect-[16/9] w-full max-w-md cursor-grab touch-none select-none overflow-hidden rounded-xl bg-gaucho-ink ring-1 ring-[var(--line)] active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green">
      <div className="pointer-events-none absolute inset-0" style={focusZoom(focus)}><Image src={image} alt="" fill sizes="448px" draggable={false} unoptimized={isDataImage(image)} style={focusPosition(focus)} className="object-cover" /></div>
      <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[11px] font-bold text-white"><FontAwesomeIcon icon={faArrowsUpDownLeftRight} aria-hidden="true" />Arraste para enquadrar</span>
    </div>
    <label className="flex max-w-md items-center gap-3 text-sm font-semibold">Zoom
      <input type="range" min={1} max={3} step={0.05} value={focus.zoom} onChange={event => set({ zoom: Number(event.target.value) })} className="min-h-11 flex-1 accent-gaucho-green" aria-valuetext={`${Math.round(focus.zoom * 100)}%`} />
      <span className="w-12 text-right tabular-nums text-[var(--muted)]">{Math.round(focus.zoom * 100)}%</span></label>
    <p className="text-xs text-[var(--muted)]">Assim a foto aparece nos cartões da loja, do site e do painel. O flyer inteiro continua na página da turma.</p>
  </div>;
}
