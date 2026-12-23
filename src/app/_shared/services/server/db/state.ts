import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { makeCredential, setCredentialDriver } from '../../local/credential';
import { LocalError } from '../../local/mode';
import { seedLocalData } from '../../local/seed';
import { setStorageDriver } from '../../local/storage';
import type { LocalData } from '../../local/types';
import { accessProfiles } from '../../local/workflow';
import { scheduleEmails } from '../email';
import { freshWhatsapp, scheduleWhatsapp } from '../whatsapp';
import { pendingEmail } from '../../local/emails';
import { setSignatureInkCheck } from '../../local/termSigning';
import { signatureInk } from '../signatureInk';
import { prisma, qualified, type Db, type Tx } from './prisma';
import { authRowsSql, liveSessionSql, createAuthUser, deleteAuthUsers, isAuthId, revokeOtherSessions, setAuthPassword, updateAuthUser, type AuthUserRow } from './authTables';
import { emptyState, intIdTables, models, tableSpecs } from './tables';

// Cada requisição do painel/site roda as mesmas regras de services/local sobre o estado lido do banco (Prisma).
// Escrita: transação com trava consultiva, grava só as linhas que mudaram e mantém o Better Auth em dia (usuário,
// hash da senha, sessões revogadas na troca). A sessão vem do cookie do Better Auth, conferida no servidor.
type Snapshot = Map<string, Map<string, string>>;
type Loaded = { data: LocalData; snapshot: Snapshot; users: Map<string, AuthUserRow>; credentials: Map<string, string>; identities: Set<string>; liveSession: boolean };
export type Identity = { userId?: string; sessionId?: string; sessionCreatedAt?: number; visitor?: string };
export type CookieChange = { name: string; value: string; maxAge: number };
export const visitorCookie = 'cg_visitante';
export const staffSessionHours = 8;
const hashSalt = 'better-auth';

const store = new AsyncLocalStorage<{ data: LocalData }>();
function current() {
  const context = store.getStore();
  if (!context) throw new LocalError('Operação fora de uma requisição do servidor.', 500);
  return context.data;
}
function install() {
  setStorageDriver({ read: current, update: async action => action(current()) });
  setSignatureInkCheck(bytes => signatureInk(bytes) > 0);
  setCredentialDriver({
    make: async password => ({ salt: hashSalt, digest: await hashPassword(password) }),
    check: async (credential, password) => credential.salt === hashSalt && verifyPassword({ hash: credential.digest, password })
  });
}

// Uma consulta só para todo o estado (o banco fica longe do navegador em desenvolvimento: menos idas e voltas).
async function loadState(db: Db | Tx, sessionId?: string): Promise<Loaded> {
  const parts = tableSpecs.map((spec, index) => {
    const order = spec.idColumn ? '0::bigint' : spec.newestFirst ? '-seq' : 'seq';
    return `select ${index}::int as t, ${spec.idColumn ?? 'id'}::text as id, dados, ${order} as o from ${qualified(spec.table)}`;
  });
  parts.push(...authRowsSql);
  const sessionSql = sessionId ? liveSessionSql(sessionId) : null;
  if (sessionSql) parts.push(sessionSql);
  const rows = await db.$queryRawUnsafe<Array<{ t: number; id: string; dados: unknown }>>(`${parts.join(' union all ')} order by t, o`);
  const byTable = new Map<number, Array<{ id: string; value: unknown }>>();
  for (const row of rows) { const list = byTable.get(Number(row.t)) ?? []; list.push({ id: row.id, value: row.dados }); byTable.set(Number(row.t), list); }
  const data = emptyState();
  tableSpecs.forEach((spec, index) => spec.write(data, byTable.get(index) ?? []));
  const credentials = new Map((byTable.get(1000) ?? []).map(row => [row.id, String(row.value)]));
  const users = new Map((byTable.get(1001) ?? []).map(row => [row.id, row.value as AuthUserRow]));
  for (const person of [...data.accounts, ...(data.staffUsers ?? [])]) {
    const hash = credentials.get(person.id);
    if (hash) person.password = { salt: hashSalt, digest: hash };
  }
  const snapshot: Snapshot = new Map(tableSpecs.map(spec => [spec.table, new Map(spec.read(data).map(row => [String(row.id), JSON.stringify(row.value)]))]));
  const identities = new Set([...data.accounts, ...(data.staffUsers ?? [])].map(person => person.id));
  const liveSession = !sessionSql || Boolean(byTable.get(1002)?.length);
  return { data, snapshot, users, credentials, identities, liveSession };
}

type Delegate = {
  createMany(args: { data: unknown[] }): Promise<unknown>;
  update(args: { where: Record<string, unknown>; data: Record<string, unknown> }): Promise<unknown>;
  deleteMany(args: { where: Record<string, unknown> }): Promise<unknown>;
};
const delegate = (tx: Tx, table: string) => (tx as unknown as Record<string, Delegate>)[models[table]];
const keyOf = (table: string, value: string | number) => intIdTables.has(table) ? Number(value) : String(value);

