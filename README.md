# Coração Gaúcho — site, loja, Minha Conta e painel

Plataforma do **Grupo de Danças Coração Gaúcho**: o site institucional, a loja (bailes, turmas, cursos online e produtos), a área do aluno (Minha Conta) e o painel administrativo da equipe (turmas, inscrições, termos, cotas de ingressos, portaria, financeiro, mensagens e relatórios).

| Área | Endereço em produção | Rotas internas |
|---|---|---|
| Site institucional | `gdcoracaogaucho.com.br` | `/`, `/sobre`, `/curso`, `/blog`, `/termos`, `/privacidade`, `/cookies` |
| Loja e Minha Conta | `loja.gdcoracaogaucho.com.br` | `/loja/**`, `/carrinho`, `/checkout/**`, `/inscricao`, `/minha-conta/**`, `/aulas/**`, `/termo/aceite/**` |
| Painel da equipe | `admin.gdcoracaogaucho.com.br` | `/admin/**` |
| Documentação da API (Swagger) | `<qualquer domínio>/docs/index.html` | `public/docs/openapi.yaml` |

> **Documentação desta pasta**
> - **API e rotas:** [Swagger](public/docs/index.html) (`public/docs/openapi.yaml`, OpenAPI 3.0 validado) e a [tabela de rotas](#5-api-e-rotas) abaixo.
> - **Funções:** [catálogo de comandos](docs/COMANDOS.md), gerado do código por `npm run docs:comandos`.
> - **Guia do agente/desenvolvedor:** [CLAUDE.md](CLAUDE.md), com detalhes de cada módulo.
> - **Aprofundamento:** [arquitetura](docs/ARQUITETURA.md), [regras de negócio](docs/BUSINESS_RULES.md), [termo de compromisso](docs/commitment-term-business-rules.md), [segurança](docs/SECURITY.md), [domínios](docs/DOMINIOS.md), [uploads](docs/UPLOADS.md), [banco](docs/DATABASE_SCHEMA.md) e [plano de testes](docs/TEST_PLAN.md).

## Sumário

1. [Como rodar](#1-como-rodar)
2. [Arquitetura](#2-arquitetura)
3. [Estrutura do código](#3-estrutura-do-código)
4. [Como o código está organizado por dentro](#4-como-o-código-está-organizado-por-dentro)
5. [API e rotas](#5-api-e-rotas)
6. [Funções (comandos)](#6-funções-comandos)
7. [Variáveis de ambiente](#7-variáveis-de-ambiente)
8. [Requisitos funcionais](#8-requisitos-funcionais)
9. [Requisitos não funcionais](#9-requisitos-não-funcionais)
10. [Regras de negócio](#10-regras-de-negócio)
11. [Fluxo de telas](#11-fluxo-de-telas)
12. [Perfis e permissões da equipe](#12-perfis-e-permissões-da-equipe)
13. [Testes e qualidade](#13-testes-e-qualidade)
14. [Publicação e operação](#14-publicação-e-operação)

---

## 1. Como rodar

**Requisitos:** Node.js 20.9 ou mais novo (a Vercel usa o 24) e npm. Para o modo `server`, um banco Postgres no Neon com Neon Auth.

```bash
npm install
cp .env.example .env.local     # preencha conforme a seção 7
npm run dev                    # http://localhost:3000
```

O modo de dados vem de `NEXT_PUBLIC_DATA_MODE`:

| Modo | Para que serve | Onde ficam os dados |
|---|---|---|
| `local` (padrão) | Demonstração e desenvolvimento de telas, sem servidor | `localStorage` do navegador, com dados fictícios |
| `server` | **Produção.** API e banco deste repositório | Postgres (Neon) via Prisma; sessão no Neon Auth; arquivos no Neon Storage |
| `api` | Legado: backend externo em outro repositório | `NEXT_PUBLIC_API_URL`, alcançado pelo BFF |

Comandos mais usados:

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes de regras e contratos (`node --test`, sem Jest) |
| `npm run typecheck` / `npm run lint` | TypeScript e ESLint |
| `npm run build` | Build de produção |
| `npm run docs:comandos` | Regera [docs/COMANDOS.md](docs/COMANDOS.md) e a lista de comandos do Swagger |
| `npm run db:migrate` / `db:status` | Aplica / lista as migrations do Prisma (usa `DIRECT_URL`) |
| `npm run db:nova-migration` | Cria uma migration a partir do `prisma/schema.prisma` |
| `npm run db:contagem` / `db:ingressos` | Diagnósticos só de leitura do banco |
| `npm run test:api` | Testes HTTP do modo `server` contra um servidor rodando (schema `teste`) |
| `npm run docs:arte` | Gera os fundos dos documentos oficiais em `public/docs/modelos` |

> Não rode `npm run build` com o `npm run dev` aberto na mesma pasta: os dois disputam a `.next`. Use `NEXT_DIST_DIR=.next-build npm run build`.

---

## 2. Arquitetura

```mermaid
flowchart LR
  subgraph Navegador
    S[Site] --- L[Loja e Minha Conta] --- P[Painel]
  end
  subgraph "Next.js 16 (Vercel)"
    X[src/proxy.ts<br/>domínio, manutenção, proteção de rotas]
    R[Rotas /api/**]
    D[Regras de negócio<br/>services/local/*.ts]
    ST[Unidade de trabalho<br/>server/db/state.ts]
  end
  subgraph Externos
    N[(Neon Postgres)]
    NA[Neon Auth]
    NS[(Neon Storage)]
    AS[Asaas]
    Z[Z-API WhatsApp]
    G[Gmail SMTP]
    IG[Instagram / Meta]
  end
  Navegador -->|mesma origem /api| X --> R
  R --> ST --> D
  ST <-->|Prisma| N
  R <--> NA
  R <--> NS
  R <--> AS
  R --> Z
  R --> G
  R <--> IG
  AS -->|webhook| R
  Z -->|webhook| R
```

**Princípios:**

- **O navegador só fala com a própria origem** (`/api/...`). Credenciais de banco, gateway, WhatsApp e e-mail ficam só no servidor.
- **Uma regra, dois lugares.** As regras de negócio são funções puras sobre o estado (`src/app/_shared/services/local/*.ts`). No modo `local` rodam no navegador; no modo `server` a mesma função roda no servidor dentro de uma transação. Cada regra é registrada como **comando** (`command('dominio/acao', impl)`, seção 6).
- **Unidade de trabalho:** `withState` (`server/db/state.ts`) lê o estado, executa a regra e grava só as linhas que mudaram, sob uma trava consultiva do Postgres (`pg_advisory_xact_lock(7141)`). Avisos de WhatsApp e e-mail saem depois do commit.
- **Recorte por sessão:** `GET /api/painel/estado` devolve só o que a sessão pode ver (`server/db/scope.ts`): o cliente vê os próprios registros; a equipe vê conforme a permissão.
- **Três domínios, um código** ([docs/DOMINIOS.md](docs/DOMINIOS.md)): `src/proxy.ts` reescreve o caminho público para a rota interna e redireciona (308) quem chega pelo domínio errado.
- **Ponto de atenção:** cada leitura do estado traz o banco inteiro. Por isso a transferência do Neon é o recurso escasso. O catálogo público fica em cache de 60 s e o painel atualiza a cada 2 min só com a aba visível. Ler só o necessário por tela é a evolução planejada.

---

## 3. Estrutura do código

```text
src/
  proxy.ts                      domínio certo, manutenção, proteção de /minha-conta, /aulas, /checkout e /admin
  app/
    layout.tsx, globals.css     base: fontes, Tailwind, providers (sessão, carrinho, consentimento)
    (landinpage)/(site)/        site institucional
    (areadoaluno)/(portal)/     login, cadastro, Minha Conta e sala de aula
    (loja)/(vendas)/            loja, carrinho, inscrição, checkout e retorno do pagamento
    (loja)/termo/               página pública do aceite do termo por link
    (admin)/admin/              painel da equipe (seções em [[...secao]], central de mensagens, documentos)
    api/                        rotas HTTP (seção 5)
    _shared/
      components/               componentes usados por mais de uma área (layout, documentos, UI, providers)
      services/
        local/                  regras de negócio e comandos (o coração do sistema)
        server/                 só servidor: banco, sessão, acesso, Asaas, WhatsApp, e-mail, mídia, PDFs
        documents/              montagem dos documentos oficiais (tela e PDF)
        account/ public/ store/ clientes HTTP usados pelas telas
      utils/                    domínios, cookies, formatação e validação
prisma/                         schema.prisma e migrations
public/docs/                    Swagger, OpenAPI e artes dos documentos oficiais
scripts/                        diagnósticos, schema de teste, artes e gerador do catálogo de comandos
tests/                          testes de regras (node --test) e tests/api (HTTP, modo server)
docs/                           documentação detalhada
```

Os grupos entre parênteses organizam o código e não aparecem na URL. Pastas com `_` são privadas da área. O alias `@/*` aponta para `src/*`.

---

## 4. Como o código está organizado por dentro

### Regras de negócio (`src/app/_shared/services/local/`)

| Arquivo | Assunto |
|---|---|
| `types.ts` | Modelo de dados completo (`LocalData` e todas as entidades) |
| `command.ts`, `registry.ts` | Registro dos comandos e lista de módulos carregados pelo servidor |
| `storage.ts` | Acesso ao estado (`readLocal`, `updateLocal`): `localStorage` no modo local, transação no servidor |
| `accounts.ts`, `clients.ts`, `staffSession.ts`, `password.ts` | Conta do site, cadastro único da pessoa, sessão e senha da equipe |
| `workflow.ts` | Frequência, termos, entrega automática da cota, benefícios, perfis de acesso, avisos |
| `course.ts` | Alunos, turmas, cotas (entrega, papel, devolução, recibo), formatura e certificados |
| `deadlines.ts` | Entrega de cotas e envio do termo com prazo e lembretes |
| `commerce.ts`, `gateway.ts` | Carrinho, pedidos, inscrições pagas e eventos do Asaas |
| `tickets.ts`, `studentTickets.ts` | Emissão e numeração de ingressos, papel, visão do aluno |
| `termSigning.ts`, `termAcceptance.ts`, `termNotices.ts`, `documents.ts` | Assinatura, aceite eletrônico por link, termo físico, estados e documentos |
| `financeReporting.ts`, `reports.ts` | Apuração financeira e relatórios (CSV/PDF) |
| `store.ts` | Produtos, variações, estoque e retirada |
| `inbox.ts`, `welcome.ts`, `emails.ts`, `messages.ts` | Central de mensagens, boas-vindas, e-mails e modelos de texto |
| `bulkImport.ts`, `search.ts`, `audit.ts`, `adminSections.ts` | Importação por planilha, busca, auditoria e catálogo de telas do painel |

### Servidor (`src/app/_shared/services/server/`)

| Arquivo | Papel |
|---|---|
| `db/state.ts` | `withState`: lê, executa a regra, grava a diferença, sincroniza o Neon Auth, dispara avisos |
| `db/tables.ts`, `db/prisma.ts` | Mapeamento estado ↔ tabelas e cliente Prisma |
| `db/scope.ts` | Recorte do estado por sessão (o que cada um pode ver) |
| `db/routes.ts`, `db/http.ts` | Rotas do site no modo servidor, identidade, cookies e erros |
| `access.ts` | Nível de acesso de cada comando e telas exigidas |
| `auth.ts`, `authGateway.ts` | Neon Auth e o portão de login (CPF/usuário → e-mail, limite de tentativas) |
| `asaas*.ts`, `whatsapp*.ts`, `email.ts`, `smtp.ts`, `termDelivery.ts` | Integrações externas |
| `media/*`, `termSignature.ts` | Uploads no Neon Storage e PDF do termo assinado |

### Telas

Cada área tem os componentes em `_components/`. O painel usa uma rota única (`admin/[[...secao]]`) que escolhe a seção pelo catálogo `adminSections.ts`. Os componentes seguem o estilo compacto do projeto: Tailwind inline, tokens `gaucho-*` e textos em português.

---

## 5. API e rotas

O contrato completo, com corpos, respostas e erros, está no **[Swagger](public/docs/index.html)** (`public/docs/openapi.yaml`). Abra `/docs/index.html` no site ou no `npm run dev`.

Regras comuns a todas as rotas:

- **Escrita só da mesma origem** (proteção CSRF); corpo JSON com limite de tamanho.
- **Sessão** em cookie httpOnly do Neon Auth (`__Secure-neon-auth.session_token`).
- **Erros** em português: `{ "message": "...", "code"?: "..." }`, com 400 (dados), 401 (sem sessão), 403 (sem permissão), 404, 409 (conflito), 410 (expirado), 422 (cadastro incompleto) e 429 (limite de tentativas).
- **Webhooks** (Asaas, Z-API, Meta) se autenticam por token ou assinatura e respondem 200 ao que ignoram, para não haver reenvio.

### Rotas por assunto

> Tabela gerada do Swagger. As marcadas "planejado" fazem parte do contrato do backend externo (modo `api`) e ainda não têm tela em produção.

**Público — Catálogo**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/public/events` | Lista eventos, bailes e cursos públicos |
| GET | `/api/public/events/{idOrSlug}` | Detalhe de um evento, baile ou curso por id ou slug |
| GET | `/api/public/albums` | Lista álbuns de formatura/eventos |
| GET | `/api/public/albums/{slug}` | Detalhe de um álbum (com fotos embutidas, quando disponíveis) |
| GET | `/api/public/albums/{slug}/photos` | Fotos paginadas de um álbum (cursor-based) |
| GET | `/api/public/empresas` | Lista de empresas apoiadoras exibidas na home |

**Autenticação**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/auth/get-session` | Retorna a sessão atual (cookie first-party) |
| POST | `/api/auth/sign-in/email` | Login com e-mail, CPF ou usuário e senha |
| POST | `/api/customer-auth/sign-up` | Cadastro de novo cliente |
| POST | `/api/auth/sign-out` | Encerra a sessão atual |
| POST | `/api/auth/sign-in/social` | Inicia login social (Apple, Facebook, Google ou Microsoft) |

**Conta do cliente**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/me/profile` | Dados de perfil do cliente autenticado |
| PATCH | `/api/me/profile` | Atualiza dados pessoais e endereço do cliente |
| GET | `/api/me/orders` | Lista os pedidos do cliente autenticado |
| GET | `/api/me/orders/{id}` | Detalhe de um pedido (deve pertencer ao cliente autenticado) |
| GET | `/api/me/tickets` | Ingressos pagos do cliente (com QR code) |
| GET | `/api/me/enrollments` | Inscrições do cliente em cursos/turmas |

**Pagamentos**

| Método | Rota | Para que serve |
|---|---|---|
| POST | `/api/me/checkout/validate` | Revalida itens do carrinho (preço, disponibilidade, quantidade) antes de pagar |
| POST | `/api/payments/checkout` | Cria o pedido e inicia o checkout (Stripe) ou confirma direto se gratuito |
| GET | `/api/payments/{orderId}/status` | Consulta o status de pagamento de um pedido (usado em polling) |
| POST | `/api/payments/{orderId}/retry` | Abre uma nova sessão de pagamento para um pedido pendente/falho |
| GET | `/api/pagamentos/asaas` | Informa se o pagamento online pelo Asaas está ligado (modo servidor) |
| POST | `/api/pagamentos/asaas` | Abre a fatura do Asaas (Pix ou cartão) para um pedido pendente do cliente |
| POST | `/api/webhooks/asaas` | Webhook de cobranças do Asaas |

**Loja (planejado)**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/public/products` | Lista produtos ativos da loja (camisetas, bonés, pilcha...) |
| GET | `/api/public/products/{slug}` | Detalhe do produto por slug ou id |

**Cursos online (planejado)**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/public/courses` | Lista cursos online à venda (com grade de módulos/aulas, sem URLs de vídeo) |
| GET | `/api/public/courses/{slug}` | Página de venda do curso |

**Área do aluno (planejado)**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/me/courses` | Acessos (matrículas) do cliente logado, com progresso |
| POST | `/api/me/courses/redeem` | Vincula um código de acesso (presente/venda no balcão) à conta |
| GET | `/api/me/courses/{slug}` | Sala de aula — acesso + módulos/aulas com flag completed |
| POST | `/api/me/courses/{courseId}/sessions` | Reserva uma vaga de aparelho para assistir (limite de sessões simultâneas por conta) |
| POST | `/api/me/course-sessions/{sessionId}/heartbeat` | Mantém a sessão viva (a cada 60s). 409 SESSION_REVOKED se foi encerrada em outro aparelho |
| DELETE | `/api/me/course-sessions/{sessionId}` | Libera a vaga ao sair da aula |
| POST | `/api/me/course-sessions/{sessionId}/end` | Igual ao DELETE, para navigator.sendBeacon ao fechar a aba |
| GET | `/api/me/lessons/{lessonId}/playback` | URL assinada e de curta duração do vídeo — exige sessionId ativo |
| POST | `/api/me/lessons/{lessonId}/progress` | Salva progresso (a cada ~15s e ao concluir) |
| GET | `/api/me/devices` | Aparelhos que já acessaram as aulas |
| DELETE | `/api/me/devices/{deviceId}` | Desconecta um aparelho (revoga as sessões dele) |

**Carrinho**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/cart` | Carrinho atual (da conta, se logado; senão do visitante pelo cookie cg_cart) |
| DELETE | `/api/cart` | Esvazia o carrinho |
| POST | `/api/cart/items` | Adiciona ou substitui uma linha (upsert pela chave; quantity substitui, não soma) |
| PATCH | `/api/cart/items/{key}` | Altera a quantidade |
| DELETE | `/api/cart/items/{key}` | Remove a linha |

**Privacidade (LGPD)**

| Método | Rota | Para que serve |
|---|---|---|
| POST | `/api/consents` | Registra a escolha de cookies (prova de consentimento) |

**Site (Next.js)**

| Método | Rota | Para que serve |
|---|---|---|
| POST | `/api/revalidate` | Invalida o cache de leitura do catálogo — chamado PELO BACKEND após escrita |

**Painel e banco (Next.js)**

| Método | Rota | Para que serve |
|---|---|---|
| GET | `/api/midias` | Uso da biblioteca de fotos e vídeos |
| POST | `/api/midias` | Reservar, confirmar ou cancelar um upload assinado |
| POST | `/api/termos/assinar` | Assinar o Termo de Compromisso da inscrição |
| GET | `/api/termos/{codigo}` | PDF do termo assinado (ou a imagem da assinatura) |
| POST | `/api/termos/solicitacoes` | Envia o link individual de aceite do termo (equipe) |
| POST | `/api/termos/aceite` | Página pública do aceite eletrônico por link (sem login) |
| POST | `/api/termos/fisico` | Anexa o termo físico assinado (equipe) |
| GET | `/api/termos/fisico/{id}` | Arquivo original do termo físico (equipe com Termos) |
| GET | `/api/media/{key}` | Obtém um arquivo por sua chave |
| GET | `/api/painel/estado` | Estado das telas, recortado pela sessão |
| POST | `/api/painel/email` | Envia por Gmail uma mensagem do painel para um destinatário cadastrado |
| GET | `/api/painel/whatsapp` | Informa se o WhatsApp do grupo está conectado (Z-API) |
| POST | `/api/painel/whatsapp` | Envia pelo WhatsApp do grupo uma mensagem do painel para um destinatário cadastrado |
| POST | `/api/painel/asaas/estorno` | Estorna no Asaas um pedido pago por lá e estorna o pedido |
| POST | `/api/painel/asaas/link` | Gera (ou reaproveita) o link de pagamento do Asaas de um pedido pendente |
| GET | `/api/painel/mensagens` | Informa quais canais da central de Mensagens estão conectados |
| POST | `/api/painel/mensagens` | Responde uma conversa da central pelo canal dela (WhatsApp pela Z-API ou Instagram pela Meta) |
| POST | `/api/webhooks/whatsapp` | Webhook "Ao receber" da Z-API (mensagens recebidas e, opcionalmente, as enviadas pelo celular) |
| GET | `/api/webhooks/instagram` | Verificação do webhook pela Meta |
| POST | `/api/webhooks/instagram` | Mensagens do Direct entregues pela Meta (campo messages) |
| POST | `/api/painel/comandos/{nome}` | Executa uma operação de escrita numa transação do banco |

**Rotas de página e infraestrutura** (fora do Swagger, que só descreve a API JSON):

| Rota | Para que serve |
|---|---|
| `/api/[...path]` | BFF de lista fechada (`ALLOWED`) para o backend externo no modo `api`; no modo `server`, responde as rotas do site com o banco |
| `/api/auth/**` | Portão do Neon Auth (`authGateway.ts`): sessão, login por e-mail/CPF/usuário, login social e saída |
| `/docs/index.html` | Swagger UI desta especificação |
| `src/proxy.ts` | Não é rota: decide o domínio, a manutenção (`MAINTENANCE_*`) e a proteção das áreas logadas (`/login?returnTo=`) |

---

## 6. Funções (comandos)

Toda regra de negócio que grava algo é um **comando** `dominio/acao`. São **113 comandos em 26 domínios**, listados com parâmetros, nível de acesso, permissão exigida, telas, descrição e link para o código em **[docs/COMANDOS.md](docs/COMANDOS.md)**.

```ts
// src/app/_shared/services/local/course.ts
// Comentário acima do command(...) vira a descrição no catálogo.
export const addExtraTickets = command('cotas/adicionar', (enrollmentId: string, quantity: number, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');   // permissão exigida
  ...
}));
```

Chamada pelo navegador no modo `server`:

```http
POST /api/painel/comandos/cotas/adicionar
Content-Type: application/json

{ "args": ["<inscricaoId>", 2, "Pedido do aluno na aula"] }
```

**Níveis de acesso** (fixos em `server/access.ts`, conferidos antes da regra):

| Nível | Quem pode | Exemplos |
|---|---|---|
| `público` | Qualquer visitante | `carrinho/adicionar`, `conta/recuperar-senha` |
| `conta` | Cliente logado; a regra confere se o registro é dele | `conta/perfil`, `cotas/solicitar-baixa`, `termos/recusar` |
| `equipe` | Sessão do painel com a permissão da regra e, em perfis com menus escolhidos, a tela liberada | todo o resto |
| `bloqueado` | Ninguém pela rota de comandos (404); tem rota própria | `conta/entrar`, `termos/aceitar` (→ `/api/termos/assinar`) |

**Domínios:** alunos, aulas, avisos, carrinho, clientes, configurações, conta, cotas, empresa, equipe, eventos, financeiro, formatura, ingressos, inscrições, loja, mensagens, mesas, ocorrências, pagamentos, pedidos, perfis, site, suporte, termos, turmas e usuários.

**Criar um comando novo:**

1. Escreva a função em `services/local/<assunto>.ts` com `command('dominio/acao', ...)` e um comentário acima explicando a regra.
2. Exija a permissão com `requireStaff(data, '<capacidade>')` ou a conta com a regra do dono.
3. Se não for de equipe, inclua o nome no conjunto certo de `server/access.ts`; se for de uma tela nova, mapeie em `commandSections`.
4. Registre a ação em `audit.ts` (categoria) quando gravar auditoria.
5. Escreva o teste em `tests/` e rode `npm run docs:comandos`.

---

## 7. Variáveis de ambiente

Copie `.env.example` para `.env.local` (não versionado). Na Vercel, cadastre as mesmas em *Production*. Variáveis `NEXT_PUBLIC_*` vão para o navegador e entram no build; **as demais ficam só no servidor**.

### Essenciais

| Variável | Uso | Padrão |
|---|---|---|
| `NEXT_PUBLIC_DATA_MODE` | `local`, `server` ou `api` | `local` |
| `DATABASE_URL` | Conexão do app ao Postgres (no Neon, a do pooler) | — |
| `DIRECT_URL` | Conexão direta, usada pelas migrations | `DATABASE_URL` |
| `DATABASE_SCHEMA` | Schema (`public`; os testes usam `teste`) | `public` |
| `DATABASE_POOL_MAX` | Conexões do pool | `5` |
| `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL` | Neon Auth do branch | obrigatórias no `server` |
| `NEON_AUTH_COOKIE_SECRET` | Segredo do cookie de sessão (≥ 32 caracteres) | obrigatória no `server` |
| `SITE_URL` | Endereço público do site | `VERCEL_URL` ou `http://localhost:3000` |
| `TRUSTED_ORIGINS` | Outras origens aceitas na proteção CSRF | — |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Administrador criado no banco vazio (troca de senha obrigatória) | — |

### Domínios, manutenção e build

| Variável | Uso | Padrão |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_STORE_URL`, `NEXT_PUBLIC_ADMIN_URL` | Os três domínios (só valem juntas) | um domínio só |
| `DEV_ORIGINS` | Hosts extras no `next dev` | — |
| `MAINTENANCE_STORE`, `MAINTENANCE_STUDENT` | Loja e Área do Aluno em manutenção até receber `false` | ligadas em produção |
| `NEXT_DIST_DIR` | Pasta do build | `.next` |
| `DB_SEED_DEMO` | Dados de exemplo num banco vazio | `false` |
| `PAGAMENTO_SIMULADO` | Só testes: confirma o pagamento na hora | `false` |

### Integrações (todas só no servidor)

| Variável | Uso | Sem ela |
|---|---|---|
| `AUTH_SOCIAL_PROVIDERS` | Login social ligado (`google,microsoft,...`) | só e-mail/CPF/usuário |
| `ASAAS_API_KEY`, `ASAAS_AMBIENTE`, `ASAAS_API_URL` | Cobrança Pix/cartão; ambiente deduzido pelo prefixo da chave | o pedido aguarda baixa manual |
| `ASAAS_WEBHOOK_TOKEN` | Autentica `/api/webhooks/asaas` | webhook responde 401 |
| `ZAPI_INSTANCE_ID`, `ZAPI_TOKEN`, `ZAPI_CLIENT_TOKEN` | WhatsApp do grupo (Z-API) | botões abrem o wa.me; avisos ficam pendentes |
| `ZAPI_WEBHOOK_TOKEN` | Autentica `/api/webhooks/whatsapp` | webhook responde 401 |
| `WHATSAPP_ENVIO` | `false` desliga o envio automático | ligado |
| `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_VERIFY_TOKEN`, `INSTAGRAM_API_URL` | Direct do Instagram na central | canal desconectado |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_APP_PASSWORD` | Gmail para e-mails do painel e automáticos | e-mail indisponível |
| `EMAIL_ENVIO` | `false` desliga os e-mails automáticos | ligado |
| `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` | Neon Storage (fotos, vídeos, termos e PDFs) | upload responde 503 |
| `STORAGE_BUCKET`, `STORAGE_FOLDER` | Bucket e pasta | `uploads`, `gd-coracao-gaucho` |
| `TERM_OTP_SECRET` | HMAC do código do aceite do termo | `NEON_AUTH_COOKIE_SECRET` |

### Só no modo `api` (backend externo)

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_API_URL`, `API_INTERNAL_URL` | Origem do backend (pública e interna) |
| `BACKEND_SHARED_SECRET` | Enviado como `x-bff-key` |
| `REVALIDATE_SECRET` | Protege `POST /api/revalidate` |

---

## 8. Requisitos funcionais

### Site e loja

| ID | Requisito |
|---|---|
| RF-01 | Apresentar o grupo, a história, as turmas abertas, o blog e os álbuns de formatura. |
| RF-02 | Listar e detalhar bailes, turmas, cursos online e produtos numa vitrine única. |
| RF-03 | Manter um carrinho por visitante (cookie) que se junta ao da conta no login. |
| RF-04 | Revalidar preço, disponibilidade e quantidade no servidor antes de pagar; o navegador nunca envia valores. |
| RF-05 | Criar o pedido com reserva temporária e cobrar pelo Asaas (Pix ou cartão), confirmando só pelo webhook. |
| RF-06 | Inscrever uma ou mais pessoas numa turma (com par), com ficha e pagamento. |
| RF-07 | Cadastrar o cliente com nome, e-mail, CPF, telefone, CEP e endereço; completar o perfil antes do checkout. |
| RF-08 | Entrar por e-mail, CPF ou usuário e senha, ou por login social; recuperar a senha. |
| RF-09 | Registrar o consentimento de cookies e respeitá-lo (mídia de terceiros, preferências). |

### Minha Conta

| ID | Requisito |
|---|---|
| RF-10 | Mostrar pedidos, ingressos com QR, inscrições, frequência, calendário e cursos online conforme o que a pessoa comprou. |
| RF-11 | Ler e formalizar o Termo de Compromisso por assinatura desenhada ou aceite eletrônico; baixar o PDF. |
| RF-12 | Mostrar a cota de ingressos, solicitar a baixa dos vendidos e acompanhar o compromisso. |
| RF-13 | Assistir às aulas online com limite de aparelhos simultâneos. |
| RF-14 | Aceitar o termo por link individual, validando a identidade com código de 6 dígitos. |

### Painel da equipe

| ID | Requisito |
|---|---|
| RF-20 | Cadastrar clientes (cadastro único da pessoa), alunos, turmas, eventos e produtos. |
| RF-21 | Inscrever alunos pela equipe, importar por planilha e liberar inscrição fora do prazo. |
| RF-22 | Fazer a chamada das aulas e o check-in da portaria (QR do ingresso, QR da matrícula ou número do ingresso em papel). |
| RF-23 | Controlar os termos: enviar link, coletar assinatura presencial, anexar e validar o termo físico, lembrar e acompanhar. |
| RF-24 | Entregar cotas (plataforma ou papel), dar baixa, adicionar, devolver, cancelar e editar ingressos, desfazer a entrega e colher o recibo assinado. |
| RF-25 | Decidir benefícios por vendas (cortesia ou mesa) e reservar mesas. |
| RF-26 | Acompanhar pedidos e pagamentos, gerar link do Asaas, estornar e lançar entradas e saídas. |
| RF-27 | Gerenciar a loja: produtos, variações, estoque e retirada dos pedidos. |
| RF-28 | Atender pela central de mensagens (WhatsApp, Instagram e chat do site). |
| RF-29 | Emitir relatórios em CSV e PDF; imprimir crachás, ingressos e documentos oficiais. |
| RF-30 | Registrar formatura e emitir certificados com código de validação. |
| RF-31 | Gerenciar usuários da equipe, perfis de acesso, modelos de mensagem, termo, certificado e conteúdo do site. |
| RF-32 | Consultar o histórico de operações (auditoria) por categoria, responsável e período. |

---

## 9. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF-01 | Segurança | Credenciais e chaves só no servidor; o navegador só chama a própria origem. |
| RNF-02 | Segurança | Proteção CSRF (mesma origem) em toda escrita; cabeçalhos HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy e CSP. |
| RNF-03 | Segurança | Sessão httpOnly; sessão da equipe expira em 8 h; troca de senha derruba as outras sessões. |
| RNF-04 | Segurança | Login bloqueado por 15 min após 5 erros do mesmo IP e identificação; senha de 8 a 64 caracteres com letra e número. |
| RNF-05 | Segurança | Cada comando tem nível de acesso fixo verificado antes da regra; cada regra confere a permissão e o dono do registro. |
| RNF-06 | Segurança | Token do link do termo de 256 bits guardado só como SHA-256; código por HMAC, 5 min e 5 tentativas. |
| RNF-07 | Privacidade (LGPD) | Recorte do estado por sessão; documentos privados sem cache; cookies não essenciais só com consentimento; aviso de cookies e política de privacidade publicados. |
| RNF-08 | Integridade | Transações com trava consultiva; gravação só do que mudou; pagamento idempotente (`Idempotency-Key`) e webhooks deduplicados pelo id do evento. |
| RNF-09 | Integridade | Ingressos numerados por evento, número único e nunca reaproveitado; cancelamento não apaga o histórico. |
| RNF-10 | Auditoria | Toda operação da equipe registrada com quem, quando, antes/depois e motivo. |
| RNF-11 | Desempenho e custo | Catálogo em cache de 60 s (Next e CDN); painel atualiza a cada 2 min com a aba visível; leituras do banco minimizadas (cota de transferência do Neon). |
| RNF-12 | Disponibilidade | Manutenção por área (`MAINTENANCE_*`); falha de envio de WhatsApp/e-mail não desfaz a operação (3 tentativas, 48 h). |
| RNF-13 | Usabilidade | Interface em português do Brasil; mensagens de erro claras. |
| RNF-14 | Responsividade | Telas a partir de 360 px; alvos de toque de 44 px; sem bloquear o zoom; teclado adequado ao campo. |
| RNF-15 | Acessibilidade | Rótulos em todos os campos, foco visível, modais com foco preso e Escape. |
| RNF-16 | Manutenibilidade | Regras como funções puras testáveis sem banco; catálogo de comandos e Swagger gerados ou validados a partir do código. |
| RNF-17 | Documentos | PDFs determinísticos (mesma entrada, mesmo arquivo) com SHA-256 do conteúdo lido no termo assinado. |

---

## 10. Regras de negócio

Fonte executável: `src/app/_shared/services/local/`. Detalhes em [docs/BUSINESS_RULES.md](docs/BUSINESS_RULES.md), [CLAUDE.md](CLAUDE.md) e, para o termo, [docs/commitment-term-business-rules.md](docs/commitment-term-business-rules.md).

### Pessoas e acesso

- **Uma pessoa, um cadastro** (cliente): CPF único, e-mail opcional e único. O aluno nasce a partir do cliente; a mesma pessoa pode ter várias inscrições.
- Comprador, participante e responsável são papéis distintos: a inscrição pertence ao participante; o pedido, ao comprador.
- O cadastro pode ficar sem e-mail (termo e inscrição funcionam), mas **criar o acesso ao site exige e-mail**. O login aceita e-mail, CPF ou nome de usuário.
- Criar conta não libera cota nem certificado: isso depende da matrícula e das regras da turma.

### Inscrição e pagamento

- O pedido reserva a vaga por 30 min (2 h depois de abrir a fatura do Asaas). Pagamento tardio é aceito com aviso no histórico.
- O pedido só vira **PAGO** pelo webhook do Asaas, que confere a cobrança e o valor. A tela de cancelado nunca cancela o pedido.
- Pagamento confirmado gera a matrícula (número `CG<ano>-<seq>` e QR) e envia o comprovante e a ficha por e-mail.
- Estorno de pedido pago no Asaas passa pelo Asaas (`/api/painel/asaas/estorno`).

### Termo de compromisso

- Uma versão vigente por vez; termos assinados não mudam quando sai uma versão nova.
- Formas válidas: **assinatura desenhada** (Minha Conta ou presencial no painel), **aceite eletrônico** (Minha Conta ou link com código) e **termo físico validado** pela equipe.
- A assinatura online abre ao fim da 1ª aula, por envio com prazo, por liberação manual ou ao desfazer o papel; a presencial não espera.
- Link individual vale 72 h e um link novo revoga o anterior; o código vale 5 min, com 5 tentativas e reenvio após 60 s.
- A equipe nunca aceita pelo aluno. Lembretes automáticos ao encerrar as aulas 1 a 4.

### Cotas de ingressos

- Cada aluno recebe uma cota (padrão: **10 ingressos para um compromisso de 7 vendidos**) quando a aula da cota é encerrada, com termo vigente (se a turma exige) e presença mínima, ou pela entrega manual com prazo.
- **Sem termo, nenhum ingresso é entregue** quando a turma exige termo.
- Ingressos podem ser da plataforma (QR) ou **em papel** (bloco numerado registrado pela equipe, número único no baile e dentro da capacidade).
- Baixa: por solicitação do aluno (análise da equipe) ou manual. A cada 10 ingressos pagos nasce um **benefício** (cortesia ou mesa) para a equipe decidir.
- Devolver ou cancelar: em aberto ou pagos (pago exige motivo e entra como **estorno**); usados na portaria e baixas em análise não saem. O número nunca volta.
- **Desfazer a entrega** fecha todos os ingressos válidos e impede a entrega automática até uma nova entrega manual.
- **Recibo de entrega**: quem recebe assina no quadro; cada ingresso tem no máximo um recibo.

### Ingressos e portaria

- Número sequencial por evento (001, 002…), o mesmo para cotas e vendas; o contador só avança.
- O QR leva um código aleatório, nunca o número. Na portaria, o papel entra pelo número digitado; o da plataforma, só pelo QR. Cada ingresso entra uma vez.
- A capacidade do evento é o limite da emissão.

### Financeiro

- Apuração em horário de Brasília, semanas de segunda a domingo; pedidos mistos rateados em centavos.
- Vendas contam pedidos e cotas pagos (bruto); receitas avulsas entram no caixa; estornos saem na data do estorno.

### Loja

- O estoque é a contagem física; vendas pagas e reservas pendentes descontam na hora; estorno e expiração devolvem.
- Retirada: A separar → Pronto (aviso ao cliente) → Entregue. Alerta quando o livre para venda chega ao mínimo.

### Comunicação

- Boas-vindas (cadastro e matrícula), cotas, prazos, termo e pedidos geram avisos; WhatsApp e e-mail saem depois da gravação, com 3 tentativas em até 48 h.
- Textos editáveis em Configurações › Modelos de mensagem. O ambiente de testes nunca envia.

---

## 11. Fluxo de telas

### Visitante → compra

```mermaid
flowchart TD
  H[Site /] --> LJ[Loja /loja]
  LJ --> EV[Evento /loja/eventos/slug]
  LJ --> PR[Produto /loja/produtos/slug]
  LJ --> CU[Curso online /loja/cursos/slug]
  LJ --> IN[Inscrição na turma /inscricao]
  EV & PR & CU --> CA[Carrinho /carrinho]
  CA --> LG{Logado?}
  IN --> LG
  LG -- não --> LO[Login ou cadastro /login?returnTo=]
  LO --> LG
  LG -- sim --> PF{Perfil completo?}
  PF -- não --> PE[Completar perfil /minha-conta/perfil]
  PE --> CK
  PF -- sim --> CK[Checkout /checkout<br/>revalida itens]
  CK --> PG[Pagamento /checkout/local/id<br/>portadores dos ingressos]
  PG --> AS[Fatura do Asaas<br/>Pix ou cartão]
  AS --> OK["Sucesso /checkout/sucesso<br/>consulta o status"]
  AS --> CN["Não concluído /checkout/cancelado<br/>tentar de novo"]
  OK --> MC[Minha Conta]
```

### Minha Conta

```mermaid
flowchart TD
  MC[Visão geral /minha-conta] --> PD[Pedidos /minha-conta/pedidos]
  MC --> IG[Ingressos /minha-conta/ingressos<br/>QR de cada ingresso]
  MC --> IS[Inscrições /minha-conta/inscricoes]
  IS --> FI[Inscrição: ficha, QR, calendário, frequência]
  FI --> TE[Termo: ler → assinar ou aceitar → PDF]
  FI --> CO[Cota: ingressos, solicitar baixa, compromisso]
  FI --> FO[Formatura e certificado]
  MC --> CO2[Cursos online /minha-conta/cursos] --> AU[Sala de aula /aulas/curso<br/>limite de aparelhos]
  MC --> PE[Perfil /minha-conta/perfil]
  LK[Link do WhatsApp ou e-mail] --> TA["Aceite por link /termo/aceite/token<br/>dados → código → declarações → aceite"]
```

### Painel da equipe

```mermaid
flowchart LR
  LG[Login do painel<br/>troca de senha no 1º acesso] --> VG[Visão geral]
  VG --> CL[Clientes] --> AL[Alunos] --> INS[Inscrições]
  VG --> TU[Turmas]
  VG --> CI[Check-in<br/>chamada e portaria]
  VG --> TR[Termos<br/>link, presencial, físico]
  VG --> CT[Ingressos e cotas<br/>entregar, papel, baixa, devolver, recibo]
  VG --> EVT[Eventos<br/>ingressos e mesas]
  VG --> FIN[Financeiro<br/>pedidos, caixa, resumo]
  VG --> LJA[Loja<br/>produtos, estoque, pedidos]
  VG --> MSG[Mensagens]
  VG --> REL[Relatórios]
  VG --> CFG[Configurações<br/>usuários, perfis, empresa, mensagens, termo, certificado, site]
  VG --> HIS[Histórico e acessos]
```

### Ciclo do aluno no curso

```mermaid
flowchart LR
  A[Inscrição paga] --> B[Matrícula ativa<br/>ficha e QR]
  B --> C[1ª aula encerrada<br/>termo liberado]
  C --> D[Termo formalizado]
  D --> E[Aula da cota<br/>entrega dos ingressos + recibo]
  E --> F[Vendas e baixas<br/>benefício a cada 10]
  F --> G[Compromisso cumprido]
  G --> H[Formatura e certificado]
```

---

## 12. Perfis e permissões da equipe

| Perfil padrão | Permissões |
|---|---|
| Administração | Todas: catálogo, frequência, financeiro, evento, alunos, clientes, formatura, termos, automações, auditoria e configurações |
| Professor | Frequência (chamada e check-in) |
| Financeiro | Financeiro (pedidos, pagamentos, cotas e caixa) |
| Portaria | Evento (validação de ingressos) |
| Suporte | Alunos e clientes |

Perfis personalizados combinam permissões e, opcionalmente, escolhem as páginas do menu (`perfis_acesso.dados`). Cada página do painel exige uma das permissões listadas em `adminSections.ts`, e cada comando confere a sua (seção 6). Ninguém pode retirar o próprio acesso.

---

## 13. Testes e qualidade

- `npm test`: 18 arquivos em `tests/*.test.mjs` com `node --test`. Eles exercitam as regras no modo local (sem banco) e travam invariantes. Por exemplo, `payment-contract.test.mjs` garante por análise do código que o checkout nunca envia preço.
- `npm run test:api`: testes HTTP do modo `server` contra o schema `teste`, num branch do Neon separado (nunca o `production`).
- `npm run typecheck`, `npm run lint` e `npm run build` completam a rede de segurança. Não há testes E2E.
- Swagger: valide com `npx @apidevtools/swagger-cli validate public/docs/openapi.yaml`.

---

## 14. Publicação e operação

- **Deploy:** a Vercel publica a cada push na `main` (projeto `landpage-gdcoracaogaucho`). Trabalhe num branch e faça merge na `main`.
- **Banco:** Neon, projeto `spring-frost-38496460`, branch `production`. Migrations com `npm run db:migrate`, **antes** do deploy que depende delas. Nunca rode `prisma migrate reset` em produção.
- **Cota do Neon:** o plano gratuito tem 5 GB de transferência por mês. Estourado, o banco recusa tudo (`53000: exceeded the quota`) e o painel e a loja param até a troca de plano ou a virada do mês. Acompanhe o consumo no console do Neon.
- **Logs:** `npx vercel logs --environment production`.
- **Domínios:** os três precisam estar na Vercel, no Neon Auth (`neon neon-auth domain add`) e, para o retorno do pagamento, no Asaas.
- **Integrações:** webhooks do Asaas (`/api/webhooks/asaas`), Z-API ("Ao receber": `/api/webhooks/whatsapp?token=`) e Meta (`/api/webhooks/instagram`).
