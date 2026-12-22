# Changelog

## 21/12/2026 — Consultar, resgatar e transferir ingressos

### Adicionado
- Ingressos: “Consultar ingresso” (no topo e em cada linha da lista). Pelo número ou pelo código do QR, mostra com quem o ingresso está, o tipo, o financeiro, a entrega e o recibo, a portaria, a emissão, as divergências e o histórico. Pelo número, aparecem também os ingressos que já tiveram aquele número, com o válido primeiro.
- “Resgatar” (`ingressos/resgatar`): o ingresso sai de quem está, como devolvido e com motivo, e o número fica livre para uma nova entrega. Se estava pago, entra como estorno no financeiro. Ingresso usado na portaria, com baixa em análise ou vendido pelo site (que sai pelo estorno do pedido) não pode ser resgatado.
- “Transferir” (`ingressos/transferir`): o mesmo número vai direto para outro aluno ativo do mesmo baile como ingresso adicional, em aberto e com código novo, porque o QR antigo deixa de valer. A cota de quem recebe não muda e continua na entrega com assinatura. O ingresso anterior fica devolvido; quem recebeu fica registrado na auditoria. Só ingresso em aberto pode ser transferido. Pago ou cortesia: resgate e entregue de novo.
- Privacidade: o cliente logado recebe os ingressos dos outros só com os campos de vagas e numeração. Portador, CPF, motivos, cortesia e transferência não saem, e nos próprios ingressos a transferência também não vem.

### Corrigido
- Número de ingresso devolvido ou cancelado não fica mais preso. O bloco em papel pode registrar o mesmo número para outra pessoa, e a entrega pela plataforma preenche primeiro os números liberados. No banco, o ingresso fechado grava `numero` nulo (migração `20261221120000_ingressos_numero_liberado`).

## 17/12/2026 — Mapa e venda das mesas

### Adicionado
- Eventos › Mesas: mapa das mesas sobre a planta do salão (upload da imagem). As mesas podem ser criadas em lote (“Criar várias”) e posicionadas arrastando, em “Organizar mapa”. Cada mesa tem valor e formato próprios, e a cor no mapa mostra se está livre, reservada a pagar ou vendida.
- Venda das mesas pelo painel: reserva a pagar ou venda paga na hora. A venda paga lança “Venda de mesas” no Financeiro, ligada ao evento. O cancelamento de uma venda paga pede motivo; se o valor foi devolvido, lança a saída “Estorno de mesa”. A mesa reserva só o lugar, sem ingressos.

## 17/12/2026 — Cancelamento da inscrição

### Adicionado
- Curso: “Cancelar inscrição”, na ficha do aluno e nas ações das Inscrições (`inscricoes/cancelar`). O aluno sai da turma e a vaga volta; o cliente, o registro de aluno e o histórico continuam. Motivo obrigatório: desistência, transferência ou decisão da coordenação. Os ingressos em aberto são devolvidos; os pagos ficam com o aluno, a menos que a equipe escolha devolvê-los, o que gera estorno. Com baixa em análise, o cancelamento fica bloqueado. A reserva ainda não paga tem o pedido cancelado.

## 17/12/2026 — Exportação dos ingressos

### Corrigido
- Ingressos: a “Relação dos ingressos (CSV)” levava só os ingressos gravados no baile atual da turma. Ingressos vinculados ao aluno mas gravados em outro evento (por exemplo, quando o baile da turma mudou depois da entrega) apareciam na tela e faltavam no arquivo. A exportação nova parte dos próprios ingressos e, na turma, usa o vínculo com a inscrição.

### Adicionado
- Ingressos e Auditar vínculos: “Exportar ingressos”, com os formatos consolidado por aluno, detalhado por ingresso, somente divergências e histórico. Recortes por evento, turma, aluno, intervalo ou seleção, com filtros explícitos (todos vazios por padrão). Antes de baixar, a prévia mostra alunos, ingressos, linhas e valor. Gera CSV para o Excel em pt-BR ou XLSX, que mantém o número como texto (`local/ticketExport.ts`, `utils/xlsx.ts`).
- `npm run db:conferir-ingressos -- --aluno "…" --numeros 500-510`: conferência só leitura de um aluno e de uma faixa de números no banco.

### Removido
- `local/ticketRelation.ts` e o botão “Relação dos ingressos (CSV)”, que a exportação nova substitui.

## 16/12/2026 — Acesso pelas inscrições, turma sem termo e relação dos ingressos

