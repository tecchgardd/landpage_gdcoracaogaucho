# Plano de testes

## Automatizados (`npm test`)

| Arquivo | Tipo | Cobre |
|---|---|---|
| `tests/quota-backend.test.mjs` | integração das regras locais | prazo padrão das entregas, desfazer com `expectedCodes` e novo aviso, aviso sem a central, professor restrito às turmas, auditoria de falta de vagas e da solicitação, telefone do aviso |
| `tests/payment-contract.test.mjs` | estático (regex no código) | checkout canônico sem valores do cliente, pedido salvo antes do redirect, polling limitado, cancelado não altera pedido |
| `tests/local-flows.test.mjs` | integração das regras locais (TS transpilado) | login de staff e expiração; pedido com 2 pessoas → 2 matrículas únicas; confirmação duplicada não duplica; presença única; entrega sem repetição e na quantidade do combinado (o termo pendente não bloqueia); quitação parcial concorrente; venda avulsa/check-in único/estorno; convite de terceiro; **dashboard** (pendente → pago → primeira aula, QR sem CPF, número, termo em 3 estados, caminhada); **professor fora da turma bloqueado, entrega antes da 4ª aula bloqueada, cancelamento justificado**; **reconciliação idempotente**; **régua suspende cobrança sem saldo, quitação integral única, baixa só da cobrança, confirmação duplicada** |

Resultado em 03/12/2026: 13/13 aprovados. `npm run typecheck`, `npm run lint` e `npm run build` sem erros.

## Critérios de aceite × evidência

| Critério | Evidência |
|---|---|
| Compra de ingresso sem ser aluno; múltiplos; portadores | teste "venda avulsa" |
| Inscrição própria e de terceiros; matrículas individuais | testes "pedido com duas pessoas", "matrícula de terceiro" |
| Webhook/confirmação duplicada não duplica | `settleOrder` repetido; `updateQuotaRequest` PAGA repetido; reconciliação 2× |
| Dashboard mostra curso, primeira aula, ficha/QR, termo | teste "Minha Conta…" + capturas desktop/mobile |
| Presença, duplicidade, 3 faltas | testes de fluxo (`faltas:<id>:3` único) |
| Termo pendente não bloqueia a entrega de ingressos (vira pendência e lembretes); antes da aula configurada não há entrega automática | `tests/quota-operations.test.mjs` "entrega automática usa a aula da turma…" |
| Baixa manual, quitação, cobrança, baixa automática | teste "régua…" |
| Lembretes respeitam saldo | teste "régua…" |
| Professor não acessa turma alheia; usuário não acessa matrícula de terceiro | testes "professor só atua…", `ownEnrollment` |
| Persistência após recarregar | estado em `localStorage`, relido por `useLocalData` |

## Curso › Ingressos: critérios de aceite (20/12/2026)

✔ = já coberto em `tests/`; ✘ = sem teste automatizado (lacuna).

| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| 1 | Turma com aula de liberação 4 e mínimo de 2 presenças | Encerra a 4ª aula; aluno com 2 presenças e termo pendente | Recebe os ingressos uma vez; o termo continua pendente | ✔ `quota-operations` "entrega automática usa a aula da turma…" |
| 2 | 4ª aula da turma ABERTA (decisão D15) e mínimo de presenças atingido | Abre a aula ou registra presença | A entrega automática acontece uma vez | ✔ `quota-operations` "entrega automática libera com a aula da turma aberta…"; `quota-backend` "abrir a aula da entrega libera…" |
| 3 | Aluno com 4 presenças e a 4ª aula da turma AGENDADA | Reconciliação | Nada é emitido (4ª aula da turma ≠ 4 presenças) | ✔ `quota-operations` "entrega automática libera com a aula da turma aberta…" |
| 4 | Aluno desistente ou transferido | Financeiro tenta entregar ou adicionar | 409; baixa dos já entregues continua possível | ✔ `quota-operations` "desistência e transferência…" |
| 5 | Duplo clique em "Entregar" (com `expectedNewIds`) | Segundo envio | 409, nada é emitido de novo | ✔ `quota-operations` "confere o estado anterior…" |
| 6 | Professor só com `frequencia` | Tenta `cotas/baixa-manual` | 403; ingressos inalterados | ✔ `quota-operations` "baixa exige financeiro…" |
| 7 | Professor com `groupIds=[A]` | Entrega ingressos a aluno da turma B | 403 | ✔ parcial: `quota-backend` "professor só opera as aulas e as entregas das suas turmas" (403 em `aulas/*`); recorte do estado por turma em `quota-privacy` |
| 8 | Comprador sem vínculo com a matrícula da par | Pede baixa por ela | 404; saldo igual | ✔ `quota-operations` / `quota-privacy` "comprador mantém o avulso…" |
| 9 | Solicitação de baixa aberta (D18) | Passam 24 h | Continua aberta, sem expirar, e os ingressos seguem reservados (detalhado no critério 20) | ✔ `quota-operations` "solicitação aberta há mais de 24 h continua reservada…" |
| 10 | Solicitação aprovada | Confirma PAGA duas vezes | Baixa e pagamento contados uma vez | ✔ `quota-operations` "baixa exige… sem repetir" |
| 11 | Dois alunos com o mesmo número de papel no lote | Envia a entrega | Recusada antes de emitir | ✔ `ingressos-numeracao` "entrega de cotas em papel…" |
| 12 | Aluno suspenso | Abre a tela de ingressos da Minha Conta | Botão de solicitar desabilitado com o motivo (servidor já recusa com `ALUNO_BLOQUEADO`) | ✘ (só a recusa no servidor) |
| 13 | `studentTicketsEnabled` desligado | Entrega automática | O aviso não manda "consultar na central" (`cota-disponivel-aula`) | ✔ `quota-backend` "aviso da entrega não manda consultar a central…" |
| 14 | Baile esgotado | Encerra a 4ª aula | A auditoria registra uma única vez "Entrega automática aguardando vagas" | ✔ `quota-backend` "entrega automática sem vagas registra uma única auditoria…" |
| 15 | Visitante ou conta sem vínculo | Consulta o estado | Ingressos de terceiros só com campos de ocupação | ✔ `quota-privacy` "visitantes e terceiros…" |
| 16 | Aluno com matrícula ativa e ingressos entregues | Pede 5 ingressos a mais (`cotas/pedir-adicionais`) | Abre um pedido e uma ocorrência para a equipe; nada é emitido ainda | ✔ `quota-backend` "pedido de mais ingressos vira ocorrência…" e "pedido de mais ingressos exige entrega feita…" |
| 17 | Pedido de mais ingressos já aberto | O aluno pede de novo, ou pede 0 ou 31 | 409 no segundo pedido; 400 fora de 1 a 30 | ✔ `quota-backend` "pedido de mais ingressos vira ocorrência…" e "pedido de mais ingressos exige entrega feita…" |
| 18 | Pedido de 5 adicionais aberto | A equipe aceita (`cotas/responder-pedido-adicionais`) | 5 ingressos EXTRA em aberto são entregues, o pedido e a ocorrência fecham e o aluno recebe aviso | ✔ `quota-backend` "pedido de mais ingressos vira ocorrência…" e "pedido de mais ingressos exige entrega feita…" |
| 19 | Pedido de adicionais aberto | A equipe recusa sem motivo; depois recusa com motivo; depois responde de novo | Sem motivo: 400; com motivo: nada é emitido, o pedido fecha e o aluno recebe aviso; resposta repetida: 409 | ✔ `quota-backend` "pedido de mais ingressos vira ocorrência…" e "pedido de mais ingressos exige entrega feita…" |
| 20 | Solicitação de baixa aberta há mais de 24 h | A equipe consulta e depois confirma com comprovante | A solicitação continua aberta e os ingressos seguem reservados; a confirmação baixa só esses ingressos e fecha a ocorrência | ✔ `quota-operations` "solicitação aberta há mais de 24 h continua reservada até a confirmação, que fecha a ocorrência" |
| 21 | Aluno desistente ou desligado que atingiu a meta de cortesia | A equipe decide o benefício como cortesia | Recusado com 409; o benefício pendente fica inelegível e nenhum ingresso de cortesia é emitido | ✔ `quota-operations` "desistente ou desligado não tem direito a cortesia…" |

## Manual (roteiro)

Ver [FLUXOS_LOCAIS.md](FLUXOS_LOCAIS.md) § Teste de ponta a ponta. Verificar em 390 px e 1280 px: dashboard, ficha (Baixar PDF), termo (rolagem habilita assinatura), Ingressos e acertos, `/admin/frequencia` (câmera em celular Android/Chrome), `/admin/entrega-ingressos`.

## Lacunas

Não há testes E2E automatizados no repositório (Playwright não é dependência). Coquetel e formatura foram verificados por regra, não por teste dedicado. Integrações Asaas/WhatsApp não são testáveis aqui. Ingressos: o critério 12 acima ainda não tem teste automatizado de tela, e o 7 tem cobertura parcial. O WhatsApp dos avisos de pedido de ingressos não existe (só Minha Conta).

## Revisão objetiva da tela em 20/12/2026

Execução em Node 24.24.0, com dados fictícios no modo local.

- `npm run typecheck` passou.
- `npm run lint` terminou sem erros, com 48 avisos no projeto.
- `npm test` terminou com 208 aprovações, nenhuma falha e um teste ignorado por depender de uma data já passada.
- A suíte de numeração e operações de ingressos foi repetida após acrescentar a recusa de uma lista desatualizada ao desfazer a entrega. Os 20 testes passaram.
- No navegador Chromium, a tela e os diálogos foram conferidos em 1440 px e 360 px. A página e os diálogos não ultrapassaram a largura disponível.

As imagens de referência estão em `docs/ingressos-validacao/`. A execução local não certifica persistência em PostgreSQL, integrações Asaas/Evolution/SMTP, impressão física ou câmera.
