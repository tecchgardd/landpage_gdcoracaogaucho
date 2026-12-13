// Inspeção somente leitura no banco restaurado. Não executa migrações do Better Auth.
import pg from 'pg';
import { getMigrations } from 'better-auth/db/migration';

if (!process.env.DATABASE_URL) throw new Error('Informe DATABASE_URL da cópia isolada');
const database = new pg.Pool({
  connectionString: process.env.DATABASE_URL, max: 2, connectionTimeoutMillis: 10000,
  options: '-c search_path=neon_auth -c default_transaction_read_only=on'
});
try {
  const { rows: [result] } = await database.query(`
    select
      (select count(*)::int from neon_auth."user") users,
      count(*)::int accounts,
      count(*) filter (where u.id is null)::int orphans,
      count(*) filter (where "providerId"='credential' and
        (password is null or password !~ '^[a-f0-9]{32}:[a-f0-9]{128}$'))::int review_hashes,
      (select count(*)::int from information_schema.columns where table_schema='neon_auth'
        and table_name in ('user','account','session','verification') and column_name='id' and udt_name='uuid') uuid_ids
    from neon_auth.account a left join neon_auth."user" u on a."userId"=u.id`);
  const diff = await getMigrations({ database, advanced: { database: { generateId: 'uuid' } } });
  console.log({ ...result, missingTables: diff.toBeCreated.length, missingColumns: diff.toBeAdded.length, missingIndexes: diff.toBeAddedIndexes.length });
  if (result.orphans || result.review_hashes || result.uuid_ids !== 4 || diff.toBeCreated.length || diff.toBeAdded.length || diff.toBeAddedIndexes.length) process.exitCode = 1;
} catch (error) {
  console.error('Não foi possível conferir o schema de autenticação', error.code || error.name);
  process.exitCode = 1;
} finally { await database.end(); }
