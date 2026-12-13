#!/usr/bin/env bash
set -euo pipefail
set +x
umask 077
cd "$(dirname "$0")/../.."
[[ -t 0 ]] || { echo 'Execute em um terminal interativo.' >&2; exit 1; }
IFS= read -rs -p 'Senha do papel gdcoracaogaucho_dev: ' secret
echo
[[ -n $secret ]] || exit 1
printf '%s' "$secret" | node scripts/database/write-url.mjs
unset secret
