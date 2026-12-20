# Decisões

## Tomadas nesta etapa (03/12/2026)

| # | Decisão | Justificativa |
|---|---|---|
| D1 | Regras novas implementadas no modo local como especificação executável | O backend não está neste workspace; o modo local já era a camada de regras do frontend e é testável com `node --test`. |
| D2 | Regras de liberação centralizadas em `journey.ts` (funções puras) | Atende "regras centralizadas, não espalhadas por componentes"; dashboard, central da matrícula e admin consomem as mesmas funções. |
| D3 | ~~Removida a emissão automática de cota ao encerrar a 4ª aula; entrega passa a ser confirmada pelo professor (`deliverTickets`)~~ **Superada em 20/12/2026:** a entrega automática voltou (`reconcileQuotas`/`quotaReady` em `workflow.ts`) e convive com a entrega manual do financeiro e do professor. Ver pendência P5. | Requisito: "não liberar ingressos automaticamente; a entrega depende da confirmação do professor". |
| D4 | ~~Etapa de entrega = aula de referência **aberta ou encerrada**~~ **Superada em 20/12/2026:** a entrega automática exige a aula `quotaLesson` **encerrada** e o mínimo de presenças (`minimumAttendances`); `deliveryRequiresAttendance` não existe mais. A entrega pelo professor aceita qualquer aula aberta ou encerrada. Ver P2 e P3. | A entrega acontece durante a 4ª aula. Presença individual é opcional (`deliveryRequiresAttendance`). |
| D5 | Ingressos físicos nascem em lote com estado `ESTOQUE` e consomem a capacidade do evento | Estoque único com a loja; impede atribuição de ingressos inexistentes. |
| D6 | ~~Quitação integral com uma solicitação ativa por matrícula; ingressos reservados à cobrança~~ **Superada em 20/12/2026:** o aluno escolhe os ingressos em aberto e pode ter mais de uma solicitação ao mesmo tempo, cada uma com ingressos distintos, reservados por 24 horas. A aprovação não gera cobrança no Asaas. | Evita cobranças simultâneas e conflito com baixa manual. A seleção parcial (`requestQuota`) foi mantida no serviço, não na interface. |
| D7 | ~~Professor ligado à turma pelo e-mail de acesso (`details.professorEmail`)~~ **Superada em 20/12/2026:** as turmas do usuário da equipe ficam em `StaffUser.groupIds` (Configurações › Usuários); vazio = todas. | Autorização por vínculo. Turmas sem professor atribuído ficam só para administração. |
| D8 | Mensagens têm `kind`; as financeiras são suspensas sem saldo; a situação é reavaliada no envio | Regras de envio do documento. Textos re-renderizados no envio com dados atuais. |
| D9 | Câmera liberada só em `/admin/**` | Mantém `camera=()` no restante do site. |
| D10 | Ficha, termo e lote em PDF via impressão do navegador (`window.print`) | Sem dependência nova; PDF no servidor fica para o backend. |
| D11 | Dashboard em modo API carrega cada módulo separadamente e nunca mostra "conta vazia" se alguma consulta falhou | Requisito "nunca apresentar uma conta como vazia porque uma consulta falhou". |
| D12 | Inscrições de terceiros aparecem para o comprador apenas como lista (nome e status do vínculo) | Separação comprador × participante. |
| D13 | Campos novos de turma/ingresso/termo são opcionais | Compatibilidade com dados já gravados no navegador (chave `cg-fluxos-funcionais-v1`); sem migração destrutiva. |

## Respostas do dono do produto: Curso › Ingressos (20/12/2026)

