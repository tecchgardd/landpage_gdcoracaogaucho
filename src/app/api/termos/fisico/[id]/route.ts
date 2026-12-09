import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { failure, identityOf, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { getStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Arquivo original do termo físico: só a equipe com a permissão Termos (documento pessoal do aluno). Nunca em cache.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    const id = (await params).id;
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new LocalError('Documento não encontrado.', 404);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para abrir o documento.', 401);
    const { result } = await withState(identity, () => {
      const data = readLocal();
      if (!data.staff || !grantsOf(data).includes('termos')) throw new LocalError('Seu perfil não tem acesso a este documento.', 403);
      for (const enrollment of data.enrollments) {
        const physical = enrollment.physicalTerms?.find(item => item.id === id);
        if (physical?.file.key) return physical.file;
      }
      throw new LocalError('Documento não encontrado.', 404);
    }, { write: false });
    if (!storageConfigured()) throw new LocalError('O armazenamento de documentos não está configurado.', 503);
    const bytes = await (await getStorageObject(result.key!)).Body?.transformToByteArray();
    if (!bytes) throw new LocalError('Documento não encontrado.', 404);
    const name = `termo-fisico-${id.slice(0, 8)}.${result.type === 'application/pdf' ? 'pdf' : result.type === 'image/png' ? 'png' : 'jpg'}`;
    return withCookies(new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': result.type, 'Content-Disposition': `${request.nextUrl.searchParams.get('baixar') === '1' ? 'attachment' : 'inline'}; filename="${name}"`, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; frame-ancestors 'self'" } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
