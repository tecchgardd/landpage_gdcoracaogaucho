import pg from 'pg';
import { getMigrations } from 'better-auth/db/migration';
import { devUrl, query, validate } from './target.mjs';

const database = new pg.Pool({connectionString: devUrl(), max: 2, connectionTimeoutMillis: 6000, options: '-c search_path=neon_auth'});
try {
  validate((await database.query(query)).rows[0]);
  await database.query('CREATE SCHEMA IF NOT EXISTS neon_auth');
  const { rows: [state] } = await database.query("SELECT EXISTS(SELECT FROM pg_tables WHERE schemaname='neon_auth') AS populated");
  const options = { database, advanced: { database: { generateId: 'uuid' } } };
  const plan = await getMigrations(options);
  if (!state.populated) await plan.runMigrations();
  const check = await getMigrations(options);
  if (check.toBeCreated.length || check.toBeAdded.length || check.toBeAddedIndexes.length) {
    throw new Error('Estrutura de autenticação preexistente divergente. Revise manualmente.');
  }
  console.log('Better Auth verificado em neondb_dev.neon_auth.');
} finally { await database.end(); }