async function persist(tx: Tx, snapshot: Snapshot, data: LocalData) {
  let changed = 0;
  const removals: Array<{ table: string; id: string; keys: Array<string | number> }> = [];
  for (const spec of tableSpecs) {
    const before = snapshot.get(spec.table) ?? new Map<string, string>();
    const id = spec.idColumn ?? 'id';
    const seen = new Set<string>();
    const creates: Record<string, unknown>[] = [];
    const updates: Record<string, unknown>[] = [];
    const rows = spec.read(data);
    for (const row of spec.newestFirst ? [...rows].reverse() : rows) {
      const key = String(row.id);
      seen.add(key);
      const json = JSON.stringify(row.value);
      if (before.get(key) === json) continue;
      const record = { [id]: keyOf(spec.table, row.id), ...(row.columns ?? {}), dados: JSON.parse(json) };
      (before.has(key) ? updates : creates).push(record);
    }
    const model = delegate(tx, spec.table);
    // Atualiza antes de criar, e entre as atualizações primeiro as que soltam o número (numero nulo): um ingresso
    // fechado libera o número antes de outro ocupar o mesmo número no índice único (evento_id, numero).
    updates.sort((a, b) => Number(b.numero === null) - Number(a.numero === null));
    for (const record of updates) { const { [id]: key, ...values } = record; await model.update({ where: { [id]: key }, data: values }); }
    if (creates.length) await model.createMany({ data: creates });
    changed += creates.length + updates.length;
    const gone = [...before.keys()].filter(key => !seen.has(key));
    if (gone.length) removals.push({ table: spec.table, id, keys: gone.map(key => keyOf(spec.table, key)) });
  }
  // Apaga na ordem inversa (primeiro quem referencia).
  for (const removal of removals.reverse()) { await delegate(tx, removal.table).deleteMany({ where: { [removal.id]: { in: removal.keys } } }); changed += removal.keys.length; }
  return changed;
}

// Contas do site e usuários da equipe têm um usuário no Better Auth com o mesmo id (o usuário de acesso dos clientes
// fica em contas.usuario: o login resolve usuário e CPF para o e-mail antes de chamar o Better Auth).
async function syncAuth(tx: Tx, loaded: Loaded, data: LocalData, identity: Identity) {
  const people = [
    // Cliente sem e-mail (entra pelo usuário ou CPF): o Better Auth exige um e-mail, então recebe um interno, que não recebe mensagens.
    ...data.accounts.map(item => ({ id: item.id, email: item.profile.email?.trim().toLowerCase() || `${item.id}@sem-email.invalid`, name: item.profile.name || item.username || 'Cliente', credential: item.password })),
    ...(data.staffUsers ?? []).map(item => ({ id: item.id, email: item.email.trim().toLowerCase(), name: item.name, credential: item.password }))
  ];
  for (const person of people) {
    if (!person.email || !isAuthId(person.id)) continue;
    const user = loaded.users.get(person.id);
    const hash = person.credential?.salt === hashSalt ? person.credential.digest : undefined;
    if (!user) {
      if (!hash) continue;
      await createAuthUser(tx, person);
    } else if (user.email !== person.email || user.name !== person.name) {
      await updateAuthUser(tx, person);
    }
    if (hash && loaded.credentials.get(person.id) !== hash) {
      await setAuthPassword(tx, person.id, hash);
      if (loaded.credentials.has(person.id)) await revokeOtherSessions(tx, person.id, identity.userId === person.id ? identity.sessionId : undefined);
    }
  }
  // Acesso do cliente desativado (ou cliente arquivado) nesta gravação: as sessões abertas caem na hora.
  const before = loaded.snapshot.get('contas');
  for (const account of data.accounts) {
    if (!(account.access?.disabled || account.archived) || !isAuthId(account.id)) continue;
    const previous = before?.get(account.id);
    if (previous && !previous.includes('"disabled"') && !previous.includes('"archived"')) await revokeOtherSessions(tx, account.id);
  }
  const remaining = new Set(people.map(person => person.id));
  const removed = [...loaded.identities].filter(id => !remaining.has(id));
  if (removed.length) await deleteAuthUsers(tx, removed);
}

// Quem está logado: conta do site (contas) e/ou equipe (usuarios_equipe ativo, sessão aberta há menos de 8 h).
function applyIdentity(data: LocalData, identity: Identity) {
  const userId = identity.userId;
  // Cliente com acesso desativado ou arquivado: a sessão não vale (o cadastro e o histórico continuam).
  data.session = userId && data.accounts.some(account => account.id === userId && !account.access?.disabled && !account.archived) ? userId : null;
  data.staff = null;
  const user = userId ? data.staffUsers?.find(item => item.id === userId) : undefined;
  const expiresAt = (identity.sessionCreatedAt ?? 0) + staffSessionHours * 60 * 60_000;
  if (!user?.active || expiresAt <= Date.now()) return;
  const profile = accessProfiles(data).find(item => item.id === user.profileId);
  if (profile) data.staff = { role: profile.base, expiresAt, userId: user.id, profileId: profile.id, name: user.name, ...(user.mustChangePassword ? { mustChangePassword: true } : {}) };
}

