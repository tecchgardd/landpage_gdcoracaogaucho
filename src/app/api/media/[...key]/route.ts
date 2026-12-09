import { NextResponse, type NextRequest } from 'next/server';
import { getStorageObject, isPublicMediaKey, storageConfigured } from '@/app/_shared/services/server/storage';
import { isStaffPhotoKey, mediaUrlFor } from '@/app/_shared/services/media/policy';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { identityOf } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { canReadStaffPhoto } from '@/app/_shared/services/server/media/permissions';
import { storageConfig } from '@/app/_shared/services/server/media/neonStorage';
import { mediaStore } from '@/app/_shared/services/server/media/store';

// Mídia pública tem cache imutável. Fotos da equipe dependem de sessão e são servidas sem cache.
// Aceita Range para os vídeos.
export const runtime = 'nodejs';
const CACHE = 'public, max-age=31536000, immutable';
const PASS = ['Content-Type', 'Content-Length', 'Content-Range', 'ETag', 'Last-Modified'] as const;
const missing = () => new NextResponse('Arquivo não encontrado.', { status: 404, headers: { 'Cache-Control': 'no-store' } });

export async function GET(request: NextRequest, context: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await context.params;
  let key: string;
  try { key = parts.map(part => decodeURIComponent(part)).join('/'); } catch { return missing(); }
  const staffPhoto = isStaffPhotoKey(key);
  if (!storageConfigured() || (!isPublicMediaKey(key) && !staffPhoto)) return missing();
  try {
    if (staffPhoto) {
      if (!serverDataMode) return missing();
      const { identity } = await identityOf(request);
      if (!identity.userId) return missing();
      const { result: allowed } = await withState(identity, () => canReadStaffPhoto(readLocal(), mediaUrlFor(key)), { write: false });
      // Foto recém-enviada pelo próprio colaborador (prévia antes de salvar o perfil).
      const uploaded = !allowed && (await mediaStore(storageConfig()).read()).entries.some(entry => entry.owner === identity.userId && entry.purpose === 'equipe' && entry.status === 'PRONTO' && entry.asset?.url === mediaUrlFor(key));
      if (!allowed && !uploaded) return missing();
    }
    const object = await getStorageObject(key, request.headers.get('range') ?? undefined);
    if (!object.Body) return missing();
    const values: Record<(typeof PASS)[number], string | undefined> = { 'Content-Type': object.ContentType, 'Content-Length': object.ContentLength?.toString(), 'Content-Range': object.ContentRange, ETag: object.ETag, 'Last-Modified': object.LastModified?.toUTCString() };
    const headers = new Headers({ 'Cache-Control': staffPhoto ? 'private, no-store' : CACHE, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" });
    PASS.forEach(name => { if (values[name]) headers.set(name, values[name]!); });
    if (!/^(image|video)\//.test(object.ContentType ?? '')) headers.set('Content-Disposition', 'attachment');
    return new NextResponse(object.Body.transformToWebStream(), { status: object.ContentRange ? 206 : 200, headers });
  } catch (caught) {
    const status = (caught as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || status === 403) return missing();
    if (status === 416) return new NextResponse(null, { status: 416 });
    return new NextResponse('Não foi possível carregar o arquivo.', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
