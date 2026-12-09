import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { mediaLimits, type MediaKind, type MediaPurpose } from '@/app/_shared/services/media/policy';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { storageConfig } from '@/app/_shared/services/server/media/neonStorage';
import { mediaService } from '@/app/_shared/services/server/media/registry';
import { mediaStore } from '@/app/_shared/services/server/media/store';
import { authorizeMedia, canManageStaffPhotos, canUploadOwnStaffPhoto } from '@/app/_shared/services/server/media/permissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function handle(request: NextRequest, writing: boolean) {
  try {
    if (!serverDataMode) throw new LocalError('O envio de arquivos exige o painel conectado ao servidor.', 503);
    if (writing && !sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para enviar arquivos.', 401);
    const { cookies, result: access } = await withState(identity, () => {
      const data = readLocal();
      const staffPhotos = canManageStaffPhotos(data) || canUploadOwnStaffPhoto(data);
      try { return { grants: authorizeMedia(data), staffPhotos }; } catch (caught) { if (!staffPhotos) throw caught; return { grants: [] as string[], staffPhotos }; }
    }, { write: false });
    const canUpload = (purpose: MediaPurpose) => purpose === 'equipe' ? access.staffPhotos : access.grants.includes(purpose === 'catalogo' ? 'catalogo' : 'configuracoes');
    let config;
    try { config = storageConfig(); } catch (caught) {
      if (writing) throw caught;
      return withCookies(NextResponse.json({ used: 0, pending: 0, limit: mediaLimits.files, maxBytes: mediaLimits.bytes, configured: false }), cookies, setCookies);
    }
    const service = mediaService(mediaStore(config), config);
    if (!writing) return withCookies(NextResponse.json(await service.usage()), cookies, setCookies);
    if (!(request.headers.get('content-type') ?? '').includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const body = await readJson(request, 4096) as Record<string, unknown> | undefined;
    if (!body || Array.isArray(body)) throw new LocalError('Dados do envio inválidos.');
    let result;
    if (body.action === 'preparar') {
      const purpose = body.purpose as MediaPurpose;
      if (!canUpload(purpose)) throw new LocalError('Seu perfil não pode enviar arquivos para este cadastro.', 403);
      result = await service.reserve({ name: String(body.name ?? ''), size: Number(body.size), type: String(body.type ?? ''), kind: body.kind as MediaKind, purpose }, identity.userId);
    } else if (body.action === 'concluir' || body.action === 'cancelar') {
      if (typeof body.id !== 'string' || body.id.length > 100) throw new LocalError('Identificador do envio inválido.');
      const purpose = await service.purposeOf(body.id, identity.userId);
      if (!canUpload(purpose)) throw new LocalError('Seu perfil não pode alterar arquivos deste cadastro.', 403);
      result = body.action === 'concluir' ? await service.complete(body.id, identity.userId) : await service.abandon(body.id, identity.userId);
    } else throw new LocalError('Operação de mídia desconhecida.');
    return withCookies(NextResponse.json(result), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
export const GET = (request: NextRequest) => handle(request, false);
export const POST = (request: NextRequest) => handle(request, true);
