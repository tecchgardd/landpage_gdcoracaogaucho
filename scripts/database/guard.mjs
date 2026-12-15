import pg from 'pg';
import { devUrl, query, validate } from './target.mjs';
const client = new pg.Client({ connectionString: devUrl(), connectionTimeoutMillis: 6000 });
try {
  await client.connect();
  validate((await client.query(query)).rows[0]);
  const schema = process.env.DATABASE_SCHEMA || 'public';
  if (!['public', 'teste'].includes(schema)) throw new Error('Schema local inesperado.');
  const {rows} = await client.query("SELECT tablename FROM pg_tables WHERE schemaname=$1", [schema]);
  if (rows.some(r => ['auth_sessoes','auth_contas','auth_verificacoes','auth_usuarios'].includes(r.tablename))
      || (rows.length && !rows.some(r => r.tablename === '_prisma_migrations'))) {
    throw new Error('Schema preexistente sem histórico compatível ou com autenticação legada. Revise antes de migrar.');
  }
  console.log('Destino confirmado: neondb_dev / gdcoracaogaucho_dev / ' + schema);
} finally { await client.end(); }
