# CLAUDE.md

Contexto de referência para Claude Code (e qualquer agente) trabalhar neste repositório. Este arquivo descreve o projeto **como ele é hoje**, não aspiracionalmente — mantenha-o atualizado quando a arquitetura mudar.

## 1. O que é este projeto

Landing page institucional, loja e Minha Conta do **Grupo de Danças Coração Gaúcho** (GD Coração Gaúcho), grupo de dança tradicionalista gaúcha.

O site tem três áreas.

1. **Institucional** (`/`, `/sobre`, `/blog`, `/curso`): apresentação do grupo, história, álbuns de fotos de formatura, turmas de curso.
2. **Loja** (`/loja/**`, `/carrinho`, `/checkout`): vitrine única de bailes/eventos, turmas presenciais, cursos online e produtos; carrinho, checkout (no modo `api`, Stripe pelo backend externo; no modo `server`, Asaas, seção 7).
3. **Minha Conta** (`/minha-conta/**`, `/aulas/[curso]`): pedidos, ingressos com QR code, turmas, cursos online com limite de aparelhos simultâneos, perfil. Dispositivos ficam dentro dos cursos online.

Arquitetura, decisões e contrato planejado do backend em **`docs/ARQUITETURA.md`**. O redirecionamento permanente de `/bilheteria` para `/loja` está em `next.config.mjs`.

**Domínios separados** ([docs/DOMINIOS.md](docs/DOMINIOS.md)): com `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_STORE_URL` e `NEXT_PUBLIC_ADMIN_URL` preenchidas, o site fica no domínio raiz, a loja e a Minha Conta em `loja.` (sem o prefixo `/loja`) e o painel em `admin.` (sem `/admin`). As rotas internas não mudam: `src/proxy.ts` reescreve o caminho público (`routeForHost`, `utils/hostRouting.ts`) e manda 308 para o domínio certo quem pede o endereço antigo. Links que trocam de domínio e URLs absolutas (e-mail, WhatsApp, Asaas, QR) usam `appHref`/`absoluteUrl` de `utils/hosts.ts`; regras de tela usam `useAppPath()` (rota interna), não `usePathname()`. Sem as três variáveis (localhost, previews), tudo segue num domínio só. Testes em `tests/hosts.test.mjs`.

O repositório tem três modos de dados (`NEXT_PUBLIC_DATA_MODE`, seção 10):

- `local`: demonstração no navegador, com dados fictícios em `localStorage`.
- `api`: o backend externo (API, banco, Stripe, auth), em outro repositório, publicado em `https://backend-coracaogaucho.vercel.app` (`NEXT_PUBLIC_API_URL`).
- `server`: a API e o banco **deste** repositório. As funções de domínio de `src/app/_shared/services/local/*` são registradas com `command('dominio/acao', impl)`. No navegador, viram `POST /api/painel/comandos/<dominio>/<acao>`. O estado das telas vem de `GET /api/painel/estado`, recortado por sessão em `services/server/db/scope.ts`. O banco é Postgres (Neon), acessado pelo **Prisma** (`prisma/schema.prisma`, migrations em `prisma/migrations/`, cliente em `services/server/db/prisma.ts`); a unidade de trabalho fica em `services/server/db/state.ts`. A autenticação é o **BetterAuth** (`services/server/auth.ts`): uma sessão httpOnly `cg-admin.session_token` vale para o site e para o painel. O navegador só alcança as rotas liberadas por `services/server/authGateway.ts` (sessão, login por e-mail/CPF/usuário, login social, saída). Cada comando tem um nível de acesso fixo em `services/server/access.ts` (`publico`, `conta`, `equipe` ou `bloqueado`), conferido no servidor antes da regra. O carrinho de visitante usa o cookie `cg_visitante`. Cada leitura do estado traz o banco inteiro, então a transferência do Neon é o recurso escasso (o plano gratuito tem 5 GB/mês e, estourado, o banco recusa tudo com `53000`): o catálogo público (`api/public`) fica em cache de 60 s (`readPublicCatalog`, renovado por `revalidateTag('catalog')` a cada gravação da equipe) e `useLocalData` atualiza a cada 2 min só com a aba visível. O painel tem os módulos Clientes (cadastro único da pessoa, com usuário e senha do site) e Curso (alunos a partir do cliente, inscrições, termos, cotas, ocorrências, formatura). Ver [o laudo do módulo](docs/LAUDO_MODULO_CURSO.md).

## 2. Stack

- **Next.js 16** (App Router, Turbopack, código em `src/`) + React 19 + TypeScript 5 (`strict: true`). `params`/`searchParams` são `Promise` (use `await`); o antigo `middleware.ts` é `src/proxy.ts`.
- **Tailwind CSS 3** para estilos (classes inline, sem CSS Modules/styled-components)
- **Framer Motion** para animações de entrada (`src/app/(landinpage)/(site)/_components/ui/Motion.tsx`)
- **FontAwesome** (`@fortawesome/*`) para ícones
- **qrcode** para gerar QR code dos ingressos no cliente
- Testes: `node --test` nativo (sem Jest/Vitest) — ver seção 9
- Modo `server`: Prisma 7 (`@prisma/adapter-pg`) + Postgres (Neon, projeto `spring-frost-38496460`, vinculado em `.neon` e declarado em `neon.ts`), **Neon Auth** (Better Auth gerenciado, seção 6) e **Neon Storage** (fotos e vídeos do painel). Nos modos `local`/`api` não há banco neste repo

Scripts (`package.json`):
| Script | Comando | Uso |
|---|---|---|
| `npm run dev` | `next dev` | servidor de desenvolvimento |
| `npm run build` | `next build` | build de produção (valida tipos + lint) |
| `npm run typecheck` | `tsc --noEmit` | checagem de tipos isolada |
| `npm run lint` | `eslint .` | ESLint 9, config plana em `eslint.config.mjs` (as regras do React Compiler estão como aviso) |
| `npm test` | `node --test tests/*.test.mjs` | testes de contrato (ver seção 9) |
| `npm start` | `next start` | servidor de produção |
| `npm run test:api` | `node --test --test-concurrency=1 tests/api/*.test.mjs` | testes da API do modo `server` contra um servidor rodando (`API_BASE_URL`, padrão `http://localhost:3147`) |
| `npm run db:migrate` / `db:status` | `prisma migrate deploy` / `status` | aplica e lista as migrations (lê `.env.local`, conexão `DIRECT_URL`) |
| `npm run db:nova-migration` / `db:generate` | `prisma migrate dev` / `generate` | cria uma migration a partir do `schema.prisma` / gera o cliente em `src/generated/prisma` |
| `npm run db:contagem` | `scripts/db-contagem.mjs` | conta as linhas por tabela |
| `npm run db:ingressos` | `scripts/ingressos-diagnostico.mjs` | diagnóstico só leitura da numeração dos ingressos (sem número, repetidos, capacidade) |
| `npm run docs:comandos` | `scripts/doc-comandos.mjs` | regera `docs/COMANDOS.md` (catálogo dos comandos, a partir do código e de `access.ts`) e a lista do parâmetro `nome` no `openapi.yaml`; rode ao criar ou mudar um comando |
| `npm run db:teste:limpar` / `db:teste:migrate` | `scripts/schema-teste.mjs` | apaga e recria / migra o schema `teste`, usado só pelos testes de API |

