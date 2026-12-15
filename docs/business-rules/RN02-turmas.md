# RN02 — Turmas

Cadastro em Curso › Cadastro de turmas (`ClassesPanel.tsx`, comando `turmas/salvar`) e combinado de ingressos (`TicketDealPanel.tsx`, comando `turmas/combinado-ingressos`, `local/adminCatalog.ts`).

## Situação atual

| Regra | Situação |
|---|---|
| Dados gerais, calendário (aulas), vagas, valor, flyer, local | implementado |
| Prazo de inscrição pela aula (`rules.signupUntilLesson`) e liberação fora do prazo | implementado |
| Combinado de ingressos: evento, entrega inicial, compromisso, cortesia a cada N pagos, mesas, aula da entrega, hora do acerto, termo | implementado (TASK 02 acrescentou `termGates` e `settlementHour`) |
| Condições aceitas preservadas | implementado: `Enrollment.conditions` é gravado na confirmação (`prepareEnrollment`, `local/courseRules.ts`) |
| Estados Rascunho, Programada, Em andamento, Aulas concluídas, Encerrada, Cancelada | **parcial**: o cadastro usa as etapas existentes (`groupStageStatus`); os seis estados separados não foram criados |
| Publicação no site e inscrições abertas controladas separadamente | **não implementado** nesta entrega |
| Reagendamento de aula atualiza lembretes | **não implementado** nesta entrega |
| Resumo do combinado na tela de Ingressos com atalho para editar | implementado (Curso › Ingressos) |

## Condições aceitas (RN02.06)

Na confirmação da inscrição (pagamento confirmado, baixa da equipe ou cortesia), `prepareEnrollment` grava em `Enrollment.conditions`:

- valor da inscrição;
- versão do termo vigente;
- evento dos ingressos;
- compromisso de venda;
- quantidade da entrega;
- preço do ingresso;
- aula da entrega;
- cortesia a cada N pagos.

Mudar o combinado depois vale só para as novas inscrições. A entrega usa `conditions.delivery` e `conditions.ticketPrice`. Inscrições anteriores à TASK 02 não têm `conditions`: a entrega usa o combinado atual da turma (`conditionsOf`). Nada é reescrito nos registros antigos.

## Combinado de ingressos

| Campo | Onde fica | Padrão |
|---|---|---|
| Aula da entrega | `rules.quotaLesson` | 4 |
| Hora do acerto no dia do baile (Brasília) | `rules.settlementHour` | 17 |
| Termo segura a entrega | `rules.termGates.delivery` | sim |
| Termo segura o crachá | `rules.termGates.badge` | não |
| Presenças mínimas | `rules.minimumAttendances` | só referência; não bloqueia a entrega |

Nenhuma turma é alterada automaticamente para 7 ou 10 ingressos.
