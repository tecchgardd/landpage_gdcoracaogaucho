# Regras de negócio

Fonte executável: `src/app/_shared/services/local/journey.ts` (regras de liberação, puras) e `workflow.ts`/`commerce.ts` (operações). O backend deve aplicar as mesmas regras no servidor.

## Conta e acesso

- Uma conta por pessoa; CPF e e-mail únicos; login por CPF ou e-mail; senha ≥ 8 caracteres.
- Comprador, responsável pelo pagamento, participante e beneficiário são papéis distintos. A matrícula pertence ao **participante**; o pedido pertence ao **comprador**.
- Matrícula de terceiro fica sem conta até o vínculo por convite de uso único, validado pelo CPF do participante (`issueClaim`/`claimEnrollment`). O comprador nunca acessa nem assina a matrícula de outra pessoa.

### Matriz de acesso (cumulativa)

| Funcionalidade | Conta básica | Ingresso pago | Curso online | Matrícula presencial |
|---|---|---|---|---|
| Visão geral, Meus dados, Meus pedidos | ✓ | ✓ | ✓ | ✓ |
| Meus ingressos | | ✓ | | |
| Meus cursos online + Dispositivos (dentro do curso) | | | ✓ | |
| Inscrições, ficha, QR, calendário, frequência, card do termo | | | | ✓ |
| Leitura/assinatura do termo, ingressos para venda, formatura | | | | por etapa |

Implementação do menu: `accountFeatures()` em `journey.ts` (modo local). Dispositivos saiu do menu geral e fica dentro dos cursos online.

## Liberação progressiva (por matrícula)

| Condição | Liberação | Função |
|---|---|---|
| Pagamento confirmado pelo gateway | Matrícula, número `CG<ano>-<seq>`, QR `MAT-<uuid>` | `emitEnrollments` |
| Matrícula ativa | Curso, ficha, QR, calendário, frequência, card do termo | `enrollmentView().features` |
| Aula `termLesson` encerrada (padrão 1; 0 = na inscrição) | Leitura e assinatura do termo | `maySign` |
| Aula `quotaLesson` aberta ou encerrada (padrão 4) | Elegibilidade para entrega | `lessonReached` |
| Termo vigente assinado (se `requireTerm`) | Pendência e lembretes do aluno; **não** segura a entrega dos ingressos | `pendencies.ts` |
| Presença na aula de entrega (se `deliveryRequiresAttendance`, padrão desligado) | Autorização da entrega | `deliveryCheck` |
| Entrega física confirmada pelo professor | Ingressos atribuídos + controle financeiro | `deliverTickets` |
| Saldo pendente sem solicitação ativa | Solicitar quitação | `features.settlement` |
| Aula `graduationLesson` encerrada (padrão 4) | Formatura | `mayGraduate` |
| Aula `closingCardLesson` alcançada (padrão 9) | Card do coquetel | `features.closing` |
| Autorização da equipe + critérios | Certificado | `issueCertificate` |

## Frequência

- Professor abre a aula, lê o QR (câmera ou leitor/código) e encerra; ao encerrar, falta para matrículas ativas elegíveis (inscritas antes da abertura) sem registro.
- Presença duplicada não é registrada; lançamento manual e correção exigem motivo e ficam auditados.
- Aula **cancelada** (só agendada, com justificativa) não gera falta e não bloqueia o calendário.
- Alerta de acolhimento ao atingir `absenceAlert` faltas (padrão 3, 0 desativa). Nunca gera cobrança.
- Progresso do curso (aulas realizadas ÷ aulas válidas) ≠ frequência (presenças ÷ registros). O aluno não altera a própria frequência.

## Termo de compromisso

Estados: aguardando disponibilização → aguardando assinatura → assinado. Assinatura exige rolar o texto até o fim e marcar concordância; guarda texto, versão, assinante, data, conta, navegador e SHA-256 do texto. Nova versão nunca altera aceites anteriores. Sem termo assinado o professor **não consegue** registrar entrega (bloqueio no serviço). O aluno continua frequentando normalmente.

## Ingressos físicos e financeiro

- Estados do ingresso: `ESTOQUE` (impresso, não entregue) → `ABERTO` (atribuído, pendente) → `RESERVADO` (em quitação) → `PAGO` (liquidado); `CANCELADO`. Acesso é separado: `DISPONIVEL`/`UTILIZADO`/`INVALIDO`. Baixa ≠ utilização; atribuição ≠ venda.
- Lotes gerados pela administração compartilham o estoque/capacidade do evento com a loja.
- Entrega: códigos únicos do estoque do evento vinculado à turma, até `quotaSize` por matrícula, sem atribuição duplicada. Nada é liberado automaticamente na quarta aula.
- Baixa manual: professor da turma ou financeiro, com forma de pagamento/comprovante; histórico por ingresso e auditoria.
- Quitação integral: aluno solicita todo o saldo; uma solicitação ativa por matrícula; ingressos ficam reservados à cobrança; aprovação gera cobrança; confirmação baixa **somente** os ingressos da cobrança; confirmação repetida é ignorada; expiração devolve os ingressos para "em aberto".
- Prazo final: data da última aula. Após o encerramento, saldo e histórico continuam visíveis.

## Quebra de compromisso

Ocorrência → análise → decisão justificada (`fileIncident`/`resolveIncident`). Não há cobrança automática por faltas. Condições contratuais dependem de aprovação da escola e validação jurídica.
