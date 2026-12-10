import { NextResponse, type NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import { commandNamed } from '@/app/_shared/services/local/registry';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { accessOf, guardCommand } from '@/app/_shared/services/server/access';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { validateMediaReferences } from '@/app/_shared/services/server/media/references';

// POST /api/painel/comandos/<dominio>/<acao> { args: [...] } — executa uma operação de escrita numa transação do banco.
// Antes da regra: mesma origem, operação conhecida, sessão exigida pelo nível de acesso (server/access.ts).
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest, props: { params: Promise<{ nome: string[] }> }) {
  const params = await props.params;
  try {
    if (!serverDataMode) throw new LocalError('API do painel desativada fora do modo servidor.', 404);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const name = params.nome.join('/');
    const impl = commandNamed(name);
    if (!impl || !/^[a-z-]+\/[a-z-]+$/.test(name)) throw new LocalError('Operação desconhecida.', 404);
    if (accessOf(name) === 'bloqueado') throw new LocalError('Operação indisponível.', 404);
    if (!(request.headers.get('content-type') ?? '').includes('application/json')) throw new LocalError('Envie os dados em JSON.', 415);
    const body = await readJson(request) as { args?: unknown } | undefined;
    const args = body?.args ?? [];
    if (!Array.isArray(args) || args.length > 8) throw new LocalError('Envie os parâmetros em "args" (lista).', 400);
    const { identity, setCookies } = await identityOf(request);
    const { result, cookies, changed } = await withState(identity, async () => { guardCommand(name, readLocal()); await validateMediaReferences(name, args, readLocal()); return impl(...args); }, { write: true });
    // O catálogo público fica em cache (api/public): uma gravação da equipe o renova na hora.
    if (changed && accessOf(name) === 'equipe') revalidateTag('catalog', { expire: 0 });
    return withCookies(NextResponse.json({ data: result ?? null }), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
