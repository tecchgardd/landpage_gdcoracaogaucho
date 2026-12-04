# Automações e régua de comunicação

Implementação local: `src/app/_shared/services/local/workflow.ts` (`notify`, `scheduleReminders`, `processNotices`, `saveTemplate`) e `messages.ts` (modelos). Painel: `/admin/automacoes`.

## Modelo

- **Evento → notificação**: operações de negócio chamam `notify(data, modelo, matrícula, { key })`. A `key` é única e torna o enfileiramento idempotente (o mesmo evento nunca gera duas mensagens).
- **Agendamento**: ao confirmar a matrícula, `scheduleReminders` agenda as mensagens das aulas às 09h de Brasília (`America/Sao_Paulo`) do dia de referência (D-1, D0 ou D+1). A chave inclui `scheduleVersion`; ao alterar o calendário (`saveGroup`), as agendadas são canceladas e reagendadas.
- **Envio**: `processNotices` pega as mensagens vencidas e, antes de "enviar", reavalia a situação:
  - matrícula cancelada → suspensa;
  - modelo financeiro sem saldo em aberto → suspensa ("Sem saldo em aberto.");
  - pedido de termo já assinado → suspensa.
  Os textos são re-renderizados com os dados atuais (saldo, quantidade pendente). Suspensões guardam `skipReason`.

## Gatilhos

| Momento | Modelo | Gatilho |
|---|---|---|
| Inscrição confirmada | `boas-vindas` | pagamento confirmado |
| Véspera / dia da 1ª aula | `vespera-aula-1`, `dia-aula-1` | agendado |
| Após 1ª aula | `pos-aula-1` | encerramento da aula 1 |
| Aulas 2, 3, 5, 6 | `aula-2`, `aula-3`, `aula-5`, `aula-6` | agendado D0 |
| Termo pendente | `termo-pendente` | agendado D-2 da aula de entrega; suspenso se assinado |
| Véspera da aula de entrega | `aula-4` | agendado D-1 |
| Entrega confirmada | `entrega-confirmada` | `deliverTickets` |
| Aulas 7, 8 (financeiro) | `aula-7-financeiro`, `aula-8-financeiro` | agendado; suspenso sem saldo |
| Aula 9 | `aula-9-prazo` | agendado; suspenso sem saldo |
| Véspera da 10ª | `vespera-aula-10-coquetel` | agendado D-1 |
| 10ª aula | `aula-10-celebracao` (09h), `aula-10-prazo` (12h, financeiro) | agendado |
| Após coquetel | `pos-coquetel` | agendado D+1 |
| 3ª falta | `terceira-falta` | encerramento/correção que atinge `absenceAlert` |
| Quitação solicitada / aprovada / confirmada | `quitacao-solicitada`, `quitacao-aprovada`, `quitacao-confirmada` | fluxo de quitação |
| Véspera / dia da formatura | `vespera-formatura`, `dia-formatura` | data do evento vinculado à turma |

As posições 7–10 são relativas ao fim do calendário (`total-3` … `total`), para turmas com outro número de aulas.

## Pendências para produção (backend)

- Provedor de WhatsApp (API oficial/BSP), templates aprovados pelo provedor, opt-in e janela de 24h.
- Scheduler no servidor (cron/fila) com retentativas exponenciais, registro de falhas e limite por provedor.
- Reutilizar link de cobrança ativo nos lembretes; reagendar quando a data do evento de formatura mudar (hoje só a mudança de calendário da turma reagenda).
- Cancelar lembretes ligados a uma aula cancelada (hoje a aula cancelada não reagenda a régua).
- Nenhum disparo real foi feito nesta homologação.
