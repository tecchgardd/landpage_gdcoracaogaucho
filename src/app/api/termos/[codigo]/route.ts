import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { grantsOf, ownEnrollment } from '@/app/_shared/services/local/workflow';
import { failure, identityOf, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { getStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';
import { sha256, signedTermPdf } from '@/app/_shared/services/server/termSignature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// PDF do termo formalizado (o arquivo gravado na formalização, imutável). Só o(a) próprio(a) aluno(a) ou a equipe com
// acesso a Termos. Professor vê só o status no painel. O arquivo fica na área privada e nunca é cacheado.
// ?assinatura=1 devolve só a imagem da assinatura (para a visualização do termo e da ficha na tela).
// Aceite eletrônico sem o PDF no armazenamento (falha na hora do aceite): o PDF é refeito a partir do conteúdo
// gravado; como a geração é determinística, o hash confere com o registrado (cabeçalho X-Documento-Integro).
// Termo físico validado: devolve o arquivo original anexado.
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
        if (!acceptance?.document) continue;
        const staff = Boolean(data.staff) && grantsOf(data).includes('termos');
        if (!staff) { try { ownEnrollment(data, enrollment.id); } catch { break; } }
        const physical = acceptance.document.physicalId ? enrollment.physicalTerms?.find(item => item.id === acceptance.document!.physicalId) : undefined;
        return { document: acceptance.document, signedAt: acceptance.signedAt, physical: physical?.file, name: `termo-de-compromisso-${code.toLowerCase()}` };
      }
      throw new LocalError('Documento não encontrado.', 404);
    }, { write: false });
    const { document } = result;
    const disposition = request.nextUrl.searchParams.get('baixar') === '1' ? 'attachment' : 'inline';
    const fetchKey = async (key?: string) => { if (!key || !storageConfigured()) return null; try { return await (await getStorageObject(key)).Body?.transformToByteArray() ?? null; } catch { return null; } };
    if (request.nextUrl.searchParams.get('assinatura') === '1') {
      const bytes = await fetchKey(document.signatureKey);
      if (!bytes) throw new LocalError('Documento não encontrado.', 404);
      return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': 'image/png', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' } }), [], setCookies);
    }
    if (result.physical) {
      const bytes = await fetchKey(result.physical.key);
      if (!bytes) throw new LocalError('Arquivo do termo físico indisponível.', 404);
      const extension = result.physical.type === 'application/pdf' ? 'pdf' : result.physical.type === 'image/png' ? 'png' : 'jpg';
      return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': result.physical.type, 'Content-Disposition': `${disposition}; filename="${result.name}.${extension}"`, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; frame-ancestors 'self'" } }), [], setCookies);
    }
    let bytes = await fetchKey(document.pdfKey);
    if (!bytes && document.electronic && document.snapshot) bytes = await signedTermPdf(document.snapshot, result.signedAt, undefined, document.electronic);
    if (!bytes) throw new LocalError('Documento não encontrado.', 404);
    const intact = document.pdfHash ? sha256(bytes) === document.pdfHash : false;
    return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `${disposition}; filename="${result.name}.pdf"`, 'X-Documento-Integro': intact ? 'sim' : 'nao', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'self'" } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
