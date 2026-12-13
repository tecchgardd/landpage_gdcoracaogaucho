import { registerHooks } from 'node:module';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { devUrl, query, validate } from './target.mjs';

async function probe() {
  const connectionString = devUrl();
  if (!new URL(connectionString).password) {
    console.error('Senha do banco ausente. Execute npm run db:password.');
    process.exitCode = 1;
    return;
  }
  const options = { connectionString, connectionTimeoutMillis: 6000, query_timeout: 8000 };
  const client = new pg.Client(options);
  try {
    await client.connect();
    const { rows: [row] } = await client.query(query);
    validate(row);
    console.log('PostgreSQL conectado', row.banco, row.usuario, row.versao, row.horario.toISOString());
  } finally { await client.end(); }

  // O gerador prisma-client emite TypeScript com imports relativos sem extensão.
  const hook = registerHooks({ resolve(id, context, next) {
    if (context.parentURL?.includes('/src/generated/prisma/') && id.startsWith('.') && !id.endsWith('.ts')) {
      return next(id + '.ts', context);
    }
    return next(id, context);
  } });
  const { PrismaClient } = await import('../../src/generated/prisma/client.ts');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ ...options, max: 1 }) });
  try {
    const [result] = await prisma.$queryRawUnsafe(query);
    validate(result);
    console.log('Prisma Client confirmou o banco, usuário e isolamento.');
  } finally { await prisma.$disconnect(); hook.deregister(); }
}
probe().catch(error => {
  console.error('Falha de validação.', error.constructor === Error && !error.code && /^(Banco,|Destino inválido)/.test(error.message) ? error.message : error.code || error.name);
  process.exitCode = 1;
});
