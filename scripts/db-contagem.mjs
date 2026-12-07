// Conta as linhas de cada tabela do schema (DATABASE_SCHEMA ou o argumento): npm run db:contagem [-- teste]
import pg from 'pg';

const schema = (process.argv[2] || process.env.DATABASE_SCHEMA || 'public').replace(/[^a-z0-9_]/gi, '');
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) { console.error('Configure DATABASE_URL (ou DIRECT_URL) no .env.local.'); process.exit(1); }
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const { rows } = await client.query("select table_name from information_schema.tables where table_schema = $1 and table_type = 'BASE TABLE' order by 1", [schema]);
  console.log(`Banco: ${new URL(url).host} · schema ${schema}`);
  for (const { table_name: table } of rows) {
    const { rows: [{ n }] } = await client.query(`select count(*)::int as n from "${schema}"."${table}"`);
    console.log(`${table.padEnd(26)} ${String(n).padStart(6)}`);
  }
} finally { await client.end(); }
