import { defineConfig } from 'prisma/config';

// Configuração do Prisma CLI (migrate, generate, studio). Lê o .env.local, como o Next.
// Migrations usam a conexão direta (DIRECT_URL, sem o pooler do Neon); o app usa DATABASE_URL.
for (const file of ['.env.local', '.env']) { try { process.loadEnvFile(file); } catch { /* arquivo opcional */ } }

const url = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL || 'postgresql://localhost:5432/coracaogaucho');
if (process.env.DATABASE_SCHEMA) url.searchParams.set('schema', process.env.DATABASE_SCHEMA);
// O motor de migrations não entende sslmode=verify-full nem channel_binding (URL padrão do Neon): usa o equivalente,
// TLS obrigatório com certificado verificado.
if (['verify-full', 'verify-ca'].includes(url.searchParams.get('sslmode') ?? '')) { url.searchParams.set('sslmode', 'require'); url.searchParams.set('sslaccept', 'strict'); }
url.searchParams.delete('channel_binding');
if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '30');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: url.toString() }
});
