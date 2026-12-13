import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib';
import { ink, textWidth, type Background, type Item, type OfficialDocument } from './layout';

// PDF do documento oficial: a arte de public/docs/modelos ocupa a página e os itens vão por cima (texto, QR em
// vetor, assinatura). Roda no servidor (termo assinado) e no navegador (download da ficha, do comprovante e do ingresso).
export type AssetLoader = (background: Background) => Promise<Uint8Array>;
export { backgroundFile } from './layout';

const hex = (value = ink) => { const n = Number.parseInt(value.replace('#', ''), 16); return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

export async function renderPdf(doc: OfficialDocument, load: AssetLoader, signaturePng?: Uint8Array, meta: { subject?: string; keywords?: string[] } = {}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(doc.title); pdf.setAuthor('Grupo de Danças Coração Gaúcho'); pdf.setCreator('Coração Gaúcho'); pdf.setProducer('Coração Gaúcho');
  if (meta.subject) pdf.setSubject(meta.subject);
  if (meta.keywords) pdf.setKeywords(meta.keywords);
  // Data fixa para o mesmo documento gerar os mesmos bytes (o hash do termo assinado não depende da hora do download).
  pdf.setCreationDate(new Date(0)); pdf.setModificationDate(new Date(0));
  const regular = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const backgrounds = new Map<Background, PDFImage>();
  const signature = signaturePng ? await pdf.embedPng(signaturePng) : undefined;
  for (const source of doc.pages) {
    // A4 de largura (595,28 pt) ou a largura própria da página; a altura acompanha a proporção da arte.
    const W = source.printWidth ?? 595.28, scale = W / source.width, H = source.height * scale;
    const page = pdf.addPage([W, H]);
    if (!backgrounds.has(source.background)) backgrounds.set(source.background, await pdf.embedJpg(await load(source.background)));
    page.drawImage(backgrounds.get(source.background)!, { x: 0, y: 0, width: W, height: H });
    for (const item of source.items) draw(page, item, scale, H, { regular, bold }, signature);
  }
  return pdf.save({ useObjectStreams: false });
}

function draw(page: PDFPage, item: Item, s: number, H: number, fonts: { regular: PDFFont; bold: PDFFont }, signature?: PDFImage) {
  const X = (value: number) => value * s, Y = (value: number) => H - value * s;
  if (item.kind === 'text') {
    const total = item.runs.reduce((sum, run) => sum + textWidth(run.text, item.size, run.bold), 0);
    let x = item.align === 'center' ? item.x - total / 2 : item.align === 'right' ? item.x - total : item.x;
    for (const run of item.runs) {
      page.drawText(run.text, { x: X(x), y: Y(item.y), size: item.size * s, font: run.bold ? fonts.bold : fonts.regular, color: hex(item.color) });
      x += textWidth(run.text, item.size, run.bold);
    }
  } else if (item.kind === 'box') {
    const r = Math.min(item.radius ?? 0, item.w / 2, item.h / 2), w = item.w, h = item.h;
    const style = { color: item.fill ? hex(item.fill) : undefined, borderColor: item.stroke ? hex(item.stroke) : undefined, borderWidth: item.stroke ? 1.1 : 0 };
    if (!r) page.drawRectangle({ x: X(item.x), y: Y(item.y + h), width: w * s, height: h * s, ...style });
    else page.drawSvgPath(`M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`, { x: X(item.x), y: Y(item.y), scale: s, ...style });
  } else if (item.kind === 'qr') {
    const qr = QRCode.create(item.value, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size, cell = item.size / (count + 2);
    for (let row = 0; row < count; row++) for (let col = 0; col < count; col++) {
      if (!qr.modules.get(row, col)) continue;
      page.drawRectangle({ x: X(item.x + (col + 1) * cell), y: Y(item.y + (row + 2) * cell), width: cell * s + 0.15, height: cell * s + 0.15, color: rgb(0, 0, 0) });
    }
  } else if (item.kind === 'check') {
    // Mesmo ícone da arte: círculo vinho com o visto claro.
    const r = item.size / 2, cx = item.x + r, cy = item.y + r;
    page.drawCircle({ x: X(cx), y: Y(cy), size: r * s, color: hex(item.color ?? '#8f1d27') });
    page.drawLine({ start: { x: X(cx - r * 0.45), y: Y(cy + r * 0.02) }, end: { x: X(cx - r * 0.1), y: Y(cy + r * 0.38) }, thickness: r * s * 0.28, color: rgb(1, 0.97, 0.92) });
    page.drawLine({ start: { x: X(cx - r * 0.12), y: Y(cy + r * 0.38) }, end: { x: X(cx + r * 0.5), y: Y(cy - r * 0.38) }, thickness: r * s * 0.28, color: rgb(1, 0.97, 0.92) });
  } else if (item.kind === 'signature' && signature) {
    const ratio = Math.min(item.w / signature.width, item.h / signature.height);
    const w = signature.width * ratio, h = signature.height * ratio;
    page.drawImage(signature, { x: X(item.x + (item.w - w) / 2), y: Y(item.y + (item.h + h) / 2), width: w * s, height: h * s });
  }
}
