# RN07 — Alunos

Tela: Curso › Alunos (`StudentsHub.tsx` → `StudentsPanel.tsx`, `OperationsPanels.tsx` › `IncidentPanel`). Ficha: `/admin/alunos/<inscrição>` (`StudentFile`, `StudentStatus.tsx`).

## Central

**Indicadores:**

- inscrições ativas;
- bloqueados;
- com pendência;
- ingressos não recebidos;
- termo pendente;
- ocorrências abertas.

**Abas:**

| Aba | O que mostra |
|---|---|
| Todos | a lista de alunos |
| Bloqueados | só quem tem bloqueio; daqui saem a reativação em lote, com seleção explícita, e a reavaliação dos bloqueios antigos por faltas |
| Faltas | alunos no alerta de faltas da turma (`absenceAlert`), para contato; não é bloqueio |
| Ingressos | ingressos sem baixa |
| Ocorrências | registros abertos pela equipe |

Não há abas separadas de Presenças nem de Termos: presenças ficam na ficha e no Check-in, e termos em Curso › Termos.

## Ficha

A ficha concentra:

- situação e pendências, com a ação de cada uma;
- entrega de ingressos com assinatura;
- crachá;
- autorizações excepcionais;
- presença editável;
- pagamentos e histórico.

A ficha em 8 abas pedida na TASK 02 **não** foi feita: a ficha continua em cartões.

## Presença

- **Estados:** Presente, Falta e Falta justificada. Os estados "Pendente" (sem registro) e "Reposição" **não foram criados**.
- **Quando a falta conta:** só em aula encerrada. Aula futura ou cancelada não tem falta; aula anterior à inscrição não conta para a entrega (`deliveryPending` compara `joinedAt` com a abertura da aula).
- **Faltas não bloqueiam mais** (RN08.07).
