import { devUrl } from './scripts/database/target.mjs';
import { defineConfig } from 'prisma/config';

// Configuração do Prisma CLI (migrate, generate, studio). Lê o .env.local, como o Next.
for (const file of ['.env.local', '.env']) { try { process.loadEnvFile(file); } catch { /* arquivo opcional */ } }

const databaseCommand = process.argv.some(arg => ['migrate', 'studio', 'db'].includes(arg));
const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (databaseCommand) {
  devUrl();
  if (process.argv.some(arg => /^--(url|from-url|to-url|shadow-database-url|hostname|host)(=|$)/.test(arg))
      || !['public', 'teste'].includes(process.env.DATABASE_SCHEMA || 'public')) {
    throw new Error('Destino alternativo bloqueado. Use a configuração local de desenvolvimento.');
  }
}
if (raw && !URL.canParse(raw)) throw new Error('URL do banco inválida.');
const url = new URL(raw || 'postgresql://127.0.0.1:15432/neondb_dev');
const shadow = process.env.GD_DB_SHADOW === '1'
  ? devUrl().replace('/neondb_dev?', '/neondb_dev_shadow?') : undefined;
if (process.env.DATABASE_SCHEMA) url.searchParams.set('schema', process.env.DATABASE_SCHEMA);
// O motor de migrations não entende sslmode=verify-full nem channel_binding (URL padrão do Neon): usa o equivalente,
// TLS obrigatório com certificado verificado.
if (['verify-full', 'verify-ca'].includes(url.searchParams.get('sslmode') ?? '')) { url.searchParams.set('sslmode', 'require'); url.searchParams.set('sslaccept', 'strict'); }
url.searchParams.delete('channel_binding');
if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '30');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: url.toString(), ...(shadow ? { shadowDatabaseUrl: shadow } : {}) }
});
