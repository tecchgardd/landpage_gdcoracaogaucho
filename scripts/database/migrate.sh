#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
bash scripts/database/test-connection.sh
node --env-file-if-exists=.env.local scripts/database/guard.mjs
case "${1:-deploy}" in
  deploy)
    npx --no-install prisma migrate deploy
    node --env-file-if-exists=.env.local scripts/database/init-auth.mjs ;;
  create)
    export GD_DB_SHADOW=1
    npx --no-install prisma migrate dev --create-only ;;
  *) exit 2 ;;
esac
