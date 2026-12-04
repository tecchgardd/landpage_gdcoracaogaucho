# Plano de testes

## Automatizados (`npm test`)

| Arquivo | Tipo | Cobre |
|---|---|---|
| `tests/payment-contract.test.mjs` | estático (regex no código) | checkout canônico sem valores do cliente, pedido salvo antes do redirect, polling limitado, cancelado não altera pedido |
| `tests/local-flows.test.mjs` | integração das regras locais (TS transpilado) | login de staff e expiração; pedido com 2 pessoas → 2 matrículas únicas; confirmação duplicada não duplica; presença única; entrega exige termo, sem repetição, até a quantidade; quitação parcial concorrente; venda avulsa/check-in único/estorno; convite de terceiro; **dashboard** (pendente → pago → primeira aula, QR sem CPF, número, termo em 3 estados, caminhada); **professor fora da turma bloqueado, entrega antes da 4ª aula bloqueada, cancelamento justificado**; **reconciliação idempotente**; **régua suspende cobrança sem saldo, quitação integral única, baixa só da cobrança, confirmação duplicada** |

Resultado em 03/12/2026: 13/13 aprovados. `npm run typecheck`, `npm run lint` e `npm run build` sem erros.

## Critérios de aceite × evidência

| Critério | Evidência |
|---|---|
| Compra de ingresso sem ser aluno; múltiplos; portadores | teste "venda avulsa" |
| Inscrição própria e de terceiros; matrículas individuais | testes "pedido com duas pessoas", "matrícula de terceiro" |
| Webhook/confirmação duplicada não duplica | `settleOrder` repetido; `updateQuotaRequest` PAGA repetido; reconciliação 2× |
| Dashboard mostra curso, primeira aula, ficha/QR, termo | teste "Minha Conta…" + capturas desktop/mobile |
| Presença, duplicidade, 3 faltas | testes de fluxo (`faltas:<id>:3` único) |
| Sem termo / antes da etapa, entrega bloqueada | testes "pedido com duas pessoas", "professor só atua…" |
| Baixa manual, quitação, cobrança, baixa automática | teste "régua…" |
| Lembretes respeitam saldo | teste "régua…" |
| Professor não acessa turma alheia; usuário não acessa matrícula de terceiro | testes "professor só atua…", `ownEnrollment` |
| Persistência após recarregar | estado em `localStorage`, relido por `useLocalData` |

## Manual (roteiro)

Ver [FLUXOS_LOCAIS.md](FLUXOS_LOCAIS.md) § Teste de ponta a ponta. Verificar em 390 px e 1280 px: dashboard, ficha (Baixar PDF), termo (rolagem habilita assinatura), Ingressos e acertos, `/admin/frequencia` (câmera em celular Android/Chrome), `/admin/entrega-ingressos`.

## Lacunas

Não há testes E2E automatizados no repositório (Playwright não é dependência). Coquetel e formatura foram verificados por regra, não por teste dedicado. Integrações Asaas/WhatsApp não são testáveis aqui.
