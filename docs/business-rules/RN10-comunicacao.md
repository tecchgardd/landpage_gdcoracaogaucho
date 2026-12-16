# RN10 — Comunicação

> Desde a TASK 03, as automações, os disparos, o atendimento e os botões contextuais estão em [RN12](RN12-automacoes.md), [RN13](RN13-disparos.md), [RN14](RN14-atendimento.md) e [RN15](RN15-comunicacao-contextual.md).

## Mensagens automáticas

Fila em `local/whatsappQueue.ts`, envio pela Evolution API em `server/whatsapp.ts`. Os gatilhos ligados ao curso:

| Gatilho | Modelo | Situação |
|---|---|---|
| Inscrição reservada e confirmada | `inscricao-reservada`, e-mails de inscrição | já existia |
| Ingressos entregues, com o prazo | `cota-entregue` (sai em `ingressos/entregar`) | o texto já existia; o gatilho passou a ser a entrega individual |
| Lembretes do prazo (3 e 1 dias, no dia, vencido) | `cota-prazo:` | já existia; o prazo agora é automático |
| Bloqueio por ingressos não recebidos | `aluno-bloqueado` (`entrega:<aula>`) | **novo** |
| Lembretes do termo (aulas 1 a 4) | `termo-lembrete-aula` | já existia |
| Reativação | `aluno-reativado` | já existia |

## Envio manual

- **Como:** botões WhatsApp/e-mail com o modelo editável (Configurações › Modelos de mensagem).
- **Histórico e reprocessamento:** histórico em Mensagens automáticas; reenvio de e-mail em `mensagens/reenviar-email`.
- **Testes:** testes automatizados não enviam mensagens reais (o schema `teste` desliga o envio).

Envio em lote com prévia a partir das ocorrências **não** foi implementado nesta entrega.
