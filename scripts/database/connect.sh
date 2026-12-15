#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
lock_project
if has_tunnel; then
  if bash scripts/database/test-connection.sh; then echo 'Túnel já ativo.'; exit 0; fi
  echo 'Reconectando e atualizando o endereço do container.'
  stop_forward
fi
if [[ -n $(ss -H -ltn 'sport = :15432') ]]; then
  echo 'Porta 15432 ocupada. Nenhum processo foi encerrado.' >&2
  exit 1
fi
open_master
cleanup() {
  if [[ $control == "$socket" ]] && master_active "$socket"; then
    ssh "${ssh_options[@]}" -S "$socket" -O exit "$host" || true
  fi
}
trap cleanup EXIT
discover
networks=$(remote "docker inspect --format '{{range \$name, \$net := .NetworkSettings.Networks}}{{println \$name \$net.IPAddress}}{{end}}' $container")
while read -r network ip; do
  [[ $ip =~ ^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)[0-9.]+$ ]] || continue
  if remote "timeout 4 bash -c 'exec 3<>/dev/tcp/$ip/5432'" </dev/null 2>/dev/null; then
    echo "Rede privada validada na VPS ($network)."
    forward="127.0.0.1:15432:$ip:5432"
    ssh "${ssh_options[@]}" -S "$control" -O forward -L "$forward" "$host"
    printf '%s %s\n' "$control" "$forward" >"$state/forward"
    trap - EXIT
    echo 'Túnel SSH em 127.0.0.1:15432. Validando a sessão SQL.'
    if ! bash scripts/database/test-connection.sh; then stop_forward; exit 1; fi
    exit 0
  fi
done <<<"$networks"
echo 'A VPS não alcançou o PostgreSQL em nenhuma rede privada do container.' >&2
exit 1
