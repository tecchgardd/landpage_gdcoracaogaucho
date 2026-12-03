# Instruções do projeto

Leia `CLAUDE.md` antes de alterar a aplicação. Ele registra a arquitetura atual, os contratos do backend, os fluxos locais, os invariantes de pagamento e os padrões de interface.

Preserve as quatro áreas da plataforma, mantenha comprador e beneficiário separados e não trate o modo `local` como persistência de produção. Alterações que mudarem uma chamada `/api` devem atualizar `docs/CONTRATO_BACKEND.md` e `public/docs/openapi.yaml`.

Antes de concluir uma alteração, execute `npm run typecheck`, `npm run lint` e `npm test`. Não faça migrations destrutivas nem inclua credenciais reais.
