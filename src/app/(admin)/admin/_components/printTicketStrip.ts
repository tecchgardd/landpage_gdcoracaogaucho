import { localDate } from '@/app/_shared/components/local/LocalUi';
import type { LocalEvent, Ticket } from '@/app/_shared/services/local/types';
import { ticketNumberLabel } from '@/app/_shared/services/local/tickets';

// Crachá do ingresso em tira de 200 × 29 mm (uma tira por página, sem margem): logo e cores do Coração Gaúcho,
// evento, portador, número sequencial e o QR individual com o código de validação. As medidas estão em milímetros
// porque é peça de impressão física: @page tem o tamanho exato da tira e a impressão deve sair em "tamanho real".
export const stripSize = { width: 200, height: 29 } as const;
export type StripItem = { ticket: Ticket; event: LocalEvent; holder?: string; reference?: string };

const css = `
  @page { size: ${stripSize.width}mm ${stripSize.height}mm; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; color: #06110b; }
  .strip { width: ${stripSize.width}mm; height: ${stripSize.height}mm; display: flex; overflow: hidden; break-after: page; page-break-after: always; background: #fff8ec; }
  .strip:last-child { break-after: auto; page-break-after: auto; }
  .brand { width: 31mm; flex: none; background: #005b25; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .8mm; border-right: 1.4mm solid #f6c545; }
  .brand span:first-child { width: 17mm; height: 17mm; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .brand img { width: 16mm; height: 16mm; object-fit: contain; }
  .brand b { color: #f6c545; font-size: 2.3mm; letter-spacing: .25mm; text-transform: uppercase; line-height: 1; text-align: center; }
  .main { flex: 1; min-width: 0; padding: 2.2mm 3mm 2mm; display: flex; flex-direction: column; justify-content: space-between; border-right: .35mm dashed #06110b66; }
  .kind { font-size: 2.3mm; font-weight: 700; letter-spacing: .3mm; text-transform: uppercase; color: #cf1616; line-height: 1; }
  .event { font-size: 4.4mm; font-weight: 800; line-height: 1.05; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .when { font-size: 2.7mm; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .holder { font-size: 3.3mm; font-weight: 700; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .holder small { font-weight: 400; font-size: 2.4mm; color: #06110bb3; }
  .number { width: 30mm; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f6c545; border-right: .35mm dashed #06110b66; }
  .number small { font-size: 2.3mm; font-weight: 700; letter-spacing: .3mm; text-transform: uppercase; }
  .number b { font-size: 9.5mm; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .qr { width: 27mm; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fff; padding: .8mm; }
  .qr img { width: 22.5mm; height: 22.5mm; image-rendering: pixelated; }
  .qr span { font-family: ui-monospace, Consolas, monospace; font-size: 1.45mm; line-height: 1; max-width: 25mm; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* Alguns navegadores arredondam a página para pontos inteiros (28,96 mm): a tira fica um fio menor para nunca vazar. */
  @media print { .strip { height: calc(${stripSize.height}mm - .1mm); } }
  @media screen { body { background: #d9d4c7; padding: 6mm; } .strip { margin: 0 auto 4mm; box-shadow: 0 1mm 4mm #0003; } }
`;
const kindLabels: Record<string, string> = { COTA: 'Ingresso · cota do aluno', EXTRA: 'Ingresso · adicional da cota', CORTESIA: 'Ingresso · cortesia' };

function element<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className?: string, text?: string) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export async function printTicketStrip(items: StripItem[]) {
  if (!items.length) throw new Error('Nenhum ingresso para imprimir.');
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  page.opener = null;
  const doc = page.document;
  doc.documentElement.lang = 'pt-BR';
  doc.title = items.length === 1 ? `Ingresso ${ticketNumberLabel(items[0].ticket.number) || items[0].ticket.code}` : `${items.length} ingressos`;
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.append(style);
  try {
    const { default: QRCode } = await import('qrcode');
    const logo = new URL('/assets/logo.jpg', window.location.origin).href;
    const images: HTMLImageElement[] = [];
    for (const { ticket, event, holder, reference } of items) {
      const strip = element(doc, 'section', 'strip');
      strip.setAttribute('aria-label', `Ingresso ${ticketNumberLabel(ticket.number)}`);
      const brand = element(doc, 'div', 'brand'), badge = element(doc, 'span'), image = element(doc, 'img');
      image.src = logo; image.alt = 'Coração Gaúcho'; images.push(image);
      badge.append(image); brand.append(badge, element(doc, 'b', '', 'Coração Gaúcho'));
      const main = element(doc, 'div', 'main');
      const holderLine = element(doc, 'div', 'holder', holder || 'Portador não informado');
      if (reference) holderLine.append(' ', element(doc, 'small', '', `· ${reference}`));
      main.append(element(doc, 'div', 'kind', kindLabels[ticket.kind ?? ''] ?? 'Ingresso'), element(doc, 'div', 'event', event.title),
        element(doc, 'div', 'when', [localDate(event.date), event.place, event.city].filter(Boolean).join(' · ')), holderLine);
      const number = element(doc, 'div', 'number');
      number.append(element(doc, 'small', '', 'Nº'), element(doc, 'b', '', ticketNumberLabel(ticket.number) || '—'));
      const qr = element(doc, 'div', 'qr'), code = element(doc, 'img');
      code.alt = `QR do ingresso ${ticketNumberLabel(ticket.number)}`;
      // Margem de 2 módulos e correção de erro M: lê bem em 22,5 mm mesmo em impressora térmica.
      code.src = await QRCode.toDataURL(ticket.code, { width: 512, margin: 2, errorCorrectionLevel: 'M' });
      images.push(code);
      qr.append(code, element(doc, 'span', '', ticket.code));
      strip.append(brand, main, number, qr);
      doc.body.append(strip);
    }
    await Promise.all(images.map(item => item.decode().catch(() => undefined)));
    if (!page.closed) { page.focus(); page.print(); }
  } catch {
    page.close();
    throw new Error('Não foi possível preparar a impressão. Tente novamente.');
  }
}
