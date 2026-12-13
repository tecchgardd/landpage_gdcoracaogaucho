#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
# Escopo apenas do processo local. Preserva os valores do deploy e os segredos no arquivo.
export NEXT_PUBLIC_SITE_URL='' NEXT_PUBLIC_STORE_URL='' NEXT_PUBLIC_ADMIN_URL=''
export SITE_URL=http://localhost:3000 BETTER_AUTH_URL=http://localhost:3000 AUTH_COOKIE_DOMAIN=''
export TRUSTED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3100
export SMTP_USER='' SMTP_APP_PASSWORD='' EMAIL_ENVIO=false INSTAGRAM_ACCESS_TOKEN='' INSTAGRAM_APP_SECRET='' INSTAGRAM_VERIFY_TOKEN=''
export ASAAS_API_KEY='' ASAAS_WEBHOOK_TOKEN='' ADMIN_EMAIL="${DEV_ADMIN_EMAIL:-}" ADMIN_PASSWORD="${DEV_ADMIN_PASSWORD:-}"
export R2_ACCESS_KEY_ID='' R2_SECRET_ACCESS_KEY='' R2_ENDPOINT=''
export DB_SEED_DEMO=false
export NEXT_PUBLIC_DATA_MODE=$(node --env-file-if-exists=.env.local -p "process.env.NEXT_PUBLIC_DATA_MODE || 'server'")
if [[ ${NEXT_PUBLIC_DATA_MODE:-server} == server ]]; then
  node --env-file-if-exists=.env.local scripts/database/verify.mjs
fi
exec next dev --hostname 127.0.0.1 "$@"
