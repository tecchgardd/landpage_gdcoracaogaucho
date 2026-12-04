# Status da implementação

Atualizado em 03/12/2026. Legenda: **IMPL** implementado · **PARCIAL** parcialmente implementado · **CORRIGIR** necessita correção · **NÃO IMPL** · **EXTERNA** dependência externa · **VALIDAR** aguardando validação do cliente.

"Implementado" aqui significa implementado e testado **no modo local** (especificação executável). No modo API, depende do backend (`backend_coracaogaucho`), que não está neste workspace.

| Módulo | Funcionalidade | Status | Arquivos | Testes | Pendências / dependências |
|---|---|---|---|---|---|
| Conta | Cadastro completo, CPF/e-mail únicos, login CPF ou e-mail, recuperação | IMPL (local) | `local/accounts.ts`, `AuthScreen.tsx` | `local-flows` | Backend: better-auth; recuperação real por canal verificado (EXTERNA) |
| Conta | Retorno ao fluxo e mescla do carrinho após login | IMPL | `accounts.ts#beginSession`, `returnTo` | `local-flows` | — |
| Minha Conta | Dashboard por aquisições (curso, primeira/próxima aula, ficha, QR, termo, caminhada, financeiro, coquetel, formatura, cursos online, ingressos, pedidos pendentes) | IMPL (local) | `AccountDashboard.tsx`, `JourneyCards.tsx`, `journey.ts` | `local-flows` (dashboard) + inspeção visual desktop/mobile | Modo API: exibe módulos genéricos; precisa de endpoints de jornada (ver CONTRATO_BACKEND) |
| Minha Conta | Estados: carregando, erro por módulo, vazio, pedido pendente, ativa/cancelada, andamento/concluído, termo, entrega, saldo | IMPL | `AccountDashboard.tsx` | visual | — |
| Minha Conta | Menu pela matriz de acesso; Dispositivos dentro dos cursos | IMPL (local) | `Header.tsx`, `journey.ts#accountFeatures` | — | Modo API mostra todos os itens |
| Loja | Carrinho, checkout, recálculo de preço no servidor, idempotência | IMPL | `commerce.ts`, `checkout/page.tsx` | `payment-contract`, `local-flows` | Gateway real Asaas (EXTERNA) |
| Inscrição | Várias pessoas, uso dos dados do titular, matrícula individual por participante | IMPL | `inscricao/page.tsx`, `commerce.ts` | `local-flows` | — |
| Pagamento | Liberação somente pela confirmação do gateway; idempotência | IMPL (local) / EXTERNA | `commerce.ts#settleOrder` | `local-flows` | Webhook Asaas, conciliação, estorno real no backend |
| Pagamento | Reconciliação idempotente de pedidos pagos sem matrícula | IMPL (local) | `commerce.ts#reconcilePaidOrders`, `FinancePanel.tsx` | `local-flows` | Replicar no backend como job auditado |
| Matrícula | Número, QR não previsível, ficha com logo/curso/turma/professor/início/horário/local/par/padrinhos | IMPL | `EnrollmentDetail.tsx` | `local-flows`, visual | PDF via impressão do navegador; PDF gerado no servidor é PARCIAL |
| Presencial | Calendário de 10 aulas com estados (incl. cancelada) | IMPL | `workflow.ts#changeLesson`, `journey.ts#walkOf` | `local-flows` | — |
| Presencial | Chamada com câmera (BarcodeDetector) + código/leitor USB | IMPL | `QrScanner.tsx`, `OperationsPanels.tsx` | manual | Navegadores sem BarcodeDetector usam o campo de código |
| Presencial | Presença única, correção justificada, faltas ao encerrar, alerta de 3 faltas | IMPL | `workflow.ts` | `local-flows` | — |
| Presencial | Minha caminhada (10 estados, progresso ≠ frequência) | IMPL | `JourneyCards.tsx#Walk` | `local-flows` | — |
| Termo | Estados, leitura, concordância, evidências, versionamento, PDF | IMPL (local) | `EnrollmentDetail.tsx#TermView`, `workflow.ts#signTerm` | `local-flows` | Texto definitivo e validade jurídica (VALIDAR); assinatura com validade legal (ex.: ICP/plataforma) se exigida |
| Ingressos físicos | Lotes, códigos únicos, impressão, estoque compartilhado | IMPL (local) | `DeliveryPanel.tsx`, `workflow.ts#generateLot` | `local-flows` | Código de barras impresso: só QR (CORRIGIR se exigido); códigos curtos digitáveis (VALIDAR) |
| Ingressos físicos | Entrega pelo professor com bloqueio por etapa/termo no serviço | IMPL (local) — **corrigido** (antes era emissão automática) | `workflow.ts#deliverTickets`, `journey.ts#deliveryCheck` | `local-flows` | — |
| Financeiro do aluno | Painel (recebidos, liquidados, pendentes, valores, %, prazo) e lista com histórico | IMPL | `FinanceCard`, `QuotaView` | `local-flows`, visual | — |
| Financeiro | Baixa manual pelo professor (escopo da turma) | IMPL | `settleQuotaManually`, `FinancePanel.tsx` | `local-flows` | Anexos de comprovante: NÃO IMPL (só referência textual) |
| Financeiro | Quitação integral, aprovação, cobrança, baixa automática, sem duplicidade | IMPL (local) / EXTERNA | `requestSettlement`, `updateQuotaRequest` | `local-flows` | Cobrança Asaas e webhook reais; envio do link por WhatsApp |
| Permissões | Professor só nas próprias turmas (frequência, entrega, acertos) | IMPL (local) | `workflow.ts#requireGroup`, `staffGroups` | `local-flows` | Backend: autorização por recurso/ação/vínculo; sessão de staff real |
| Automações | Catálogo de 25 modelos editáveis, agendamento por aula (09h Brasília), reagendamento por versão do calendário, checagem de situação no envio | IMPL (local) | `messages.ts`, `workflow.ts#scheduleReminders/processNotices`, `AdminWorkspace.tsx` | `local-flows` | WhatsApp real, retentativas, opt-in (EXTERNA); scheduler no servidor |
| Encerramento | Card do coquetel (aula 9), configuração do coquetel, prazo = aula 10 | IMPL (local) | `ClosingCard`, `CatalogPanel.tsx` | visual | Data/local reais (VALIDAR) |
| Formatura | Dados do certificado, evento vinculado, certificado autorizado | IMPL (local) | `GraduationView`, `GraduationPanel` | — | Critérios de elegibilidade (VALIDAR); check-in de ingresso físico não liquidado (VALIDAR) |
| Fiscal | Nota fiscal via Asaas | EXTERNA | — | — | Código de serviço, NF-e de produtos (contabilidade) |
| Segurança | Câmera liberada só em `/admin`; QR sem dados pessoais | IMPL | `next.config.mjs` | build | Rate limiting e auditoria no backend |
