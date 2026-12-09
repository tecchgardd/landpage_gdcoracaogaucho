'use client';

import type { OfficialDocument } from '@/app/_shared/services/documents/layout';
import type { Acceptance, PhysicalTerm } from '@/app/_shared/services/local/types';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { backgroundFile } from '@/app/_shared/services/documents/layout';

// PDF montado no navegador a partir do mesmo documento da tela (ficha, comprovante e termo da demonstração).
// Nada é gravado: o arquivo vai direto para o download da pessoa.
const dataUrlBytes = (value: string) => Uint8Array.from(atob(value.split(',')[1] ?? ''), char => char.charCodeAt(0));
async function signatureBytes(signature?: string) {
  if (signature?.startsWith('data:image/png')) return dataUrlBytes(signature);
  if (!signature?.startsWith('/api/termos/')) return undefined;
  const response = await fetch(signature, { credentials: 'same-origin', cache: 'no-store' });
  return response.ok ? new Uint8Array(await response.arrayBuffer()) : undefined;
}
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = name; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
export async function downloadDocument(doc: OfficialDocument, signature?: string) {
  const { renderPdf } = await import('@/app/_shared/services/documents/pdf');
  const bytes = await renderPdf(doc, async background => {
    const response = await fetch(backgroundFile(background), { cache: 'force-cache' });
    if (!response.ok) throw new Error('Não foi possível carregar a arte do documento.');
    return new Uint8Array(await response.arrayBuffer());
  }, await signatureBytes(signature), { subject: doc.code ? `${doc.title} ${doc.code}` : doc.title });
  saveBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), doc.fileName);
}
// Termo assinado no servidor: o PDF gravado na assinatura (imutável), lido da área privada com a sessão.
export async function downloadSignedTerm(code: string) {
  const response = await fetch(`/api/termos/${encodeURIComponent(code)}?baixar=1`, { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) { const payload = await response.json().catch(() => ({})) as { message?: string }; throw new Error(payload.message || 'Não foi possível baixar o termo.'); }
  const type = response.headers.get('content-type') ?? '';
  saveBlob(await response.blob(), `termo-de-compromisso-${code.toLowerCase()}.${type.includes('png') ? 'png' : type.includes('jpeg') ? 'jpg' : 'pdf'}`);
}
// Imagem da assinatura para a tela: na demonstração fica no próprio aceite; no servidor vem da área privada.
export const signatureSource = (acceptance?: Acceptance) => acceptance?.document?.signature || (acceptance?.document?.signatureKey ? `/api/termos/${encodeURIComponent(acceptance.document.code)}?assinatura=1` : undefined);
// Baixa o PDF do termo assinado: o arquivo gravado (servidor) ou montado do registro (demonstração).
// Aceite eletrônico (o servidor refaz o PDF se preciso) e termo físico (o arquivo original) também vêm do servidor.
export async function downloadAcceptance(acceptance: Acceptance, doc: OfficialDocument | null, physical?: PhysicalTerm) {
  const document = acceptance.document;
  if (document && (document.pdfKey || (serverDataMode && (document.electronic || document.physicalId)))) return downloadSignedTerm(document.code);
  if (physical?.file.dataUrl) return saveBlob(await (await fetch(physical.file.dataUrl)).blob(), physical.file.name || `termo-fisico-${document?.code ?? ''}`);
  if (!doc) throw new Error('Este termo foi registrado sem o documento digital.');
  return downloadDocument(doc, acceptance.document?.signature);
}
