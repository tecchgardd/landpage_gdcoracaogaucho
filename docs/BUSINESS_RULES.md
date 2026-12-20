# Regras de negócio

As regras de domínio ficam em `src/app/_shared/services/local/`. No modo `server`, os comandos executam no servidor. O modo `local` serve para demonstrações com dados fictícios.

## Conta e acesso

- Uma conta por pessoa; CPF e e-mail únicos; login por CPF ou e-mail; senha ≥ 8 caracteres.
- Comprador, responsável pelo pagamento, participante e beneficiário são papéis distintos. A matrícula pertence ao **participante**; o pedido pertence ao **comprador**.
- Matrícula de terceiro fica sem conta até o vínculo por convite de uso único, validado pelo CPF do participante (`issueClaim`/`claimEnrollment`). O comprador nunca acessa nem assina a matrícula de outra pessoa.

### Matriz de acesso (cumulativa)

| Funcionalidade | Conta básica | Ingresso pago | Curso online | Matrícula presencial |
|---|---|---|---|---|
| Visão geral, Meus dados, Meus pedidos | ✓ | ✓ | ✓ | ✓ |
| Meus ingressos | | ✓ | | Matrícula ativa e turma com exibição habilitada |
| Meus cursos online + Dispositivos (dentro do curso) | | | ✓ | |
| Inscrições, ficha, QR, calendário, frequência, card do termo | | | | ✓ |
| Leitura/assinatura do termo, ingressos para venda, formatura | | | | por etapa |

O acesso aos ingressos segue `accountEntitlementsFromState()` em `studentTickets.ts`. Dispositivos fica dentro dos cursos online.

## Liberação progressiva (por matrícula)

| Condição | Liberação | Função |
|---|---|---|
| Pagamento confirmado pelo gateway | Matrícula, número `CG<ano>-<seq>`, QR `MAT-<uuid>` | `emitEnrollments` |
| Matrícula ativa | Curso, ficha, QR, calendário, frequência, card do termo | `enrollmentView().features` |
| Aula `termLesson` encerrada (padrão 1; 0 = na inscrição) | Leitura e assinatura do termo | `maySign` |
| Aula `quotaLesson` aberta ou encerrada (padrão 4) e mínimo de presenças atingido (padrão 0) | Avaliação da entrega automática | `quotaLessonReached`, `quotaReady`, `reconcileQuotas` |
| Termo vigente pendente quando exigido | Mantém a pendência e os lembretes sem impedir a entrega | `pendencies.ts`, `quotaReady` |
| Entrega manual pelo financeiro ou pela ficha do aluno | Ingressos em aberto vinculados à matrícula | `deliverQuotas`, `deliverStudentTickets` |
| Matrícula própria ativa, sem suspensão, com ingressos entregues e exibição habilitada | Solicitar baixa dos ingressos em aberto selecionados | `requestQuota` |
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

Estados: aguardando disponibilização → aguardando assinatura → assinado. Assinatura exige rolar o texto até o fim e marcar concordância; guarda texto, versão, assinante, data, conta, navegador e SHA-256 do texto. Nova versão nunca altera aceites anteriores. A entrega dos ingressos preserva a pendência do termo.

## Curso › Ingressos

Cada pessoa do par tem sua própria matrícula. O combinado da turma define a entrega inicial (`initialTickets`, padrão **10**) e a meta de vendas (`quotaSize`, padrão **7**). A meta individual da matrícula prevalece quando preenchida. Ingressos avulsos compartilham a capacidade e a numeração do baile, mas ficam fora da meta e do saldo do aluno.

### Fluxo por perfil

