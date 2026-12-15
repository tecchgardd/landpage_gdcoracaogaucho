# Estados e transições

## Entrega dos ingressos (por inscrição)

| Estado (`quotaSituation`) | Condição | Sai para |
|---|---|---|
| SEM_COTA | turma sem compromisso ou sem baile | — |
| AGUARDANDO_AULA | aula da entrega ainda agendada | LIBERADA / BLOQUEADA |
| BLOQUEADA | termo pendente segura a entrega (sem autorização) | LIBERADA (termo ou autorização) |
| LIBERADA | aula da entrega aberta, pode entregar | ENTREGUE / NAO_RECEBIDOS |
| NAO_RECEBIDOS | aula da entrega encerrada sem entrega (bloqueio) | ENTREGUE (entrega) ou sem bloqueio (`ENTREGA_PENDENTE`) |
| ENTREGUE | `quotaIssued` com recibo | AGUARDANDO (desvinculação auditada, só sem pagamento, uso ou recibo) |

## Ingresso COTA (`Ticket.finance`)

ABERTO → RESERVADO (baixa pedida) → PAGO; ABERTO → CANCELADO (devolução ou desvinculação auditada). Um código cancelado não é apagado nem reutilizado.

## Pendência (`Pendency.status`)

ABERTA → EM_REGULARIZACAO → RESOLVIDA. As automáticas fecham sozinhas quando a regra deixa de valer. As manuais pedem justificativa. O bloqueio antigo por faltas só sai pela reavaliação individual.

## Autorização excepcional

Vigente → usada (`usedAt`, uso único), vencida (`until`) ou revogada (`revokedAt`). Ela nunca muda o termo.