### Adicionado
- Inscrições › Ações: “Enviar acesso à plataforma” gera o convite do cliente vinculado (RN01), envia por e-mail e oferece “Enviar pelo WhatsApp” e “Copiar link”; o aluno cria a própria senha. `/api/clientes/convite` aceita `share: true`; o histórico grava a mensagem sem o link.
- Ingressos: “Relação dos ingressos (CSV)”, um ingresso por linha na ordem da numeração, com vínculo, recebimento assinado, financeiro, validade e origem separados (`local/ticketRelation.ts`). Vínculo sem recibo sai como “Recebimento não comprovado”; o que não existe sai como “não registrado”.
- `npm run db:auditoria-ingressos -- --turma "…"`: auditoria só leitura da turma (conta dos cards, verificações AUD, CSVs fora do projeto).

### Corrigido
- Inscrições: a coluna “Ações” fica fixa na borda direita a partir de 720 px e não é mais cortada.
- Turma que não exige o termo: a automação “Termo pendente” não agenda nem envia, o contador do menu Termos ignora a turma e a tela de Ingressos mostra “Não exigido”.

## 16/12/2026 — Gestão de mensagens, automações, disparos e atendimento integrado (TASK 03)

Regras em [RN12](business-rules/RN12-automacoes.md), [RN13](business-rules/RN13-disparos.md), [RN14](business-rules/RN14-atendimento.md) e [RN15](business-rules/RN15-comunicacao-contextual.md); arquitetura em [comunicacao.md](architecture/comunicacao.md), [eventos-de-dominio.md](architecture/eventos-de-dominio.md) e [fila-de-mensagens.md](architecture/fila-de-mensagens.md); integração em [evolution-api.md](integrations/evolution-api.md); critérios em [criterios-aceite-comunicacao.md](testing/criterios-aceite-comunicacao.md).

### Adicionado
- Configurações › “Modelos de mensagem” passou a **Gestão de mensagens** (mesma rota): cabeçalho com a conexão do WhatsApp e as pendências, Configurações técnicas (engrenagem) e as abas Mensagens automáticas, Disparos manuais e Histórico de envios.
- Serviço central `local/messaging.ts`, automações (`local/automations.ts`), disparos (`local/campaigns.ts`) e eventos de domínio (`local/domainEvents.ts`), tudo sobre a tabela `avisos` (sem migration; configurações nas chaves `automacoes`, `campanhas` e `comunicacao`).
- Revalidação de toda mensagem na hora do envio; horário autorizado, limite diário dos disparos, nova tentativa com espera, pausas gerais, contatos de teste.
- Central: estado real da conexão, mídia recebida e envio de arquivos e documentos oficiais, confirmações de entrega e leitura, origem de cada mensagem, transferência para pessoa, vínculo com telefone compartilhado, resumo acadêmico.
- Evolution: diagnóstico, webhook (`MESSAGES_UPDATE`, `CONNECTION_UPDATE`), reconexão por QR. Rotas `/api/painel/comunicacao` e `/api/painel/mensagens/midia`.
- Botão “Enviar mensagem” em Clientes, Turmas, Inscrições, Alunos, Ingressos e Termos (abre o disparo preenchido).
- Permissões de mensagens por perfil (`messagePermissions`), limitadas às turmas do professor.
- `tests/comunicacao.test.mjs` (11 testes).

### Preservado
- Modelos personalizados, conversas, protocolos e mensagens existentes; automações padrão seguem ativas como estavam; nenhum envio retroativo.

## 15/12/2026 — Combinado de ingressos visível em Inscrições e Alunos (TASK 02.01)

- Fonte única `dealSummary` (`local/courseRules.ts`) e componente único `TicketDealView.tsx` (modal, ficha, células), usados em Inscrições, Alunos, ficha do aluno, Ingressos e Termos.
- Inscrições: colunas Ingressos e Compromisso, situação clicável e a ação “Visualizar combinado”.
- Alunos: coluna Ingressos (uma por inscrição ativa) e filtro por situação de entrega e de acerto.
- Ficha do aluno: aba “Combinado de ingressos”.
- Recebido só com recibo assinado; percentual pelo compromisso mínimo; saldo mínimo separado dos ingressos sem baixa.
- 2 testes novos em `tests/cursos-regras.test.mjs`.

## 15/12/2026 — Módulo de cursos: combinado de ingressos, bloqueios e ocorrências em Alunos (TASK 02)

Regras em [business-rules/](business-rules/) (RN02 a RN08, RN10 e RN11), arquitetura em [architecture/](architecture/) e critérios em [testing/criterios-aceite-cursos.md](testing/criterios-aceite-cursos.md).

