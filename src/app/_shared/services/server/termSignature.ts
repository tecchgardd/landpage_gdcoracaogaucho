import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { renderPdf } from '../documents/pdf';
import { termDocument, type TermValues } from '../documents/templates';
import { termSignatureOf } from '../local/documents';
import type { SignedTerm } from '../local/types';

// Confere se a imagem enviada pelo quadro tem traço de verdade (não só fundo transparente ou branco).
// PNG de 8 bits, RGBA ou RGB, sem entrelaçamento: o formato que o canvas do navegador gera.
export function signatureInk(bytes: Uint8Array) {
  try {
    const buffer = Buffer.from(bytes);
    let offset = 8, width = 0, height = 0, type = -1;
    const chunks: Buffer[] = [];
    while (offset + 8 <= buffer.length) {
      const length = buffer.readUInt32BE(offset), name = buffer.toString('latin1', offset + 4, offset + 8), body = buffer.subarray(offset + 8, offset + 8 + length);
      if (name === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); if (body[8] !== 8 || body[12] !== 0) return 0; type = body[9]; }
      else if (name === 'IDAT') chunks.push(body);
      else if (name === 'IEND') break;
      offset += 12 + length;
    }
    const channels = type === 6 ? 4 : type === 2 ? 3 : 0;
    if (!channels || !width || !height || width > 4000 || height > 2000) return 0;
    const raw = inflateSync(Buffer.concat(chunks), { maxOutputLength: (width * channels + 1) * height });
    const stride = width * channels, line = new Uint8Array(stride), previous = new Uint8Array(stride);
    let ink = 0, minX = width, maxX = 0, minY = height, maxY = 0;
    for (let y = 0; y < height; y++) {
      const filter = raw[y * (stride + 1)], start = y * (stride + 1) + 1;
      for (let x = 0; x < stride; x++) {
        const left = x >= channels ? line[x - channels] : 0, up = previous[x], corner = x >= channels ? previous[x - channels] : 0, value = raw[start + x];
        const p = left + up - corner, pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - corner);
        line[x] = (value + (filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >> 1 : filter === 4 ? (pa <= pb && pa <= pc ? left : pb <= pc ? up : corner) : 0)) & 255;
      }
      for (let x = 0; x < width; x++) {
        const i = x * channels, alpha = channels === 4 ? line[i + 3] : 255, light = (line[i] + line[i + 1] + line[i + 2]) / 3;
        if (alpha > 96 && light < 160) { ink++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      }
      previous.set(line);
    }
    // Um ponto ou um risco curto não vale como assinatura.
    return ink >= 60 && maxX - minX >= width * 0.08 && maxY - minY >= 6 ? ink : 0;
  } catch { return 0; }
}

const artFolder = join(process.cwd(), 'public', 'docs', 'modelos');
export const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

// PDF final do termo (A4), com a arte oficial, o conteúdo gravado e a assinatura. Mesmo conteúdo = mesmos bytes.
// electronic: aceite eletrônico (sem imagem): o bloco de formalização eletrônica ocupa o lugar da assinatura.
export async function signedTermPdf(values: TermValues, signedAt: string, signature?: Uint8Array, electronic?: SignedTerm['electronic']) {
  const doc = termDocument(values, termSignatureOf(values, signedAt, Boolean(signature), electronic, values.code));
  return renderPdf(doc, background => readFile(join(artFolder, `${background}.jpg`)).then(file => new Uint8Array(file)), signature, { subject: `Termo de Compromisso ${values.code ?? ''}`.trim(), keywords: [values.code ?? '', `versão ${values.version}`] });
}
