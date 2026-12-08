# Instruções do projeto

Leia `CLAUDE.md` antes de alterar a aplicação. Ele registra a arquitetura atual, os contratos do backend, os fluxos locais, os invariantes de pagamento e os padrões de interface.

Preserve as quatro áreas da plataforma, mantenha comprador e beneficiário separados e não trate o modo `local` como persistência de produção. Alterações que mudarem uma chamada `/api` devem atualizar `docs/CONTRATO_BACKEND.md` e `public/docs/openapi.yaml`.

Antes de concluir uma alteração, execute `npm run typecheck`, `npm run lint` e `npm test`. Não faça migrations destrutivas nem inclua credenciais reais.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
