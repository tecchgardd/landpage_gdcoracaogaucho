import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { prisma } from '@/app/_shared/services/server/db/prisma';
import { staffSessionHours } from '@/app/_shared/services/server/db/state';
import { deleteStorageObject, getStorageObject, privateDocumentKey, putStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Rascunhos dos formulários do painel (RN01.07): um arquivo privado por operador e contexto no armazenamento (Cloudflare R2), apagado ao
// salvar ou descartar e ignorado depois de 7 dias. Não passa pelo estado do banco (não carrega o banco inteiro) e nunca
// guarda senha nem token. Sem o armazenamento configurado, responde 503 e o navegador usa a sessão da aba.
//   GET    ?contexto=cliente-novo   → { data, at } ou 404
//   PUT    { contexto, data }       → grava (até 20 KB)
//   DELETE ?contexto=cliente-novo   → apaga
const contextPattern = /^[a-z0-9][a-z0-9:_-]{2,80}$/;
const ttl = 7 * 86_400_000;
const keyOf = (userId: string, context: string) => privateDocumentKey('rascunhos', userId, `${context}.json`);

async function staffId(request: NextRequest) {
  if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
  const { identity, setCookies } = await identityOf(request);
  if (!identity.userId || Date.now() - (identity.sessionCreatedAt ?? 0) > staffSessionHours * 3_600_000) throw new LocalError('Entre no painel para continuar.', 401);
  const staff = await prisma().usuarioEquipe.findFirst({ where: { id: identity.userId, ativo: true }, select: { id: true } });
  if (!staff) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  if (!storageConfigured()) throw new LocalError('Armazenamento de rascunhos indisponível.', 503, 'SEM_ARMAZENAMENTO');
  return { id: staff.id, setCookies };
}
function contextOf(value: unknown) {
  const context = String(value ?? '');
  if (!contextPattern.test(context)) throw new LocalError('Contexto do rascunho inválido.', 400);
  return context;
}

export async function GET(request: NextRequest) {
  try {
    const { id, setCookies } = await staffId(request);
    const key = keyOf(id, contextOf(request.nextUrl.searchParams.get('contexto')));
    let saved: { at?: string; data?: unknown } | null = null;
    try { saved = JSON.parse(new TextDecoder().decode(await (await getStorageObject(key)).Body?.transformToByteArray())); } catch { saved = null; }
    if (!saved?.at || Date.now() - Date.parse(saved.at) > ttl) {
      if (saved) await deleteStorageObject(key).catch(() => undefined);
      return withCookies(NextResponse.json({ message: 'Sem rascunho.' }, { status: 404 }), [], setCookies);
    }
    return withCookies(NextResponse.json(saved), [], setCookies);
  } catch (caught) { return failure(caught); }
}

export async function PUT(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { id, setCookies } = await staffId(request);
    const body = await readJson(request, 24_000) as { contexto?: unknown; data?: unknown } | undefined;
    const context = contextOf(body?.contexto);
    if (!body?.data || typeof body.data !== 'object' || Array.isArray(body.data)) throw new LocalError('Rascunho inválido.', 400);
    // Só textos curtos: nada de senha, token ou arquivo.
    const data = Object.fromEntries(Object.entries(body.data as Record<string, unknown>).filter(([name, value]) => !/senha|password|token/i.test(name) && (typeof value === 'string' || typeof value === 'boolean')).map(([name, value]) => [name, typeof value === 'string' ? value.slice(0, 1000) : value]).slice(0, 40));
    const at = new Date().toISOString();
    await putStorageObject(keyOf(id, context), new TextEncoder().encode(JSON.stringify({ at, data })), 'application/json');
    return withCookies(NextResponse.json({ at }), [], setCookies);
  } catch (caught) { return failure(caught); }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { id, setCookies } = await staffId(request);
    await deleteStorageObject(keyOf(id, contextOf(request.nextUrl.searchParams.get('contexto')))).catch(() => undefined);
    return withCookies(NextResponse.json({ ok: true }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
