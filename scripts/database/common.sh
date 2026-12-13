#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
project=$(printf '%s' "$PWD" | sha256sum | cut -c1-12)
state="${XDG_RUNTIME_DIR:-$HOME/.cache}/gd-db-$project"
mkdir -p -m 700 "$state"
[[ -O $state && ! -L $state ]] || exit 1
chmod 700 "$state"
host=root@189.12.121.38
socket="$state/master"
setup="$HOME/.ssh/gd-vps-setup"
ssh_options=(-p 22 -o StrictHostKeyChecking=yes -o UpdateHostKeys=no -o ForwardAgent=no
  -o ConnectTimeout=8 -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes)
if [[ ! -t 0 ]]; then ssh_options+=(-o BatchMode=yes); fi

lock_project() {
  exec 9>"$state/lock"
  flock -n 9 || { echo 'Outra operação do túnel está em curso.' >&2; exit 1; }
}
master_active() {
  ssh "${ssh_options[@]}" -S "$1" -O check "$host" >/dev/null 2>&1
}
# Estado local criado somente pelo connect.sh. Nunca mata por PID ou por porta.
has_tunnel() {
  [[ -f $state/forward ]] || return 1
  read -r control forward <"$state/forward"
  [[ $control == "$socket" || $control == "$setup" ]] &&
    [[ $forward =~ ^127\.0\.0\.1:15432:[0-9.]+:5432$ ]] && master_active "$control"
}
open_master() {
  control="$socket"
  if master_active "$socket"; then return; fi
  if master_active "$setup"; then control="$setup"; return; fi
  ssh "${ssh_options[@]}" -M -S "$socket" -o ControlPersist=no -fN "$host" 9>&-
}
remote() {
  ssh "${ssh_options[@]}" -o BatchMode=yes -S "$control" "$host" "$@"
}
# O nome gerado pelo Coolify pode ser um UUID. Verificar imagem, banco e papel.
discover() {
  local listing id name image status matched candidates=()
  listing=$(remote 'docker ps --format "{{.ID}} {{.Names}} {{.Image}} {{.Status}}"')
  while read -r id name image status; do
    [[ $id =~ ^[0-9a-f]{12,64}$ && $image =~ (^|/)postgres:18([.-]|$) && $status == Up* ]] || continue
    [[ $name != coolify-db* ]] || continue
    [[ -z ${GD_DB_CONTAINER:-} || $name == "$GD_DB_CONTAINER" ]] || continue
    matched=$(remote "docker exec $id psql -X -w -U postgres -d postgres -Atqc \"SELECT 1 WHERE EXISTS (SELECT FROM pg_database WHERE datname='neondb') AND EXISTS (SELECT FROM pg_roles WHERE rolname='gdcoracaogaucho')\"" </dev/null) || continue
    if [[ $matched == 1 ]]; then candidates+=("$id"); echo "PostgreSQL identificado em $name ($image)." >&2; fi
  done <<<"$listing"
  if (( ${#candidates[@]} != 1 )); then
    echo 'Exigido um único PostgreSQL 18 com neondb e gdcoracaogaucho. Confira docker ps e GD_DB_CONTAINER.' >&2
    return 1
  fi
  container=${candidates[0]}
}
stop_forward() {
  if [[ $control == "$socket" ]]; then
    ssh "${ssh_options[@]}" -S "$socket" -O exit "$host"
  else
    ssh "${ssh_options[@]}" -S "$control" -O cancel -L "$forward" "$host"
  fi
  rm -f -- "$state/forward"
}