## 3. Como o frontend fala com o backend

Ver `src/app/_shared/services/public/apiClient.ts`, `src/app/api/**` e **`docs/CONTRATO_BACKEND.md`** (tudo o que o front espera do back, inclusive escala/CQRS, cookies e LGPD).

- O navegador **nunca** chama o backend. Todas as chamadas usam **path relativo** (`/api/...`) na própria origem; quem fala com o backend é o servidor do Next. Não há `rewrites()` no `next.config.mjs`.
- **Leitura (catálogo)**: `src/app/api/public/[...path]/route.ts` — cache do Next (`unstable_cache`, 60s, tags `catalog`/`catalog:<recurso>`), coalescência de requisições iguais simultâneas, erros nunca cacheados (vale a última resposta boa), `Cache-Control` com `s-maxage` + `stale-while-revalidate` para a CDN. O backend invalida via `POST /api/revalidate` (`src/app/api/revalidate/route.ts`, header `x-revalidate-secret`).
- **Demais rotas (BFF)**: `src/app/api/[...path]/route.ts` com **lista fechada** (`ALLOWED`) das rotas que o site usa — o resto do backend dá 404 pelo site. Bloqueia escrita de outra origem (CSRF), limita corpo (64 KB) e tempo (20s), repassa cookies nos dois sentidos, `Idempotency-Key`, `X-Forwarded-For` e `x-bff-key` (`BACKEND_SHARED_SECRET`). **Rota nova no backend = incluir em `ALLOWED` + na spec.**
- Código só de servidor que fala com o backend usa `src/app/_shared/services/server/backend.ts` (`BACKEND_URL`, `backendHeaders`, tags de cache).
- `apiClient.ts`: `credentials: 'include'`, timeout 15s, GETs idênticos simultâneos viram uma requisição, retry de GET com backoff exponencial + jitter em 408/429/5xx (respeita `Retry-After`), escritas **não** são repetidas e aceitam `idempotencyKey` (`newIdempotencyKey()`). Erros viram `ApiError` com mensagens em PT-BR.
- Cabeçalhos de segurança (HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP mínima com `frame-ancestors`/`upgrade-insecure-requests`) em `next.config.mjs` → `headers()`.
- Única exceção: `src/app/_shared/services/account/cepService.ts` chama `https://viacep.com.br/ws/{cep}/json/` diretamente (API pública de terceiros, não é o backend do grupo).

**Documentação do contrato da API**: `public/docs/openapi.yaml` (OpenAPI 3.0) + Swagger UI em `/docs/index.html`. A especificação descreve o contrato que o frontend espera da API. Ao adicionar ou alterar uma chamada nos serviços de uma área ou em `src/app/_shared/services`, atualize também a especificação.

## 4. Estrutura de pastas

O App Router usa grupos de rotas em `src/app/`. Os nomes entre parênteses organizam o código e ficam fora das URLs. Os diretórios com prefixo `_` guardam código privado da área.

```text
src/
  app/
    layout.tsx, globals.css, fonts.ts, loading.tsx  # base da aplicação
    (landinpage)/(site)/  # /, /sobre, /curso, /blog/**, /cookies, /privacidade e /termos
      layout.tsx, globals.css, _components/
    (areadoaluno)/(portal)/  # /login, /cadastro, /minha-conta/** e /aulas/[curso]
      layout.tsx, globals.css, _components/, _hooks/
    (loja)/(vendas)/    # /loja/**, /carrinho, /checkout/** e /pagamento/**
      layout.tsx, globals.css, _components/, _services/
    (admin)/admin/     # /admin/**
      layout.tsx, globals.css, _components/
    api/               # BFF, cache do catálogo e invalidação
    _shared/
      components/      # cabeçalho, rodapé, providers, modais e UI usados entre áreas
      services/        # API, sessão, conta, catálogo, carrinho e acesso aos cursos
      utils/           # cookies, formatação e validação
  proxy.ts             # (antigo middleware.ts) manutenção, proteção de /minha-conta/**, /aulas/**, /checkout e /admin, e volta do login social do Neon Auth
public/                # arquivos estáticos e documentação OpenAPI
tests/                 # contrato de pagamento, fluxos locais e tests/api (modo server)
prisma/                # schema.prisma e migrations do modo server
scripts/               # contagem de linhas e schema de teste
```

O layout raiz aplica as fontes, a base do Tailwind e os providers compartilhados. Assim, sessão, carrinho e consentimento persistem durante a navegação entre áreas. Cada layout de área importa o seu `globals.css` para estilos específicos daquela área.

O alias `@/*` aponta para `src/*`. Coloque arquivos exclusivos no grupo responsável e arquivos usados por diferentes grupos em `src/app/_shared/`.

Os retornos `/pagamento/sucesso` e `/pagamento/cancelado` reexportam as páginas correspondentes de `/checkout` no grupo `(loja)` para aceitar os dois formatos de URL do gateway.

O painel de produção fica em `painel_adm_gdcoracaogaucho` (Expo / React Native). O grupo `(admin)` atende [ao painel de demonstração](src/app/(admin)/README.md).

Módulos do admin: todos liberados (Loja, Financeiro, Mensagens na central `/admin/atendimento` e Relatórios). A chave de cada um fica em `admin/_components/moduleAvailability.ts` (`adminModuleRelease`); desligar mostra “Em breve”, inclusive em acesso direto às rotas. A pausa é da interface administrativa: não desliga a loja pública, nem o módulo Curso, suas inscrições, ingressos e cotas, baixas ou certificados.

Financeiro: `local/financeReporting.ts` unifica pedidos pagos, cotas com baixa (manual ou por solicitação), receitas/despesas avulsas e estornos. Os relatórios usam Brasília, semanas de segunda-feira a domingo, janelas de hoje/semana/mês/ano/90 dias e datas personalizadas. Pedidos mistos rateiam o total em centavos entre inscrições, ingressos e loja/cursos online. Cards de vendas são brutos e contam só pedidos/cotas pagos; receitas avulsas entram no caixa. Estornos usam `LocalOrder.refundedAt` (ou auditoria nos registros antigos). O novo campo opcional `LedgerEntry.segment` categoriza despesas e receitas sem migration; filtros por turma/evento permitem acompanhar o caixa do curso. Casos de apuração, datas, rateio e exportação estão em `tests/finance-reporting.test.mjs`.

