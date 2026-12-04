# Segurança

## Aplicado neste repositório

- **BFF**: o navegador só chama `/api/*` da própria origem; lista fechada de rotas, bloqueio CSRF por origem, limite de corpo/tempo, `x-bff-key` (ver CLAUDE.md §3).
- **Cabeçalhos**: HSTS, nosniff, X-Frame-Options, Referrer-Policy, CSP mínima. `Permissions-Policy` com `camera=()` em todo o site e `camera=(self)` **somente** em `/admin/**` (leitura de QR).
- **Rotas privadas**: `middleware.ts` + `AccountShell` com `returnTo` seguro (`returnPath` rejeita URLs externas).
- **QR Code da matrícula**: `MAT-<uuid aleatório>`; não contém CPF nem dados pessoais. Ingressos: `ING-`/`FIS-<uuid>`.
- **Acesso a registros**: `ownEnrollment`/`ownOrder` exigem a conta dona; matrícula de terceiro só após convite com CPF correspondente; o comprador não assina pelo participante.
- **Autorização de equipe** por capacidade (`requireStaff`) e por vínculo de turma para professor (`requireGroup`), aplicada nas operações — não só na visibilidade do menu.
- **Idempotência**: pedido por `requestKey`; emissão de matrícula por (pedido, CPF); confirmação de quitação repetida é ignorada; mensagens por chave única.
- **Senhas** (modo local): PBKDF2-SHA256, 210 mil iterações, sal por conta; bloqueio temporário após 5 falhas.
- **Termo**: hash SHA-256 do texto assinado e versão imutável.

## Limites do modo local (não usar em produção)

O modo local guarda tudo no `localStorage` do navegador e as credenciais de demonstração são públicas. Ele **não é seguro** e existe só para homologação de fluxos. Com `NEXT_PUBLIC_DATA_MODE=api`, o painel de demonstração fica indisponível.

## Obrigações do backend

Autenticação e sessão de staff no servidor; autorização por recurso/ação/turma; validação do token do webhook Asaas e idempotência por `PaymentWebhookEvent`; transações nas operações críticas (entrega, baixa, quitação, emissão de matrícula); rate limiting em login, recuperação, resgate de código e convite; logs sem CPF/e-mail; documentos privados (ficha, termo, certificado) servidos com autorização e URLs assinadas; retenção e exclusão de dados conforme LGPD; trilha de auditoria financeira imutável.
