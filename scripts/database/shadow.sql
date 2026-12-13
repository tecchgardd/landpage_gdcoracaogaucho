\set ON_ERROR_STOP on
-- Opcional. O Prisma pode recriar objetos neste banco ao calcular uma migration.
DO $shadow$
BEGIN
  IF current_database() <> 'postgres' OR has_database_privilege('gdcoracaogaucho_dev','neondb','CONNECT')
    OR NOT EXISTS (SELECT FROM pg_database WHERE datname='neondb_dev' AND datdba='gdcoracaogaucho_dev'::regrole)
    OR EXISTS (SELECT FROM pg_database WHERE datname='neondb_dev_shadow' AND datdba <> 'gdcoracaogaucho_dev'::regrole) THEN
    RAISE EXCEPTION 'Banco auxiliar ou privilégios incompatíveis';
  END IF;
END
$shadow$;
SELECT 'CREATE DATABASE neondb_dev_shadow OWNER gdcoracaogaucho_dev TEMPLATE template0 ENCODING ''UTF8'''
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname='neondb_dev_shadow')
\gexec
REVOKE ALL ON DATABASE neondb_dev_shadow FROM PUBLIC;
