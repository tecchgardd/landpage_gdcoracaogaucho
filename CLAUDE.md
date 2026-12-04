# CLAUDE.md

Contexto de referência para Claude Code (e qualquer agente) trabalhar neste repositório. Este arquivo descreve o projeto **como ele é hoje**, não aspiracionalmente — mantenha-o atualizado quando a arquitetura mudar.

## 1. O que é este projeto

Landing page institucional, loja e área do aluno do **Grupo de Danças Coração Gaúcho** (GD Coração Gaúcho), grupo de dança tradicionalista gaúcha.

O site tem quatro ambientes.

1. **Institucional** (`/`, `/sobre`, `/blog`, `/curso`): apresentação do grupo, história, álbuns de fotos de formatura, turmas de curso.
2. **Loja** (`/loja/**`, `/carrinho`, `/checkout`): vitrine única de bailes/eventos, turmas presenciais, cursos online e produtos; carrinho, checkout (gateway hoje Stripe, migração planejada para Asaas).
3. **Minha Conta** (`/minha-conta/**`, `/aulas/[curso]`): dashboard que muda conforme as aquisições (curso presencial com primeira/próxima aula, ficha, QR, Minha caminhada, termo, ingressos para venda e quitação, coquetel, formatura; cursos online; ingressos), pedidos, perfil.
4. **Administrativo** (`/admin/**`): painel de demonstração por perfis (admin, professor restrito às próprias turmas, financeiro, portaria, suporte).

Princípio: **uma plataforma, uma conta por pessoa, uma loja, uma área logada e um administrativo.** Não criar portais separados para alunos, professores ou staff. Contexto funcional completo em **`docs/PROJECT_CONTEXT.md`** e regras em **`docs/BUSINESS_RULES.md`**.

Arquitetura, decisões e contrato planejado do backend em **`docs/ARQUITETURA.md`**. O redirecionamento permanente de `/bilheteria` para `/loja` está em `next.config.mjs`.

Este repositório é **somente o frontend**. O backend (API, banco, Stripe, auth) vive em outro repositório, hoje publicado em `https://backend-coracaogaucho.vercel.app` (configurável via `NEXT_PUBLIC_API_URL`). Não há código de backend aqui — ver seção 6.

## 2. Stack

- **Next.js 14** (App Router, código em `src/`) + React 18 + TypeScript 5 (`strict: true`)
- **Tailwind CSS 3** para estilos (classes inline, sem CSS Modules/styled-components)
- **Framer Motion** para animações de entrada (`src/app/(landinpage)/(site)/_components/ui/Motion.tsx`)
- **FontAwesome** (`@fortawesome/*`) para ícones
- **qrcode** para gerar QR code dos ingressos no cliente
- Testes: `node --test` nativo (sem Jest/Vitest) — ver seção 9
- Sem ORM/banco neste repo — todo dado vem de fetch para a API do backend

Scripts (`package.json`):
| Script | Comando | Uso |
|---|---|---|
| `npm run dev` | `next dev` | servidor de desenvolvimento |
| `npm run build` | `next build` | build de produção (valida tipos + lint) |
| `npm run typecheck` | `tsc --noEmit` | checagem de tipos isolada |
| `npm run lint` | `next lint` | ESLint (`next/core-web-vitals`) |
| `npm test` | `node --test tests/*.test.mjs` | testes de contrato (ver seção 9) |
| `npm start` | `next start` | servidor de produção |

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
      services/local/  # modo local = especificação executável das regras (journey.ts regras puras, workflow.ts/commerce.ts operações, messages.ts régua)
      components/      # cabeçalho, rodapé, providers, modais e UI usados entre áreas
      services/        # API, sessão, conta, catálogo, carrinho e acesso aos cursos
      utils/           # cookies, formatação e validação
  middleware.ts        # proteção de /minha-conta/**, /aulas/** e /checkout
