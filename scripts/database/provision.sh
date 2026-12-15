#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
[[ -t 0 ]] || { echo 'Execute em um terminal interativo.' >&2; exit 1; }
[[ $# == 0 || ( $# == 1 && $1 == --shadow ) ]] || exit 2
lock_project
open_master
trap 'if [[ $control == "$socket" && ! -f $state/forward ]]; then ssh -S "$socket" -O exit "$host" || true; fi' EXIT
discover
psql="docker exec -i $container psql -X -w -U postgres -d postgres -v ON_ERROR_STOP=1"
remote "$psql" <scripts/database/provision.sql
if [[ $(remote "$psql -Atqc \"SELECT rolcanlogin FROM pg_roles WHERE rolname='gdcoracaogaucho_dev'\"") == f ]]; then
  ssh "${ssh_options[@]}" -S "$control" -t "$host" \
    "docker exec -it $container psql -X -w -U postgres -d postgres -v ON_ERROR_STOP=1 -c '\password gdcoracaogaucho_dev'"
  remote "$psql" <<'SQL'
DO $login$
BEGIN
  IF has_database_privilege('gdcoracaogaucho_dev','neondb','CONNECT')
    OR NOT EXISTS (SELECT FROM pg_authid WHERE rolname='gdcoracaogaucho_dev' AND rolpassword IS NOT NULL) THEN
    RAISE EXCEPTION 'Papel sem senha ou sem isolamento';
  END IF;
  ALTER ROLE gdcoracaogaucho_dev LOGIN;
END
$login$;
SQL
fi
if [[ ${1:-} == --shadow ]]; then remote "$psql" <scripts/database/shadow.sql; fi
echo 'Banco de desenvolvimento provisionado. Execute npm run db:password.'
