export const db = 'neondb_dev';
export const role = 'gdcoracaogaucho_dev';

export function devUrl(env = process.env) {
  const raw = env.DATABASE_URL || '';
  if (env.DIRECT_URL || !/^postgresql:\/\/gdcoracaogaucho_dev(?::(?:[\w.~-]|%[0-9a-fA-F]{2})+)?@127\.0\.0\.1:15432\/neondb_dev\?sslmode=disable$/.test(raw)) {
    throw new Error('Destino inválido. Execute npm run db:password e deixe DIRECT_URL vazio.');
  }
  return raw;
}

export const query = `SELECT current_database() AS banco, current_user AS usuario, version() AS versao,
  now() AS horario, current_setting('server_version_num')::int AS numero,
  NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
    AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid)
    AND EXISTS (SELECT FROM pg_database WHERE datname = current_database() AND datdba = r.oid)
    AND NOT has_database_privilege(current_user,'neondb','CONNECT') AS isolado
  FROM pg_roles r WHERE rolname=current_user`;

export function validate(row) {
  if (row?.banco !== db || row.usuario !== role || !Number.isInteger(row.numero) || row.numero < 180007 || row.isolado !== true) {
    throw new Error('Banco, usuário, versão ou privilégios incompatíveis com desenvolvimento.');
  }
}
