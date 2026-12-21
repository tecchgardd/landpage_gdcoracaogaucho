# RN04 — Combinado de ingressos (prioridade)

Código em `local/courseRules.ts` (serviço de domínio central), `local/pendencies.ts` (bloqueio), `local/workflow.ts` (encerramento da aula) e `local/deadlines.ts` (`planQuotaDeadline`). Telas: Curso › Ingressos (`FinancePanel.tsx` › `QuotaGroup`), `TicketDeliveryDialog.tsx`, `TicketAuditDialogs.tsx` e a ficha do aluno (`StudentStatus.tsx`). Testes em `tests/pendencias.test.mjs`, `tests/cursos-regras.test.mjs`, `tests/local-flows.test.mjs`, `tests/term-signing.test.mjs` e `tests/term-acceptance.test.mjs`.

## Causa da auditoria (744 ingressos entregues, nenhum pago)

- `reconcileQuotas` vinculava sozinho `initialTickets` (10) ingressos COTA a todos os alunos com o mínimo de presenças, ao encerrar a aula da entrega. Não havia confirmação de recebimento.
- O botão "Entregar ingressos e prazos" (`cotas/entregar`) e o comando `cotas/gerar-turma` vinculavam em lote, também sem confirmação individual.

## Regra nova

1. **Compromisso e entrega são coisas separadas.** O compromisso nasce na confirmação (`Enrollment.commitment` e `conditions`). A entrega acontece só pela ação individual `ingressos/entregar`.
2. **Nada sai sozinho.** `reconcileQuotas` não emite mais ingressos. `cotas/entregar` e `cotas/gerar-turma` estão fechados no servidor (`server/access.ts`) e o botão em lote saiu da tela.
3. **Entrega com assinatura** (`deliverTickets`):
   - **Permissão:** Alunos, Frequência ou Financeiro, e a turma precisa ser do professor.
   - **Quantidade:** a do combinado aceito, de 1 a 50.
   - **Bloco em papel:** números opcionais.
   - **Presença:** aula opcional; se marcada, registra a presença nessa aula.
   - **Recibo:** o quadro de assinatura (mouse, toque ou caneta) é obrigatório, e o recibo fica em `ticketReceipts`.
   - **Concorrência:** tudo numa gravação só. Não há entrega dupla (409), e duas entregas simultâneas resultam em uma.
4. **Prazo automático:** no dia do baile, às 17h de Brasília (`settlementDeadline`, ou `rules.settlementHour`). Os lembretes saem 3 e 1 dias antes e no dia (`planQuotaDeadline`).
5. **Termo:** com `rules.requireTerm` e `termGates.delivery` (padrão ligado), o termo pendente segura a entrega (409 `TERMO_PENDENTE`). A exceção é uma autorização excepcional `ENTREGA_INGRESSOS` (RN06), que vale uma vez.
6. **Ausência na aula da entrega:** veja o bloqueio em RN08.07.

> **Decisão a confirmar:** em 14/12/2026 (commit `e4b4a82`) a equipe decidiu que o termo pendente **não** segura a entrega. A TASK 02 pede termo ou autorização. Ficou configurável por turma, ligado por padrão. Para voltar ao comportamento de 14/12, desmarque "O termo pendente segura a entrega" no combinado.

## Auditoria e regularização de vínculos antigos

`ticketLinkAudit` (só leitura) lista, por aluno, os ingressos COTA ativos sem recebimento assinado, com:

- a evidência: recibo parcial, aula registrada, bloco em papel, entrega automática do sistema ou entrega em lote;
- a situação financeira e o uso;
- uma recomendação.

`unlinkTickets` (`ingressos/desvincular`, permissão Financeiro):

- desvincula **só os escolhidos**, até 300 por vez, com justificativa de pelo menos 10 letras;
- recusa (409) quem tem ingresso pago, em análise, utilizado ou com recibo;
- cancela os ingressos em aberto com o motivo "Vínculo sem entrega confirmada", **sem apagar códigos nem números**;
- volta `quotaIssued` para falso, cancela os lembretes do prazo e registra "Ingressos desvinculados na auditoria".

**Produção:** rodar só depois do backup, da análise dos registros e da aprovação da administração. Nada foi executado no banco de produção.

## Tela de Ingressos

- **Resumo do combinado:** baile, quantidade e compromisso, aula da entrega, prazo de acerto, regra do termo e benefício, com "Editar combinado" e "Editar turma".
- **Indicadores:** alunos, aguardando entrega, não recebidos, entregues, pagos e sem baixa.
- **Filtro:** "Não recebidos na aula da entrega".
- **Ações da linha:** "Entregar com assinatura" e "Auditar vínculos".
- **Em papel:** para a primeira entrega, os números do bloco vão no próprio diálogo de entrega.

