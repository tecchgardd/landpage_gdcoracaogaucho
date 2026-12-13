\set ON_ERROR_STOP on
-- Executado via psql no banco administrativo do container identificado.
BEGIN;
DO $provision$
BEGIN
  IF current_database() <> 'postgres' OR NOT EXISTS (SELECT FROM pg_database WHERE datname='neondb')
    OR NOT EXISTS (SELECT FROM pg_roles WHERE rolname='gdcoracaogaucho')
    OR current_setting('server_version_num')::int < 180007 THEN
    RAISE EXCEPTION 'Instância inesperada';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='gdcoracaogaucho_dev') THEN
    CREATE ROLE gdcoracaogaucho_dev NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF EXISTS (SELECT FROM pg_roles r WHERE rolname='gdcoracaogaucho_dev'
    AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
         OR EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid))) THEN
    RAISE EXCEPTION 'Papel preexistente com privilégios ou associações inesperadas';
  END IF;
  IF has_database_privilege('gdcoracaogaucho_dev','neondb','CONNECT') THEN
    RAISE EXCEPTION 'CONNECT em neondb, inclusive via PUBLIC. Pare e solicite aprovação para rever a ACL de produção.';
  END IF;
  IF EXISTS (SELECT FROM pg_database WHERE datname='neondb_dev' AND datdba <> 'gdcoracaogaucho_dev'::regrole) THEN
    RAISE EXCEPTION 'Banco preexistente com proprietário inesperado';
  END IF;
END
$provision$;
COMMIT;
SELECT 'CREATE DATABASE neondb_dev OWNER gdcoracaogaucho_dev TEMPLATE template0 ENCODING ''UTF8'''
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname='neondb_dev')
\gexec
REVOKE ALL ON DATABASE neondb_dev FROM PUBLIC;
SELECT has_database_privilege('gdcoracaogaucho_dev','neondb','CONNECT') AS acesso_producao,
       has_database_privilege('gdcoracaogaucho_dev','neondb_dev','CONNECT') AS acesso_dev;
