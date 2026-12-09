import type { CSSProperties } from 'react';

// Enquadramento de uma foto recortada (object-cover): ponto de foco em % (0 a 100) e zoom (1 a 3).
export type ImageFocus = { x: number; y: number; zoom: number };

export const focusDefault: ImageFocus = { x: 50, y: 50, zoom: 1 };
const clamp = (value: unknown, min: number, max: number, fallback: number) => { const n = Number(value); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : fallback; };

// Valor vindo do formulário, do banco ou da API: só números dentro dos limites; o padrão (centro, sem zoom) vira undefined.
export function imageFocus(value: unknown): ImageFocus | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = value as Record<string, unknown>;
  const focus = { x: clamp(raw.x, 0, 100, focusDefault.x), y: clamp(raw.y, 0, 100, focusDefault.y), zoom: clamp(raw.zoom ?? raw.escala, 1, 3, 1) };
  return focus.x === focusDefault.x && focus.y === focusDefault.y && focus.zoom === 1 ? undefined : focus;
}

// Na imagem (object-position) e no contêiner que a envolve (zoom a partir do ponto de foco).
export const focusPosition = (focus?: ImageFocus): CSSProperties | undefined => focus ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined;
export const focusZoom = (focus?: ImageFocus): CSSProperties | undefined => focus && focus.zoom > 1 ? { transform: `scale(${focus.zoom})`, transformOrigin: `${focus.x}% ${focus.y}%` } : undefined;
