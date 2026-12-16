# Eventos de domínio

`local/domainEvents.ts` é um hub mínimo, sem imports de outros módulos: `emitDomainEvent(data, evento, assunto, contexto)` chama os ouvintes registrados com `onDomainEvent`. O único ouvinte é `fireEvent` (`local/automations.ts`), registrado quando `registry.ts` importa as automações.

O evento roda **dentro da mesma gravação** da operação que o causou: o aviso gerado fica salvo na mesma transação. Se a operação falha, nada é criado.

## Onde cada evento é emitido

| Evento | Arquivo | Momento |
|---|---|---|
| `cliente.cadastrado` | `welcome.ts` | boas-vindas do cadastro |
| `inscricao.reservada` | `welcome.ts` | reserva com cobrança |
| `inscricao.confirmada` | `commerce.ts` | depois de `queueEnrollmentConfirmed` |
| `inscricao.cancelada` | `commerce.ts` | `refundOrder` |
| `inscricao.bloqueada` / `inscricao.desbloqueada` | `welcome.ts` | bloqueio e reativação |
| `aula.encerrada` | `workflow.ts` | encerrar a aula, por inscrição ativa |
| `curso.concluido` | `workflow.ts` | todas as aulas encerradas |
| `ingressos.recebidos` | `courseRules.ts` | `deliverTickets` (recibo assinado) |
| `ingressos.nao_recebidos` | `workflow.ts` | aula da entrega encerrada sem recebimento |
| `baixa.aprovada` / `compromisso.concluido` | `workflow.ts` | baixa manual ou solicitação paga (concluído só quando atinge o compromisso) |
| `beneficio.concedido` | `course.ts` | benefício não recusado |
| `excecao.concedida` | `courseRules.ts` | autorização excepcional |
| `termo.assinado` | `termNotices.ts` | `queueTermConfirmation` |
| `ocorrencia.aberta` | `workflow.ts` | ocorrência registrada |
| `pedido.confirmado` / `pedido.pronto` | `commerce.ts`, `welcome.ts` | pedido pago com itens fora da inscrição; produtos separados |

Os eventos de agenda (`aula.proxima`, `acerto.prazo_*`, `termo.pendente`, `evento.proximo`) não são emitidos: `sweepAutomations` confere as âncoras a cada 10 min.

## Idempotência

A chave do aviso (`auto:<automação>:<assunto>:<âncora>`) impede duplicar o mesmo evento para a mesma pessoa; `createCommNotice` ignora chave repetida.