public/                # arquivos estáticos e documentação OpenAPI
tests/                 # contrato de pagamento e regras do modo local
```

O layout raiz aplica as fontes, a base do Tailwind e os providers compartilhados. Assim, sessão, carrinho e consentimento persistem durante a navegação entre áreas. Cada layout de área importa o seu `globals.css` para estilos específicos daquela área.

O alias `@/*` aponta para `src/*`. Coloque arquivos exclusivos no grupo responsável e arquivos usados por diferentes grupos em `src/app/_shared/`.

Os retornos `/pagamento/sucesso` e `/pagamento/cancelado` reexportam as páginas correspondentes de `/checkout` no grupo `(loja)` para aceitar os dois formatos de URL do gateway.

O painel de produção fica em `painel_adm_gdcoracaogaucho` (Expo / React Native). O grupo `(admin)` atende [ao painel de demonstração](src/app/(admin)/README.md).

## 5. Design system / convenções de UI

- Paleta em `tailwind.config.ts` sob o namespace `gaucho`: `gaucho-green` (#005b25), `gaucho-dark`, `gaucho-red` (#cf1616), `gaucho-gold` (#f6c545), `gaucho-cream` (#fff8ec). Use esses tokens em vez de cores Tailwind genéricas para qualquer elemento de marca.
- Paleta extra: `gaucho-night` (#06110b, fundos escuros), `gaucho-ink`, `gaucho-paper` (#f4ecdc, fundo claro padrão).
- Classe `.eyebrow` para sobretítulos; `font-label` (Barlow Condensed) para rótulos.
- Assinatura visual: **pincelada** da bandeira (como no logo) — `src/app/_shared/components/brand/BrushStroke.tsx` (borda irregular por seed, "pintada" ao entrar na tela, pode conter foto/vídeo); abertura animada em `IntroLoader.tsx` (uma vez por sessão). Fontes: Bricolage Grotesque (`font-display`), Great Vibes (`font-script`, cursiva do logo), Barlow. Cores de pincel: `gaucho-brushgreen/brushred/brushgold`, papel `gaucho-snow`. Seções da home em `src/app/(landinpage)/(site)/_components/home/`, alternando fundos coloridos.
- **`Header`** (`src/app/_shared/components/layout/Header.tsx`) usa uma barra fixa nas páginas institucionais, com links para as seções da landing e atalhos para a Área do Aluno e a Loja. O menu vira um painel expansível no celular. O carrinho e o botão Entrar ficam no cabeçalho da Loja, do carrinho, da inscrição, do checkout e do pagamento. A Área do Aluno mantém o menu de perfil para navegar entre as páginas protegidas.
- **Modais do site** (`src/app/_shared/components/site/SiteModals.tsx`, `useSiteModals().open(...)`) abrem a trajetória, os cursos, os álbuns e o assistente do WhatsApp. Na landing, o botão flutuante do WhatsApp e os controles da playlist aparecem após o hero. O player depende do consentimento para mídia de terceiros.
- Componentes são deliberadamente **compactos e sem comentários** (muita JSX inline por linha, estilo condensado). Siga o estilo existente ao editar um arquivo em vez de expandir tudo em JSX multilinha — este projeto prioriza arquivos curtos.
- Não há Storybook, design tokens em JSON, nem CSS Modules — tudo é Tailwind utility classes + os tokens do `tailwind.config.ts`.
- Textos de UI são **sempre em português do Brasil**, incluindo mensagens de erro e labels de formulário.

## 6. Autenticação e sessão

- `src/app/_shared/components/providers/AuthProvider.tsx`: contexto React com `user`, `loading`, `signIn`, `signUp`, `signOut`, `refresh`. Carrega a sessão em `useEffect` via `authService.getSession()` (`GET /api/auth/get-session`).
- Login por e-mail/senha (`POST /api/auth/sign-in/email`) ou social — Apple, Facebook, Google, Microsoft (`authService.signInSocial`, `POST /api/auth/sign-in/social` → redireciona para `response.url`). `/login` e `/cadastro` usam a mesma tela (`src/app/(areadoaluno)/(portal)/_components/auth/AuthScreen.tsx`: card deslizante com fundo `GradientWaves` em canvas); trocar de lado só atualiza a URL via `history.replaceState`.
- Cadastro (`POST /api/customer-auth/sign-up`) pede nome, e-mail, CPF, telefone, CEP, endereço (rua) e senha — data de nascimento, gênero e os detalhes do endereço (número, complemento, bairro, estado, cidade) são preenchidos depois em `/minha-conta/perfil` (`ProfileForm`), que é **pré-requisito para finalizar checkout** (`hasCompleteProfile` em `src/app/(loja)/(vendas)/checkout/page.tsx`).
- Páginas protegidas (`AccountShell`, `src/app/(loja)/(vendas)/checkout/page.tsx`) redirecionam para `/login?returnTo=<rota>` quando `!loading && !user`. Sempre preserve esse padrão `returnTo` ao criar novas rotas protegidas.
- O backend usa um padrão compatível com better-auth (rotas `/api/auth/*` e cookie de sessão) — ver `cookieAuth` no OpenAPI spec.

## 7. Carrinho e checkout (fluxo crítico de negócio)

Este é o fluxo mais sensível do projeto — qualquer alteração aqui deve respeitar os testes de `tests/payment-contract.test.mjs` (seção 9). Resumo end-to-end:

1. **Carrinho** (`src/app/_shared/components/providers/CartProvider.tsx` + `src/app/_shared/services/store/cartService.ts`): vive **no backend** (`/api/cart*`; visitante pelo cookie httpOnly `cg_cart`, mesclado na conta ao logar). Atualização otimista + fila serial de chamadas; quando a fila esvazia vale o estado do servidor. Expõe `ready` (aguarde antes de decidir que está vazio) e `error`. Cada item tem `key` (`EVENT:<id>`, `PRODUCT:<id>:<variante>`, `COURSE:<id>`), `kind`, `refId`, `quantity` e um snapshot leve — **nunca** é a fonte de verdade de preço/disponibilidade. `toCheckoutLines` gera `{ eventId }`, `{ productId, variantId }` ou `{ courseId }` para o backend.
2. **Página `/checkout`** (`src/app/(loja)/(vendas)/checkout/page.tsx`): ao entrar, chama em paralelo `meService.profile()` e `meService.validateCart(cart.items)` (`POST /api/me/checkout/validate`). O backend recalcula preço, disponibilidade e quantidade reais — se algo mudou (`validation.changed`), o usuário precisa confirmar explicitamente antes de continuar.
3. **Confirmar pedido**: `meService.checkout(cart.items, idempotencyKey)` → `POST /api/payments/checkout` com `{ items, origin: 'SITE' }` e header `Idempotency-Key` (um por tentativa, gerado de novo quando o carrinho muda; o retry também manda). **O frontend nunca envia preço/subtotal/total nessa chamada** — isso é deliberado e testado (`tests/payment-contract.test.mjs`, teste 1). O backend sempre recalcula.
4. `rememberCheckoutOrder(orderId)` (salva no cookie `cg_checkout_order`, 2 dias) é chamado **antes** de redirecionar para `checkoutUrl` (Stripe) — para que a volta do Stripe (sucesso, cancelado, ou fechar a aba e voltar depois) consiga retomar o status do pedido. Se o evento é gratuito e `status === 'PAGO'` de cara, não há redirect para Stripe: o carrinho é limpo e o usuário vai direto para `/checkout/sucesso`.
5. **Retorno do Stripe**: `src/app/(loja)/(vendas)/_components/checkout/CheckoutStatusPage.tsx` lê o `orderId` salvo (`recoverCheckoutOrder`) e faz polling em `GET /api/payments/{orderId}/status` a cada 2s, até 15 tentativas. Estados terminais: `PAGO` (limpa o `orderId` salvo, libera ingressos), `FALHOU`/`CANCELADO`/`EXPIRADO` (permite retry via `POST /api/payments/{orderId}/retry`), `ESTORNADO`/`PARCIALMENTE_ESTORNADO`/`CONTESTADO`/`CONTESTACAO_PERDIDA` (estados informativos).
6. **Página `/checkout/cancelado`** (retorno direto do Stripe com `?orderId=`): **não cancela nem altera o pedido** — é só uma tela de "não concluído" com opção de tentar novamente. O cancelamento real de pedido não existe no fluxo atual.
7. Perfil incompleto durante o checkout → backend responde **422** → frontend redireciona para `/minha-conta/perfil?returnTo=/checkout&incompleto=1` em vez de mostrar erro genérico.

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

`tests/local-flows.test.mjs` transpila e executa as regras de `src/app/_shared/services/local/` (matrículas, dashboard, frequência, termo, entrega, quitação, régua, permissões do professor, reconciliação). Toda regra nova de jornada precisa de teste aqui.

Rode com `npm test`. Não há testes de componente/E2E neste projeto — `npm run typecheck` + `npm run lint` + `npm run build` são a rede de segurança para o resto.

## 10. Variáveis de ambiente

| Variável | Uso | Default |
|---|---|---|
| `NEXT_PUBLIC_DATA_MODE` | `local` para demonstração no navegador ou `api` para usar o backend | `local` |
| `NEXT_PUBLIC_API_URL` | origem pública do backend (fallback do servidor do Next) | `http://localhost:3333` |
| `API_INTERNAL_URL` | endereço interno/balanceador do backend, usado só no servidor (cache, BFF, `generateMetadata`) | `NEXT_PUBLIC_API_URL` |
| `REVALIDATE_SECRET` | segredo do `POST /api/revalidate` (o backend envia em `x-revalidate-secret`) | — (sem ele a rota responde 401) |
| `BACKEND_SHARED_SECRET` | enviado como `x-bff-key` em toda chamada do servidor ao backend | — |

Consulte [os fluxos locais](docs/FLUXOS_LOCAIS.md) para conhecer as regras, os pontos de entrada e os limites da demonstração.

Ver `.env.example`. Imagens remotas: `next.config.mjs` permite apenas `res.cloudinary.com` via `images.remotePatterns` — álbuns/fotos vêm do Cloudinary através do backend.

## 11. Pontos de atenção / dívida técnica conhecida

- Os mappers em `src/app/_shared/services/public/mappers.ts` são tolerantes a múltiplas variantes de nome de campo (PT/EN) vindas do backend (`title ?? titulo ?? name ?? nome`, etc.) — isso é proposital porque o backend evoluiu o contrato ao longo do tempo. Ao adicionar um campo novo, siga esse padrão de fallback em vez de assumir um único nome de campo.
- `src/app/_shared/services/account/meService.ts` tem vários tipos `Record<string, unknown>` (ex. `CustomerOrder.items`, tickets, enrollments) — o backend não tem contrato 100% tipado para esses payloads ainda. Não force tipagem forte sem confirmar o shape real.
- Não existe camada de cache/SWR/React Query no cliente — cada componente busca com `useEffect` + `useState` próprio (o cache fica no servidor, seção 3). É um padrão consistente no projeto; não introduza uma lib de data-fetching sem alinhar antes, pois afetaria todos os componentes de `catalog/` e `account/`.
- O backend às vezes retorna URLs de imagem do Cloudinary em `http://` em vez de `https://` (confirmado em produção via `res.cloudinary.com`). `next.config.mjs` libera os dois protocolos para esse host em `images.remotePatterns` — se aparecer um novo erro "hostname is not configured" do `next/image`, confira o protocolo da URL antes de assumir que é só o hostname que falta.

## 12. Documentação e automação complementar

- `docs/` — PROJECT_CONTEXT, BUSINESS_RULES, USER_FLOWS, ARQUITETURA, IMPLEMENTATION_PLAN, **IMPLEMENTATION_STATUS** (matriz atualizada), AUTOMATIONS, MESSAGE_TEMPLATES, DATABASE_SCHEMA, SECURITY, TEST_PLAN, **DECISIONS** (inclui o que depende de aprovação do cliente), CHANGELOG, FLUXOS_LOCAIS, CONTRATO_BACKEND.

- `public/docs/openapi.yaml` + `public/docs/index.html` — contrato da API (Swagger UI), ver seção 3.
- `docs/CONTRATO_BACKEND.md` — requisitos para o backend (BFF, cache/CQRS, idempotência, carrinho, cookies, LGPD, checklist).
- `.claude/agents/checkout-payments-guardian.md` — subagente especializado em revisar mudanças no fluxo de pagamento/checkout.
- `.claude/agents/catalog-api-sync.md` — subagente especializado em manter `src/app/_shared/services/public/**`, `src/app/_shared/services/account/**` e o OpenAPI spec sincronizados quando o contrato do backend mudar.
- `.claude/skills/` — skills de projeto (invocáveis com `/nome-da-skill`) para fluxos recorrentes deste repositório: ver `.claude/skills/*/SKILL.md`.

## 13. Regras críticas e continuidade

- Regras de liberação **somente** em `src/app/_shared/services/local/journey.ts`; componentes leem `enrollmentView()`/`dashboardOf()`, nunca recalculam condições.
- Operações de equipe passam por `requireStaff` e, para professor, `requireGroup` (vínculo pelo e-mail da turma). Não confie em visibilidade de menu.
- Ingressos físicos: nunca liberar automaticamente; entrega só via `deliverTickets` (etapa + termo validados no serviço). Baixa ≠ utilização; atribuição ≠ venda.
- Liberação de produto só com pagamento confirmado pelo gateway (webhook), nunca pela página de sucesso. Emissões são idempotentes.
- QR Code nunca contém CPF ou dados pessoais. Fuso dos calendários: `America/Sao_Paulo`.
- Não inventar valores comerciais/contratuais: deixe configurável e registre em `docs/DECISIONS.md`.
- Campos novos no modelo local devem ser opcionais (há dados gravados nos navegadores).
- Ao concluir uma etapa: atualize `docs/IMPLEMENTATION_STATUS.md`, `docs/CHANGELOG.md` e `docs/DECISIONS.md`; rode `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
- Sem cobranças reais, disparos reais de mensagem ou deploy sem autorização.