| # | Decisão | Origem | Situação |
|---|---|---|---|
| D14 | O professor é o administrador da plataforma e dá baixa pelo perfil Admin/financeiro. O perfil "Professor" continua só com a chamada (`frequencia`). | P1 | Confirmada; sem mudança de código. |
| D15 | A aula de entrega libera quando está **aberta** ou encerrada. A 4ª aula da turma continua sendo a referência; quatro presenças do aluno com a 4ª aula agendada não liberam. | P3 | Confirmada e implementada em 20/12/2026. |
| D16 | Entrega inicial de 10 ingressos e meta de 7 vendas por aluno. | P4 | Confirmada (padrão atual). |
| D17 | A entrega automática fica mantida. | P5 | Confirmada (padrão atual). |
| D18 | O pedido do aluno, de baixa ou de mais ingressos, vira ocorrência e fica aberto até a equipe responder. A solicitação de baixa não expira mais: os ingressos ficam reservados até a resposta. Pedido de mais ingressos: comando do aluno `cotas/pedir-adicionais` (1 a 30, um pedido aberto por matrícula) e resposta da equipe `cotas/responder-pedido-adicionais` (aceitar entrega os adicionais; recusar exige motivo; o aluno recebe aviso). | P6, P7 | Confirmada e implementada em 20/12/2026. |
| D19 | Aluno desistente ou desligado não tem direito a cortesia. | P8 | Confirmada e implementada em 20/12/2026. |
| D20 | Quem colhe a assinatura do recibo é o professor, que é o administrador (perfil com `financeiro`). | P9 | Confirmada; sem mudança de código. |

## Pendentes de decisão do dono do produto: Curso › Ingressos (20/12/2026)

Continuam em aberto: **P2, P10, P11 e P12**. As demais foram respondidas (ver D14–D20).

Referência do produto: liberação após a 4ª aula da turma, 7 ingressos por aluno como meta, baixa pelo professor, ingressos do aluno separados das vendas avulsas. Até a decisão, vale o comportamento atual.

| # | Tema | Comportamento atual | Opções |
|---|---|---|---|
| P1 | **Decidida, ver D14–D20.** Baixa pelo professor | Só quem tem `financeiro` dá baixa manual ou confirma solicitação (`settleQuotaManually`, `updateQuotaRequest`). O perfil Professor tem só `frequencia`. | (a) manter só no financeiro; (b) dar `financeiro` a professores específicos; (c) nova permissão de baixa limitada às turmas do professor (`groupIds`), com comprovante obrigatório. |
| P2 | Professor entregar antes da aula configurada | `pendencias/entregar-ingressos` aceita qualquer aula aberta ou encerrada, inclusive a 1ª. | (a) manter livre; (b) exigir aula ≥ `quotaLesson`; (c) permitir antes com motivo registrado na auditoria. |
| P3 | **Decidida, ver D14–D20.** Aula 4 aberta ou encerrada | Entrega automática: aula encerrada. Professor: aberta ou encerrada. | (a) automática na abertura da aula; (b) manter no encerramento; (c) só manual na aula, sem automática. |
| P4 | **Decidida, ver D14–D20.** Entrega inicial 10 × meta 7 | `initialTickets` padrão 10 e `quotaSize` padrão 7, configuráveis no combinado da turma. A arte da ficha fala em 7 ingressos. | (a) manter 10/7; (b) entregar 7; (c) definir por turma sem padrão. |
| P5 | **Decidida, ver D14–D20.** Entrega automática mantida | Ativa quando há baile publicado, vagas, `initialTickets` e `quotaSize` maiores que zero. Desliga com zero em um deles. | (a) manter; (b) desligar por padrão e deixar só a entrega manual; (c) automática só gera aviso à equipe. |
| P6 | **Decidida, ver D14–D20.** Solicitação NOVA → PAGA direta | A confirmação exige passar por "Aprovar" (`LINK_ENVIADO`, tela "Aguardando confirmação"). | (a) manter duas etapas; (b) permitir confirmar direto de NOVA/EM_ANALISE com comprovante. |
| P7 | **Decidida, ver D14–D20.** Prorrogar a solicitação após aprovação | Toda solicitação aberta, inclusive aprovada, expira em 24 h e devolve os ingressos para "em aberto". | (a) manter; (b) aprovação suspende a expiração; (c) botão "Prorrogar" com novo prazo e auditoria. |
| P8 | **Decidida, ver D14–D20.** Transferência, desistência e benefício | Desistente/transferido não recebe novas entregas, mas pode ter baixa dos ingressos já entregues. O benefício (`benefitEligible`) olha só matrícula ATIVA e vendas pagas, não a situação. | (a) manter; (b) desistente perde benefício pendente; (c) transferência leva saldo e vendas para a nova turma. |
| P9 | **Decidida, ver D14–D20.** Quem colhe a assinatura do recibo | `cotas/assinar-recebimento` exige `financeiro`. | (a) manter; (b) liberar ao professor da turma (`frequencia` + `groupIds`) na entrega em aula. |
| P10 | Turmas encerradas com saldo | O seletor de Curso › Ingressos mostra só turmas não arquivadas e não ENCERRADO (`isCurrent`); o painel lista só matrículas ATIVA. Saldo de turma encerrada ou matrícula cancelada some da tela. | (a) incluir turmas encerradas com saldo no seletor; (b) filtro "com saldo pendente"; (c) tratar só por Relatórios. |
| P11 | PDF do ingresso com o nome do aluno | Ingresso da turma sem portador sai no PDF com o nome do aluno (`ticketValues(..., holder || participante)`), e esse PDF vai para quem comprou dele. | (a) sem nome quando não há portador; (b) exigir portador antes de liberar o PDF; (c) manter. |
| P12 | Retenção das assinaturas do recibo | Assinaturas em base64 no JSON da matrícula (`ticketReceipts`), sem prazo de retenção e fora do armazenamento privado usado pelos termos. | (a) mover para armazenamento privado com SHA-256; (b) definir retenção (ex.: até o fim do exercício fiscal seguinte ao baile); (c) manter. Requer validação jurídica. |

