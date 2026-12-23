import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderPdf } from '../documents/pdf';
import { termDocument, type TermValues } from '../documents/templates';
import { termSignatureOf } from '../local/documents';
import type { SignedTerm } from '../local/types';

export { signatureInk } from './signatureInk';

const artFolder = join(process.cwd(), 'public', 'docs', 'modelos');
export const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

// PDF final do termo (A4), com a arte oficial, o conteúdo gravado e a assinatura. Mesmo conteúdo = mesmos bytes.
// electronic: aceite eletrônico (sem imagem): o bloco de formalização eletrônica ocupa o lugar da assinatura.
export async function signedTermPdf(values: TermValues, signedAt: string, signature?: Uint8Array, electronic?: SignedTerm['electronic']) {
  const doc = termDocument(values, termSignatureOf(values, signedAt, Boolean(signature), electronic, values.code));
  return renderPdf(doc, background => readFile(join(artFolder, `${background}.jpg`)).then(file => new Uint8Array(file)), signature, { subject: `Termo de Compromisso ${values.code ?? ''}`.trim(), keywords: [values.code ?? '', `versão ${values.version}`] });
}
