#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
has_tunnel || { echo 'Túnel do projeto ausente. Execute npm run db:connect.' >&2; exit 1; }
exec node --env-file-if-exists=.env.local scripts/database/verify.mjs
