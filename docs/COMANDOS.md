# Catálogo de funções (comandos)

> Gerado por `npm run docs:comandos` (`scripts/doc-comandos.mjs`) a partir do código. Não edite à mão: altere o comentário acima do `command(...)` e rode o script de novo.

Cada regra de negócio de `src/app/_shared/services/local/*.ts` é registrada com `command('dominio/acao', impl)`. No modo `local` roda no navegador; no modo `server` o navegador chama `POST /api/painel/comandos/<dominio>/<acao>` com `{ "args": [...] }` e o servidor executa a mesma função numa transação do banco.

**Nível de acesso** (fixo, conferido antes da regra em `server/access.ts`): `público` (sem login), `conta` (cliente logado; a regra confere se o registro é dele), `equipe` (sessão do painel; a regra confere a permissão) e `bloqueado` (só existe no modo local; no servidor tem rota própria). **Permissão** é a capacidade exigida por `requireStaff`; **Telas** são as páginas do painel que precisam estar liberadas para perfis com menus escolhidos.

Total: **170** comandos em 33 domínios · público 4 · conta 11 · equipe 135 · bloqueado 20.

## Índice

[alunos](#alunos) · [aulas](#aulas) · [automacoes](#automacoes) · [avisos](#avisos) · [campanhas](#campanhas) · [carrinho](#carrinho) · [clientes](#clientes) · [comunicacao](#comunicacao) · [configuracoes](#configuracoes) · [conta](#conta) · [cotas](#cotas) · [crachas](#crachas) · [empresa](#empresa) · [equipe](#equipe) · [eventos](#eventos) · [excecoes](#excecoes) · [financeiro](#financeiro) · [formatura](#formatura) · [ingressos](#ingressos) · [inscricoes](#inscricoes) · [loja](#loja) · [mensagens](#mensagens) · [mesas](#mesas) · [ocorrencias](#ocorrencias) · [pagamentos](#pagamentos) · [pedidos](#pedidos) · [pendencias](#pendencias) · [perfis](#perfis) · [site](#site) · [suporte](#suporte) · [termos](#termos) · [turmas](#turmas) · [usuarios](#usuarios)

## alunos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `alunos/importar` | `(rows, options = {})` | equipe | alunos | alunos, inscricoes | — | [bulkImport.ts:221](../src/app/_shared/services/local/bulkImport.ts#L221) `importStudents` |
| `alunos/salvar` | `(input, platformAccess = false)` | equipe | alunos | alunos, inscricoes | Aluno = cliente + par e padrinhos. Os dados pessoais vêm do cadastro do cliente (módulo Clientes) e o acesso à plataforma de cursos é liberado aqui, com o usuário e a senha criados no cliente. | [course.ts:77](../src/app/_shared/services/local/course.ts#L77) `saveStudent` |

## aulas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `aulas/alterar` | `(groupId, lessonId, transition)` | equipe | frequencia | check-in | — | [workflow.ts:222](../src/app/_shared/services/local/workflow.ts#L222) `changeLesson` |
| `aulas/presenca` | `(groupId, lessonId, identifier, state, reason = '', offlineInput?)` | equipe | frequencia | check-in | — | [workflow.ts:260](../src/app/_shared/services/local/workflow.ts#L260) `registerAttendance` |

## automacoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `automacoes/duplicar` | `(id)` | equipe | — | configuracoes/mensagens | — | [automations.ts:327](../src/app/_shared/services/local/automations.ts#L327) `duplicateAutomation` |
| `automacoes/estado` | `(id, status, reason = '')` | equipe | — | configuracoes/mensagens | — | [automations.ts:303](../src/app/_shared/services/local/automations.ts#L303) `setAutomationStatus` |
| `automacoes/modelos-academicos` | `(—)` | equipe | — | configuracoes/mensagens | Calendário acadêmico: cria os modelos que ainda não existem, sempre em rascunho (nunca ativa nem dispara nada). | [automations.ts:339](../src/app/_shared/services/local/automations.ts#L339) `addAcademicPresets` |
| `automacoes/padrao` | `(id, status)` | equipe | — | configuracoes/mensagens | — | [automations.ts:353](../src/app/_shared/services/local/automations.ts#L353) `setBuiltinStatus` |
| `automacoes/salvar` | `(input, options = {})` | equipe | — | configuracoes/mensagens | — | [automations.ts:258](../src/app/_shared/services/local/automations.ts#L258) `saveAutomation` |

## avisos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `avisos/processar` | `(—)` | equipe | automacoes | automacoes | — | [workflow.ts:478](../src/app/_shared/services/local/workflow.ts#L478) `processNotices` |

## campanhas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `campanhas/arquivar` | `(id)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:257](../src/app/_shared/services/local/campaigns.ts#L257) `archiveCampaign` |
| `campanhas/cancelar` | `(id, reason)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:220](../src/app/_shared/services/local/campaigns.ts#L220) `cancelCampaign` |
| `campanhas/confirmar` | `(id, input)` | equipe | — | configuracoes/mensagens | Confirmação explícita: recalcula o público no servidor; se a lista mudou desde a prévia, a equipe revisa de novo. | [campaigns.ts:169](../src/app/_shared/services/local/campaigns.ts#L169) `confirmCampaign` |
| `campanhas/duplicar` | `(id)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:247](../src/app/_shared/services/local/campaigns.ts#L247) `duplicateCampaign` |
| `campanhas/pausar` | `(id)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:187](../src/app/_shared/services/local/campaigns.ts#L187) `pauseCampaign` |
| `campanhas/remover-destinatarios` | `(id, recipientIds)` | equipe | — | configuracoes/mensagens | Durante a pausa: tira pessoas dos envios que ainda não saíram (os já enviados continuam no histórico). | [campaigns.ts:235](../src/app/_shared/services/local/campaigns.ts#L235) `removeCampaignRecipients` |
| `campanhas/retomar` | `(id)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:198](../src/app/_shared/services/local/campaigns.ts#L198) `resumeCampaign` |
| `campanhas/salvar` | `(input)` | equipe | — | configuracoes/mensagens | — | [campaigns.ts:146](../src/app/_shared/services/local/campaigns.ts#L146) `saveCampaign` |

## carrinho

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `carrinho/adicionar` | `(line)` | público | — | — | — | [commerce.ts:67](../src/app/_shared/services/local/commerce.ts#L67) `upsertCart` |
| `carrinho/editar` | `(key?, quantity?, holders?)` | público | — | — | — | [commerce.ts:76](../src/app/_shared/services/local/commerce.ts#L76) `editCart` |

## clientes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `clientes/acesso` | `(clientId, enabled, reason = '')` | equipe | — | clientes | ---------------------------------------------------------------- desativar e reativar o acesso Desativar não exclui o cliente nem mexe em inscrições, pedidos e ingressos; derruba as sessões (no servidor, ao gravar). | [clients.ts:453](../src/app/_shared/services/local/clients.ts#L453) `setClientAccess` |
| `clientes/arquivar` | `(clientId, reason)` | equipe | — | clientes | — | [clients.ts:494](../src/app/_shared/services/local/clients.ts#L494) `archiveClient` |
| `clientes/convite` | `(clientId)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: gera o link no navegador (não há envio de e-mail). | [clients.ts:403](../src/app/_shared/services/local/clients.ts#L403) `inviteClient` |
| `clientes/convite-abrir` | `(token)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | No servidor estas duas viram POST /api/clientes/convite (abrir/aceitar); bloqueadas em /api/painel/comandos. | [clients.ts:448](../src/app/_shared/services/local/clients.ts#L448) `openInvite` |
| `clientes/convite-aceitar` | `(token, password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [clients.ts:449](../src/app/_shared/services/local/clients.ts#L449) `acceptInviteCommand` |
| `clientes/exportar` | `(count, filters)` | equipe | — | clientes | Exportação: a permissão é conferida no servidor e o download fica no histórico (sem dados pessoais no registro). | [clients.ts:521](../src/app/_shared/services/local/clients.ts#L521) `registerClientExport` |
| `clientes/importar` | `(rows, options = {})` | equipe | — | clientes | — | [bulkImport.ts:220](../src/app/_shared/services/local/bulkImport.ts#L220) `importClients` |
| `clientes/reativar` | `(clientId)` | equipe | — | clientes | — | [clients.ts:509](../src/app/_shared/services/local/clients.ts#L509) `reactivateClient` |
| `clientes/redefinir-senha` | `(clientId, next, mustChange = true)` | equipe | — | clientes | Nova senha definida pela equipe (legado, mantido para as integrações antigas). No painel, o caminho é o convite. | [clients.ts:318](../src/app/_shared/services/local/clients.ts#L318) `resetClientPassword` |
| `clientes/salvar` | `(input, options?)` | equipe | — | clientes, alunos, inscricoes | Cria ou edita o cliente. Acesso: convite por e-mail (a pessoa define a senha); aluno: perfil criado na mesma operação. | [clients.ts:292](../src/app/_shared/services/local/clients.ts#L292) `saveClient` |
| `clientes/tornar-aluno` | `(clientId)` | equipe | — | clientes, alunos, inscricoes | Cadastrar um cliente existente como aluno (sem inscrição, termo, ingresso ou crachá). | [clients.ts:295](../src/app/_shared/services/local/clients.ts#L295) `makeClientStudent` |

## comunicacao

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `comunicacao/configurar` | `(input)` | equipe | — | configuracoes/mensagens, automacoes | — | [automations.ts:382](../src/app/_shared/services/local/automations.ts#L382) `saveCommSettings` |

## configuracoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `configuracoes/certificado` | `(input)` | equipe | configuracoes | configuracoes/certificado | — | [course.ts:454](../src/app/_shared/services/local/course.ts#L454) `saveCertificateTemplate` |
| `configuracoes/mensagens` | `(input)` | equipe | configuracoes | configuracoes/mensagens | Modelos de mensagem: guarda só o que difere do padrão; texto vazio volta ao padrão. Campos desconhecidos são recusados. | [settings.ts:232](../src/app/_shared/services/local/settings.ts#L232) `saveMessageTemplates` |

## conta

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `conta/cadastrar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:100](../src/app/_shared/services/local/accounts.ts#L100) `register` |
| `conta/entrar` | `(identifier, password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:121](../src/app/_shared/services/local/accounts.ts#L121) `signIn` |
| `conta/entrar-demonstracao` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:129](../src/app/_shared/services/local/accounts.ts#L129) `enterDemo` |
| `conta/perfil` | `(input)` | conta (cliente logado) | — | — | — | [accounts.ts:151](../src/app/_shared/services/local/accounts.ts#L151) `saveProfile` |
| `conta/recuperar-senha` | `(identifier)` | público | — | — | — | [accounts.ts:153](../src/app/_shared/services/local/accounts.ts#L153) `requestRecovery` |
| `conta/redefinir-senha` | `(token, password)` | público | — | — | — | [accounts.ts:184](../src/app/_shared/services/local/accounts.ts#L184) `resetPassword` |
| `conta/sair` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [accounts.ts:133](../src/app/_shared/services/local/accounts.ts#L133) `signOutLocal` |
| `conta/trocar-senha` | `(current, next)` | conta (cliente logado) | — | — | Troca obrigatória da senha temporária (e troca comum): confere a atual e aplica a política de senha do painel. | [accounts.ts:203](../src/app/_shared/services/local/accounts.ts#L203) `changePassword` |

## cotas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `cotas/adicionar` | `(enrollmentId, quantity, reason)` | equipe | financeiro | solicitacoes-baixa | Ingressos a mais pedidos pelo aluno (na aula ou pelo WhatsApp). | [course.ts:143](../src/app/_shared/services/local/course.ts#L143) `addExtraTickets` |
| `cotas/assinar-recebimento` | `(enrollmentId, codes, signature, signer = '', requestId = '')` | equipe | — | alunos, check-in, solicitacoes-baixa | Recibo da entrega: o aluno (ou quem retira por ele) assina no quadro os ingressos que recebeu agora. Vale para ingressos ainda válidos e sem recibo; a assinatura fica na inscrição, como prova da entrega. requestId: repetir a mesma tentativa devolve o recibo já gravado, sem erro e sem duplicar. Mesmas permissões da entrega (Financeiro, Alunos ou Frequência): quem entrega na aula também regulariza o recibo. | [course.ts:270](../src/app/_shared/services/local/course.ts#L270) `signTicketReceipt` |
| `cotas/atualizar-solicitacao` | `(id, status, evidence = '')` | equipe | financeiro | solicitacoes-baixa | — | [workflow.ts:303](../src/app/_shared/services/local/workflow.ts#L303) `updateQuotaRequest` |
| `cotas/baixa-manual` | `(id, codes, evidence, payment?)` | equipe | financeiro | solicitacoes-baixa | Baixa de pagamento recebido fora da plataforma: a forma (Pix, dinheiro, cartão de débito ou crédito, transferência) e, opcional, a referência do comprovante. Sem a forma (chamadas antigas), a referência é obrigatória. | [workflow.ts:342](../src/app/_shared/services/local/workflow.ts#L342) `settleQuotaManually` |
| `cotas/beneficio` | `(id, decision, note = '')` | equipe | financeiro | solicitacoes-baixa | Benefício por vendas: cortesia vira um ingresso pago de valor zero; mesa fica registrada para a reserva no baile. | [course.ts:374](../src/app/_shared/services/local/course.ts#L374) `decideBenefit` |
| `cotas/cancelar-entrega` | `(enrollmentId, outcome, reason = '')` | equipe | financeiro | solicitacoes-baixa | Desfaz a entrega da cota (erro ou teste): fecha todos os ingressos ainda válidos do aluno e volta a cota para "não entregue". A entrega automática não refaz sozinha; só uma nova entrega da equipe (Entregar cotas, papel ou gerar da turma). | [course.ts:298](../src/app/_shared/services/local/course.ts#L298) `cancelQuotaDelivery` |
| `cotas/cortesia` | `(enrollmentId, input)` | equipe | financeiro | solicitacoes-baixa, alunos, inscricoes | — | [course.ts:161](../src/app/_shared/services/local/course.ts#L161) `grantTicketCourtesy` |
| `cotas/cortesia-desfazer` | `(enrollmentId, codes, reason)` | equipe | financeiro | solicitacoes-baixa, alunos, inscricoes | Desfaz a cortesia de ingressos que estavam em aberto: voltam ao valor anterior, em aberto, para baixa. Usado na portaria não volta. Ingressos de cortesia novos saem por "Cancelar ingressos" (cotas/devolver). | [course.ts:194](../src/app/_shared/services/local/course.ts#L194) `revokeTicketCourtesy` |
| `cotas/devolver` | `(enrollmentId, codes, outcome, reason = '')` | equipe | financeiro | solicitacoes-baixa | Devolução ou cancelamento de ingressos da cota (em aberto ou pagos; pago exige motivo e entra como estorno no financeiro). Usado na portaria e baixa em análise não saem. O ingresso sai do saldo do aluno e libera a vaga e o número no baile (a próxima entrega pode usar o mesmo número para outra pessoa). | [course.ts:227](../src/app/_shared/services/local/course.ts#L227) `closeQuotaTickets` |
| `cotas/editar-ingresso` | `(enrollmentId, code, input)` | equipe | financeiro | solicitacoes-baixa | Correção de um ingresso da cota: valor (enquanto em aberto), número do papel (único no baile e na capacidade) e portador. | [course.ts:317](../src/app/_shared/services/local/course.ts#L317) `editQuotaTicket` |
| `cotas/entregar` | `(groupId, enrollmentIds, input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | financeiro | — | Entrega a cota aos alunos escolhidos (quantidade e valor por ingresso) com prazo de pagamento. Quem já recebeu a cota tem só o prazo e os lembretes atualizados. Sem termo assinado, quando a turma exige, o aluno fica de fora. | [deadlines.ts:91](../src/app/_shared/services/local/deadlines.ts#L91) `deliverQuotas` |
| `cotas/gerar-turma` | `(groupId)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | financeiro | — | Entrega a cota (10 ingressos para o compromisso de 7) a todos os inscritos ativos da turma. Quem ainda não assinou o termo fica de fora quando a turma exige o termo. | [course.ts:124](../src/app/_shared/services/local/course.ts#L124) `issueGroupQuotas` |
| `cotas/registrar-papel` | `(enrollmentId, numbers, price?)` | equipe | financeiro | solicitacoes-baixa | Ingressos em papel entregues ao aluno (bloco impresso): entram na cota como os da plataforma, com os números do papel. A primeira entrega é a cota; as seguintes, adicionais. O termo não é exigido para entregar. | [course.ts:207](../src/app/_shared/services/local/course.ts#L207) `registerPaperQuota` |
| `cotas/solicitar-baixa` | `(id, codes)` | conta (cliente logado) | — | — | — | [workflow.ts:287](../src/app/_shared/services/local/workflow.ts#L287) `requestQuota` |

## crachas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `crachas/emitir` | `(enrollmentIds)` | equipe | — | crachas | — | [pendencies.ts:288](../src/app/_shared/services/local/pendencies.ts#L288) `issueBadges` |
| `crachas/resolver-lembrete` | `(enrollmentId)` | equipe | alunos | crachas | Administração (permissão Alunos): resolve manualmente o lembrete, preservando o registro na auditoria. | [badgeReminders.ts:37](../src/app/_shared/services/local/badgeReminders.ts#L37) `resolveBadgeReminder` |
| `crachas/salvar-lembrete` | `(enrollmentId, input)` | equipe | alunos | crachas | Administração (permissão Alunos): marca ou edita um lembrete interno de correção/reimpressão do crachá. | [badgeReminders.ts:20](../src/app/_shared/services/local/badgeReminders.ts#L20) `saveBadgeReminder` |

## empresa

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `empresa/salvar` | `(input)` | equipe | configuracoes | configuracoes/empresa | — | [settings.ts:217](../src/app/_shared/services/local/settings.ts#L217) `saveCompany` |

## equipe

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `equipe/entrar` | `(identifier, password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:65](../src/app/_shared/services/local/staffSession.ts#L65) `signInStaffCommand` |
| `equipe/entrar-demonstracao` | `(password)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:38](../src/app/_shared/services/local/staffSession.ts#L38) `signInDemoAdmin` |
| `equipe/perfil` | `(input)` | equipe | — | — | — | [settings.ts:121](../src/app/_shared/services/local/settings.ts#L121) `updateOwnStaffProfile` |
| `equipe/sair` | `(—)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [staffSession.ts:66](../src/app/_shared/services/local/staffSession.ts#L66) `signOutStaffCommand` |
| `equipe/trocar-senha` | `(current, next)` | equipe | — | — | Troca da senha temporária da equipe (obrigatória no primeiro acesso do administrador criado pelo .env). | [staffSession.ts:127](../src/app/_shared/services/local/staffSession.ts#L127) `changeStaffPassword` |

## eventos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `eventos/salvar` | `(input)` | equipe | catalogo | eventos | — | [adminCatalog.ts:49](../src/app/_shared/services/local/adminCatalog.ts#L49) `saveEvent` |

## excecoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `excecoes/autorizar` | `(enrollmentId, scope, reason, until?)` | equipe | — | alunos | — | [courseRules.ts:171](../src/app/_shared/services/local/courseRules.ts#L171) `grantException` |
| `excecoes/revogar` | `(enrollmentId, id, reason)` | equipe | — | alunos | — | [courseRules.ts:191](../src/app/_shared/services/local/courseRules.ts#L191) `revokeException` |

## financeiro

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `financeiro/lancar` | `(input)` | equipe | financeiro | financeiro/lancamentos | — | [finance.ts:19](../src/app/_shared/services/local/finance.ts#L19) `addLedgerEntry` |
| `financeiro/remover-lancamento` | `(id, reason)` | equipe | financeiro | financeiro/lancamentos | — | [finance.ts:40](../src/app/_shared/services/local/finance.ts#L40) `removeLedgerEntry` |

## formatura

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `formatura/dados` | `(id, values)` | conta (cliente logado) | — | — | — | [workflow.ts:437](../src/app/_shared/services/local/workflow.ts#L437) `saveGraduation` |
| `formatura/emitir` | `(id)` | equipe | formatura | formaturas | — | [workflow.ts:444](../src/app/_shared/services/local/workflow.ts#L444) `issueCertificate` |
| `formatura/emitir-turma` | `(groupId)` | equipe | formatura | formaturas | Formatura da turma: um certificado por aluno e um por casal de padrinhos. Quem não cumpre as presenças mínimas fica de fora. | [course.ts:427](../src/app/_shared/services/local/course.ts#L427) `issueGroupCertificates` |

## ingressos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `ingressos/check-in` | `(eventId, code)` | equipe | evento | check-in, eventos/ingressos | — | [workflow.ts:422](../src/app/_shared/services/local/workflow.ts#L422) `checkIn` |
| `ingressos/desvincular` | `(enrollmentIds, justification)` | equipe | financeiro | solicitacoes-baixa | Desvincula só os escolhidos que continuam elegíveis (nenhum pago, em análise, utilizado ou com recibo). Os códigos e números ficam registrados como cancelados; a inscrição volta a aguardar a entrega com assinatura. | [courseRules.ts:233](../src/app/_shared/services/local/courseRules.ts#L233) `unlinkTickets` |
| `ingressos/entregar` | `(enrollmentId, input)` | equipe | alunos | alunos, check-in, solicitacoes-baixa | — | [courseRules.ts:112](../src/app/_shared/services/local/courseRules.ts#L112) `deliverTickets` |
| `ingressos/numerar-antigos` | `(eventId)` | equipe | financeiro | check-in, eventos/ingressos | Numera os ingressos emitidos antes da numeração (menores números livres, na ordem de emissão), sem trocar o código. | [course.ts:366](../src/app/_shared/services/local/course.ts#L366) `numberOldTickets` |
| `ingressos/registrar-papel` | `(eventId, numbers, input)` | equipe | financeiro | check-in, eventos/ingressos | Ingressos em papel vendidos fora da plataforma (avulsos, já pagos): nome de quem comprou; valem na portaria pelo número. | [course.ts:350](../src/app/_shared/services/local/course.ts#L350) `registerPaperSale` |
| `ingressos/resgatar` | `(code, reason)` | equipe | financeiro | eventos/ingressos, solicitacoes-baixa | — | [ticketRescue.ts:63](../src/app/_shared/services/local/ticketRescue.ts#L63) `rescueTicket` |
| `ingressos/transferir` | `(code, enrollmentId, reason)` | equipe | financeiro | eventos/ingressos, solicitacoes-baixa | — | [ticketRescue.ts:74](../src/app/_shared/services/local/ticketRescue.ts#L74) `transferTicket` |

## inscricoes

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `inscricoes/anotacao` | `(id, note)` | equipe | alunos | alunos | — | [adminPeople.ts:66](../src/app/_shared/services/local/adminPeople.ts#L66) `addNote` |
| `inscricoes/cadastrar-equipe` | `(groupId, input, payment, release?, courtesy?, accessInvite?)` | equipe | alunos | inscricoes | accessInvite: na 1ª aula sai pelo WhatsApp o link para o aluno criar a senha e completar o cadastro (se ainda não tem acesso). | [commerce.ts:163](../src/app/_shared/services/local/commerce.ts#L163) `enrollByStaff` |
| `inscricoes/cancelar` | `(target, input)` | equipe | — | inscricoes, alunos | — | [enrollmentCancel.ts:82](../src/app/_shared/services/local/enrollmentCancel.ts#L82) `cancelEnrollment` |
| `inscricoes/compromisso` | `(id, value, reason)` | equipe | alunos | alunos | Acordo individual: muda só este aluno, nunca o padrão da turma nem o par. O motivo é interno. | [adminPeople.ts:76](../src/app/_shared/services/local/adminPeople.ts#L76) `adjustCommitment` |
| `inscricoes/contato` | `(enrollmentId, channel, reason, note = '')` | equipe | — | alunos, solicitacoes-baixa | Contato feito com o aluno (faltas, ingressos sem baixa, outros). | [course.ts:397](../src/app/_shared/services/local/course.ts#L397) `registerContact` |
| `inscricoes/convite-vinculo` | `(id)` | equipe | alunos | alunos | — | [workflow.ts:457](../src/app/_shared/services/local/workflow.ts#L457) `issueClaim` |
| `inscricoes/cortesia` | `(ids, input)` | equipe | financeiro | inscricoes, alunos, solicitacoes-baixa | Benefício individual ou do casal escolhido explicitamente; não altera dinheiro recebido nem ingressos emitidos. | [commerce.ts:314](../src/app/_shared/services/local/commerce.ts#L314) `grantEnrollmentCourtesy` |
| `inscricoes/cortesia-retirar` | `(id, reason)` | equipe | financeiro | inscricoes, alunos, solicitacoes-baixa | Retira a cortesia (registro errado ou regra que deixou de valer): o compromisso volta ao valor de antes da cortesia. | [commerce.ts:294](../src/app/_shared/services/local/commerce.ts#L294) `revokeEnrollmentCourtesy` |
| `inscricoes/editar` | `(orderId, cpf, changes)` | equipe | alunos, financeiro | inscricoes, alunos | — | [commerce.ts:330](../src/app/_shared/services/local/commerce.ts#L330) `editEnrollment` |
| `inscricoes/espera-incluir` | `(id, motive, note)` | equipe | alunos | inscricoes, alunos | Inscrição já cancelada (antes da lista existir, ou sem marcar a opção) entra na lista. | [waitlist.ts:58](../src/app/_shared/services/local/waitlist.ts#L58) `addToWaitlist` |
| `inscricoes/espera-retirar` | `(id, note)` | equipe | alunos | inscricoes, alunos | O aluno não vai voltar: sai da lista (o histórico fica). | [waitlist.ts:73](../src/app/_shared/services/local/waitlist.ts#L73) `removeFromWaitlist` |
| `inscricoes/importar` | `(rows, options = {})` | equipe | alunos | inscricoes | — | [bulkImport.ts:222](../src/app/_shared/services/local/bulkImport.ts#L222) `importEnrollments` |
| `inscricoes/liberar-fora-do-prazo` | `(groupId, password)` | equipe | alunos | inscricoes | Inscrição fora do prazo: a equipe confirma a própria senha e recebe uma liberação de uso único, válida por 15 minutos. | [staffSession.ts:105](../src/app/_shared/services/local/staffSession.ts#L105) `releaseLateSignup` |
| `inscricoes/reintegrar` | `(id, groupId, payment, release?)` | equipe | alunos, financeiro | inscricoes, alunos | Volta para uma turma: inscrição nova (mesmo aluno, par e padrinhos), com a cobrança escolhida pela equipe. Aproveitar uma inscrição que não foi paga é decisão de dinheiro: exige a permissão Financeiro. | [waitlist.ts:85](../src/app/_shared/services/local/waitlist.ts#L85) `reintegrate` |
| `inscricoes/reservar` | `(groupId, entries, expectedPrice, requestKey)` | conta (cliente logado) | — | — | — | [commerce.ts:128](../src/app/_shared/services/local/commerce.ts#L128) `createEnrollmentOrder` |
| `inscricoes/situacao` | `(id, situation, reason)` | equipe | alunos | alunos | — | [adminPeople.ts:56](../src/app/_shared/services/local/adminPeople.ts#L56) `setSituation` |
| `inscricoes/vincular` | `(token)` | conta (cliente logado) | — | — | — | [workflow.ts:466](../src/app/_shared/services/local/workflow.ts#L466) `claimEnrollment` |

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
| `mensagens/abrir` | `(—)` | equipe | automacoes | automacoes | Só a demonstração abre com conversas de exemplo; no servidor a central começa vazia e se enche pelo WhatsApp e pelo Instagram. | [inbox.ts:46](../src/app/_shared/services/local/inbox.ts#L46) `openInbox` |
| `mensagens/assumir` | `(id)` | equipe | — | automacoes | — | [inbox.ts:192](../src/app/_shared/services/local/inbox.ts#L192) `assumeConversation` |
| `mensagens/encerrar` | `(id)` | equipe | — | automacoes | — | [inbox.ts:259](../src/app/_shared/services/local/inbox.ts#L259) `closeConversation` |
| `mensagens/enviar` | `(id, body, note = false)` | equipe | — | automacoes | — | [inbox.ts:178](../src/app/_shared/services/local/inbox.ts#L178) `sendMessage` |
| `mensagens/excluir-fila` | `(keys)` | equipe | — | configuracoes/mensagens | Retira da fila sem apagar o aviso: lote atômico, permissão de cancelamento e revalidação antes de alterar. | [messageQueue.ts:20](../src/app/_shared/services/local/messageQueue.ts#L20) `excludeQueuedMessages` |
| `mensagens/iniciar` | `(contactId, channel, queue)` | equipe | automacoes | automacoes | — | [inbox.ts:302](../src/app/_shared/services/local/inbox.ts#L302) `startConversation` |
| `mensagens/marcar-lida` | `(id)` | equipe | — | automacoes | — | [inbox.ts:273](../src/app/_shared/services/local/inbox.ts#L273) `markRead` |
| `mensagens/reabrir` | `(id)` | equipe | — | automacoes | — | [inbox.ts:267](../src/app/_shared/services/local/inbox.ts#L267) `reopenConversation` |
| `mensagens/reenviar-email` | `(key)` | equipe | automacoes | automacoes | Reenvio de um e-mail automático que falhou (Gmail fora, senha de app trocada). Os anexos guardados continuam no aviso. | [inbox.ts:334](../src/app/_shared/services/local/inbox.ts#L334) `resendEmail` |
| `mensagens/reenviar-whatsapp` | `(key)` | equipe | automacoes | automacoes | Reenvio de um aviso automático cujo WhatsApp falhou (desconectado, número inválido corrigido, 3 tentativas esgotadas). Volta para a fila com novas tentativas; a chave do aviso continua a mesma, então não duplica. | [inbox.ts:318](../src/app/_shared/services/local/inbox.ts#L318) `resendWhatsapp` |
| `mensagens/registrar-envio` | `(target, channel, title, body)` | equipe | — | clientes, alunos, inscricoes, termos, financeiro, solicitacoes-baixa, formaturas | Envio pelo WhatsApp (wa.me) ou e-mail (mailto) feito no aparelho da equipe: fica registrado na fila de mensagens e no histórico do aluno. | [course.ts:409](../src/app/_shared/services/local/course.ts#L409) `logMessage` |
| `mensagens/salvar-contato` | `(input)` | equipe | automacoes | automacoes | — | [inbox.ts:283](../src/app/_shared/services/local/inbox.ts#L283) `saveContact` |
| `mensagens/simular-recebida` | `(id, body)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Só na demonstração: simula o contato respondendo, para testar fila, não lidas e avisos. | [inbox.ts:276](../src/app/_shared/services/local/inbox.ts#L276) `simulateIncoming` |
| `mensagens/transferir` | `(id, queue)` | equipe | — | automacoes | — | [inbox.ts:249](../src/app/_shared/services/local/inbox.ts#L249) `transferConversation` |
| `mensagens/transferir-atendente` | `(id, userId)` | equipe | — | automacoes | Transferência para outro atendente (mesma fila ou outra): a conversa sai do "Meus" de quem passou. | [inbox.ts:204](../src/app/_shared/services/local/inbox.ts#L204) `transferToAgent` |
| `mensagens/vincular-contato` | `(contactId, accountId)` | equipe | automacoes | automacoes | Vincula (ou desvincula) o contato a um cadastro de cliente; com telefone compartilhado, a equipe escolhe a pessoa. | [inbox.ts:217](../src/app/_shared/services/local/inbox.ts#L217) `linkContact` |

## mesas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `mesas/cancelar-reserva` | `(eventId, tableId, reservationId, options?)` | equipe | catalogo, financeiro | eventos/mesas | Cancelar a reserva ou a venda: a mesa volta a ficar livre. Venda paga: refund=true lança a saída (devolução do valor, exige Financeiro); sem devolução, o valor fica no caixa e o cancelamento é registrado com o motivo. | [eventTables.ts:233](../src/app/_shared/services/local/eventTables.ts#L233) `cancelEventTableReservation` |
| `mesas/editar-todas` | `(eventId, input)` | equipe | catalogo | eventos/mesas | Editar todas as mesas do evento de uma vez (lugares, valor e/ou formato). O valor novo não muda reserva ou venda feita; os lugares precisam comportar as pessoas de cada reserva atual. | [eventTables.ts:125](../src/app/_shared/services/local/eventTables.ts#L125) `updateEventTables` |
| `mesas/excluir` | `(eventId, tableId)` | equipe | catalogo | eventos/mesas | — | [eventTables.ts:159](../src/app/_shared/services/local/eventTables.ts#L159) `removeEventTable` |
| `mesas/gerar` | `(eventId, input)` | equipe | catalogo | eventos/mesas | Várias mesas de uma vez (ex.: 1 a 40, 8 lugares, R$ 150), numeradas em sequência e dispostas em grade no mapa. | [eventTables.ts:105](../src/app/_shared/services/local/eventTables.ts#L105) `createEventTables` |
| `mesas/liberar-vencidas` | `(eventId)` | equipe | catalogo | eventos/mesas | Retira de uma vez as reservas sem pagamento quando o dia do evento chegou: as mesas voltam a ficar livres para vender. | [eventTables.ts:258](../src/app/_shared/services/local/eventTables.ts#L258) `releaseOverdueTables` |
| `mesas/pagar` | `(eventId, tableId, reservationId, payment)` | equipe | financeiro | eventos/mesas | Pagamento de uma reserva a pagar: vira venda e lança a entrada no Financeiro. | [eventTables.ts:216](../src/app/_shared/services/local/eventTables.ts#L216) `payEventTable` |
| `mesas/planta` | `(eventId, image)` | equipe | catalogo | eventos/mesas | Planta do salão (imagem enviada pelo upload do painel) ou nenhuma (o mapa fica num fundo liso). | [eventTables.ts:168](../src/app/_shared/services/local/eventTables.ts#L168) `saveTableMap` |
| `mesas/posicionar` | `(eventId, positions)` | equipe | catalogo | eventos/mesas | Posições depois de arrastar no mapa (várias de uma vez); não mexe em reserva nem valor. | [eventTables.ts:146](../src/app/_shared/services/local/eventTables.ts#L146) `placeEventTables` |
| `mesas/reservar` | `(eventId, tableId, input)` | equipe | catalogo, financeiro | eventos/mesas | Reserva (a pagar) ou venda paga na hora (payment, exige a permissão Financeiro). O valor é o da mesa naquele momento. | [eventTables.ts:180](../src/app/_shared/services/local/eventTables.ts#L180) `reserveEventTable` |
| `mesas/salvar` | `(eventId, input)` | equipe | catalogo | eventos/mesas | — | [eventTables.ts:77](../src/app/_shared/services/local/eventTables.ts#L77) `saveEventTable` |

## ocorrencias

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `ocorrencias/abrir` | `(id, reason)` | equipe | — | alunos, termos | — | [workflow.ts:486](../src/app/_shared/services/local/workflow.ts#L486) `fileIncident` |
| `ocorrencias/resolver` | `(id, decision, resolution)` | equipe | — | alunos, termos | — | [workflow.ts:495](../src/app/_shared/services/local/workflow.ts#L495) `resolveIncident` |

## pagamentos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pagamentos/baixa` | `(id, target, reason, payment?)` | equipe | financeiro | financeiro | — | [commerce.ts:506](../src/app/_shared/services/local/commerce.ts#L506) `settleOrder` |
| `pagamentos/escolher-forma` | `(id, method, holders, Array<TicketHolder \| string>>)` | conta (cliente logado) | — | — | — | [commerce.ts:414](../src/app/_shared/services/local/commerce.ts#L414) `selectPayment` |
| `pagamentos/reabrir` | `(id)` | conta (cliente logado) | — | — | — | [commerce.ts:563](../src/app/_shared/services/local/commerce.ts#L563) `retryOrder` |
| `pagamentos/simular` | `(id, method, holders, Array<TicketHolder \| string>>)` | conta (cliente logado) | — | — | — | [commerce.ts:454](../src/app/_shared/services/local/commerce.ts#L454) `simulatePayment` |

## pedidos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pedidos/criar` | `(lines, requestKey)` | conta (cliente logado) | — | — | — | [commerce.ts:115](../src/app/_shared/services/local/commerce.ts#L115) `createCartOrder` |

## pendencias

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `pendencias/abrir` | `(enrollmentId, input)` | equipe | — | alunos | — | [pendencies.ts:201](../src/app/_shared/services/local/pendencies.ts#L201) `openPendency` |
| `pendencias/liberar` | `(enrollmentId, justification)` | equipe | — | alunos | — | [pendencies.ts:330](../src/app/_shared/services/local/pendencies.ts#L330) `releaseStudent` |
| `pendencias/liberar-varios` | `(enrollmentIds, justification)` | equipe | — | alunos | Reativar vários de uma vez (lista de Alunos › Bloqueados › Selecionar todos). | [pendencies.ts:338](../src/app/_shared/services/local/pendencies.ts#L338) `releaseStudents` |
| `pendencias/reativar` | `(enrollmentId, justification, confirmed)` | equipe | — | alunos | Reativação: justificativa obrigatória e confirmação de cada suspensão aberta. Termo, pagamentos e as demais pendências continuam como estão; se sobrar suspensão que a pessoa não pode resolver, nada muda. | [pendencies.ts:265](../src/app/_shared/services/local/pendencies.ts#L265) `reactivate` |
| `pendencias/reavaliar-faltas` | `(pendencyIds, justification)` | equipe | alunos | alunos | — | [courseRules.ts:265](../src/app/_shared/services/local/courseRules.ts#L265) `reviewAbsenceBlocks` |
| `pendencias/regularizar` | `(enrollmentId, pendencyId, action, note, evidence = '')` | equipe | — | alunos | Uma ação sobre uma pendência. Nada aqui reativa a inscrição: a suspensão só sai em pendencias/reativar. | [pendencies.ts:223](../src/app/_shared/services/local/pendencies.ts#L223) `regularize` |

## perfis

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `perfis/excluir` | `(id)` | equipe | — | configuracoes/perfis | — | [settings.ts:190](../src/app/_shared/services/local/settings.ts#L190) `deleteAccessProfile` |
| `perfis/restaurar` | `(id)` | equipe | — | configuracoes/perfis | Devolve um perfil padrão excluído, com as permissões originais. | [settings.ts:206](../src/app/_shared/services/local/settings.ts#L206) `restoreAccessProfile` |
| `perfis/salvar` | `(input)` | equipe | — | configuracoes/perfis | — | [settings.ts:154](../src/app/_shared/services/local/settings.ts#L154) `saveAccessProfile` |

## site

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `site/restaurar` | `(section)` | equipe | configuracoes | configuracoes/site | — | [settings.ts:264](../src/app/_shared/services/local/settings.ts#L264) `resetSiteContent` |
| `site/salvar` | `(section, value)` | equipe | configuracoes | configuracoes/site | — | [settings.ts:253](../src/app/_shared/services/local/settings.ts#L253) `saveSiteContent` |

## suporte

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `suporte/recuperacoes` | `(—)` | equipe | alunos | clientes | — | [adminCatalog.ts:132](../src/app/_shared/services/local/adminCatalog.ts#L132) `listRecoveryForSupport` |

## termos

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `termos/aceitar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração local: sem servidor, o snapshot e a imagem da assinatura ficam no próprio registro do aceite. | [termSigning.ts:112](../src/app/_shared/services/local/termSigning.ts#L112) `signTerm` |
| `termos/aceite-abrir` | `(token)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:228](../src/app/_shared/services/local/termAcceptance.ts#L228) `openTermRequest` |
| `termos/aceite-codigo` | `(token)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: sem envio real, a página mostra o código num aviso de demonstração. | [termAcceptance.ts:258](../src/app/_shared/services/local/termAcceptance.ts#L258) `sendTermCode` |
| `termos/aceite-confirmar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:316](../src/app/_shared/services/local/termAcceptance.ts#L316) `confirmTermAcceptance` |
| `termos/aceite-recusar` | `(token, reason = '')` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | — | [termAcceptance.ts:333](../src/app/_shared/services/local/termAcceptance.ts#L333) `refuseTermByLink` |
| `termos/anexar-fisico` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: o arquivo fica no próprio registro (até 1,5 MB). No servidor, POST /api/termos/fisico guarda o arquivo original na área privada do Cloudflare R2 (comando bloqueado). | [termAcceptance.ts:381](../src/app/_shared/services/local/termAcceptance.ts#L381) `attachPhysicalTerm` |
| `termos/assinatura-papel` | `(enrollmentId)` | equipe | termos | termos | Termo assinado no papel, na aula: a equipe registra o aceite da versão vigente. | [course.ts:80](../src/app/_shared/services/local/course.ts#L80) `registerPaperTerm` |
| `termos/desfazer-papel` | `(enrollmentId, reason)` | equipe | termos | termos | Desfaz um aceite em papel registrado por engano: o aluno volta a assinar online na Minha Conta. Só o papel pode ser desfeito (o termo assinado online é definitivo). O motivo fica na auditoria; cotas já entregues continuam valendo. | [course.ts:107](../src/app/_shared/services/local/course.ts#L107) `undoPaperTerm` |
| `termos/enviar` | `(groupId, enrollmentIds, input)` | equipe | termos | termos | Envia o termo vigente aos alunos escolhidos, com prazo para o aceite. O termo fica liberado na Área do Aluno na hora. | [deadlines.ts:136](../src/app/_shared/services/local/deadlines.ts#L136) `sendTerms` |
| `termos/liberar-online` | `(enrollmentId)` | equipe | termos | termos | Libera a assinatura online antes do fim da primeira aula, sem prazo (o "Enviar termo com prazo" também libera). | [course.ts:94](../src/app/_shared/services/local/course.ts#L94) `openOnlineTerm` |
| `termos/publicar` | `(value)` | equipe | termos | configuracoes/termo | — | [workflow.ts:264](../src/app/_shared/services/local/workflow.ts#L264) `publishTerm` |
| `termos/recusar` | `(enrollmentId, reason = '')` | conta (cliente logado) | — | — | Recusa pela Minha Conta (o próprio aluno, com a sessão). | [termAcceptance.ts:336](../src/app/_shared/services/local/termAcceptance.ts#L336) `refuseOwnTerm` |
| `termos/registrar-envio` | `(results)` | equipe | — | termos | — | [termAcceptance.ts:156](../src/app/_shared/services/local/termAcceptance.ts#L156) `recordTermDelivery` |
| `termos/revogar-solicitacao` | `(enrollmentId, requestId, reason = '')` | equipe | — | termos | — | [termAcceptance.ts:158](../src/app/_shared/services/local/termAcceptance.ts#L158) `revokeTermRequest` |
| `termos/solicitar` | `(input)` | bloqueado (404 em /api/painel/comandos; tem rota própria) | — | — | Demonstração: o painel abre o WhatsApp/e-mail com a mensagem e registra o envio. No servidor, POST /api/termos/solicitacoes envia por e-mail ou prepara o link manual e registra o resultado (o comando fica bloqueado). | [termAcceptance.ts:137](../src/app/_shared/services/local/termAcceptance.ts#L137) `createTermRequests` |
| `termos/validar-fisico` | `(enrollmentId, physicalId, approve, note = '')` | equipe | termos | termos | Validação: só quem tem a permissão Termos. Aprovado, o aceite é registrado com o hash do arquivo original. | [termAcceptance.ts:388](../src/app/_shared/services/local/termAcceptance.ts#L388) `validatePhysicalTerm` |

## turmas

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `turmas/arquivar` | `(id, archived)` | equipe | catalogo | turmas | — | [adminPeople.ts:88](../src/app/_shared/services/local/adminPeople.ts#L88) `archiveGroup` |
| `turmas/calendario` | `(groupId, input, notify)` | equipe | catalogo | turmas | — | [lessonCalendar.ts:70](../src/app/_shared/services/local/lessonCalendar.ts#L70) `saveLessonCalendar` |
| `turmas/combinado-ingressos` | `(groupId, deal)` | equipe | financeiro | turmas, solicitacoes-baixa | Combinado de ingressos do documento mestre, por turma: evento, entrega, compromisso, cortesia e mesas. | [adminCatalog.ts:110](../src/app/_shared/services/local/adminCatalog.ts#L110) `saveTicketDeal` |
| `turmas/salvar` | `(input)` | equipe | catalogo | turmas | — | [adminCatalog.ts:70](../src/app/_shared/services/local/adminCatalog.ts#L70) `saveGroup` |
| `turmas/situacao` | `(id, stage)` | equipe | catalogo | turmas | — | [adminPeople.ts:97](../src/app/_shared/services/local/adminPeople.ts#L97) `setGroupStage` |

## usuarios

| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |
|---|---|---|---|---|---|---|
| `usuarios/atualizar` | `(id, input)` | equipe | — | configuracoes/usuarios | — | [settings.ts:101](../src/app/_shared/services/local/settings.ts#L101) `updateStaffUser` |
| `usuarios/criar` | `(input)` | equipe | — | configuracoes/usuarios | — | [settings.ts:99](../src/app/_shared/services/local/settings.ts#L99) `createStaffUser` |
| `usuarios/redefinir-senha` | `(id, value, mustChange?)` | equipe | — | configuracoes/usuarios | — | [settings.ts:152](../src/app/_shared/services/local/settings.ts#L152) `resetStaffPassword` |
