# RN03 — Inscrições

Tela: Curso › Inscrições (`EnrollmentsPanel.tsx`). Regras em `local/commerce.ts` (`enrollByStaff`, `enrollByStaffIn`, `emitEnrollments`, `editEnrollment`).

## Fluxo da equipe

1. Buscar o cliente ou aluno (nome, CPF, telefone ou e-mail).
2. Se a pessoa não existir, abrir "Novo aluno": é o formulário único `ClientForm.tsx` (TASK 01), com o perfil de aluno ligado.
3. Escolher a turma.
4. Escolher o pagamento.
5. Confirmar.

Os rascunhos são guardados por operador (`/api/painel/rascunhos`).

## Duplicidade

- Uma inscrição ativa por CPF e turma.
- Um pedido pendente por CPF e turma.
- A verificação acontece dentro da gravação, que é serializada pelo lock do estado (advisory lock 7141 no servidor). Duas requisições simultâneas criam uma inscrição só; a outra recebe 409. Teste em `tests/cursos-regras.test.mjs`.

## Pagamento

| Forma | Efeito |
|---|---|
| Pix, Débito, Crédito, Dinheiro, **Transferência** | Pagamento recebido pela equipe: o pedido fica PAGO na hora, a inscrição é emitida e o e-mail de confirmação leva o comprovante. |
| Link de pagamento | Reserva de 7 dias. Só o webhook do Asaas confirma, de forma idempotente (`local/gateway.ts`). |
| Cortesia | Valor zero, com motivo obrigatório (ver abaixo). |

### Cortesia (RN03.07)

Motivos: Indicação, Promoção, Autorização administrativa, Benefício, Outro. O registro fica em `LocalOrder.courtesy`, sem migration, e guarda:

- o motivo;
- a observação, obrigatória em Outro e em Autorização administrativa;
- o **valor original**;
- **quem autorizou**;
- a data.

**Indicação.** Quem indicou pode ser um aluno cadastrado (`studentId`, `clientId` e a última `enrollmentId`) ou só um nome, que fica como `pending: true` até ser vinculado. Ninguém indica a si mesmo (mesmo CPF).

Indicação não é par nem padrinho: fica só na cortesia do pedido.

A cortesia não tira o compromisso de ingressos. Fica registrada na auditoria como "Cortesia autorizada".

A importação por planilha não traz motivo: vira "Autorização administrativa" com a anotação "Cortesia registrada sem motivo detalhado". Pagamentos antigos **não** são convertidos em cortesia.

## Na confirmação

`emitEnrollments` chama `prepareEnrollment`, que grava:

- as condições aceitas;
- o compromisso individual;
- o crachá (`Enrollment.badge`, com o QR da própria inscrição).

**Nenhum ingresso é vinculado** na confirmação. O termo fica disponível, e as boas-vindas e os e-mails seguem as regras já existentes. Uma falha no envio fica na fila de avisos, com reenvio.

## Status separados

| Tipo | Onde fica |
|---|---|
| Financeiro | o pedido (`orderStatus`) |
| Acadêmico | a situação no curso (`situationOf`) |
| Bloqueio | `restrictionsOf` (RN08.07) |

## Não implementado nesta entrega

- Novos indicadores e colunas do painel de inscrições.
- O menu de ações redesenhado; o painel continua com a faixa "Ações" existente.
