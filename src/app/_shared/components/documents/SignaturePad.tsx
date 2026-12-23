'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';

// Quadro de assinatura: dedo, caneta ou mouse (Pointer Events), traço preto, fundo transparente e resolução da tela
// (HiDPI). Conta o comprimento do traço para não aceitar um toque solto como assinatura.
export type SignaturePadHandle = { clear: () => void; toDataUrl: () => string };
const minimumLength = 120;
type Point = { x: number; y: number; p: number };
function line(context: CanvasRenderingContext2D, from: Point, to: Point) {
  context.lineWidth = 1.6 + 2.2 * (to.p || 0.5); context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(to.x, to.y); context.stroke();
}

export const SignaturePad = forwardRef<SignaturePadHandle, { onChange: (valid: boolean) => void; label: string }>(function SignaturePad({ onChange, label }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ drawing: false, last: { x: 0, y: 0 }, length: 0, size: { width: 0, height: 0 }, strokes: [] as Array<Array<{ x: number; y: number; p: number }>> });
  const setup = useCallback(() => {
    const element = canvas.current; if (!element) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3), { width, height } = element.getBoundingClientRect();
    // Girou a tela ou mudou o tamanho: a assinatura acompanha o quadro, na mesma proporção.
    const before = state.current.size;
    if (before.width && before.height && width && height && (before.width !== width || before.height !== height)) {
      const sx = width / before.width, sy = height / before.height;
      state.current.strokes = state.current.strokes.map(stroke => stroke.map(p => ({ ...p, x: p.x * sx, y: p.y * sy })));
    }
    if (width && height) state.current.size = { width, height };
    element.width = Math.round(width * ratio); element.height = Math.round(height * ratio);
    const context = element.getContext('2d'); if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0); context.lineCap = 'round'; context.lineJoin = 'round'; context.strokeStyle = '#111111';
    // Redesenha o que já foi assinado ao girar a tela ou mudar o tamanho.
    for (const stroke of state.current.strokes) for (let i = 1; i < stroke.length; i++) line(context, stroke[i - 1], stroke[i]);
  }, []);
  useEffect(() => {
    setup();
    const observer = new ResizeObserver(() => setup());
    if (canvas.current) observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [setup]);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => { const box = event.currentTarget.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top, p: event.pointerType === 'mouse' ? 0.5 : event.pressure || 0.5 }; };
  useImperativeHandle(ref, () => ({
    clear() { state.current.strokes = []; state.current.length = 0; const element = canvas.current; element?.getContext('2d')?.clearRect(0, 0, element.width, element.height); onChange(false); },
    toDataUrl() {
      // Recorta a área assinada (com margem) para a imagem ficar leve e centralizada no documento. A resolução de saída é
      // limitada (até 2× e 900 px de largura): na tela 3× do celular, deitada ou no tablet, o PNG passava do limite do servidor.
      const element = canvas.current; if (!element) return '';
      const points = state.current.strokes.flat(); if (!points.length) return '';
      const ratio = element.width / (element.getBoundingClientRect().width || state.current.size.width || element.width), pad = 12;
      const minX = Math.max(0, Math.min(...points.map(p => p.x)) - pad), minY = Math.max(0, Math.min(...points.map(p => p.y)) - pad);
      const maxX = Math.min(element.width / ratio, Math.max(...points.map(p => p.x)) + pad), maxY = Math.min(element.height / ratio, Math.max(...points.map(p => p.y)) + pad);
      const width = Math.max(1, maxX - minX), height = Math.max(1, maxY - minY), scale = Math.min(ratio, 2, 900 / width);
      const out = document.createElement('canvas'); out.width = Math.max(1, Math.round(width * scale)); out.height = Math.max(1, Math.round(height * scale));
      const context = out.getContext('2d'); if (!context) return '';
      context.imageSmoothingQuality = 'high';
      context.drawImage(element, minX * ratio, minY * ratio, width * ratio, height * ratio, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    }
  }), [onChange]);
  return <canvas ref={canvas} role="img" aria-label={label} className="block h-48 w-full touch-none select-none rounded-lg border-2 border-dashed border-gaucho-ink/30 bg-white sm:h-56"
    onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); const p = point(event); state.current.drawing = true; state.current.last = p; state.current.strokes.push([p]); }}
    onPointerMove={event => {
      if (!state.current.drawing) return;
      const context = canvas.current?.getContext('2d'), p = point(event), stroke = state.current.strokes.at(-1);
      if (!context || !stroke) return;
      line(context, stroke.at(-1)!, p); stroke.push(p);
      state.current.length += Math.hypot(p.x - state.current.last.x, p.y - state.current.last.y); state.current.last = p;
      if (state.current.length >= minimumLength) onChange(true);
    }}
    onPointerUp={() => { state.current.drawing = false; }} onPointerCancel={() => { state.current.drawing = false; }} />;
});
