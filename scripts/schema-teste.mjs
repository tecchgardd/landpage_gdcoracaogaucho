// Schema "teste" do Postgres, usado só pelos testes automáticos (npm run test:api). Nunca toca no schema public.
//   migrate → aplica as migrations do Prisma no schema teste
//   limpar  → apaga o schema teste inteiro e aplica as migrations de novo (banco de teste vazio)
import { execSync } from 'node:child_process';
import pg from 'pg';

const SCHEMA = 'teste';
const action = process.argv[2];
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) { console.error('Configure DATABASE_URL (ou DIRECT_URL) no .env.local.'); process.exit(1); }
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