Configurações › Modelos de mensagem (`MessageTemplatesPanel`, comando `configuracoes/mensagens`) edita os textos de `local/messages.ts`: os avisos automáticos e os botões de WhatsApp/e-mail usam `renderMessage(data, chave, campos)`. O texto do termo fica só em Configurações › Termo de compromisso (`TermTextEditor`); a seção Termos mostra a versão vigente e o link. Configurações: criação e redefinição de senhas da equipe seguem `local/password.ts`. A troca no primeiro acesso é o padrão e pode ser desmarcada. CPF, nome de usuário e foto são opcionais e ficam no JSON de `usuarios_equipe`. O usuário não pode retirar seu próprio acesso ao editar o usuário nem o perfil. "Meu perfil" (menu da conta, `StaffProfileDialog`, comando `equipe/perfil`) deixa qualquer colaborador editar o próprio nome, CPF, usuário e foto e trocar a senha, sem a permissão Usuários; o e-mail só muda pela gestão. No servidor, a foto própria só vale se o envio foi feito pela mesma pessoa (`owner` em `media/references.ts`). As seções do site têm formato validado e são montadas individualmente no editor; dados antigos inválidos recebem os valores padrão na leitura. `empresa/salvar` preserva os campos omitidos. Os cenários de configuração e permissões são verificados em `tests/settings-flows.test.mjs`.

Documentos oficiais (Termo de Compromisso, Ficha de Inscrição, Comprovante de Compra): a arte de `public/docs/*.png` é a base. `npm run docs:arte` (`scripts/documentos-arte.mjs`) tira os textos de exemplo e gera os fundos em `public/docs/modelos/*.jpg`. `services/documents/` monta os itens por cima, em pixels da arte (`templates.ts`, com medidas Helvetica em `metrics.ts`), e a tela (`components/documents/DocumentSheet.tsx`, SVG) e o PDF (`pdf.ts`, pdf-lib, A4, determinístico) desenham os mesmos itens. `local/documents.ts` liga os dados (`termValues`, `formValues`, `receiptValues`). Assinatura: `local/termSigning.ts` (titularidade pelo CPF, versão vigente, aceite, traço, cadastro completo, SHA-256 do conteúdo lido, idempotência) e `reconcileQuotas` na hora. No modo `server`, `POST /api/termos/assinar` gera o PDF, grava assinatura e PDF em `privado/...` no Neon Storage e registra `termos_assinados` na mesma transação (`withState` com `finalize`); `termos/aceitar` fica bloqueado em `/api/painel/comandos`. Professor (sem a permissão Termos) recebe só o status. Liberação: a assinatura online abre ao fim da 1ª aula, com "Enviar termo com prazo", com "Liberar online" (`termos/liberar-online`, `Enrollment.termOpenedAt`) ou ao desfazer o papel. Na aula, a equipe (Termos ou Frequência) coleta a assinatura no painel ("Coletar assinatura" em Termos, "Assinar agora" na chamada, `InPersonTermDialog`): mesmo caminho, com `inPerson: true`, canal `PRESENCIAL`, sem esperar a 1ª aula e sem poder ser desfeita. A leitura e o quadro ficam em `components/documents/TermSignatureKit.tsx`, usados pela Minha Conta e pelo painel. Validação de código/QR em `/admin/documentos?tipo=validar&codigo=`. Testes em `tests/term-signing.test.mjs`.

Aceite eletrônico do termo (TASK 09; regras em [docs/commitment-term-business-rules.md](docs/commitment-term-business-rules.md), fluxo e homologação em [docs/commitment-term-acceptance-flow.md](docs/commitment-term-acceptance-flow.md), segurança em [docs/commitment-term-security.md](docs/commitment-term-security.md)): além da assinatura desenhada, o aluno aceita sem desenhar pela Minha Conta (`/api/termos/assinar` com `mode: 'ACEITE'`, identidade pela sessão) ou por link individual (`local/termAcceptance.ts`): a equipe envia por WhatsApp/e-mail/link (`POST /api/termos/solicitacoes`, token de 256 bits guardado só como SHA-256, 72 h, o novo revoga o anterior) e a página pública `/termo/aceite/[token]` (domínio da loja, noindex, sem Referer) valida a identidade com código de 6 dígitos enviado ao contato do cadastro (HMAC com `TERM_OTP_SECRET`, 5 min, 5 tentativas, reenvio após 60 s; `POST /api/termos/aceite`). Termo físico: anexo (`POST /api/termos/fisico`, original privado com SHA-256) fica `FISICO_PENDENTE` até a validação de quem tem Termos (`termos/validar-fisico`). Estados derivados em `local/termNotices.ts` (`termState`); solicitações em `Enrollment.termRequests`, físicos em `physicalTerms`, recusa em `termRefusal` (sem migration). O PDF do aceite eletrônico troca a assinatura pelo bloco "DOCUMENTO ACEITO ELETRONICAMENTE" e é refeito igual no download se faltar no armazenamento. A equipe não aceita pelo aluno (o botão "Assinou no papel" saiu; `termos/assinatura-papel` ficou só para os testes de API). Lembretes ao encerrar as aulas 1 a 4 (`termo-lembrete-aula`, `rules.termReminders`) e confirmação `termo-confirmacao`. Painel em Curso › Termos (`TermControlPanel.tsx`). Testes em `tests/term-acceptance.test.mjs`.

Perfis com seleção explícita de menus guardam a lista de páginas junto às permissões de operação, em `perfis_acesso.dados`. O catálogo compartilhado `local/adminSections.ts` orienta o editor, a navegação e a autorização de páginas. Perfis antigos herdam as páginas das permissões existentes. Boas-vindas pelo WhatsApp (`local/welcome.ts`): o cadastro da conta (site, painel e, no login social, a primeira vez que o perfil é completado) e cada matrícula criada entram em `notices` com `whatsapp.status = 'PENDENTE'` (chave `boas-vindas:conta:<id>` / `boas-vindas:inscricao:<id>`, um envio automático por registro, escondidas da central do aluno). Modelos `boas-vindas-cadastro` e `ficha-inscricao`. No modo `server`, `withState` chama `scheduleWhatsapp` depois do commit (`server/whatsapp.ts`, `after()`): reserva as linhas com `for update skip locked`, envia pela Z-API (`server/whatsappClient.ts`) e grava ENVIADA/FALHOU (3 tentativas, expira em 48 h). Os botões de WhatsApp do painel enviam por `POST /api/painel/whatsapp` quando `GET` informa a conexão; senão abrem o wa.me. O estado da entrega aparece em Mensagens automáticas. Testes em `tests/whatsapp-welcome.test.mjs`.