## Não implementado

- Devolução automática.
- Isenção do saldo obrigatório. Ficaram fora da entrega porque precisam de aprovação da regra comercial.

## RN04.09 — Visualização integrada (TASK 02.01)

**Fonte única.** A fonte é `dealSummary(data, enrollment)`, em `local/courseRules.ts`, e o componente único é `TicketDealView.tsx`. Os dois são usados em:

- **Inscrições:**
  - colunas "Ingressos" (situação clicável, recebidos e acertados) e "Compromisso" (acertados/mínimo e situação);
  - a ação "Visualizar combinado".
- **Alunos:**
  - coluna "Ingressos", com uma linha por inscrição ativa quando a pessoa tem mais de uma turma;
  - filtro com as opções:
    - aguardando a aula da entrega;
    - não recebidos;
    - vinculados sem recebimento;
    - recebidos;
    - acerto pendente;
    - acerto parcial;
    - compromisso concluído;
    - prazo vencido.
- **Ficha do aluno:** a aba "Combinado de ingressos".
- **Ingressos:** a situação clicável e a ação "Visualizar combinado". O filtro de situação da tela também passou a usar o combinado.
- **Termos:** `quotaSituation` agora é a situação de entrega do combinado.

**Situações separadas.**

| Tipo | Valores |
|---|---|
| Entrega | aguardando a aula, pode receber, aguarda o termo, não recebidos, vinculados sem recebimento, recebidos |
| Acerto | sem compromisso, aguardando a entrega, pendente, parcial, prazo vencido, concluído |
| Uso | utilizado, ingresso por ingresso |

**Regras.**

- Recebido é só o ingresso com recibo assinado (`ticketReceipts`). Ingresso vinculado ou reservado sem recibo aparece como "vinculados sem recebimento".
- A conclusão é `acertados / compromisso mínimo`, limitada a 100%.
- O saldo mínimo pendente (`faltam × valor unitário`) é diferente dos ingressos sem baixa (todos os ABERTOS).
- Valor unitário, compromisso e previstos vêm das condições gravadas na inscrição. Inscrições anteriores à TASK 02 usam o combinado atual da turma.
- As movimentações vêm da auditoria da inscrição, sem controle paralelo.
- Os valores em R$ aparecem só para quem tem a permissão Alunos ou Financeiro. Professor vê só as quantidades.
- As ações do modal usam os mesmos comandos e validações do módulo de ingressos:
  - entrega com assinatura (`ingressos/entregar`);
  - gerenciar ingressos e assinar recebimento (`QuotaTicketsDialog`, comandos `cotas/*`).

## RN04.10 — Forma de pagamento da baixa e link de pagamento

- A baixa dos ingressos em aberto pede a forma de pagamento: Pix, dinheiro, cartão de débito, cartão de crédito ou transferência. A referência do comprovante passa a ser opcional. A forma fica no ingresso (`paidWith`), na auditoria ("Baixa manual") e no relatório financeiro.
- Com o Asaas configurado, a equipe com Financeiro pode gerar um link de pagamento para os ingressos escolhidos:
  - os ingressos ficam reservados (em análise) numa solicitação de 7 dias, sem dar baixa;
  - a baixa entra só quando o webhook do Asaas confirma a cobrança com o valor certo;
  - se a cobrança for apagada no Asaas, os ingressos voltam a ficar em aberto;
  - o link aparece em "Pedidos de baixa e links de pagamento", com envio por WhatsApp ou e-mail.
- Nas mesas vale a mesma escolha. Na venda, as opções são: só reservar, reservar e gerar o link (exige o CPF) ou já pago com a forma recebida. No caixa, débito e crédito entram como Cartão, com o detalhe guardado na venda.

## RN04.11 — Ingressos de cortesia

- Quando o aluno vende os ingressos do combinado e pega mais, a coordenação pode dar alguns de cortesia. O botão "Cortesia" fica na linha do aluno em Curso › Ingressos e exige a permissão Financeiro.
- Há três formas de lançar:
  - ingressos novos gerados pela plataforma, com QR;
  - números do bloco em papel;
  - isenção de ingressos adicionais que o aluno já tem em aberto.
- O motivo é obrigatório (mínimo de 5 caracteres) e vai para a auditoria.
- O ingresso de cortesia fica pago com valor zero e vale na portaria. Não conta como venda, nem no compromisso, nem no financeiro.
- Os ingressos do compromisso não são isentados um a um. Para isentar o compromisso inteiro, use a cortesia da inscrição (RN03.08).
- Para corrigir um lançamento:
  - o adicional isentado volta para em aberto, com o valor anterior, por "Desfazer", com motivo;
  - ingresso já usado na portaria não volta;
  - a cortesia nova sai por "Cancelar ingressos".