### Diagnóstico
- Causa dos 744 ingressos entregues sem nenhum pago: `reconcileQuotas` vinculava 10 ingressos a cada aluno ao encerrar a 4ª aula, sem confirmação de recebimento; `cotas/entregar` (botão “Entregar ingressos e prazos”) e `cotas/gerar-turma` vinculavam em lote.
- Faltas seguidas (`consecutiveAbsenceLimit`, padrão 2) suspendiam o aluno ao encerrar a aula.

### Adicionado
- Serviço de domínio `local/courseRules.ts`: condições aceitas na inscrição, entrega individual com assinatura (`ingressos/entregar`), prazo automático no dia do baile às 17h, autorizações excepcionais (`excecoes/*`), auditoria e desvinculação de vínculos sem prova (`ingressos/desvincular`), reavaliação dos bloqueios antigos por faltas (`pendencias/reavaliar-faltas`).
- Bloqueio `INGRESSOS_NAO_RECEBIDOS` depois do encerramento da aula da entrega, com WhatsApp `aluno-bloqueado`; bloqueia a inscrição, não o cliente.
- Cortesia com motivo (Indicação, Promoção, Autorização administrativa, Benefício, Outro), indicação com vínculo pendente, valor original e operador; forma de pagamento Transferência.
- Crachá registrado na confirmação; termo segurando o crachá só se a turma exigir.
- Telas: Alunos com indicadores e abas (Todos, Bloqueados, Faltas, Ingressos, Ocorrências); Ingressos com resumo do combinado, entrega com assinatura por aluno e auditoria de vínculos; autorizações na ficha do aluno; campos de cortesia na inscrição; termo, hora do acerto e aula da entrega no combinado.
- 7 testes em `tests/cursos-regras.test.mjs`; testes de pendências, fluxos locais e termos reescritos para a regra nova.

### Alterado
- Nada de ingresso sai sozinho; entregas em lote fechadas no servidor; o botão “Entregar ingressos e prazos” saiu.
- O termo pendente volta a segurar a entrega por padrão (configurável por turma), revertendo a decisão de 14/12 para as turmas que mantiverem a opção marcada.
- Ocorrências saiu do menu e foi para Alunos; `/admin/ocorrencias` redireciona.
- Faltas seguidas não bloqueiam mais; o campo saiu do cadastro da turma.

### Removido
- Comando `pendencias/entregar-ingressos` (entrega sem assinatura pela ficha) e o diálogo de entrega em lote.

### Banco
- Sem migration: campos novos no JSON. Nenhum registro alterado em produção. A desvinculação e a reavaliação só devem rodar em produção depois de backup, análise e aprovação.

### Não implementado nesta entrega
- Estados de turma separados, publicação separada das inscrições, reagendamento com lembretes; ficha do aluno em 8 abas; presença Pendente e Reposição; envio em lote com prévia a partir das ocorrências; novos indicadores e colunas de Inscrições.

## 15/12/2026 — Clientes: cadastro centralizado (TASK 01, RN01)

Regras completas em [business-rules/RN01-clientes.md](business-rules/RN01-clientes.md).

### Diagnóstico
- O cadastro do cliente já era o centro (aluno a partir do cliente, CPF reaproveitado na importação), mas a equipe criava o usuário e a **senha** do site e a repassava à pessoa; não havia situação de acesso, desativação, arquivamento, rascunho, cadastro provisório nem relatório de dados genéricos.
- O CPF era único só na regra (índice comum no banco). WhatsApp de preenchimento (`(48) 99999-9999`) era aceito e recebia boas-vindas.
- Inscrições tinham dois botões e dois formulários para pessoa nova.

### Adicionado
- Acesso por **convite** (`/api/clientes/convite`, página `/acesso/convite/[token]`): token só em SHA-256, 72 h, a pessoa cria a própria senha; falha no envio mantém o cadastro e permite reenviar. Situações Sem acesso, Convite pendente, Convite expirado, Acesso ativo e Acesso desativado; desativar revoga as sessões.
- Formulário único (`ClientForm.tsx`) para Clientes, Alunos, Inscrições ("Novo aluno") e regularização: validação de CPF e WhatsApp nos dois lados, data digitada em sequência, alertas de CPF, WhatsApp, nome e e-mail, cadastro provisório com motivo, rascunho por operador e contexto (`/api/painel/rascunhos`, Cloudflare R2, 7 dias).
- Tela de Clientes: 7 indicadores clicáveis, filtros (aluno, acesso, situação, origem, período), paginação, menu de ações, detalhes em 6 abas, exportação CSV auditada e relatório de regularização.
- Arquivamento lógico com checagem de pendências e reativação.
- 10 permissões de operação de clientes por perfil (Configurações › Perfis).
- Campos opcionais em `Account` (`origin`, `createdAt`, `updatedAt`, `updatedBy`, `notes`, `provisional`, `archived`, `access`), sem migration (JSON).
- 15 testes em `tests/clientes.test.mjs`.