E-mails da inscrição (`local/emails.ts`, `server/email.ts`): ao reservar a inscrição paga (site em `inscricoes/reservar` ou equipe com link), o aviso `boas-vindas:email:inscricao:<pedido>` leva a ficha marcada "Pendente" (código do pedido no lugar da matrícula) e o link de pagamento; ao confirmar o pagamento (`emitEnrollments`), `boas-vindas:email:confirmacao:<pedido>` leva o comprovante de compra e a ficha confirmada de cada pessoa. Vão para o e-mail da conta que fez o pedido (reserva da equipe sem conta: o do aluno). Textos editáveis em `email-inscricao-recebida`/`email-inscricao-confirmada`. O aviso guarda os documentos (`notice.email.documents`); `withState` chama `scheduleEmails` depois do commit, que monta os PDFs (arte de `public/docs/modelos`, incluída no build das rotas em `next.config.mjs`), envia pelo Gmail SMTP e grava ENVIADA/FALHOU (3 tentativas, 48 h; os documentos saem do registro depois de enviados). Reenvio em Mensagens automáticas (`mensagens/reenviar-email`). `EMAIL_ENVIO=false` desliga; o schema `teste` nunca envia. Testes em `tests/inscricao-emails.test.mjs`.

Mensagens (`local/inbox.ts`, `InboxApp.tsx`): no modo `server` a central recebe WhatsApp pelo webhook da Z-API (`/api/webhooks/whatsapp?token=ZAPI_WEBHOOK_TOKEN`) e Instagram pelo da Meta (`/api/webhooks/instagram`, POST assinado). `receiveInbound` deduplica pelo id externo, liga ao contato pelo telefone (DDD + 8 últimos dígitos) ou pelo id do Instagram e abre a conversa na Fila. A resposta sai por `POST /api/painel/mensagens` (canal primeiro, depois `recordOutbound` com o id externo, para o eco não duplicar); `mensagens/enviar` só grava notas internas. Instagram respeita a janela de 24 h da Meta. Os dados de exemplo e o chat do site ficam só na demonstração. Testes em `tests/inbox-channels.test.mjs`.

Loja (`local/store.ts`, `StoreModule.tsx`, menu Loja: Vendas, Produtos, Estoque, Pedidos): vários produtos (`data.products`, tabela `produtos`; o produto único antigo de `configuracoes.produto` é copiado pela migration `20261209120000_loja_produtos`), variações com SKU, preço próprio e estoque mínimo. `variant.available` é a base do estoque (entradas, saídas, perdas e ajustes, registrados em `movimentos_estoque`); vendas pagas e reservas pendentes são descontadas na hora pelos pedidos, então estorno e expiração devolvem o saldo sozinhos. Ajuste é por contagem física, incluindo as peças pagas aguardando retirada. Retirada do pedido em `order.delivery` (A separar → Pronto, com aviso `pedido-pronto` → Entregue). Alertas: livre para venda ≤ mínimo. Vendas: faturamento, ticket médio, mais vendidos, categorias e valor do estoque (só produtos, pedidos pagos). O cliente não recebe custo nem movimentos (`scope.ts`). Testes em `tests/store.test.mjs`.

Ingressos (`local/tickets.ts`, `emitTickets`): toda emissão (cota, adicional, cortesia, venda do site) passa por ali. Número sequencial por evento (`Ticket.number`, exibido com no mínimo 3 dígitos: 001 … 999, 1000), o mesmo para cotas e avulsos; contador em `LocalEvent.ticketSeq`, que só avança (número cancelado não volta) e é preservado em `eventos/salvar`. O QR e o check-in usam só `code` (aleatório), nunca o número, exceto o ingresso em papel. Ingresso em papel (`Ticket.origin = 'PAPEL'`, bloco impresso já numerado): a equipe registra os números (`cotas/registrar-papel` para a cota do aluno, `ingressos/registrar-papel` para venda avulsa já paga; faixas como `011-020, 025` em `parseTicketNumbers`), cada número existe uma vez no evento e cabe na capacidade, a emissão da plataforma pula os números ocupados sem que o papel empurre `ticketSeq`, e na portaria o papel entra pelo número digitado (o número de ingresso da plataforma é recusado: só QR). Ingressos anteriores à numeração recebem os menores números livres na ordem de emissão, mantendo o código (`ingressos/numerar-antigos`, botão "Numerar antigos" em Eventos › Ingressos). A capacidade do evento é o limite (pedido pago não é recusado: a vaga foi reservada na criação). No banco, coluna `ingressos.numero` com índice único `(evento_id, numero)` (migration `20261210120000_ingressos_numeracao`, precisa estar aplicada antes do deploy); ingressos antigos ficam sem número. Crachá do ingresso: tira de 200 × 29 mm (`admin/_components/printTicketStrip.ts`). Crachá do aluno (carteirinha): Curso › Crachás (`BadgesPanel.tsx`, seção `crachas`, permissões Alunos ou Frequência) imprime, por turma, cartões em pé de 70 × 72 mm (justos na capa plástica do crachá) em grade de 2 colunas × 3 linhas no A4, 6 por folha (`printStudentBadges.ts`), com "Curso de Danças · Coração Gaúcho" no topo, o nome, o QR da matrícula (`enrollment.qr`, o mesmo da chamada no Check-in, sem CPF) e "Curso de Danças <cidade da turma>" no rodapé; a ficha do aluno também imprime a sua. Controle dos ingressos do aluno (Financeiro › Ingressos, `QuotaTicketsDialog.tsx`): devolver/cancelar selecionados (`cotas/devolver`; pago exige motivo e vira estorno no financeiro via `closed.previous`; usado na portaria e baixa em análise não saem), desfazer a entrega inteira (`cotas/cancelar-entrega`: `quotaIssued=false` e `Enrollment.quotaCanceled`, que impede a entrega automática até nova entrega manual) e recibo de entrega assinado no quadro (`cotas/assinar-recebimento`, `Enrollment.ticketReceipts`, um recibo por ingresso). Busca do painel em `local/search.ts` (nome em qualquer ordem e sem acento, CPF, telefone, e-mail, código, nº do ingresso). Testes em `tests/ingressos-numeracao.test.mjs`.

Clientes (TASK 01, regras em [docs/business-rules/RN01-clientes.md](docs/business-rules/RN01-clientes.md)): `local/clients.ts`, `ClientsPanel.tsx` e o formulário único `ClientForm.tsx` (Clientes, Alunos, "Novo aluno" das Inscrições, regularização). O cadastro sozinho não gera inscrição, cobrança, ingresso nem termo. Acesso à plataforma só por convite (`/api/clientes/convite`, página `/acesso/convite/[token]`, token em SHA-256, 72 h): a equipe nunca define senha. Situação do acesso em `accessStatus`; desativar e arquivar revogam as sessões (`syncAuth`). CPF único (regra, lock do estado e migration `20261215120000_contas_cpf_unico`, ainda não aplicada), WhatsApp repetido só avisa, número de preenchimento é recusado (`isGenericPhone`). Cadastro provisório com motivo e relatório de regularização; arquivamento lógico com checagem de pendências. Rascunhos por operador e contexto em `/api/painel/rascunhos` (Neon Storage; demonstração em `localStorage`). Permissões de operação em `AccessProfile.clientPermissions` (`requireClient`). Testes em `tests/clientes.test.mjs`.