| Quem | Ação e condições | Resultado |
|---|---|---|
| Sistema | A matrícula está ativa, sem desistência ou transferência. A aula configurada (`quotaLesson`, posição na turma) está **aberta ou encerrada**, o aluno atingiu o mínimo de presenças e não há outra restrição além do termo. O baile está publicado, há vagas, meta e quantidade inicial positivas. | Emite uma vez `initialTickets` ao preço do evento, com o prazo padrão (última aula da turma). Sem vagas, a entrega fica aguardando e a auditoria registra "Entrega automática aguardando vagas" uma vez. Uma entrega desfeita só pode ser refeita manualmente. |
| Equipe com permissão `financeiro` | Em Curso › Ingressos, escolhe turma, matrículas, modalidade, quantidade (de 1 a 50 por aluno na entrega com prazo, `cotas/entregar`), preço e prazo. Perfis com menus explícitos precisam da seção `solicitacoes-baixa`. | A entrega manual pode antecipar a aula. Para quem já recebeu e tem ingressos em aberto, atualizar o prazo substitui lembretes e preserva os ingressos. |
| Professor ou coordenação | Em Curso › Alunos, com `frequencia` ou `alunos`, registra a entrega em uma aula aberta ou encerrada de turma sob sua responsabilidade (`StaffUser.groupIds`). Qualquer aula vale, **inclusive antes da aula configurada** para a entrega automática. | A ficha guarda a aula e permite registrar a presença junto com a entrega. A entrega recebe o prazo padrão. O perfil padrão "Professor" (só chamada) não tem permissão de baixa nem de recibo. O professor responsável pelo curso é o administrador da plataforma: dá baixa e colhe a assinatura do recibo pelo perfil Admin/financeiro (decisão D14 e D20). |
| Aluno | A conta vinculada escolhe ingressos em aberto da própria matrícula. A opção `studentTicketsEnabled` controla a exibição na Minha Conta e a solicitação. | Reserva os ingressos selecionados até a resposta da equipe e abre uma ocorrência. Também pode pedir mais ingressos (`cotas/pedir-adicionais`). Desabilitar a opção preserva o histórico e os ingressos avulsos. |
| Financeiro (Admin) | Dá baixa manual em ingressos em aberto da mesma matrícula com forma de pagamento e referência do comprovante, ou analisa uma solicitação. | A confirmação registra data e baixa apenas os ingressos selecionados. A auditoria registra a operação, o responsável e a referência. |
| Portaria com `evento` | Confere o código do QR para a plataforma ou o número para papel, no baile correspondente. | A entrada exige ingresso pago e válido. A primeira leitura marca `UTILIZADO` e a segunda é recusada. |

### Saldo, histórico e dados pessoais

- O saldo soma os ingressos de venda em aberto e reservados. Somente os pagos contam para a meta, inclusive os já utilizados. Cortesias e cancelados ficam fora desses cálculos. A cada `courtesyEvery` vendas pagas (padrão 10), a equipe decide entre cortesia, mesa ou recusa justificada.
- A solicitação começa em `NOVA`, pode passar por `EM_ANALISE` e só chega a `PAGA` após aprovação e registro da referência. A tela mostra **Aguardando confirmação** para o estado interno `LINK_ENVIADO`. A aprovação não gera link nem cobrança no Asaas. Rejeição devolve os ingressos reservados ao estado `ABERTO`. A solicitação não expira (D18); `expiresAt` fica só como histórico.
- O financeiro pode entregar de 1 a 30 adicionais da plataforma por vez, após a entrega inicial. Desistência ou transferência impede novas entregas. Com a matrícula ainda ativa, a equipe pode dar baixa nos ingressos entregues anteriormente.
- Para papel, o número deve caber na capacidade do baile e estar livre. Devolver ou cancelar invalida o ingresso e mantém o número no histórico. Um ingresso pago exige motivo e gera estorno no financeiro. Ingressos utilizados ou com reserva vigente impedem o encerramento.
- O recibo guarda signatário, assinatura, data, responsável e ingressos da matrícula. Cada ingresso válido admite um único recibo. A assinatura comprova a entrega e o pagamento requer baixa separada.
- O QR contém o código aleatório de validação. O relatório de Ingressos exige `financeiro` e apresenta nome, turma, quantidades e valores. CPF, assinaturas e códigos de validação ficam fora desse relatório. Ao justificar uma baixa, registre apenas os dados necessários para localizar o comprovante.
- No modo `server`, visitantes e contas sem vínculo recebem apenas registros anônimos dos ingressos de terceiros para calcular vagas. Na equipe, a página Curso › Ingressos dá acesso aos recibos e às evidências das solicitações. Portaria mantém a validação de ingressos, o extrato mantém o vínculo das baixas e a auditoria preserva o histórico para quem tem acesso a ele.

