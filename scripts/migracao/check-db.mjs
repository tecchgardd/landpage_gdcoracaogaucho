// Executar na rede privada do banco. Não imprime URL, endereço ou credencial.
import pg from 'pg';

async function check() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error('DATABASE_URL ausente');
  const url = new URL(connectionString);
  if (!['postgresql:', 'postgres:'].includes(url.protocol) || url.username !== 'gdcoracaogaucho') throw new Error('Conexão inválida');
  const db = new pg.Client({ connectionString, connectionTimeoutMillis: 8000, query_timeout: 10000 });
  try {
    await db.connect();
    await db.query('BEGIN READ ONLY');
    const { rows: [status] } = await db.query(`
      SELECT current_setting('server_version') AS versao,
        current_database() = 'neondb' AS banco,
        current_user = 'gdcoracaogaucho' AND NOT rolsuper AS usuario,
        to_regclass('public.contas') IS NOT NULL AS contas,
        to_regclass('public.usuarios_equipe') IS NOT NULL AS equipe,
        to_regclass('neon_auth."user"') IS NOT NULL AS autenticacao
      FROM pg_roles WHERE rolname = current_user`);
    console.log(status);
    if (!status.banco || !status.usuario || !status.contas || !status.equipe || !status.autenticacao) process.exitCode = 1;
    await db.query('ROLLBACK');
  } finally { await db.end(); }
}
check().catch(error => {
  console.error('Verifique DATABASE_URL, o usuário da aplicação e a rede privada.', error.code ?? error.name);
  process.exitCode = 1;
});
