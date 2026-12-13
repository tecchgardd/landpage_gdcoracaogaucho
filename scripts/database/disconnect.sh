#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
lock_project
if has_tunnel; then stop_forward; echo 'Túnel do projeto encerrado.'
else echo 'Nenhum túnel ativo deste projeto.'; fi
