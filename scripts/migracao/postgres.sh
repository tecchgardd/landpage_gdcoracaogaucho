#!/usr/bin/env bash
set -euo pipefail
umask 077
dir=$(dirname "$(realpath "$0")")
export PGCONNECT_TIMEOUT=12 PGOPTIONS='-c timezone=UTC'
archive=${2:?Informe caminho absoluto do dump}
[[ "$archive" = /* ]] || exit 2
sql() { psql -X -qAt -v ON_ERROR_STOP=1 "$@"; }
verify() {
  sha256sum --check "$archive.sha256"
  pg_restore -l "$archive" >/dev/null
  pg_restore -f /dev/null "$archive"
}
case "$1" in
  preflight)
    sql -c 'show server_version' -c 'select extname,extversion from pg_extension order by 1' \
      -c "select table_schema,table_name,column_name,udt_name from information_schema.columns where table_schema='neon_auth' order by 2,3"
    ;;
  dump)
    [[ ! -e "$archive" && ! -e "$archive.sha256" && ! -e "$archive.source" ]] || exit 3
    export PGOPTIONS="$PGOPTIONS -c default_transaction_read_only=on"
    sql -f "$dir/inventory.sql" >"$archive.source"
    pg_dump -Fc --no-owner --no-acl -n public -n neon_auth -f "$archive"
    sha256sum "$archive" >"$archive.sha256"
    verify
    ;;
  verify) verify ;;
  restore)
    verify
    target=$(sql -c "select current_database() || ':' || current_user")
    [[ "$target" = "${CONFIRM_EMPTY_DB:?}:gdcoracaogaucho" ]] || exit 4
    [[ $(sql -c "select count(*) from pg_namespace where nspname='neon_auth' or (nspname='public' and exists(select from pg_class where relnamespace=pg_namespace.oid))") = 0 ]] || exit 5
    list=$(mktemp)
    trap 'rm -f "$list"' EXIT
    pg_restore -l "$archive" | sed -E "/ (SCHEMA - public|COMMENT - SCHEMA public) /d" >"$list"
    pg_restore -L "$list" -d "${PGDATABASE:?}" --exit-on-error --single-transaction --no-owner --no-acl "$archive"
    ;;
  compare)
    sql -f "$dir/inventory.sql" >"$archive.target"
    diff -u "$archive.source" "$archive.target"
    ;;
  *) echo 'preflight | dump | verify | restore | compare' >&2; exit 2 ;;
esac
