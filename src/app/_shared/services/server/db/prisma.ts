import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '@/generated/prisma/client';

// Cliente Prisma do modo servidor (Neon Postgres pelo pooler em DATABASE_URL). DATABASE_SCHEMA separa os dados
// reais (public) dos testes automáticos (teste). Um cliente por processo: o hot reload do Next recria os módulos.
export const dbSchema = (process.env.DATABASE_SCHEMA || 'public').replace(/[^a-z0-9_]/gi, '') || 'public';
export const qualified = (table: string) => `"${dbSchema}"."${table.replace(/[^a-z0-9_]/gi, '')}"`;

const holder = globalThis as typeof globalThis & { __cgPrisma?: PrismaClient };
export function prisma() {
  if (!holder.__cgPrisma) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) throw new Error('DATABASE_URL não configurada: veja o .env.example.');
    const adapter = new PrismaPg({ connectionString, max: Number(process.env.DATABASE_POOL_MAX ?? 5), connectionTimeoutMillis: 15_000, idleTimeoutMillis: 30_000 }, { schema: dbSchema });
    holder.__cgPrisma = new PrismaClient({ adapter });
  }
  return holder.__cgPrisma;
}
export type Db = ReturnType<typeof prisma>;
export type Tx = Prisma.TransactionClient;
