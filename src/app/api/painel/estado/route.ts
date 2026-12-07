import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { failure, identityOf, withCookies } from '@/app/_shared/services/server/db/http';
import { scopeState } from '@/app/_shared/services/server/db/scope';
import { withState } from '@/app/_shared/services/server/db/state';

// GET /api/painel/estado — dados para as telas, recortados no servidor: completos para a equipe, só os próprios
// para alunos e clientes e só o catálogo público para visitantes (server/db/scope.ts).
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('API do painel desativada fora do modo servidor.', 404);
    const { identity, setCookies } = await identityOf(request);
    const { cookies, data } = await withState(identity, () => undefined, { write: false });
    return withCookies(NextResponse.json(scopeState(data)), cookies, setCookies);
  } catch (caught) { return failure(caught); }
}