// Primeira execução: dados de exemplo (opcional) e o administrador inicial vindo das variáveis de ambiente.
async function bootstrap() {
  install();
  await prisma().$transaction(async tx => {
    await tx.$queryRawUnsafe('select pg_advisory_xact_lock(7141)::text');
    if (await tx.configuracao.findUnique({ where: { chave: 'bootstrap' }, select: { chave: true } })) return;
    const loaded = await loadState(tx);
    const { data } = loaded;
    if (process.env.DB_SEED_DEMO === 'true' && !data.groups.length) {
      const demo = seedLocalData();
      Object.assign(data, { groups: demo.groups, events: demo.events, terms: demo.terms, products: demo.products });
    }
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? '';
    if (email && password && !data.staffUsers?.length) {
      data.staffUsers = [{ id: randomUUID(), name: process.env.ADMIN_NAME?.trim() || 'Administração', email, profileId: 'admin', active: true,
        password: await makeCredential(password), createdAt: new Date().toISOString(), mustChangePassword: true }];
    }
    await syncAuth(tx, loaded, data, {});
    await persist(tx, loaded.snapshot, data);
    await tx.configuracao.create({ data: { chave: 'bootstrap', dados: { at: new Date().toISOString() } } });
  }, { timeout: 120_000, maxWait: 30_000 });
}

const ready = globalThis as typeof globalThis & { __cgBootstrap?: Promise<void> };
export function readyDatabase() {
  ready.__cgBootstrap ??= bootstrap().catch(caught => { ready.__cgBootstrap = undefined; throw caught; });
  return ready.__cgBootstrap;
}

const token = () => randomBytes(32).toString('base64url');

async function run<T>(loaded: Loaded, identity: Identity, work: () => T | Promise<T>) {
  const { data } = loaded;
  applyIdentity(data, identity);
  // O carrinho de visitante é por navegador (cookie): os dos outros visitantes ficam fora do alcance da regra.
  const visitorKey = identity.visitor ? `visitante:${identity.visitor}` : '';
  const others = Object.fromEntries(Object.entries(data.carts).filter(([key]) => key.startsWith('visitante:') && key !== visitorKey));
  const own = visitorKey ? data.carts[visitorKey] : undefined;
  data.carts = Object.fromEntries(Object.entries(data.carts).filter(([key]) => !key.startsWith('visitante:')));
  if (own) data.carts.visitante = own;
  const result = await store.run({ data }, async () => work());
  const cookies: CookieChange[] = [];
  const visitorCart = data.carts.visitante;
  delete data.carts.visitante;
  Object.assign(data.carts, others);
  if (visitorCart?.length) {
    let visitor = identity.visitor;
    if (!visitor) { visitor = token(); cookies.push({ name: visitorCookie, value: visitor, maxAge: 60 * 60 * 24 * 30 }); }
    data.carts[`visitante:${visitor}`] = visitorCart;
  }
  return { result, cookies };
}

// finalize: gravação extra na mesma transação (ex. registro de auditoria em termos_assinados).
export async function withState<T>(given: Identity, work: () => T | Promise<T>, options: { write: boolean; finalize?: (tx: Tx, result: T) => Promise<void> }) {
  install();
  await readyDatabase();
  // Sessão revogada (troca de senha, saída) ainda pode chegar no cookie em cache: vale como visitante.
  const live = (loaded: Loaded): Identity => loaded.liveSession ? given : { visitor: given.visitor };
  if (!options.write) {
    const loaded = await loadState(prisma(), given.sessionId);
    const identity = live(loaded);
    const { result, cookies } = await run(loaded, identity, work);
    return { result, cookies, data: loaded.data, changed: 0 };
  }
  const outcome = await prisma().$transaction(async tx => {
    await tx.$queryRawUnsafe('select pg_advisory_xact_lock(7141)::text');
    const loaded = await loadState(tx, given.sessionId);
    const identity = live(loaded);
    const { result, cookies } = await run(loaded, identity, work);
    await syncAuth(tx, loaded, loaded.data, identity);
    const changed = await persist(tx, loaded.snapshot, loaded.data);
    if (options.finalize) await options.finalize(tx, result);
    return { result, cookies, data: loaded.data, changed };
  }, { timeout: 60_000, maxWait: 20_000 });
  if (pendingEmail(outcome.data)) scheduleEmails();
  if (freshWhatsapp(outcome.data)) scheduleWhatsapp();
  return outcome;
}
