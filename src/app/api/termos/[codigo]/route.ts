import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { grantsOf, ownEnrollment } from '@/app/_shared/services/local/workflow';
import { failure, identityOf, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { getStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// PDF do termo assinado (o arquivo gravado na assinatura, imutável). Só o(a) próprio(a) aluno(a) ou a equipe com
// acesso a Termos. Professor vê só o status no painel. O arquivo fica na área privada e nunca é cacheado.
// ?assinatura=1 devolve só a imagem da assinatura (para a visualização do termo e da ficha na tela).
export async function GET(request: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    const code = (await params).codigo.toUpperCase();
    if (!/^TC-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(code)) throw new LocalError('Documento não encontrado.', 404);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre na sua conta para abrir o documento.', 401);
    const { result } = await withState(identity, () => {
      const data = readLocal();
      for (const enrollment of data.enrollments) {
        const acceptance = enrollment.terms.find(item => item.document?.code === code);
        if (!acceptance?.document?.pdfKey || !acceptance.document.signatureKey) continue;
        const staff = Boolean(data.staff) && grantsOf(data).includes('termos');
        if (!staff) { try { ownEnrollment(data, enrollment.id); } catch { break; } }
        return { pdf: acceptance.document.pdfKey, signature: acceptance.document.signatureKey, name: `termo-de-compromisso-${code.toLowerCase()}.pdf` };
      }
      throw new LocalError('Documento não encontrado.', 404);
    }, { write: false });
    if (!storageConfigured()) throw new LocalError('O armazenamento de documentos não está configurado.', 503);
    const image = request.nextUrl.searchParams.get('assinatura') === '1';
    const object = await getStorageObject(image ? result.signature : result.pdf);
    const bytes = await object.Body?.transformToByteArray();
    if (!bytes) throw new LocalError('Documento não encontrado.', 404);
    const disposition = request.nextUrl.searchParams.get('baixar') === '1' ? 'attachment' : 'inline';
    if (image) return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': 'image/png', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' } }), [], setCookies);
    return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `${disposition}; filename="${result.name}"`, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'self'" } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
