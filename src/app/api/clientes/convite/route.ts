import { NextResponse, type NextRequest } from 'next/server';
import { acceptInvite, applyInviteDelivery, inviteDigest, inviteTokenPattern, invitePath, newInviteToken, planClientInvite, viewInvite } from '@/app/_shared/services/local/clients';
import { makeCredential } from '@/app/_shared/services/local/credential';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { passwordProblem } from '@/app/_shared/services/local/password';
import { readLocal } from '@/app/_shared/services/local/storage';
import { absoluteUrl } from '@/app/_shared/utils/hosts';
import { failure, identityOf, readJson, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { deliverTermMessage, publicLimit } from '@/app/_shared/services/server/termDelivery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Convite de acesso do cliente (RN01.02). O token só existe nesta requisição e no e-mail: o banco guarda o SHA-256.
//   { action: 'enviar', clientId }      equipe com a permissão "Liberar acesso": cria o convite e envia pelo Gmail
//   { ..., share: true }                idem, e devolve o link para a equipe repassar pelo WhatsApp (Inscrições)
//   { action: 'abrir', token }          página pública: primeiro nome e e-mail mascarado
//   { action: 'aceitar', token, senha } página pública: grava a senha (hash) e ativa o acesso
// Se o e-mail falhar, o convite fica gravado como FALHOU e a equipe pode reenviar; o link volta para envio manual.
const invalid = () => new LocalError('Este link de acesso não é válido. Peça um novo convite à equipe.', 404, 'CONVITE_INVALIDO');
async function hashOf(token: unknown) { const value = String(token ?? ''); if (!inviteTokenPattern.test(value)) throw invalid(); return inviteDigest(value); }

export async function POST(request: NextRequest) {
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const body = await readJson(request, 8_000) as { action?: unknown; clientId?: unknown; token?: unknown; password?: unknown; share?: unknown } | undefined;
    const action = String(body?.action ?? '');
    if (action === 'abrir' || action === 'aceitar') {
      if (!publicLimit(request, `convite-${action}`, action === 'abrir' ? 30 : 10)) throw new LocalError('Muitas tentativas. Aguarde um minuto.', 429);
      const hash = await hashOf(body?.token);
      if (action === 'abrir') {
        const { result } = await withState({}, () => viewInvite(readLocal(), hash), { write: false });
        return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
      }
      const password = String(body?.password ?? '').slice(0, 128);
      const problem = passwordProblem(password);
      if (problem) throw new LocalError(problem);
      // O hash é feito dentro do estado: é ali que o formato do Better Auth (scrypt) fica instalado.
      const { result } = await withState({}, async () => acceptInvite(readLocal(), hash, await makeCredential(password)), { write: true });
      return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (action !== 'enviar') throw new LocalError('Operação inválida.', 400);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    const clientId = String(body?.clientId ?? '').slice(0, 64);
    const { token, hash } = await newInviteToken();
    const link = absoluteUrl(invitePath(token), request.nextUrl.origin);
    const { result: plan } = await withState(identity, () => planClientInvite(readLocal(), clientId, hash, link), { write: true });
    const sent = await deliverTermMessage('EMAIL', { email: plan.email }, { ...plan.message, link, button: plan.reset ? 'CRIAR NOVA SENHA' : 'CRIAR MINHA SENHA' });
    await withState(identity, () => applyInviteDelivery(readLocal(), plan.clientId, sent.ok, sent.error), { write: true });
    // O link volta quando o e-mail não saiu ou quando a equipe pediu para repassar por outro canal (share). Nunca é gravado.
    const share = body?.share === true || !sent.ok;
    return withCookies(NextResponse.json({ clientId: plan.clientId, email: plan.email, expiresAt: plan.expiresAt, delivered: sent.ok, error: sent.error, ...(share ? { link, message: plan.message } : {}) }), [], setCookies);
  } catch (caught) { return failure(caught); }
}