### Alterado
- Cadastro do site com CPF já existente sem senha: mensagem genérica e convite ao e-mail do cadastro, em vez de nova conta.
- Login recusa conta desativada ou arquivada; o último acesso fica registrado.
- Boas-vindas por WhatsApp não saem para número de preenchimento.

### Banco
- Migration `20261215120000_contas_cpf_unico` (índice único em `contas.cpf`, com consulta prévia de duplicados e reversão no arquivo). **Não aplicada**: exige backup, conferência de duplicados e aprovação.

### Sem mudança
- Confirmação de inscrição, pagamentos, cortesias, cotas e entrega de ingressos, bloqueios acadêmicos, frequência, termos e crachás.

## 03/12/2026 — Animações de checkout e login

- **Checkout animado** (`/checkout/local/[id]`, `(loja)/(vendas)/_components/checkout/AnimatedPayment.tsx`): cartão 3D da marca (inclina com o ponteiro, vira para o verso no Pix), indicador de etapas e transições forma de pagamento → processando → aguardando confirmação → confirmado. A tela de confirmado só aparece quando o pedido está `PAGO` (confirmação do gateway), nunca ao clicar em Pagar. Não há campos de cartão: os dados do cartão ficam no ambiente do gateway (PCI). Respeita `prefers-reduced-motion`.
- **Login em folha inferior no celular** (`(areadoaluno)/(portal)/_components/auth/BottomSheet.tsx`): tela de boas-vindas; o formulário sobe numa folha com mola, o fundo recua para 92% com cantos arredondados e escurece; arrastar a alça fecha por distância (>120 px) ou velocidade (>800 px/s), senão volta; também fecha por Esc ou toque no fundo; trava a rolagem e devolve o foco. No computador continua o cartão deslizante.

## 03/12/2026 — Minha Conta como central da jornada

### Diagnóstico
- **Causa da ausência do curso no dashboard**: `minha-conta/page.tsx` era uma grade estática de atalhos sem nenhuma consulta. Pedidos, matrículas e direitos existiam (em `/minha-conta/inscricoes`), mas o dashboard nunca os lia. Não havia erro silencioso nem filtro: a informação simplesmente não era buscada.
- Verificado: vínculo pedido→conta (`order.accountId`), matrícula→participante (`accountId` só quando o CPF do participante é o do comprador; terceiros por convite), emissão só com status `PAGO` e idempotente. Para bases antigas sem os vínculos, criada reconciliação auditada.
- A 4ª aula liberava ingressos automaticamente (contrário à regra). Corrigido.

### Adicionado
- `journey.ts`: regras de liberação, caminhada, estado do termo, elegibilidade de entrega, financeiro, matriz do menu.
- `messages.ts`: 25 modelos de comunicação editáveis.
- Dashboard `AccountDashboard.tsx` + `JourneyCards.tsx`; central da matrícula refeita (ficha completa, caminhada, calendário, termo com evidências, ingressos e quitação, formatura).
- Admin: Entrega de ingressos (lotes, impressão, câmera), cancelamento de aula, chamada com câmera, Acertos e quitações com escopo, reconciliação de pedidos, editor de modelos, campos de turma (horário, endereço, professor, termo, coquetel).
- 4 testes novos (dashboard, permissões, reconciliação, régua/quitação).

### Alterado
- Professor: `frequencia`, `entrega`, `acertos`, restrito às próprias turmas. Financeiro ganhou `acertos`.
- Menu da conta segue a matriz de acesso; Dispositivos dentro de Meus cursos.
- `Permissions-Policy`: câmera permitida só em `/admin`.

### Banco / dados
- Sem banco neste repositório. Modelo local ganhou apenas campos **opcionais** (sem migração destrutiva): `Group.details/closing`, `rules.termLesson/closingCardLesson/deliveryRequiresAttendance`, `Lesson.status CANCELADA`, `Enrollment.number`, `Ticket.kind/lot/deliveredAt/deliveredBy/settledAt/history`, `finance ESTOQUE`, `Acceptance.evidence`, `Notice.template/skipReason`, `LocalData.templates`, `StaffSession.email`.
