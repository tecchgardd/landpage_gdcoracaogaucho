import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { consentText, dropTermCode, electronicDocument, openTermRequestImpl, prepareConfirmation, recordElectronicAcceptance, refuseByLink, sendTermCodeImpl, tokenDigest, tokenPattern, verifyTermCode, type ConfirmInput } from '@/app/_shared/services/local/termAcceptance';
import { failure, identityOf, readJson, sameOrigin } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { privateDocumentKey, putStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';
import { clientIp, deliverTermMessage, publicLimit } from '@/app/_shared/services/server/termDelivery';
import { sha256, signedTermPdf } from '@/app/_shared/services/server/termSignature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Página pública do aceite (/termo/aceite/<token>), sem login: quem tem o link individual lê o termo, recebe o código
// no contato do cadastro e confirma. O token vem no corpo (não na URL da API, para não ir a logs); o código nunca
// volta na resposta. Respostas sem cache e sem Referer.
const headers = { 'Cache-Control': 'no-store, max-age=0', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers });

export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const body = await readJson(request, 20_000) as Record<string, unknown> | undefined;
    const action = String(body?.action ?? ''), token = String(body?.token ?? '');
    if (!publicLimit(request, 'termo', 40)) throw new LocalError('Muitas tentativas em pouco tempo. Aguarde um minuto.', 429);
    if (!tokenPattern.test(token)) throw new LocalError('Link inválido. Confira se copiou o endereço inteiro ou peça um novo link à equipe.', 404, 'LINK_INVALIDO');
    const { identity } = await identityOf(request);
    const anonymous = { visitor: identity.visitor };

    if (action === 'abrir') {
      const { result } = await withState(anonymous, () => openTermRequestImpl(token), { write: true });
      return reply(result);
    }
    if (action === 'codigo') {
      if (!publicLimit(request, 'termo-codigo', 6, 10 * 60_000)) throw new LocalError('Muitos pedidos de código. Aguarde alguns minutos.', 429);
      const { result: issued } = await withState(anonymous, () => sendTermCodeImpl(token), { write: true });
      const sent = await deliverTermMessage(issued.channel, issued, issued.message);
      if (!sent.ok) {
        const hash = await tokenDigest(token);
        await withState(anonymous, () => dropTermCode(readLocal(), hash), { write: true });
        throw new LocalError('Não conseguimos enviar o código agora. Tente de novo em instantes ou procure a equipe.', 502, 'CODIGO_NAO_ENVIADO');
      }
      return reply({ channel: issued.channel, to: issued.to, expiresAt: issued.expiresAt });
    }
    if (action === 'confirmar') {
      const input: ConfirmInput = { token, code: String(body?.code ?? '').slice(0, 12), read: body?.read === true, agree: body?.agree === true, version: Number(body?.version), contentHash: String(body?.contentHash ?? '').slice(0, 128) };
      const { result: prepared } = await withState(anonymous, () => prepareConfirmation(input), { write: false });
      const { result: check } = await withState(anonymous, () => verifyTermCode(readLocal(), prepared.hash, input, prepared.digest, prepared.prepared), { write: true });
      if (!check.ok) throw new LocalError(check.message, check.status, check.code);
      const verified = check.verified, document = electronicDocument(verified);
      const values = document.snapshot!;
      const pdf = await signedTermPdf(values, verified.at, undefined, document.electronic);
      document.pdfHash = sha256(pdf);
      // Falha no armazenamento não invalida o aceite: as evidências ficam e o PDF (determinístico) é refeito no download.
      try { if (storageConfigured()) { const key = privateDocumentKey('termos', verified.enrollmentId, `${document.code}.pdf`); await putStorageObject(key, pdf, 'application/pdf'); document.pdfKey = key; } } catch (caught) { console.error('[termo] PDF do aceite não armazenado', (caught as Error)?.name); }
      const ip = clientIp(request), userAgent = (request.headers.get('user-agent') ?? '').slice(0, 400) || null;
      const { result } = await withState(anonymous, () => recordElectronicAcceptance(readLocal(), verified, document), {
        write: true,
        finalize: async (tx, outcome) => {
          if (!outcome.created) return;
          const term = readLocal().terms.at(-1);
          await tx.termoAssinado.create({ data: {
            id: randomUUID(), codigo: document.code, inscricao_id: outcome.enrollment.id, aluno_id: outcome.enrollment.studentId ?? null, conta_id: outcome.enrollment.accountId ?? null,
            turma_id: outcome.enrollment.groupId, termo_versao: values.version, conteudo: term?.version === values.version ? term.text : '', conteudo_sha256: verified.contentHash,
            snapshot: { ...values, evidencia: { metodo: 'ACEITE', identidade: verified.identity, solicitacao: verified.requestId, declaracoes: [...consentText] } },
            assinatura_chave: '', pdf_chave: document.pdfKey ?? '', pdf_sha256: document.pdfHash ?? '', ip, user_agent: userAgent, status: 'ACEITO_ELETRONICAMENTE', aceito_em: new Date(verified.at)
          } });
        }
      });
      return reply({ code: result.document?.code ?? document.code, created: result.created });
    }
    if (action === 'recusar') {
      if (body?.confirm !== true) throw new LocalError('Confirme que não aceita o termo.', 400);
      const hash = await tokenDigest(token);
      await withState(anonymous, () => refuseByLink(readLocal(), hash, String(body?.reason ?? '')), { write: true });
      return reply({ ok: true });
    }
    throw new LocalError('Ação inválida.', 400);
  } catch (caught) {
    const response = failure(caught);
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    return response;
  }
}
