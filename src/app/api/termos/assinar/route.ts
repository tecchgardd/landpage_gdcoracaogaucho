import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { prepareTermSignature, recordTermSignature, signatureBytes, termCode, type TermSignInput } from '@/app/_shared/services/local/termSigning';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { deleteStorageObject, privateDocumentKey, putStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';
import { sha256, signatureInk, signedTermPdf } from '@/app/_shared/services/server/termSignature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Assinatura do Termo de Compromisso pelo(a) aluno(a), na Minha Conta ou na aula (inPerson: a equipe coleta no painel). Tudo é conferido aqui, com a sessão: a inscrição precisa ser
// da conta, a versão a vigente e o conteúdo o mesmo que foi lido. Assinatura e PDF vão para a área privada do
// Neon Storage; a inscrição guarda o aceite e termos_assinados guarda a auditoria (IP, navegador, SHA-256).
export async function POST(request: NextRequest) {
  const uploaded: string[] = [];
  try {
    if (!serverDataMode) throw new LocalError('A assinatura online exige o site conectado ao servidor.', 503);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre na sua conta para assinar o termo.', 401);
    const body = await readJson(request, 600_000) as Record<string, unknown> | undefined;
    if (!body || Array.isArray(body)) throw new LocalError('Dados da assinatura inválidos.');
    const input: TermSignInput = { enrollmentId: String(body.enrollmentId ?? '').slice(0, 100), version: Number(body.version), contentHash: String(body.contentHash ?? '').slice(0, 128), accepted: body.accepted === true, signature: typeof body.signature === 'string' ? body.signature : '', inPerson: body.inPerson === true };
    const { result: prepared } = await withState(identity, () => prepareTermSignature(readLocal(), input), { write: false });
    if ('existing' in prepared) return withCookies(NextResponse.json({ code: prepared.existing?.code ?? '', created: false }), [], setCookies);
    const image = signatureBytes(input.signature);
    if (!image || !signatureInk(image)) throw new LocalError('Faça a sua assinatura no quadro antes de confirmar.', 400);
    if (!storageConfigured()) throw new LocalError('O armazenamento de documentos não está configurado. Tente mais tarde.', 503);
    const code = termCode(), values = { ...prepared.values, code };
    const pdf = await signedTermPdf(values, prepared.signedAt, image);
    const pdfHash = sha256(pdf), signatureKey = privateDocumentKey('termos', input.enrollmentId, `${code}-assinatura.png`), pdfKey = privateDocumentKey('termos', input.enrollmentId, `${code}.pdf`);
    await putStorageObject(signatureKey, image, 'image/png'); uploaded.push(signatureKey);
    await putStorageObject(pdfKey, pdf, 'application/pdf'); uploaded.push(pdfKey);
    const document = { code, contentHash: prepared.contentHash, pdfHash, snapshot: values, signatureKey, pdfKey };
    const ip = (request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '').slice(0, 64) || null;
    const userAgent = (request.headers.get('user-agent') ?? '').slice(0, 400) || null;
    const { result, cookies } = await withState(identity, () => recordTermSignature(readLocal(), input, prepared, document), {
      write: true,
      finalize: async (tx, outcome) => {
        if (!outcome.created) return;
        await tx.termoAssinado.create({ data: {
          id: randomUUID(), codigo: code, inscricao_id: outcome.enrollment.id, aluno_id: outcome.enrollment.studentId ?? null, conta_id: outcome.enrollment.accountId ?? null,
          turma_id: outcome.enrollment.groupId, termo_versao: outcome.term.version, conteudo: outcome.term.text, snapshot: values, conteudo_sha256: prepared.contentHash,
          assinatura_chave: signatureKey, pdf_chave: pdfKey, pdf_sha256: pdfHash, ip, user_agent: userAgent, aceito_em: new Date(prepared.signedAt)
        } });
      }
    });
    if (!result.created) await Promise.allSettled(uploaded.map(deleteStorageObject));
    return withCookies(NextResponse.json({ code: result.document?.code ?? code, created: result.created }), cookies, setCookies);
  } catch (caught) {
    await Promise.allSettled(uploaded.map(deleteStorageObject));
    return failure(caught);
  }
}
