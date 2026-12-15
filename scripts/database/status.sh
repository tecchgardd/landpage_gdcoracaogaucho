#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
echo 'Porta local 127.0.0.1:15432'
if ! has_tunnel; then
  echo 'Túnel inativo. PostgreSQL da VPS não verificado.'
  if [[ -n $(ss -H -ltn 'sport = :15432') ]]; then echo 'Porta ocupada por outro serviço.'; fi
  exit 1
fi
echo 'Túnel SSH ativo.'
bash scripts/database/test-connection.sh