### Regras confirmadas em 20/12/2026

- **Prazo padrão das entregas novas.** Vale para a entrega automática, `cotas/gerar-turma`, `pendencias/entregar-ingressos` (ficha do aluno) e `cotas/registrar-papel` quando é a primeira entrega. Sem prazo escolhido, o prazo é a última aula da turma às 23h59 de Brasília, com lembretes 3, 1 e 0 dias antes e alertas. A entrega fica sem prazo se a última aula já passou ou se a turma não tem aulas. O prazo escolhido no modal do financeiro (`cotas/entregar`) prevalece. Papel adicional não muda o prazo. Entregas anteriores não foram alteradas (sem backfill).
- **Desfazer e refazer a entrega.** Desfazer cancela os avisos `cota:` e `cota-prazo:` da matrícula. Uma nova entrega cria o aviso `cota:<id>:<n>`, sem duplicar.
- **Conferência ao desfazer.** `cotas/cancelar-entrega` exige `expectedCodes`, a lista dos ingressos exibidos. Sem a lista, a resposta é 400. Com a lista desatualizada, é 409 `INGRESSOS_MUDARAM`.
- **Professor restrito às suas turmas.** Com `StaffUser.groupIds`, `aulas/alterar` e `aulas/presenca` devolvem 403 fora dessas turmas, assim como a entrega pela ficha. No estado do painel (`server/db/scope.ts`), o professor com `groupIds` e sem `clientes` ou `financeiro` recebe `enrollments`, `students`, `accounts`, `quotaRequests` e `benefits` só das suas turmas. Os ingressos de outras turmas chegam anônimos.
- **Matrícula do próprio aluno.** O aluno recebe a própria matrícula sem `notes`, e com `contacts[].note`, `release.justification` e `quotaCanceled.reason` vazios. Solicitações antigas que já estavam como `EXPIRADA` continuam assim no histórico; desde a D18, solicitações novas não expiram.
- **Falta de vagas.** Quando a entrega automática para por falta de vagas no baile, a auditoria registra uma única entrada "Entrega automática aguardando vagas" por matrícula.
- **Auditoria da solicitação.** O registro da solicitação de baixa traz quantidade, total e conta.
- **Aviso sem a central.** Com `studentTicketsEnabled` desligado, o aviso de entrega usa o modelo `cota-disponivel-aula`, que não manda consultar a central.
- **Telefone do aviso.** Aviso de matrícula usa só o telefone do próprio aluno (`noticePhone`), nunca o do comprador ou de outro participante do pedido.

**Pendência de privacidade:** o professor com `groupIds` ainda recebe `orders` e `groups` inteiros no estado do painel.

### Decididas e confirmadas em 20/12/2026

O dono do produto decidiu os pontos abaixo (DECISIONS.md D15, D18 e D19), já implementados.

- **Aula de entrega aberta ou encerrada (D15).** `quotaLessonReached` libera a entrega automática quando a aula `quotaLesson` da turma está ABERTA ou ENCERRADA. Abrir a aula (`aulas/alterar`) dispara a reconciliação. O mínimo de presenças continua valendo. Quatro presenças do aluno com a 4ª aula da turma ainda agendada não liberam a entrega.
- **Solicitação de baixa sem expiração (D18).** A solicitação não expira: `requestExpiry` é sempre falso e `expiresAt` fica só como histórico. Os ingressos ficam reservados até a resposta da equipe. Cada `cotas/solicitar-baixa` abre uma ocorrência `SOLICITACAO_BAIXA`, que fecha sozinha com `answeredAt` e `answeredBy`: PAGA → ENCAMINHADA, REJEITADA → ARQUIVADA.
- **Pedido de mais ingressos (D18).** Comando do aluno `cotas/pedir-adicionais` (nível conta), com mensagem de até 500 caracteres. Recusas:
  - 404 se a matrícula for de outro aluno;
  - 403 se a turma não mostra os ingressos ao aluno;
  - 409 para desistente, transferido ou sem entrega feita;
  - 409 `ALUNO_BLOQUEADO`;
  - 400 fora de 1 a 30;
  - 409 `PEDIDO_ABERTO` se já há um pedido aberto na matrícula.
