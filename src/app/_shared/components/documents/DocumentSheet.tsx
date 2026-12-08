'use client';

import QRCode from 'qrcode';
import { useMemo } from 'react';
import { backgroundFile, textWidth, type Item, type OfficialDocument, type Page } from '@/app/_shared/services/documents/layout';

// Documento oficial na tela: a arte de public/docs/modelos com os mesmos itens que vão para o PDF, em SVG
// (escala com a largura do contêiner, sem rolagem horizontal). Fonte Helvetica/Arial, com as mesmas medidas do PDF.
const font = 'Helvetica, Arial, "Liberation Sans", sans-serif';
function qrPath(value: string, x: number, y: number, size: number) {
  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' }), count = qr.modules.size, cell = size / (count + 2);
  let d = '';
  for (let row = 0; row < count; row++) for (let col = 0; col < count; col++) if (qr.modules.get(row, col)) d += `M${(x + (col + 1) * cell).toFixed(2)} ${(y + (row + 1) * cell).toFixed(2)}h${(cell + 0.2).toFixed(2)}v${(cell + 0.2).toFixed(2)}h-${(cell + 0.2).toFixed(2)}z`;
  return d;
}
function Element({ item, signature }: { item: Item; signature?: string }) {
  if (item.kind === 'text') {
    const total = item.runs.reduce((sum, run) => sum + textWidth(run.text, item.size, run.bold), 0);
    const start = item.align === 'center' ? item.x - total / 2 : item.align === 'right' ? item.x - total : item.x;
    const offsets = item.runs.map((_, index) => start + item.runs.slice(0, index).reduce((sum, run) => sum + textWidth(run.text, item.size, run.bold), 0));
    return <text y={item.y} fontFamily={font} fontSize={item.size} fill={item.color ?? '#1d1a14'} xmlSpace="preserve">{item.runs.map((run, index) => <tspan key={index} x={offsets[index]} fontWeight={run.bold ? 700 : 400}>{run.text}</tspan>)}</text>;
  }
  if (item.kind === 'box') return <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={item.radius ?? 0} fill={item.fill ?? 'none'} stroke={item.stroke ?? 'none'} strokeWidth={1.1} />;
  if (item.kind === 'qr') return <path d={qrPath(item.value, item.x, item.y, item.size)} fill="#000" />;
  if (item.kind === 'check') { const r = item.size / 2, cx = item.x + r, cy = item.y + r; return <g><circle cx={cx} cy={cy} r={r} fill={item.color ?? '#8f1d27'} /><path d={`M${cx - r * 0.45} ${cy + r * 0.02} L${cx - r * 0.1} ${cy + r * 0.38} L${cx + r * 0.5} ${cy - r * 0.38}`} stroke="#fff8ea" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" /></g>; }
  if (item.kind === 'signature' && signature) return <image href={signature} x={item.x} y={item.y} width={item.w} height={item.h} preserveAspectRatio="xMidYMid meet" />;
  return null;
}
function Sheet({ page, index, total, title, signature }: { page: Page; index: number; total: number; title: string; signature?: string }) {
  const items = useMemo(() => page.items, [page]);
  return <svg viewBox={`0 0 ${page.width} ${page.height}`} role="img" aria-label={`${title}, página ${index + 1} de ${total}`} className="block h-auto w-full max-w-full bg-white">
    <image href={backgroundFile(page.background)} x={0} y={0} width={page.width} height={page.height} />
    {items.map((item, key) => <Element key={key} item={item} signature={signature} />)}
  </svg>;
}

export function DocumentSheet({ doc, signature, className = '' }: { doc: OfficialDocument; signature?: string; className?: string }) {
  return <div className={`grid min-w-0 gap-4 ${className}`}>{doc.pages.map((page, index) =>
    <div key={index} className="min-w-0 overflow-hidden rounded-lg bg-white shadow-md ring-1 ring-gaucho-ink/10"><Sheet page={page} index={index} total={doc.pages.length} title={doc.title} signature={signature} /></div>)}
  </div>;
}
