import { randomUUID } from 'node:crypto';
import type { Db, Tx } from './prisma';
// Schema histórico restaurado na VPS. Better Auth valida o scrypt e compartilha UUIDs com contas e equipe.
export type AuthUserRow = { email: string; name: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isAuthId = (id: string) => uuid.test(id);

export const authRowsSql = [
  `select 1000::int as t, "userId"::text as id, to_jsonb(password) as dados, 0::bigint as o from neon_auth.account where "providerId" = 'credential' and password is not null`,
  `select 1001::int, id::text, jsonb_build_object('email', email, 'name', name), 0::bigint from neon_auth."user"`
];

// Confere a sessão no mesmo snapshot para respeitar revogações.
export const liveSessionSql = (sessionId: string) => isAuthId(sessionId)
  ? `select 1002::int, id::text, '{}'::jsonb, 0::bigint from neon_auth.session where id = '${sessionId}'::uuid and "expiresAt" > now()`
  : null;

export async function createAuthUser(tx: Tx, user: { id: string } & AuthUserRow) {
  await tx.$executeRaw`insert into neon_auth."user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values (${user.id}::uuid, ${user.name}, ${user.email}, false, now(), now())`;
}

export async function updateAuthUser(tx: Tx, user: { id: string } & AuthUserRow) {
  await tx.$executeRaw`update neon_auth."user" set name = ${user.name}, email = ${user.email}, "updatedAt" = now() where id = ${user.id}::uuid`;
}

export async function setAuthPassword(tx: Tx, userId: string, hash: string) {
  const updated = await tx.$executeRaw`update neon_auth.account set password = ${hash}, "updatedAt" = now() where "userId" = ${userId}::uuid and "providerId" = 'credential'`;
  if (!updated) await tx.$executeRaw`insert into neon_auth.account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") values (${randomUUID()}::uuid, ${userId}, 'credential', ${userId}::uuid, ${hash}, now(), now())`;
}

// Senha nova derruba as outras sessões da pessoa (a atual continua, se for dela).
export async function revokeOtherSessions(tx: Tx, userId: string, keepSessionId?: string) {
  if (keepSessionId && isAuthId(keepSessionId)) await tx.$executeRaw`delete from neon_auth.session where "userId" = ${userId}::uuid and id <> ${keepSessionId}::uuid`;
  else await tx.$executeRaw`delete from neon_auth.session where "userId" = ${userId}::uuid`;
}

export async function deleteAuthUsers(tx: Tx, ids: string[]) {
  const valid = ids.filter(isAuthId);
  if (valid.length) await tx.$executeRaw`delete from neon_auth."user" where id = any(${valid}::uuid[])`;
}

export async function authEmailOf(db: Db | Tx, userId: string) {
  if (!isAuthId(userId)) return null;
  const rows = await db.$queryRaw<Array<{ email: string }>>`select email from neon_auth."user" where id = ${userId}::uuid`;
  return rows[0]?.email ?? null;
}