- **Resposta ao pedido (D18).** `cotas/responder-pedido-adicionais` exige `financeiro`, com a seção `solicitacoes-baixa` ou `ocorrencias`. Aceitar entrega pela regra de `cotas/adicionar` e fecha a ocorrência como ENCAMINHADA. Recusar exige motivo e fecha como ARQUIVADA. Responder duas vezes dá 409 `PEDIDO_RESPONDIDO`.
- **Ocorrências dos pedidos (D18).** Arquivar em `ocorrencias/resolver` dá 409 `PEDIDO_ABERTO` enquanto a solicitação estiver aberta ou o pedido de ingressos estiver sem resposta. Arquivar nunca devolve ingressos sozinho.
- **Aviso ao aluno (D18).** Usa os modelos editáveis `ingressos-adicionais-aceitos` e `ingressos-adicionais-recusados` (com `{motivo}`). O aviso aparece só na Minha Conta, sem WhatsApp automático. O aluno vê só as próprias ocorrências desses dois tipos, sem o `reason` interno.
- **Telas (D18).** Ocorrências mostra os dois tipos com as ações. A Minha Conta tem "Pedir mais ingressos". A caixa de entrada mostra "aguardando há X".
- **Sem cortesia para desistente (D19).** `benefitAllowed` exige inscrição ATIVA e situação diferente de DESISTENTE. Os benefícios pendentes dessas matrículas ficam inelegíveis (`cotas/beneficio` → 409).

**Pendência:** enviar por WhatsApp os avisos dos pedidos de ingressos (prefixo `adicionais:` na fila), se o dono do produto quiser.

Decisões em aberto sobre este fluxo: P2, P10, P11 e P12 em [DECISIONS.md](DECISIONS.md).

### Critérios de aceite

| Dado | Quando | Então |
|---|---|---|
| Turma com aula de liberação 4, mínimo de 2 presenças e demais condições satisfeitas | Encerra a 4ª aula e o aluno tem 2 presenças e termo pendente | O aluno recebe os ingressos uma vez e o termo continua pendente. |
| Uma matrícula com ingressos em aberto | A equipe altera o prazo da entrega | Os números, preços e quantidades permanecem iguais. |
| Duas matrículas do mesmo pedido | O comprador tenta solicitar baixa pela matrícula de outro participante sem vínculo com sua conta | A operação é recusada e o saldo permanece igual. |
| Um professor com apenas `frequencia` | Tenta dar baixa manual | O servidor recusa a operação sem alterar os ingressos. |
| Uma solicitação vigente de 2 entre 7 ingressos em aberto | A equipe tenta a baixa manual dos 2 reservados | A operação é recusada. Os outros 5 continuam em aberto. |
| Uma solicitação aprovada de 2 ingressos | A equipe confirma o pagamento duas vezes | Só os 2 reservados são baixados e o pagamento é contado uma vez. |
| Dois alunos do mesmo baile | A equipe atribui a ambos o mesmo número de papel na entrega em lote | A entrega é recusada antes da emissão. |
| Matrícula sem conta vinculada | Um visitante consulta a disponibilidade do baile | A disponibilidade considera os ingressos emitidos e a resposta omite seus números, códigos reais, portadores e recibos. |

As regras estão em `workflow.ts`, `course.ts`, `deadlines.ts`, `studentTickets.ts`, `tickets.ts` e `pendencies.ts`. O servidor seleciona os dados da sessão em `server/db/scope.ts`. Os testes específicos estão em `tests/quota-operations.test.mjs`, `tests/quota-backend.test.mjs`, `tests/quota-panel.test.mjs`, `tests/quota-privacy.test.mjs`, `tests/ingressos-numeracao.test.mjs` e `tests/pendencias.test.mjs`. A matriz completa de critérios × testes está em [TEST_PLAN.md](TEST_PLAN.md).

## Quebra de compromisso

Ocorrência → análise → decisão justificada (`fileIncident`/`resolveIncident`). Não há cobrança automática por faltas. Condições contratuais dependem de aprovação da escola e validação jurídica.
