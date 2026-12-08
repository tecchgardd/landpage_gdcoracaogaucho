import { NextResponse, type NextRequest } from 'next/server';
import { getStorageObject, isPublicMediaKey, storageConfigured } from '@/app/_shared/services/server/storage';

// Serve as fotos e vídeos enviados pelo painel (Neon Storage) pela própria origem: o bucket continua privado, só
// "public/**" sai, e a CDN guarda a resposta (a chave nunca é reaproveitada: cada envio tem um id novo).
// Aceita Range para os vídeos.
export const runtime = 'nodejs';
const CACHE = 'public, max-age=31536000, immutable';
const PASS = ['Content-Type', 'Content-Length', 'Content-Range', 'ETag', 'Last-Modified'] as const;
const missing = () => new NextResponse('Arquivo não encontrado.', { status: 404 });

export async function GET(request: NextRequest, context: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await context.params;
  let key: string;
  try { key = parts.map(part => decodeURIComponent(part)).join('/'); } catch { return missing(); }
  if (!storageConfigured() || !isPublicMediaKey(key)) return missing();
  try {
    const object = await getStorageObject(key, request.headers.get('range') ?? undefined);
    if (!object.Body) return missing();
    const values: Record<(typeof PASS)[number], string | undefined> = { 'Content-Type': object.ContentType, 'Content-Length': object.ContentLength?.toString(), 'Content-Range': object.ContentRange, ETag: object.ETag, 'Last-Modified': object.LastModified?.toUTCString() };
    const headers = new Headers({ 'Cache-Control': CACHE, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" });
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