Importação por planilha (`local/bulkImport.ts`, `BulkImportDialog.tsx`, em Clientes, Alunos e Inscrições): CSV com `;`, `,` ou tabulação, ou linhas coladas do Excel/Sheets. Obrigatórios só nome, CPF e telefone; cada linha cria o cliente (cadastro incompleto, sem senha do site) e o aluno quando não existem (mesmo CPF é reaproveitado sem alteração). A 1ª coluna sem título conhecido vira o nome; nomes em CAIXA ALTA viram "Maria da Silva" (`nameCase`); o PAR com só o primeiro nome vira o nome completo de quem está na planilha (`partnersOf`). Em Inscrições, a coluna PAG: "OK" usa a forma de pagamento escolhida, o resto vai pela segunda escolha (padrão: link de pagamento) e o texto (ex.: INDICACAO) vira anotação da inscrição (`LocalOrder.note` até o pagamento). Linhas com erro podem ser corrigidas na prévia. Testes em `tests/bulk-import.test.mjs`.

Relatórios (`local/reports.ts`, `ReportsPanel.tsx`, PDF em `documents/reportPdf.ts`): alunos, presenças, termos, ingressos/cotas, pagamentos e formandos, filtrados por cidade, turma e período, exportados em CSV para o Excel (BOM, `;`, fórmulas neutralizadas) e PDF A4 paisagem. Cada relatório exige a permissão do seu assunto (`reportCatalog[].grant`). Testes em `tests/reports.test.mjs`. Os botões de e-mail do painel usam `POST /api/painel/email` no modo servidor com Gmail SMTP. O servidor resolve o destinatário pelo registro cadastrado e grava o histórico após aceite do SMTP.

## 5. Design system / convenções de UI

Uploads: fotos e vídeos novos dos formulários administrativos usam `POST /api/midias` e o **Neon Storage** (S3-compatível), com 1.000 arquivos por biblioteca da plataforma e 5 MB (5.242.880 bytes) por arquivo. As credenciais `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_REGION` ficam no servidor; `STORAGE_BUCKET`/`STORAGE_FOLDER` identificam o destino. Reserva atômica em `configuracoes`, envio direto do navegador ao bucket por URL assinada (`PUT`, 1 h) e confirmação por `HeadObject` (tamanho e tipo reais). Os arquivos ficam em `public/<pasta>/<destino>/<uuid>.<ext>` e são servidos por `src/app/api/media/[...key]/route.ts` em `/api/media/...` (bucket privado). Fotos dos colaboradores ficam em `privado/<pasta>/equipe/` e são servidas ao titular ou à gestão de Usuários, sem cache. `MediaForm` impede salvar durante envios; o comando valida novas URLs (`storedMediaUrl`) antes de gravar. Setup em [docs/UPLOADS.md](docs/UPLOADS.md); testes em `tests/media-uploads.test.mjs`.

