# Changelog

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
