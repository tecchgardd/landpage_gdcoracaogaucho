# Modelo de dados

Este repositório **não tem banco**. O modelo abaixo é o do modo local (`src/app/_shared/services/local/types.ts`, gravado em `localStorage`) e serve de referência para o schema Prisma do backend. Valores monetários no local estão em reais com 2 casas (`moneyTotal`); no backend, use **centavos inteiros** ou `Decimal`.

## Entidades locais → entidades sugeridas no backend

| Local (`types.ts`) | Backend (sugestão) | Campos relevantes |
|---|---|---|
| `Account` | `User` + `CustomerProfile` | CPF único, e-mail único, endereço, telefone |
| `StaffSession` (`role`, `email`) | `StaffMember` + `Role` + `Permission` | perfis admin, professor, financeiro, portaria, suporte |
| `LocalOrder` (+ `items`, `participants`) | `Pedido`, `PedidoItem`, `Beneficiario` | `requestKey` = Idempotency-Key único por conta |
| — | `Pagamento`, `PaymentWebhookEvent` | id externo Asaas único; evento de webhook único |
| `Group` (+ `rules`, `details`, `closing`) | `Turma`, `TurmaRegra`, `Coquetel` | professor responsável (FK), regras configuráveis |
| `Lesson` | `Aula` | número, data, status `AGENDADA/ABERTA/ENCERRADA/CANCELADA` |
| `Enrollment` | `Matricula` | `number` único, `qr` (token aleatório) único, participante, `accountId` opcional, `orderId` |
| `Enrollment.attendance` | `Presenca` | **único (matriculaId, aulaId)**, autor, motivo, histórico |
| `Enrollment.claim` | `ConviteVinculo` | código de uso único, validade, CPF alvo |
| `Term` / `Acceptance` | `TermoVersao`, `TermoAceite` | texto imutável por versão; aceite com hash, IP, user-agent |
| `LocalEvent` | `Evento` | capacidade = estoque compartilhado loja + impressos |
| `Ticket` | `Ingresso` + `IngressoMovimento` | **código único**, `kind LOJA/FISICO`, lote, matrícula responsável, `finance`, `access`, entregue por/em, liquidado em |
| `QuotaRequest` | `SolicitacaoQuitacao` + `CobrancaItem` | associação explícita aos ingressos e valores; id da cobrança Asaas |
| `Notice` | `Mensagem` (agendamento + histórico) | chave idempotente única, modelo, status, motivo de suspensão, tentativas |
| `LocalData.templates` | `ModeloMensagem` | título, texto, tipo |
| `Graduation`, `certificate` | `Formatura`, `Certificado` | nome no certificado, par, padrinhos, código, emissor |
| `Incident` | `Ocorrencia` | decisão e justificativa |
| `Audit` | `Auditoria` | ator, ação, alvo, antes/depois, motivo |
| `OnlineAccess`, `PlaybackDevice` | `AcessoCurso`, `Dispositivo`, `SessaoCurso` | ver ARQUITETURA §2.1 |

## Restrições de unicidade exigidas

CPF; e-mail; número de matrícula; token do QR; presença (matrícula, aula); código do ingresso; id externo de pagamento; id de evento de webhook processado; chave de idempotência do pedido; chave da mensagem.

## Compatibilidade

Todos os campos acrescentados nesta etapa são opcionais; dados existentes continuam válidos e recebem padrões em `journey.ts` (`detailsOf`, `closingOf`, `termLesson`, `closingCardLesson`). Nenhuma migração destrutiva foi executada.