## Divergências registradas

- Documento pedia que o dashboard atual mostrasse "Meus pedidos/Meus dados/Conhecer a loja"; o código deste repositório exibia uma grade fixa de 6 atalhos. A tela descrita provavelmente é de outra versão publicada. Em ambos os casos a causa é a mesma: o dashboard não consultava aquisições (ver CHANGELOG).
- `FLUXOS_LOCAIS.md` descrevia cota automática após a 4ª aula — atualizado para a entrega pelo professor. Em 20/12/2026 a entrega automática voltou (D3 superada); confira `FLUXOS_LOCAIS.md` antes de usá-lo como referência de Ingressos.
- O documento menciona Prisma/migrations/webhooks neste projeto; eles pertencem ao backend.

## Pendentes de aprovação do cliente (estruturas já configuráveis)

| Item | Onde configurar | Padrão atual (demonstração) |
|---|---|---|
| Ingressos por aluno | Turma › Ingressos por matrícula | 7 |
| Valor do ingresso | Evento › Preço | R$ 30 (fictício) |
| Quantidade mínima comprometida, cortesias | — | não definidos |
| Critério de faltas | Turma › Avisar após quantas faltas | 3 |
| Momento do termo | Turma › Liberar termo após a aula | 1 |
| Critério da 4ª aula / presença na entrega | Turma › Entrega a partir da aula / Exigir presença | 4 / não |
| Horários das automações | `scheduleReminders` | 09h (12h no prazo final) |
| Desistência, consequências contratuais | Texto do termo + ocorrências | a definir com jurídico |
| Coquetel e formatura (data/local) | Turma › Coquetel; Evento vinculado | a confirmar |
| Critérios de certificado | Turma › Presenças mínimas para certificado | 0 |
| Limite de dispositivos | Curso online `maxDevices` | 2 |
| Entrada no baile com ingresso físico não liquidado | `checkIn` exige `PAGO` | bloqueado — validar |
| Códigos impressos curtos/código de barras | `generateLot` | QR + código longo |
