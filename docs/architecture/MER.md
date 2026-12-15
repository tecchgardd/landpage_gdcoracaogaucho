# MER do módulo de cursos

Tabelas do Prisma (`prisma/schema.prisma`, modo `server`). Os campos novos da TASK 02 ficam no JSON `dados` das tabelas existentes. **Não há migration nova**, e nenhuma tabela, coluna ou registro foi removido.

```mermaid
erDiagram
  contas ||--o{ alunos : "cliente (clientId)"
  alunos ||--o{ inscricoes : "studentId"
  turmas ||--o{ inscricoes : "groupId"
  pedidos ||--o{ inscricoes : "orderId"
  eventos ||--o{ ingressos : "evento_id"
  inscricoes ||--o{ ingressos : "enrollmentId (COTA)"
  inscricoes ||--o{ ocorrencias : "inscricao_id"
  inscricoes ||--o{ termos_assinados : "assinaturas"
  inscricoes ||--o{ solicitacoes_baixa : "baixas"
  turmas }o--|| eventos : "rules.eventId (baile)"
```

## Campos JSON novos (TASK 02)

| Entidade | Campo | Conteúdo |
|---|---|---|
| `Group.rules` | `termGates` | `{ delivery?: boolean; badge?: boolean }` |
| `Group.rules` | `settlementHour` | hora do acerto no dia do baile (0–23, padrão 17) |
| `Enrollment` | `conditions` | condições aceitas na confirmação (valor, termo, evento, compromisso, entrega, preço, aula, cortesia) |
| `Enrollment` | `badge` | `{ id, createdAt }`, registro do crachá na confirmação |
| `Enrollment` | `exceptions[]` | autorizações excepcionais (escopo, motivo, responsável, validade, uso, revogação) |
| `Enrollment.pendencies[]` | tipo `INGRESSOS_NAO_RECEBIDOS` | bloqueio derivado da aula da entrega |
| `LocalOrder` | `courtesy` | motivo, observação, valor original, quem autorizou, indicação (`referrer`) |
| `StaffPayment` | `TRANSFERENCIA` | nova forma de pagamento da equipe |

## Restrições

- **Ingressos:** índice único `(evento_id, numero)` nos ingressos, já existente.
- **Inscrições:** a unicidade de inscrição ativa por CPF e turma é garantida pela regra dentro da gravação serializada (advisory lock). Não há índice no banco, porque a inscrição fica no JSON.
- **CPF:** o índice único de `contas.cpf` está na migration `20261215120000_contas_cpf_unico` (TASK 01), **ainda não aplicada**.
