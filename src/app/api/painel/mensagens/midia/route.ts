import { NextResponse, type NextRequest } from 'next/server';
import { mediaMessage } from '@/app/_shared/services/local/inbox';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { guardCommand } from '@/app/_shared/services/server/access';
import { failure, identityOf } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { evolutionMediaBase64, requireEvolution } from '@/app/_shared/services/server/evolution';

export const runtime = 'nodejs';

// Download de um anexo da conversa (foto, áudio, documento): buscado na Evolution na hora, sem cache e sem guardar cópia.
export async function GET(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível no modo servidor.', 404);
    const { identity } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const conversation = request.nextUrl.searchParams.get('conversa') ?? '', message = request.nextUrl.searchParams.get('mensagem') ?? '';
    const { result: found } = await withState(identity, () => { const data = readLocal(); guardCommand('mensagens/marcar-lida', data); return mediaMessage(data, conversation, message); }, { write: false });
    const file = await evolutionMediaBase64(requireEvolution(), found.externalId);
    const type = /^[\w.+-]+\/[\w.+-]+$/.test(file.mimetype) ? file.mimetype : 'application/octet-stream';
    const name = (found.media.fileName || file.fileName || `arquivo-${found.media.kind}`).replace(/[^\w.\- ]/g, '_').slice(0, 120);
    const inline = /^(image|audio|video)\//.test(type) || type === 'application/pdf';
    return new NextResponse(Buffer.from(file.base64, 'base64'), { headers: { 'Content-Type': type, 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  } catch (caught) { return failure(caught); }
}
