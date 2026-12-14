# Catálogo de funções (comandos)

> Gerado por `npm run docs:comandos` (`scripts/doc-comandos.mjs`) a partir do código. Não edite à mão: altere o comentário acima do `command(...)` e rode o script de novo.

Cada regra de negócio de `src/app/_shared/services/local/*.ts` é registrada com `command('dominio/acao', impl)`. No modo `local` roda no navegador; no modo `server` o navegador chama `POST /api/painel/comandos/<dominio>/<acao>` com `{ "args": [...] }` e o servidor executa a mesma função numa transação do banco.

**Nível de acesso** (fixo, conferido antes da regra em `server/access.ts`): `público` (sem login), `conta` (cliente logado; a regra confere se o registro é dele), `equipe` (sessão do painel; a regra confere a permissão) e `bloqueado` (só existe no modo local; no servidor tem rota própria). **Permissão** é a capacidade exigida por `requireStaff`; **Telas** são as páginas do painel que precisam estar liberadas para perfis com menus escolhidos.

Total: **121** comandos em 29 domínios · público 4 · conta 11 · equipe 91 · bloqueado 15.

## Índice

[alunos](#alunos) · [aulas](#aulas) · [avisos](#avisos) · [carrinho](#carrinho) · [clientes](#clientes) · [configuracoes](#configuracoes) · [conta](#conta) · [cotas](#cotas) · [crachas](#crachas) · [empresa](#empresa) · [equipe](#equipe) · [eventos](#eventos) · [financeiro](#financeiro) · [formatura](#formatura) · [ingressos](#ingressos) · [inscricoes](#inscricoes) · [loja](#loja) · [mensagens](#mensagens) · [mesas](#mesas) · [ocorrencias](#ocorrencias) · [pagamentos](#pagamentos) · [pedidos](#pedidos) · [pendencias](#pendencias) · [perfis](#perfis) · [site](#site) · [suporte](#suporte) · [termos](#termos) · [turmas](#turmas) · [usuarios](#usuarios)

## alunos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `alunos/importar` | `(rows, options = {})` | equipe | alunos | alunos, inscricoes | — | [bulkImport.ts:219](../src/app/_shared/services/local/bulkImport.ts#L219) `importStudents` |
| `alunos/salvar` | `(input, platformAccess = false)` | equipe | alunos | alunos, inscricoes | Aluno = cliente + par e padrinhos. Os dados pessoais vêm do cadastro do cliente (módulo Clientes) e o acesso à plataforma de cursos é liberado aqui, com o usuário e a senha criados no cliente. | [course.ts:74](../src/app/_shared/services/local/course.ts#L74) `saveStudent` |

## aulas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `aulas/alterar` | `(groupId, lessonId, transition)` | equipe | frequencia | check-in | — | [workflow.ts:204](../src/app/_shared/services/local/workflow.ts#L204) `changeLesson` |
| `aulas/presenca` | `(groupId, lessonId, identifier, state, reason = '', offlineInput?)` | equipe | frequencia | check-in | — | [workflow.ts:242](../src/app/_shared/services/local/workflow.ts#L242) `registerAttendance` |

## avisos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `avisos/processar` | `(—)` | equipe | automacoes | automacoes | — | [workflow.ts:383](../src/app/_shared/services/local/workflow.ts#L383) `processNotices` |

## carrinho

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `carrinho/adicionar` | `(line)` | público | — | — | — | [commerce.ts:65](../src/app/_shared/services/local/commerce.ts#L65) `upsertCart` |
| `carrinho/editar` | `(key?, quantity?, holders?)` | público | — | — | — | [commerce.ts:74](../src/app/_shared/services/local/commerce.ts#L74) `editCart` |

## clientes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `clientes/importar` | `(rows, options = {})` | equipe | — | clientes | — | [bulkImport.ts:218](../src/app/_shared/services/local/bulkImport.ts#L218) `importClients` |
| `clientes/redefinir-senha` | `(clientId, next, mustChange = true)` | equipe | — | clientes | Nova senha (esqueceu a senha ou nunca entrou): a troca no próximo acesso é opcional (padrão: exigida). As outras sessões caem. | [clients.ts:123](../src/app/_shared/services/local/clients.ts#L123) `resetClientPassword` |
| `clientes/salvar` | `(input, access?)` | equipe | — | clientes | Cria ou edita o cliente. O acesso (usuário + senha) é opcional e pode ser criado depois. | [clients.ts:107](../src/app/_shared/services/local/clients.ts#L107) `saveClient` |

## configuracoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `configuracoes/certificado` | `(input)` | equipe | configuracoes | configuracoes/certificado | — | [course.ts:395](../src/app/_shared/services/local/course.ts#L395) `saveCertificateTemplate` |
| `configuracoes/mensagens` | `(input)` | equipe | configuracoes | configuracoes/mensagens | Modelos de mensagem: guarda só o que difere do padrão; texto vazio volta ao padrão. Campos desconhecidos são recusados. | [settings.ts:224](../src/app/_shared/services/local/settings.ts#L224) `saveMessageTemplates` |

## conta

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `conta/cadastrar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:95](../src/app/_shared/services/local/accounts.ts#L95) `register` |
| `conta/entrar` | `(identifier, password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:116](../src/app/_shared/services/local/accounts.ts#L116) `signIn` |
| `conta/entrar-demonstracao` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:124](../src/app/_shared/services/local/accounts.ts#L124) `enterDemo` |
| `conta/perfil` | `(input)` | conta (cliente logado) | — | — | — | [accounts.ts:146](../src/app/_shared/services/local/accounts.ts#L146) `saveProfile` |
| `conta/recuperar-senha` | `(identifier)` | público | — | — | — | [accounts.ts:148](../src/app/_shared/services/local/accounts.ts#L148) `requestRecovery` |
| `conta/redefinir-senha` | `(token, password)` | público | — | — | — | [accounts.ts:169](../src/app/_shared/services/local/accounts.ts#L169) `resetPassword` |
| `conta/sair` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:128](../src/app/_shared/services/local/accounts.ts#L128) `signOutLocal` |
| `conta/trocar-senha` | `(current, next)` | conta (cliente logado) | — | — | Troca obrigatória da senha temporária (e troca comum): confere a atual e aplica a política de senha do painel. | [accounts.ts:188](../src/app/_shared/services/local/accounts.ts#L188) `changePassword` |

## cotas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `cotas/adicionar` | `(enrollmentId, quantity, reason)` | equipe | financeiro | solicitacoes-baixa | Ingressos a mais pedidos pelo aluno (na aula ou pelo WhatsApp). | [course.ts:141](../src/app/_shared/services/local/course.ts#L141) `addExtraTickets` |
| `cotas/assinar-recebimento` | `(enrollmentId, codes, signature, signer = '')` | equipe | financeiro | solicitacoes-baixa | Recibo da entrega: o aluno (ou quem retira por ele) assina no quadro os ingressos que recebeu agora. Vale para ingressos ainda válidos e sem recibo; a assinatura fica na inscrição, como prova da entrega. | [course.ts:218](../src/app/_shared/services/local/course.ts#L218) `signTicketReceipt` |
| `cotas/atualizar-solicitacao` | `(id, status, evidence = '')` | equipe | financeiro | solicitacoes-baixa | — | [workflow.ts:285](../src/app/_shared/services/local/workflow.ts#L285) `updateQuotaRequest` |
| `cotas/baixa-manual` | `(id, codes, evidence)` | equipe | financeiro | solicitacoes-baixa | — | [workflow.ts:313](../src/app/_shared/services/local/workflow.ts#L313) `settleQuotaManually` |
| `cotas/beneficio` | `(id, decision, note = '')` | equipe | financeiro | solicitacoes-baixa | Benefício por vendas: cortesia vira um ingresso pago de valor zero; mesa fica registrada para a reserva no baile. | [course.ts:316](../src/app/_shared/services/local/course.ts#L316) `decideBenefit` |
| `cotas/cancelar-entrega` | `(enrollmentId, outcome, reason = '')` | equipe | financeiro | solicitacoes-baixa | Desfaz a entrega da cota (erro ou teste): fecha todos os ingressos ainda válidos do aluno e volta a cota para "não entregue". A entrega automática não refaz sozinha; só uma nova entrega da equipe (Entregar cotas, papel ou gerar da turma). | [course.ts:240](../src/app/_shared/services/local/course.ts#L240) `cancelQuotaDelivery` |
| `cotas/devolver` | `(enrollmentId, codes, outcome, reason = '')` | equipe | financeiro | solicitacoes-baixa | Devolução ou cancelamento de ingressos da cota (em aberto ou pagos; pago exige motivo e entra como estorno no financeiro). Usado na portaria e baixa em análise não saem. O ingresso sai do saldo do aluno e libera a vaga do baile; o número não é reaproveitado. | [course.ts:177](../src/app/_shared/services/local/course.ts#L177) `closeQuotaTickets` |
| `cotas/editar-ingresso` | `(enrollmentId, code, input)` | equipe | financeiro | solicitacoes-baixa | Correção de um ingresso da cota: valor (enquanto em aberto), número do papel (único no baile e na capacidade) e portador. | [course.ts:259](../src/app/_shared/services/local/course.ts#L259) `editQuotaTicket` |
| `cotas/entregar` | `(groupId, enrollmentIds, input)` | equipe | financeiro | solicitacoes-baixa | Entrega a cota aos alunos escolhidos (quantidade e valor por ingresso) com prazo de pagamento. Quem já recebeu a cota tem só o prazo e os lembretes atualizados. Sem termo assinado, quando a turma exige, o aluno fica de fora. | [deadlines.ts:84](../src/app/_shared/services/local/deadlines.ts#L84) `deliverQuotas` |
| `cotas/gerar-turma` | `(groupId)` | equipe | financeiro | solicitacoes-baixa | Entrega a cota (10 ingressos para o compromisso de 7) a todos os inscritos ativos da turma. Quem ainda não assinou o termo fica de fora quando a turma exige o termo. | [course.ts:121](../src/app/_shared/services/local/course.ts#L121) `issueGroupQuotas` |
| `cotas/registrar-papel` | `(enrollmentId, numbers, price?)` | equipe | financeiro | solicitacoes-baixa | Ingressos em papel entregues ao aluno (bloco impresso): entram na cota como os da plataforma, com os números do papel. A primeira entrega é a cota; as seguintes, adicionais. Sem o termo vigente (quando a turma exige), não entrega. | [course.ts:157](../src/app/_shared/services/local/course.ts#L157) `registerPaperQuota` |
| `cotas/solicitar-baixa` | `(id, codes)` | conta (cliente logado) | — | — | — | [workflow.ts:269](../src/app/_shared/services/local/workflow.ts#L269) `requestQuota` |

## crachas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `crachas/emitir` | `(enrollmentIds)` | equipe | — | crachas | — | [pendencies.ts:263](../src/app/_shared/services/local/pendencies.ts#L263) `issueBadges` |

## empresa

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `empresa/salvar` | `(input)` | equipe | configuracoes | configuracoes/empresa | — | [settings.ts:209](../src/app/_shared/services/local/settings.ts#L209) `saveCompany` |

## equipe

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `equipe/entrar` | `(identifier, password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:65](../src/app/_shared/services/local/staffSession.ts#L65) `signInStaffCommand` |
| `equipe/entrar-demonstracao` | `(password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:38](../src/app/_shared/services/local/staffSession.ts#L38) `signInDemoAdmin` |
| `equipe/perfil` | `(input)` | equipe | — | — | — | [settings.ts:120](../src/app/_shared/services/local/settings.ts#L120) `updateOwnStaffProfile` |
| `equipe/sair` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:66](../src/app/_shared/services/local/staffSession.ts#L66) `signOutStaffCommand` |
| `equipe/trocar-senha` | `(current, next)` | equipe | — | — | Troca da senha temporária da equipe (obrigatória no primeiro acesso do administrador criado pelo .env). | [staffSession.ts:127](../src/app/_shared/services/local/staffSession.ts#L127) `changeStaffPassword` |

## eventos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `eventos/salvar` | `(input)` | equipe | catalogo | eventos | — | [adminCatalog.ts:49](../src/app/_shared/services/local/adminCatalog.ts#L49) `saveEvent` |

## financeiro

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `financeiro/lancar` | `(input)` | equipe | financeiro | financeiro/lancamentos | — | [finance.ts:19](../src/app/_shared/services/local/finance.ts#L19) `addLedgerEntry` |
| `financeiro/remover-lancamento` | `(id, reason)` | equipe | financeiro | financeiro/lancamentos | — | [finance.ts:40](../src/app/_shared/services/local/finance.ts#L40) `removeLedgerEntry` |

## formatura

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `formatura/dados` | `(id, values)` | conta (cliente logado) | — | — | — | [workflow.ts:342](../src/app/_shared/services/local/workflow.ts#L342) `saveGraduation` |
| `formatura/emitir` | `(id)` | equipe | formatura | formaturas | — | [workflow.ts:349](../src/app/_shared/services/local/workflow.ts#L349) `issueCertificate` |
| `formatura/emitir-turma` | `(groupId)` | equipe | formatura | formaturas | Formatura da turma: um certificado por aluno e um por casal de padrinhos. Quem não cumpre as presenças mínimas fica de fora. | [course.ts:368](../src/app/_shared/services/local/course.ts#L368) `issueGroupCertificates` |

## ingressos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `ingressos/check-in` | `(eventId, code)` | equipe | evento | check-in, eventos/ingressos | — | [workflow.ts:327](../src/app/_shared/services/local/workflow.ts#L327) `checkIn` |
| `ingressos/numerar-antigos` | `(eventId)` | equipe | financeiro | check-in, eventos/ingressos | Numera os ingressos emitidos antes da numeração (menores números livres, na ordem de emissão), sem trocar o código. | [course.ts:308](../src/app/_shared/services/local/course.ts#L308) `numberOldTickets` |
| `ingressos/registrar-papel` | `(eventId, numbers, input)` | equipe | financeiro | check-in, eventos/ingressos | Ingressos em papel vendidos fora da plataforma (avulsos, já pagos): nome de quem comprou; valem na portaria pelo número. | [course.ts:292](../src/app/_shared/services/local/course.ts#L292) `registerPaperSale` |

## inscricoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `inscricoes/anotacao` | `(id, note)` | equipe | alunos | alunos | — | [adminPeople.ts:64](../src/app/_shared/services/local/adminPeople.ts#L64) `addNote` |
| `inscricoes/cadastrar-equipe` | `(groupId, input, payment, release?)` | equipe | alunos | inscricoes | — | [commerce.ts:160](../src/app/_shared/services/local/commerce.ts#L160) `enrollByStaff` |
| `inscricoes/compromisso` | `(id, value, reason)` | equipe | alunos | alunos | Acordo individual: muda só este aluno, nunca o padrão da turma nem o par. O motivo é interno. | [adminPeople.ts:74](../src/app/_shared/services/local/adminPeople.ts#L74) `adjustCommitment` |
| `inscricoes/contato` | `(enrollmentId, channel, reason, note = '')` | equipe | — | alunos, ocorrencias, solicitacoes-baixa | Contato feito com o aluno (faltas, ingressos sem baixa, outros). | [course.ts:338](../src/app/_shared/services/local/course.ts#L338) `registerContact` |
| `inscricoes/convite-vinculo` | `(id)` | equipe | alunos | alunos | — | [workflow.ts:362](../src/app/_shared/services/local/workflow.ts#L362) `issueClaim` |
| `inscricoes/editar` | `(orderId, cpf, changes)` | equipe | alunos, financeiro | inscricoes, alunos | — | [commerce.ts:224](../src/app/_shared/services/local/commerce.ts#L224) `editEnrollment` |
| `inscricoes/importar` | `(rows, options = {})` | equipe | alunos | inscricoes | — | [bulkImport.ts:220](../src/app/_shared/services/local/bulkImport.ts#L220) `importEnrollments` |
| `inscricoes/liberar-fora-do-prazo` | `(groupId, password)` | equipe | alunos | inscricoes | Inscrição fora do prazo: a equipe confirma a própria senha e recebe uma liberação de uso único, válida por 15 minutos. | [staffSession.ts:105](../src/app/_shared/services/local/staffSession.ts#L105) `releaseLateSignup` |
| `inscricoes/reservar` | `(groupId, entries, expectedPrice, requestKey)` | conta (cliente logado) | — | — | — | [commerce.ts:126](../src/app/_shared/services/local/commerce.ts#L126) `createEnrollmentOrder` |
| `inscricoes/situacao` | `(id, situation, reason)` | equipe | alunos | alunos | — | [adminPeople.ts:54](../src/app/_shared/services/local/adminPeople.ts#L54) `setSituation` |
| `inscricoes/vincular` | `(token)` | conta (cliente logado) | — | — | — | [workflow.ts:371](../src/app/_shared/services/local/workflow.ts#L371) `claimEnrollment` |

## loja

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `loja/arquivar-produto` | `(id, archived)` | equipe | catalogo | loja/produtos, loja/estoque | — | [store.ts:150](../src/app/_shared/services/local/store.ts#L150) `archiveStoreProduct` |
| `loja/entrega` | `(orderId, status, note?)` | equipe | catalogo | loja/pedidos | — | [store.ts:192](../src/app/_shared/services/local/store.ts#L192) `updateDelivery` |
| `loja/movimentar-estoque` | `(input)` | equipe | catalogo | loja/produtos, loja/estoque | — | [store.ts:160](../src/app/_shared/services/local/store.ts#L160) `moveStock` |
| `loja/salvar-produto` | `(input)` | equipe | catalogo | loja/produtos, loja/estoque | — | [store.ts:94](../src/app/_shared/services/local/store.ts#L94) `saveStoreProduct` |

## mensagens

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `mensagens/abrir` | `(—)` | equipe | automacoes | automacoes | Só a demonstração abre com conversas de exemplo; no servidor a central começa vazia e se enche pelo WhatsApp e pelo Instagram. | [inbox.ts:37](../src/app/_shared/services/local/inbox.ts#L37) `openInbox` |
| `mensagens/assumir` | `(id)` | equipe | — | automacoes | — | [inbox.ts:146](../src/app/_shared/services/local/inbox.ts#L146) `assumeConversation` |
| `mensagens/encerrar` | `(id)` | equipe | — | automacoes | — | [inbox.ts:163](../src/app/_shared/services/local/inbox.ts#L163) `closeConversation` |
| `mensagens/enviar` | `(id, body, note = false)` | equipe | — | automacoes | — | [inbox.ts:133](../src/app/_shared/services/local/inbox.ts#L133) `sendMessage` |
| `mensagens/iniciar` | `(contactId, channel, queue)` | equipe | automacoes | automacoes | — | [inbox.ts:206](../src/app/_shared/services/local/inbox.ts#L206) `startConversation` |
| `mensagens/marcar-lida` | `(id)` | equipe | — | automacoes | — | [inbox.ts:177](../src/app/_shared/services/local/inbox.ts#L177) `markRead` |
| `mensagens/reabrir` | `(id)` | equipe | — | automacoes | — | [inbox.ts:171](../src/app/_shared/services/local/inbox.ts#L171) `reopenConversation` |
| `mensagens/reenviar-email` | `(key)` | equipe | automacoes | automacoes | Reenvio de um e-mail automático que falhou (Gmail fora, senha de app trocada). Os anexos guardados continuam no aviso. | [inbox.ts:236](../src/app/_shared/services/local/inbox.ts#L236) `resendEmail` |
| `mensagens/reenviar-whatsapp` | `(key)` | equipe | automacoes | automacoes | Reenvio de um aviso automático cujo WhatsApp falhou (desconectado, número inválido corrigido, 3 tentativas esgotadas). Volta para a fila com novas tentativas; a chave do aviso continua a mesma, então não duplica. | [inbox.ts:222](../src/app/_shared/services/local/inbox.ts#L222) `resendWhatsapp` |
| `mensagens/registrar-envio` | `(target, channel, title, body)` | equipe | — | clientes, alunos, inscricoes, termos, ocorrencias, financeiro, solicitacoes-baixa, formaturas | Envio pelo WhatsApp (wa.me) ou e-mail (mailto) feito no aparelho da equipe: fica registrado na fila de mensagens e no histórico do aluno. | [course.ts:350](../src/app/_shared/services/local/course.ts#L350) `logMessage` |
| `mensagens/salvar-contato` | `(input)` | equipe | automacoes | automacoes | — | [inbox.ts:187](../src/app/_shared/services/local/inbox.ts#L187) `saveContact` |
| `mensagens/simular-recebida` | `(id, body)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Só na demonstração: simula o contato respondendo, para testar fila, não lidas e avisos. | [inbox.ts:180](../src/app/_shared/services/local/inbox.ts#L180) `simulateIncoming` |
| `mensagens/transferir` | `(id, queue)` | equipe | — | automacoes | — | [inbox.ts:154](../src/app/_shared/services/local/inbox.ts#L154) `transferConversation` |

## mesas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `mesas/cancelar-reserva` | `(eventId, tableId, reservationId)` | equipe | catalogo | eventos/mesas | — | [eventTables.ts:70](../src/app/_shared/services/local/eventTables.ts#L70) `cancelEventTableReservation` |
| `mesas/reservar` | `(eventId, tableId, input)` | equipe | catalogo | eventos/mesas | — | [eventTables.ts:47](../src/app/_shared/services/local/eventTables.ts#L47) `reserveEventTable` |
| `mesas/salvar` | `(eventId, input)` | equipe | catalogo | eventos/mesas | — | [eventTables.ts:23](../src/app/_shared/services/local/eventTables.ts#L23) `saveEventTable` |

## ocorrencias

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `ocorrencias/abrir` | `(id, reason)` | equipe | termos | ocorrencias | — | [workflow.ts:391](../src/app/_shared/services/local/workflow.ts#L391) `fileIncident` |
| `ocorrencias/resolver` | `(id, decision, resolution)` | equipe | termos | ocorrencias | — | [workflow.ts:399](../src/app/_shared/services/local/workflow.ts#L399) `resolveIncident` |

## pagamentos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pagamentos/baixa` | `(id, target, reason, payment?)` | equipe | financeiro | financeiro | — | [commerce.ts:397](../src/app/_shared/services/local/commerce.ts#L397) `settleOrder` |
| `pagamentos/escolher-forma` | `(id, method, holders, Array<TicketHolder \| string>>)` | conta (cliente logado) | — | — | — | [commerce.ts:308](../src/app/_shared/services/local/commerce.ts#L308) `selectPayment` |
| `pagamentos/reabrir` | `(id)` | conta (cliente logado) | — | — | — | [commerce.ts:453](../src/app/_shared/services/local/commerce.ts#L453) `retryOrder` |
| `pagamentos/simular` | `(id, method, holders, Array<TicketHolder \| string>>)` | conta (cliente logado) | — | — | — | [commerce.ts:348](../src/app/_shared/services/local/commerce.ts#L348) `simulatePayment` |

## pedidos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pedidos/criar` | `(lines, requestKey)` | conta (cliente logado) | — | — | — | [commerce.ts:113](../src/app/_shared/services/local/commerce.ts#L113) `createCartOrder` |

## pendencias

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pendencias/abrir` | `(enrollmentId, input)` | equipe | — | alunos | — | [pendencies.ts:176](../src/app/_shared/services/local/pendencies.ts#L176) `openPendency` |
| `pendencias/entregar-ingressos` | `(enrollmentId, lessonId, markPresent)` | equipe | — | alunos | Entrega dos ingressos pelo cadastro do aluno, numa aula já aberta ou encerrada: registra a presença nessa aula (se marcado) e guarda em qual aula a entrega foi feita. A equipe entrega mesmo com termo ou pagamento pendente. | [pendencies.ts:321](../src/app/_shared/services/local/pendencies.ts#L321) `deliverStudentTickets` |
| `pendencias/liberar` | `(enrollmentId, justification)` | equipe | — | alunos | — | [pendencies.ts:301](../src/app/_shared/services/local/pendencies.ts#L301) `releaseStudent` |
| `pendencias/liberar-varios` | `(enrollmentIds, justification)` | equipe | — | alunos | Reativar vários de uma vez (lista de Alunos › Bloqueados › Selecionar todos). | [pendencies.ts:309](../src/app/_shared/services/local/pendencies.ts#L309) `releaseStudents` |
| `pendencias/reativar` | `(enrollmentId, justification, confirmed)` | equipe | — | alunos | Reativação: justificativa obrigatória e confirmação de cada suspensão aberta. Termo, pagamentos e as demais pendências continuam como estão; se sobrar suspensão que a pessoa não pode resolver, nada muda. | [pendencies.ts:240](../src/app/_shared/services/local/pendencies.ts#L240) `reactivate` |
| `pendencias/regularizar` | `(enrollmentId, pendencyId, action, note, evidence = '')` | equipe | — | alunos | Uma ação sobre uma pendência. Nada aqui reativa a inscrição: a suspensão só sai em pendencias/reativar. | [pendencies.ts:198](../src/app/_shared/services/local/pendencies.ts#L198) `regularize` |

## perfis

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `perfis/excluir` | `(id)` | equipe | — | configuracoes/perfis | — | [settings.ts:182](../src/app/_shared/services/local/settings.ts#L182) `deleteAccessProfile` |
| `perfis/restaurar` | `(id)` | equipe | — | configuracoes/perfis | Devolve um perfil padrão excluído, com as permissões originais. | [settings.ts:198](../src/app/_shared/services/local/settings.ts#L198) `restoreAccessProfile` |
| `perfis/salvar` | `(input)` | equipe | — | configuracoes/perfis | — | [settings.ts:153](../src/app/_shared/services/local/settings.ts#L153) `saveAccessProfile` |

## site

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `site/restaurar` | `(section)` | equipe | configuracoes | configuracoes/site | — | [settings.ts:255](../src/app/_shared/services/local/settings.ts#L255) `resetSiteContent` |
| `site/salvar` | `(section, value)` | equipe | configuracoes | configuracoes/site | — | [settings.ts:244](../src/app/_shared/services/local/settings.ts#L244) `saveSiteContent` |

## suporte

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `suporte/recuperacoes` | `(—)` | equipe | alunos | clientes | — | [adminCatalog.ts:130](../src/app/_shared/services/local/adminCatalog.ts#L130) `listRecoveryForSupport` |

## termos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `termos/aceitar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração local: sem servidor, o snapshot e a imagem da assinatura ficam no próprio registro do aceite. | [termSigning.ts:98](../src/app/_shared/services/local/termSigning.ts#L98) `signTerm` |
| `termos/aceite-abrir` | `(token)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:213](../src/app/_shared/services/local/termAcceptance.ts#L213) `openTermRequest` |
| `termos/aceite-codigo` | `(token)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: sem envio real, a página mostra o código num aviso de demonstração. | [termAcceptance.ts:243](../src/app/_shared/services/local/termAcceptance.ts#L243) `sendTermCode` |
| `termos/aceite-confirmar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:301](../src/app/_shared/services/local/termAcceptance.ts#L301) `confirmTermAcceptance` |
| `termos/aceite-recusar` | `(token, reason = '')` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:318](../src/app/_shared/services/local/termAcceptance.ts#L318) `refuseTermByLink` |
| `termos/anexar-fisico` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: o arquivo fica no próprio registro (até 1,5 MB). No servidor, POST /api/termos/fisico guarda o arquivo original na área privada do Cloudflare R2 (comando bloqueado). | [termAcceptance.ts:366](../src/app/_shared/services/local/termAcceptance.ts#L366) `attachPhysicalTerm` |
| `termos/assinatura-papel` | `(enrollmentId)` | equipe | termos | termos | Termo assinado no papel, na aula: a equipe registra o aceite da versão vigente. | [course.ts:77](../src/app/_shared/services/local/course.ts#L77) `registerPaperTerm` |
| `termos/desfazer-papel` | `(enrollmentId, reason)` | equipe | termos | termos | Desfaz um aceite em papel registrado por engano: o aluno volta a assinar online na Minha Conta. Só o papel pode ser desfeito (o termo assinado online é definitivo). O motivo fica na auditoria; cotas já entregues continuam valendo. | [course.ts:104](../src/app/_shared/services/local/course.ts#L104) `undoPaperTerm` |
| `termos/enviar` | `(groupId, enrollmentIds, input)` | equipe | termos | termos | Envia o termo vigente aos alunos escolhidos, com prazo para o aceite. O termo fica liberado na Área do Aluno na hora. | [deadlines.ts:129](../src/app/_shared/services/local/deadlines.ts#L129) `sendTerms` |
| `termos/liberar-online` | `(enrollmentId)` | equipe | termos | termos | Libera a assinatura online antes do fim da primeira aula, sem prazo (o "Enviar termo com prazo" também libera). | [course.ts:91](../src/app/_shared/services/local/course.ts#L91) `openOnlineTerm` |
| `termos/publicar` | `(value)` | equipe | termos | configuracoes/termo | — | [workflow.ts:246](../src/app/_shared/services/local/workflow.ts#L246) `publishTerm` |
| `termos/recusar` | `(enrollmentId, reason = '')` | conta (cliente logado) | — | — | Recusa pela Minha Conta (o próprio aluno, com a sessão). | [termAcceptance.ts:321](../src/app/_shared/services/local/termAcceptance.ts#L321) `refuseOwnTerm` |
| `termos/registrar-envio` | `(results)` | equipe | — | termos | — | [termAcceptance.ts:141](../src/app/_shared/services/local/termAcceptance.ts#L141) `recordTermDelivery` |
| `termos/revogar-solicitacao` | `(enrollmentId, requestId, reason = '')` | equipe | — | termos | — | [termAcceptance.ts:143](../src/app/_shared/services/local/termAcceptance.ts#L143) `revokeTermRequest` |
| `termos/solicitar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: o painel abre o WhatsApp/e-mail com a mensagem e registra o envio. No servidor, POST /api/termos/solicitacoes envia por e-mail ou prepara o link manual e registra o resultado (o comando fica bloqueado). | [termAcceptance.ts:122](../src/app/_shared/services/local/termAcceptance.ts#L122) `createTermRequests` |
| `termos/validar-fisico` | `(enrollmentId, physicalId, approve, note = '')` | equipe | termos | termos | Validação: só quem tem a permissão Termos. Aprovado, o aceite é registrado com o hash do arquivo original. | [termAcceptance.ts:373](../src/app/_shared/services/local/termAcceptance.ts#L373) `validatePhysicalTerm` |

## turmas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `turmas/arquivar` | `(id, archived)` | equipe | catalogo | turmas | — | [adminPeople.ts:86](../src/app/_shared/services/local/adminPeople.ts#L86) `archiveGroup` |
| `turmas/combinado-ingressos` | `(groupId, deal)` | equipe | financeiro | turmas, solicitacoes-baixa | Combinado de ingressos do documento mestre, por turma: evento, entrega, compromisso, cortesia e mesas. | [adminCatalog.ts:110](../src/app/_shared/services/local/adminCatalog.ts#L110) `saveTicketDeal` |
| `turmas/salvar` | `(input)` | equipe | catalogo | turmas | — | [adminCatalog.ts:70](../src/app/_shared/services/local/adminCatalog.ts#L70) `saveGroup` |
| `turmas/situacao` | `(id, stage)` | equipe | catalogo | turmas | — | [adminPeople.ts:95](../src/app/_shared/services/local/adminPeople.ts#L95) `setGroupStage` |

## usuarios

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `usuarios/atualizar` | `(id, input)` | equipe | — | configuracoes/usuarios | — | [settings.ts:100](../src/app/_shared/services/local/settings.ts#L100) `updateStaffUser` |
| `usuarios/criar` | `(input)` | equipe | — | configuracoes/usuarios | — | [settings.ts:98](../src/app/_shared/services/local/settings.ts#L98) `createStaffUser` |
| `usuarios/redefinir-senha` | `(id, value, mustChange?)` | equipe | — | configuracoes/usuarios | — | [settings.ts:151](../src/app/_shared/services/local/settings.ts#L151) `resetStaffPassword` |
