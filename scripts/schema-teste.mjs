// Schema "teste" do Postgres, usado só pelos testes automáticos (npm run test:api). Nunca toca no schema public.
//   migrate → aplica as migrations do Prisma no schema teste
//   limpar  → apaga o schema teste inteiro e aplica as migrations de novo (banco de teste vazio)
import { execSync } from 'node:child_process';
import pg from 'pg';
import { devUrl, query, validate } from './database/target.mjs';

const SCHEMA = 'teste';
const action = process.argv[2];
const url = devUrl();
const probe = new pg.Client({connectionString: url, connectionTimeoutMillis: 6000});
try {
  await probe.connect();
  validate((await probe.query(query)).rows[0]);
} finally { await probe.end(); }
if (action === 'limpar') {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try { await client.query(`drop schema if exists "${SCHEMA}" cascade`); console.log(`Schema ${SCHEMA} apagado.`); } finally { await client.end(); }
}
if (action === 'limpar' || action === 'migrate') {
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: { ...process.env, DATABASE_SCHEMA: SCHEMA } });
} else {
  console.error('Use: node scripts/schema-teste.mjs migrate|limpar'); process.exit(1);
}