- Paleta em `tailwind.config.ts` sob o namespace `gaucho`: `gaucho-green` (#005b25), `gaucho-dark`, `gaucho-red` (#cf1616), `gaucho-gold` (#f6c545), `gaucho-cream` (#fff8ec). Use esses tokens em vez de cores Tailwind genéricas para qualquer elemento de marca.
- Paleta extra: `gaucho-night` (#06110b, fundos escuros), `gaucho-ink`, `gaucho-paper` (#f4ecdc, fundo claro padrão).
- Classe `.eyebrow` para sobretítulos; `font-label` (Barlow Condensed) para rótulos.
- Assinatura visual: **pincelada** da bandeira (como no logo) — `src/app/_shared/components/brand/BrushStroke.tsx` (borda irregular por seed, "pintada" ao entrar na tela, pode conter foto/vídeo); abertura animada em `IntroLoader.tsx` (uma vez por sessão). Fontes: Bricolage Grotesque (`font-display`), Great Vibes (`font-script`, cursiva do logo), Barlow. Cores de pincel: `gaucho-brushgreen/brushred/brushgold`, papel `gaucho-snow`. Seções da home em `src/app/(landinpage)/(site)/_components/home/`, alternando fundos coloridos.
- **`Header`** (`src/app/_shared/components/layout/Header.tsx`) usa uma barra fixa nas páginas institucionais, com links para as seções da landing e um único botão de acesso à Loja. O topo, o menu expansível e a abertura da landing não separam cliente e aluno em dois botões. O carrinho e o botão Entrar ficam no cabeçalho da Loja, do carrinho, da inscrição, do checkout e do pagamento. Loja e Minha Conta compartilham a sessão: o menu de perfil mostra os acessos disponíveis para a pessoa, e a Minha Conta oferece retorno direto à Loja. A matrícula e as regras da turma continuam controlando cotas e certificados; criar uma conta de acesso não libera esses recursos por si só.
- **Mobile (< 720 px)**: o breakpoint `sm` do Tailwind começa em 720 px. O painel troca a sidebar por uma tab bar com até cinco itens e mantém os demais módulos no menu. Use margens de pelo menos 16 px, respeite `env(safe-area-inset-*)` e reserve espaço no conteúdo para as barras fixas. Os indicadores se organizam em duas colunas a partir de 360 px; a tabela de turmas da visão geral vira uma lista com rótulos no celular. Site, loja e Minha Conta têm a barra inferior `MobileTabBar` (oculta no painel, checkout, pagamento, inscrição, login e aulas, e com o teclado aberto); tabelas fora do painel usam `.cg-stack-table` com `data-label` em cada `td`. Alvos de toque com pelo menos 44 px (`min-h-11`); não desabilite o zoom nem use `overflow-x: hidden` para esconder estouro. Auditoria, checklist e scripts (`scripts/auditoria-mobile/`) em [docs/mobile-responsiveness-audit.md](docs/mobile-responsiveness-audit.md).
- **Modais do site** (`src/app/_shared/components/site/SiteModals.tsx`, `useSiteModals().open(...)`) abrem a trajetória, os cursos, os álbuns e o assistente do WhatsApp. Na landing, o botão flutuante do WhatsApp e os controles da playlist aparecem após o hero. O player depende do consentimento para mídia de terceiros.
- Componentes são deliberadamente **compactos e sem comentários** (muita JSX inline por linha, estilo condensado). Siga o estilo existente ao editar um arquivo em vez de expandir tudo em JSX multilinha — este projeto prioriza arquivos curtos.
- Não há Storybook, design tokens em JSON, nem CSS Modules — tudo é Tailwind utility classes + os tokens do `tailwind.config.ts`.
- Textos de UI são **sempre em português do Brasil**, incluindo mensagens de erro e labels de formulário.

## 6. Autenticação e sessão

- `src/app/_shared/components/providers/AuthProvider.tsx`: contexto React com `user`, `loading`, `signIn`, `signUp`, `signOut`, `refresh`. Carrega a sessão em `useEffect` via `authService.getSession()` (`GET /api/auth/get-session`).
- Login por e-mail/senha (`POST /api/auth/sign-in/email`) ou social — Apple, Facebook, Google, Microsoft (`authService.signInSocial`, `POST /api/auth/sign-in/social` → redireciona para `response.url`). `/login` e `/cadastro` usam a mesma tela (`src/app/(areadoaluno)/(portal)/_components/auth/AuthScreen.tsx`: card deslizante com fundo `GradientWaves` em canvas); trocar de lado só atualiza a URL via `history.replaceState`.
- Cadastro (`POST /api/customer-auth/sign-up`) pede nome, e-mail, CPF, telefone, CEP, endereço (rua) e senha — data de nascimento, gênero e os detalhes do endereço (número, complemento, bairro, estado, cidade) são preenchidos depois em `/minha-conta/perfil` (`ProfileForm`), que é **pré-requisito para finalizar checkout** (`hasCompleteProfile` em `src/app/(loja)/(vendas)/checkout/page.tsx`).
- Páginas protegidas (`AccountShell`, `src/app/(loja)/(vendas)/checkout/page.tsx`) redirecionam para `/login?returnTo=<rota>` quando `!loading && !user`. Sempre preserve esse padrão `returnTo` ao criar novas rotas protegidas.
- **Neon Auth** no modo `server` (`src/app/_shared/services/server/auth.ts`, `createNeonAuth`): usuários, senhas e sessões no schema `neon_auth` do mesmo Postgres (fora do Prisma). O domínio continua dono das senhas: `state.ts` grava o hash scrypt do Better Auth (mesmo formato do Neon) em `neon_auth.account` e derruba as outras sessões na troca de senha (`server/db/neonAuth.ts`). O id do usuário é o da conta (`contas`) ou da equipe (`usuarios_equipe`), sempre UUID. `authGateway.ts` resolve CPF e usuário de acesso no cadastro do cliente (`contas`) ou da equipe (`usuarios_equipe`), conforme o escopo, para o e-mail antes do `auth().signIn.email`, aplica o limite de tentativas e separa painel/site. O primeiro login social cria a conta do cliente em `get-session` (`ensureAccount`). A sessão fica em cache num cookie assinado por 60 s (`sessionDataTtl`). Saída automática do painel (`admin/_components/StaffAutoLogout.tsx`, no layout do admin): ao fechar a aba/navegador ou sair da página, um beacon em `POST /api/auth/saida` faz a sessão expirar em 45 s em `neon_auth.session` (o estado recusa sessão vencida); recarregar, voltar pelo histórico ou outra aba do painel aberta chamam `POST /api/auth/manter` e a sessão segue. Loja e Minha Conta ficam de fora (a ida ao Asaas e o login social saem da página). Gravações avisam as outras abas abertas (`BroadcastChannel` em `useLocalData`). Cookie: `__Secure-neon-auth.session_token`. Domínios do site precisam estar em `neon neon-auth domain add`.

## 7. Carrinho e checkout (fluxo crítico de negócio)

Este é o fluxo mais sensível do projeto — qualquer alteração aqui deve respeitar os testes de `tests/payment-contract.test.mjs` (seção 9). Resumo end-to-end:

1. **Carrinho** (`src/app/_shared/components/providers/CartProvider.tsx` + `src/app/_shared/services/store/cartService.ts`): vive **no backend** (`/api/cart*`; visitante pelo cookie httpOnly `cg_cart`, mesclado na conta ao logar). Atualização otimista + fila serial de chamadas; quando a fila esvazia vale o estado do servidor. Expõe `ready` (aguarde antes de decidir que está vazio) e `error`. Cada item tem `key` (`EVENT:<id>`, `PRODUCT:<id>:<variante>`, `COURSE:<id>`), `kind`, `refId`, `quantity`, portadores opcionais para linhas de evento e um snapshot leve — **nunca** é a fonte de verdade de preço/disponibilidade. `toCheckoutLines` gera identificadores, quantidade e `holders: [{ name, cpf }]` para ingressos.
2. **Página `/checkout`** (`src/app/(loja)/(vendas)/checkout/page.tsx`): ao entrar, chama em paralelo `meService.profile()` e `meService.validateCart(cart.items)` (`POST /api/me/checkout/validate`). O backend recalcula preço, disponibilidade e quantidade reais — se algo mudou (`validation.changed`), o usuário precisa confirmar explicitamente antes de continuar.
3. **Confirmar pedido**: `meService.checkout(cart.items, idempotencyKey)` → `POST /api/payments/checkout` com `{ items, origin: 'SITE' }` e header `Idempotency-Key` (um por tentativa, gerado de novo quando o carrinho muda; o retry também manda). **O frontend nunca envia preço/subtotal/total nessa chamada** — isso é deliberado e testado (`tests/payment-contract.test.mjs`, teste 1). O backend sempre recalcula.
4. `rememberCheckoutOrder(orderId)` (salva no cookie `cg_checkout_order`, 2 dias) é chamado **antes** de redirecionar para `checkoutUrl` (Stripe) — para que a volta do Stripe (sucesso, cancelado, ou fechar a aba e voltar depois) consiga retomar o status do pedido. Se o evento é gratuito e `status === 'PAGO'` de cara, não há redirect para Stripe: o carrinho é limpo e o usuário vai direto para `/checkout/sucesso`.
5. **Retorno do Stripe**: `src/app/(loja)/(vendas)/_components/checkout/CheckoutStatusPage.tsx` lê o `orderId` salvo (`recoverCheckoutOrder`) e faz polling em `GET /api/payments/{orderId}/status` a cada 2s, até 15 tentativas. Estados terminais: `PAGO` (limpa o `orderId` salvo, libera ingressos), `FALHOU`/`CANCELADO`/`EXPIRADO` (permite retry via `POST /api/payments/{orderId}/retry`), `ESTORNADO`/`PARCIALMENTE_ESTORNADO`/`CONTESTADO`/`CONTESTACAO_PERDIDA` (estados informativos).
6. **Página `/checkout/cancelado`** (retorno direto do Stripe com `?orderId=`): **não cancela nem altera o pedido** — é só uma tela de "não concluído" com opção de tentar novamente. O cancelamento real de pedido não existe no fluxo atual.
7. Perfil incompleto durante o checkout → backend responde **422** → frontend redireciona para `/minha-conta/perfil?returnTo=/checkout&incompleto=1` em vez de mostrar erro genérico.

**Modo `server` (Asaas)**: `/checkout` cria o pedido (reserva de 30 min) e leva a `/checkout/local/<id>`. Com `ASAAS_API_KEY`, `AsaasPayment` coleta os portadores e chama `POST /api/pagamentos/asaas`: o servidor busca/cria o cliente no Asaas pelo CPF, cria **uma** cobrança `billingType: UNDEFINED` (Pix ou cartão na fatura do Asaas, `externalReference = pedido-<id>`, `callback.successUrl = /checkout/sucesso?orderId=`), grava `order.gateway` e estende a reserva para 2 h. `rememberCheckoutOrder` vem antes do redirecionamento à `invoiceUrl`. O pedido só vira PAGO pelo webhook `/api/webhooks/asaas` (cabeçalho `asaas-access-token` = `ASAAS_WEBHOOK_TOKEN`), em `local/gateway.ts` (`applyAsaasEvent`): confere cobrança e valor, ignora eventos repetidos (id) e aceita pagamento tardio avisando no histórico. `PAYMENT_REFUNDED` estorna. O estorno pela equipe de pedido pago no Asaas vai por `POST /api/painel/asaas/estorno` (`settleOrder` recusa com `ESTORNO_ASAAS`). Sem a chave, o pedido aguarda a baixa da equipe. O domínio do `successUrl` precisa estar cadastrado na conta do Asaas. Testes em `tests/store.test.mjs`.

Enum de status de pagamento (`PaymentStatus.paymentStatus`): `PENDENTE | PROCESSANDO | PAGO | FALHOU | CANCELADO | EXPIRADO | ESTORNADO | PARCIALMENTE_ESTORNADO | CONTESTADO | CONTESTACAO_PERDIDA`.

## 8. Sistema de CTA promocional (pop-up)

`src/app/_shared/components/promotional-cta/` implementa um pop-up promocional com regras de frequência para evitar ser intrusivo:

- Definições de conteúdo em `promotionalCtaDefinitions.ts` (5 CTAs: bilheteria online, turmas disponíveis, próximos eventos, álbuns de formatura, redes sociais), cada um com `priority` (usado para desempate).
- `PromotionalCtaProvider.tsx` só "arma" o pop-up depois de 25s na página **ou** 35% de scroll, e nunca em rotas de conversão (`/checkout`, `/login`, `/cadastro`, `/minha-conta/**`, `/pedido*`) nem quando há outro modal/menu aberto ou um input focado.
- Limites: no máximo 2 exibições por sessão (`sessionStorage`), e cada CTA individual só reaparece após 24h (cookie `cg_cta` de 30 dias **só com consentimento de preferências**; sem ele o histórico dura a sessão). Não aparece antes de a pessoa responder ao aviso de cookies.

**Cookies/LGPD**: o modo `api` mantém os dados de negócio no backend. O modo local guarda dados fictícios em `localStorage`. Cookie novo não essencial requer checagem em `useConsent()` e documentação em `/cookies`. O player do YouTube depende do consentimento de mídia de terceiros.
- Ao editar essas regras, preserve os `data-*`/`role="dialog"` e o foco trap de `PromotionalCtaModal.tsx` (acessibilidade: Tab cycling, Escape, restauração de foco).

## 9. Testes

`tests/payment-contract.test.mjs` não é um teste de unidade tradicional — ele faz **análise estática por regex sobre o código-fonte** (lê os arquivos com `readFileSync` e usa `assert.match`) para travar invariantes do fluxo de pagamento que são fáceis de violar sem querer num refactor, por exemplo:
- o checkout usa a rota canônica `/api/payments/checkout` e manda só `items`/`origin` (nunca valores calculados no cliente);
- `rememberCheckoutOrder` é chamado **antes** do `window.location.assign` do Stripe;
- o polling de status é limitado (`attempts < 15`) e só libera ingressos quando `PAGO`;
- a tela de cancelado nunca manda um "cancelar pedido" para o backend.

**Se você mover ou renomear** `src/app/_shared/services/account/meService.ts`, `src/app/(loja)/(vendas)/checkout/page.tsx`, `src/app/(loja)/(vendas)/_components/checkout/CheckoutStatusPage.tsx` ou `src/app/(loja)/(vendas)/checkout/cancelado/page.tsx`, atualize os paths lidos no topo de `tests/payment-contract.test.mjs` — eles são caminhos de arquivo literais (`new URL('../src/...', import.meta.url)`), não imports resolvidos pelo TypeScript/alias `@/*`.

`tests/local-flows.test.mjs` exercita as regras de domínio no modo local (cota de 10 ingressos para o compromisso de 7, check-in, termos, auditoria). `tests/api/curso.test.mjs` testa o modo `server` por HTTP. `tests/api/seguranca.test.mjs` cobre rotas fechadas, middleware, CSRF, limite de tentativas e revogação de sessão. Rode contra o schema `teste` (`npm run db:teste:limpar`, depois o servidor com `DATABASE_SCHEMA=teste DB_SEED_DEMO=true MAINTENANCE_STORE=false MAINTENANCE_STUDENT=false` e `NEXT_DIST_DIR=.next-teste` para não disputar a pasta `.next` com o `next dev`), porque o teste troca a senha temporária do administrador do `.env.local`. O schema `neon_auth` é um só por branch do Neon: rode `test:api` num branch de teste (`neon checkout teste --create`, que grava o `.env.local` desse branch), nunca no `production`.

Rode com `npm test`. Não há testes de componente/E2E neste projeto — `npm run typecheck` + `npm run lint` + `npm run build` são a rede de segurança para o resto.

## 10. Variáveis de ambiente

| Variável | Uso | Default |
|---|---|---|
| `NEXT_PUBLIC_DATA_MODE` | `local` (demonstração no navegador), `api` (backend externo) ou `server` (API e banco deste repositório) | `local` |
| `NEXT_PUBLIC_API_URL` | origem pública do backend (fallback do servidor do Next) | `http://localhost:3333` |
| `API_INTERNAL_URL` | endereço interno/balanceador do backend, usado só no servidor (cache, BFF, `generateMetadata`) | `NEXT_PUBLIC_API_URL` |
| `REVALIDATE_SECRET` | segredo do `POST /api/revalidate` (o backend envia em `x-revalidate-secret`) | — (sem ele a rota responde 401) |
| `BACKEND_SHARED_SECRET` | enviado como `x-bff-key` em toda chamada do servidor ao backend | — |
| `DATABASE_URL` | modo `server`: conexão do app (no Neon, a do pooler) | — |
| `DIRECT_URL` | conexão direta, usada só pelas migrations | `DATABASE_URL` |
| `DATABASE_SCHEMA` | schema do Postgres (`public`; os testes usam `teste`) | `public` |
| `DATABASE_POOL_MAX` | conexões do pool | `5` |
| `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL` | Neon Auth do branch (gravados pelo `neon deploy`) | — (obrigatório no modo `server`) |
| `NEON_AUTH_COOKIE_SECRET` | segredo do cookie de sessão (mínimo de 32 caracteres) | — (obrigatório no modo `server`) |
| `SITE_URL` | endereço público do site | `VERCEL_URL` ou `http://localhost:3000` |
| `TRUSTED_ORIGINS` | outras origens aceitas (CSRF), separadas por vírgula | — |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_STORE_URL`, `NEXT_PUBLIC_ADMIN_URL` | domínios do site, da loja e do painel (só valem as três juntas; embutidas no build, só em Production). Ver `docs/DOMINIOS.md` | — (um domínio só) |
| `DEV_ORIGINS` | só no `next dev`: hosts extras (`allowedDevOrigins`) para testar os domínios separados localmente | — |
| `AUTH_SOCIAL_PROVIDERS` | provedores sociais ligados no Neon Auth (`google,microsoft,...`) | — |
| `SMTP_HOST`, `SMTP_PORT` | servidor SMTP e porta. Use TLS direto em 465 ou STARTTLS em 587 | `smtp.gmail.com`, `465` |
| `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`, `ZAPI_CLIENT_TOKEN` | WhatsApp do grupo conectado por QR code na Z-API, só no servidor: boas-vindas automáticas e envio pelos botões do painel | — (sem ele os botões abrem o wa.me e as boas-vindas ficam pendentes) |
| `WHATSAPP_ENVIO` | `false` desliga o envio automático sem apagar as credenciais; o schema `teste` também desliga | ligado |
| `ZAPI_WEBHOOK_TOKEN` | token na URL do webhook "Ao receber" da Z-API (`/api/webhooks/whatsapp?token=`), que traz as mensagens recebidas para a central | — (sem ele o webhook responde 401) |
| `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_VERIFY_TOKEN` | Direct do Instagram na central de Mensagens (API com login do Instagram): envio, assinatura `X-Hub-Signature-256` e verificação do webhook `/api/webhooks/instagram`. `INSTAGRAM_API_URL` opcional | — (sem eles o canal aparece como não conectado) |
| `SMTP_USER`, `SMTP_APP_PASSWORD` | endereço do Gmail e senha de app para o botão E-mail no painel e os e-mails automáticos da inscrição, somente no servidor | — |
| `EMAIL_ENVIO` | `false` desliga os e-mails automáticos (inscrição recebida e confirmada) sem apagar a senha de app; o schema `teste` também desliga | ligado |
| `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` | credencial do Neon Storage, só no servidor | — (sem ela o upload responde 503) |
| `STORAGE_BUCKET`, `STORAGE_FOLDER` | bucket e pasta dos uploads | `uploads`, `gd-coracao-gaucho` |
| `MAINTENANCE_STORE`, `MAINTENANCE_STUDENT` | em produção, Loja e Área do Aluno ficam em manutenção até receber `false` | ligado em produção |
| `NEXT_DIST_DIR` | pasta do build (os testes usam `.next-teste`) | `.next` |
| `DB_SEED_DEMO` | carrega turmas, evento e termo de exemplo num banco vazio | `false` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | administrador criado no banco vazio, com senha temporária e troca obrigatória | — |
| `ASAAS_API_KEY`, `ASAAS_AMBIENTE` | Asaas no modo `server`: chave da API (só no servidor) e ambiente, deduzido pelo prefixo da chave (`$aact_prod_` produção, `$aact_hmlg_` sandbox; `ASAAS_AMBIENTE` só vale para chave sem esses prefixos). `ASAAS_API_URL` opcional | — (sem ela o pedido aguarda a baixa da equipe) |
| `ASAAS_WEBHOOK_TOKEN` | token de autenticação do webhook de cobranças (`/api/webhooks/asaas`, cabeçalho `asaas-access-token`) | — (sem ele o webhook responde 401) |
| `TERM_OTP_SECRET` | segredo do HMAC dos códigos de validação do aceite eletrônico do termo (só no servidor) | `NEON_AUTH_COOKIE_SECRET` |
| `PAGAMENTO_SIMULADO` | só para testes: confirma na hora o pagamento escolhido no site | `false` |

Consulte [os fluxos locais](docs/FLUXOS_LOCAIS.md) para conhecer as regras, os pontos de entrada e os limites da demonstração.

Ver `.env.example` (documentado; copie para `.env.local`, que não é versionado). Imagens: os uploads do painel são servidos pela própria origem (`/api/media/...`). `next.config.mjs` ainda libera `res.cloudinary.com` em `images.remotePatterns` para o modo `api` (backend externo).

## 11. Pontos de atenção / dívida técnica conhecida

- Os mappers em `src/app/_shared/services/public/mappers.ts` são tolerantes a múltiplas variantes de nome de campo (PT/EN) vindas do backend (`title ?? titulo ?? name ?? nome`, etc.) — isso é proposital porque o backend evoluiu o contrato ao longo do tempo. Ao adicionar um campo novo, siga esse padrão de fallback em vez de assumir um único nome de campo.
- `src/app/_shared/services/account/meService.ts` tem vários tipos `Record<string, unknown>` (ex. `CustomerOrder.items`, tickets, enrollments) — o backend não tem contrato 100% tipado para esses payloads ainda. Não force tipagem forte sem confirmar o shape real.
- Não existe camada de cache/SWR/React Query no cliente — cada componente busca com `useEffect` + `useState` próprio (o cache fica no servidor, seção 3). É um padrão consistente no projeto; não introduza uma lib de data-fetching sem alinhar antes, pois afetaria todos os componentes de `catalog/` e `account/`.
- O backend às vezes retorna URLs de imagem do Cloudinary em `http://` em vez de `https://` (confirmado em produção via `res.cloudinary.com`). `next.config.mjs` libera os dois protocolos para esse host em `images.remotePatterns` — se aparecer um novo erro "hostname is not configured" do `next/image`, confira o protocolo da URL antes de assumir que é só o hostname que falta.

## 12. Documentação e automação complementar

- `README.md` — visão geral para quem chega: como rodar, arquitetura, rotas, funções, variáveis, requisitos funcionais e não funcionais, regras de negócio e fluxo de telas (Mermaid).
- `public/docs/openapi.yaml` + `public/docs/index.html` — contrato da API (Swagger UI), ver seção 3. Valide com `npx @apidevtools/swagger-cli validate public/docs/openapi.yaml`. Ao editar por script, nunca use `$'`/`$&` numa string de substituição do `String.replace` (use uma função): foi o que duplicou metade deste arquivo.
- `docs/COMANDOS.md` — catálogo gerado dos comandos; não edite à mão.
- `docs/CONTRATO_BACKEND.md` — requisitos para o backend (BFF, cache/CQRS, idempotência, carrinho, cookies, LGPD, checklist).
- `.claude/agents/checkout-payments-guardian.md` — subagente especializado em revisar mudanças no fluxo de pagamento/checkout.
- `.claude/agents/catalog-api-sync.md` — subagente especializado em manter `src/app/_shared/services/public/**`, `src/app/_shared/services/account/**` e o OpenAPI spec sincronizados quando o contrato do backend mudar.
- `.claude/skills/` — skills de projeto (invocáveis com `/nome-da-skill`) para fluxos recorrentes deste repositório: ver `.claude/skills/*/SKILL.md`.
