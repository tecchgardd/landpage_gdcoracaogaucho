import { NextResponse, type NextRequest } from 'next/server';
import { renderPdf } from '@/app/_shared/services/documents/pdf';
import { outboundDocument, outboundTarget, recordOutbound } from '@/app/_shared/services/local/inbox';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import type { InboxMedia } from '@/app/_shared/services/local/types';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { guardCommand } from '@/app/_shared/services/server/access';
import { loadArt } from '@/app/_shared/services/server/email';
import { instagramConfig, requireInstagram, sendInstagram } from '@/app/_shared/services/server/instagramClient';
import { evolutionConfig, evolutionReasonText, evolutionStatus, requireEvolution, sendEvolutionMedia, sendEvolutionText, type EvolutionMedia } from '@/app/_shared/services/server/evolution';
import { rememberWhatsappState } from '@/app/_shared/services/server/whatsapp';

export const runtime = 'nodejs';

// Central de atendimento: a resposta sai primeiro pelo Instagram ou pelo WhatsApp (Evolution API) e só depois entra na conversa,
// com o id externo da mensagem (o eco do webhook é reconhecido por ele e não duplica). Arquivos: foto, vídeo, áudio ou
// documento até 5 MB, ou a ficha/comprovante da própria inscrição da pessoa (montados aqui, nunca de outra inscrição).
async function staffOnly(request: NextRequest) {
  if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
  return { identity, setCookies };
}

// Estado real da instância (nunca simulado): conectado só quando a Evolution responde 'open'.
export async function GET(request: NextRequest) {
  try {
    const { identity, setCookies } = await staffOnly(request);
    const { result: staff } = await withState(identity, () => Boolean(readLocal().staff), { write: false });
    if (!staff) throw new LocalError('Entre no painel para continuar.', 401);
    const evolution = evolutionConfig();
    const status = evolution ? await evolutionStatus(evolution, fetch, false) : null;
    if (status) rememberWhatsappState(status);
    return withCookies(NextResponse.json({ data: { whatsapp: status?.state === 'open', whatsappConfigured: Boolean(evolution), instagram: Boolean(instagramConfig()),
      whatsappStatus: status ? { state: status.state, reason: status.reason, text: evolutionReasonText(status.reason), checkedAt: status.checkedAt, latencyMs: status.latencyMs } : null } }), [], setCookies);
  } catch (caught) { return failure(caught); }
}

const maxFile = 5 * 1024 * 1024;
const kinds: Array<[RegExp, EvolutionMedia['mediatype']]> = [[/^image\/(jpeg|png|webp)$/, 'image'], [/^video\/(mp4|3gpp)$/, 'video'], [/^audio\/(ogg|mpeg|mp4|aac|amr|webm)/, 'audio'],
  [/^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.[a-z.]+|application\/vnd\.ms-excel|text\/plain|text\/csv)$/, 'document']];
type FileInput = { name?: unknown; type?: unknown; base64?: unknown };

function fileOf(input: FileInput): EvolutionMedia {
  const type = String(input?.type ?? '').toLowerCase(), base64 = String(input?.base64 ?? '').replace(/^data:[^,]+,/, '');
  const kind = kinds.find(([pattern]) => pattern.test(type))?.[1];
  if (!kind) throw new LocalError('Tipo de arquivo não aceito. Envie foto, vídeo, áudio, PDF ou documento do Office.', 415);
  if (!base64 || !/^[A-Za-z0-9+/=]+$/.test(base64)) throw new LocalError('Arquivo inválido.', 400);
  if (Math.floor(base64.length * 3 / 4) > maxFile) throw new LocalError('O arquivo passou de 5 MB.', 413);
  const fileName = String(input?.name ?? 'arquivo').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').slice(0, 120) || 'arquivo';
  return { mediatype: kind, mimetype: type, fileName, base64 };
}

export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    if (!request.headers.get('content-type')?.includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const { identity, setCookies } = await staffOnly(request);
    const input = await readJson(request, 7_200_000) as { conversationId?: unknown; text?: unknown; file?: FileInput; document?: { kind?: unknown; enrollmentId?: unknown } };
    if (typeof input?.conversationId !== 'string' || typeof (input.text ?? '') !== 'string') throw new LocalError('Informe a conversa e a mensagem.', 400);
    const conversationId = input.conversationId, body = String(input.text ?? '');
    const docKind = input.document?.kind === 'FICHA' || input.document?.kind === 'COMPROVANTE' ? input.document.kind : null;
    const withMedia = Boolean(input.file || docKind);
    const { result: prepared } = await withState(identity, () => {
      const data = readLocal();
      guardCommand('mensagens/enviar', data);
      const target = outboundTarget(data, conversationId, body, withMedia);
      const doc = docKind ? outboundDocument(data, conversationId, docKind, String(input.document?.enrollmentId ?? '')) : null;
      return { target, doc };
    }, { write: false });
    const { target, doc } = prepared;
    let externalId: string, media: InboxMedia | undefined;
    if (target.channel === 'WHATSAPP' && (input.file || doc)) {
      const file = doc ? { mediatype: 'document' as const, mimetype: 'application/pdf', fileName: doc.fileName, base64: Buffer.from(await renderPdf(doc, loadArt, undefined, { subject: doc.title })).toString('base64') } : fileOf(input.file!);
      externalId = await sendEvolutionMedia(requireEvolution(), target.phone, { ...file, caption: target.text });
      media = { kind: file.mediatype, mimetype: file.mimetype, fileName: file.fileName };
    } else externalId = target.channel === 'WHATSAPP' ? await sendEvolutionText(requireEvolution(), target.phone, target.text) : await sendInstagram(requireInstagram(), target.recipient, target.text);
    const saved = await withState(identity, () => recordOutbound(readLocal(), conversationId, target.text || (media ? `[${media.fileName ?? 'arquivo'}]` : ''), externalId, media), { write: true }).then(result => result).catch(() => {
      console.warn('[mensagens] a resposta saiu, mas não foi possível gravar na conversa.');
      return null;
    });
    return withCookies(NextResponse.json({ data: { sent: true, registered: Boolean(saved) } }), saved?.cookies ?? [], setCookies);
  } catch (caught) { return failure(caught); }
}
