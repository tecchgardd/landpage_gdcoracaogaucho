# Decisões

## Tomadas nesta etapa (03/12/2026)

| # | Decisão | Justificativa |
|---|---|---|
| D1 | Regras novas implementadas no modo local como especificação executável | O backend não está neste workspace; o modo local já era a camada de regras do frontend e é testável com `node --test`. |
| D2 | Regras de liberação centralizadas em `journey.ts` (funções puras) | Atende "regras centralizadas, não espalhadas por componentes"; dashboard, central da matrícula e admin consomem as mesmas funções. |
| D3 | Removida a emissão automática de cota ao encerrar a 4ª aula; entrega passa a ser confirmada pelo professor (`deliverTickets`) | Requisito: "não liberar ingressos automaticamente; a entrega depende da confirmação do professor". |
| D4 | Etapa de entrega = aula de referência **aberta ou encerrada** | A entrega acontece durante a 4ª aula. Presença individual é opcional (`deliveryRequiresAttendance`). |
| D5 | Ingressos físicos nascem em lote com estado `ESTOQUE` e consomem a capacidade do evento | Estoque único com a loja; impede atribuição de ingressos inexistentes. |
| D6 | Quitação integral com uma solicitação ativa por matrícula; ingressos reservados à cobrança | Evita cobranças simultâneas e conflito com baixa manual. A seleção parcial (`requestQuota`) foi mantida no serviço, não na interface. |
| D7 | Professor ligado à turma pelo e-mail de acesso (`details.professorEmail`) | Autorização por vínculo. Turmas sem professor atribuído ficam só para administração. |
| D8 | Mensagens têm `kind`; as financeiras são suspensas sem saldo; a situação é reavaliada no envio | Regras de envio do documento. Textos re-renderizados no envio com dados atuais. |
| D9 | Câmera liberada só em `/admin/**` | Mantém `camera=()` no restante do site. |
| D10 | Ficha, termo e lote em PDF via impressão do navegador (`window.print`) | Sem dependência nova; PDF no servidor fica para o backend. |
| D11 | Dashboard em modo API carrega cada módulo separadamente e nunca mostra "conta vazia" se alguma consulta falhou | Requisito "nunca apresentar uma conta como vazia porque uma consulta falhou". |
| D12 | Inscrições de terceiros aparecem para o comprador apenas como lista (nome e status do vínculo) | Separação comprador × participante. |
| D13 | Campos novos de turma/ingresso/termo são opcionais | Compatibilidade com dados já gravados no navegador (chave `cg-fluxos-funcionais-v1`); sem migração destrutiva. |

## Divergências registradas

- Documento pedia que o dashboard atual mostrasse "Meus pedidos/Meus dados/Conhecer a loja"; o código deste repositório exibia uma grade fixa de 6 atalhos. A tela descrita provavelmente é de outra versão publicada. Em ambos os casos a causa é a mesma: o dashboard não consultava aquisições (ver CHANGELOG).
- `FLUXOS_LOCAIS.md` descrevia cota automática após a 4ª aula — atualizado para a entrega pelo professor.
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
