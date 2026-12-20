# PRD — Login e Autenticação (aluno/cliente e equipe)

> Versão 0.1 · 20/12/2026 · Autor: product-manager · Branch de referência: `feat/vps-login-google`
> Status: **rascunho para validação humana**. Há perguntas em aberto bloqueantes (seção 9).
> Fontes consultadas: `docs/`, código e o contrato público em `public/docs/` (`openapi.yaml`, servido pelo Swagger em `public/docs/index.html`).

Pedido original do cliente (literal): *"feito login certo agora"*. A interpretação adotada aqui é deixar o login funcionando corretamente e de forma definitiva em produção (VPS/Coolify, modo `server`), incluindo o login com Google. A interpretação ainda precisa ser confirmada (pergunta P1).

---

## 1. Diagnóstico: como o login funciona hoje

### 1.1 Modos de dados (o mesmo código atende três cenários)

| Modo (`NEXT_PUBLIC_DATA_MODE`) | Quem autentica | Situação |
|---|---|---|
| `local` (demonstração) | O próprio navegador (`localStorage`) com credenciais públicas (`admin/admin`, conta demo) | Só para homologar fluxos. Não é seguro (`docs/SECURITY.md`). |
| `server` (**alvo de produção na VPS**) | Better Auth autogerenciado, Postgres schema `neon_auth`, cookie `gd.session_token` / `__Secure-gd.session_token` | Implementado. É o foco deste PRD. |
| `api` (backend externo legado) | Backend `backend_coracaogaucho` | Fora do escopo. Recuperação de senha mostra apenas "depende da integração". |

Detalhe importante: `localDataMode` é verdadeiro também no modo `server` (`src/app/_shared/services/local/mode.ts`). Por isso a tela de login no servidor mostra o rótulo "E-mail, CPF ou usuário" e o link "Recuperar senha". A auditoria mobile (`docs/mobile-responsiveness-audit.md`, linha 144) supôs o contrário.

### 1.2 Aluno/cliente (loja + Minha Conta)

- **Tela**: `src/app/(areadoaluno)/(portal)/login/page.tsx` → `_components/auth/AuthScreen.tsx` (entrar/criar conta, botão Google, "último acesso", `returnTo`).
- **Estado no cliente**: `AuthProvider.tsx` chama `authService.ts` (`/api/auth/get-session`, `/api/auth/sign-in/email`, `/api/customer-auth/sign-up`, `/api/auth/sign-out`, `/api/auth/sign-in/social`).
- **Servidor**: `src/app/_shared/services/server/authGateway.ts` expõe só 5 rotas do Better Auth:
  - `sign-in/email`: aceita e-mail, CPF ou usuário. CPF e usuário são traduzidos para o e-mail (`resolveEmail`) e depois `auth().api.signInEmail`. Em seguida confirma que a pessoa tem conta de cliente, senão desfaz a sessão ("Este acesso é da equipe").
  - `sign-in/social` e `callback/{provider}`: Google, se `AUTH_SOCIAL_PROVIDERS=google`, `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estiverem definidos (`socialProviders.ts`). Caso contrário, `/api/auth/providers` devolve lista vazia e o botão some.
  - `get-session`: no primeiro acesso social, cria a `Conta` (`ensureAccount`) com perfil incompleto (CPF, WhatsApp e endereço vazios). O retorno de usuário novo vai para `/minha-conta/perfil?incompleto=1`.
  - `sign-out`: repassado ao Better Auth.
- **Configuração** (`server/auth.ts`): `emailAndPassword` com `disableSignUp` (o cadastro passa pela regra do domínio em `/api/customer-auth/sign-up`), `accountLinking.disableImplicitLinking: true` (e-mail igual não vincula contas), cookies seguros em produção, `crossSubDomainCookies` só com `AUTH_COOKIE_DOMAIN`, plugin `lastLoginMethod` (cookie `cg_last_login` só com consentimento de preferências).
- **Sincronização de senha**: a senha vive em `neon_auth.account`. As regras do domínio (cadastro, troca, redefinição pela equipe) gravam o hash por `server/db/state.ts#syncAuth` e `authTables.ts#setAuthPassword`, e derrubam as outras sessões ao trocar a senha.
- **Proteção de rotas**: `src/proxy.ts` redireciona `/minha-conta/**`, `/aulas/**` e `/checkout` para `/login?returnTo=` quando falta o cookie de sessão. A validação real acontece em cada rota da API.
- **Carrinho**: no login por senha, `mergeVisitorCart` passa o carrinho do visitante para a conta (`authGateway.ts#signIn`).

### 1.3 Equipe (painel `/admin`)

- **Tela**: `src/app/(admin)/admin/_components/AdminLogin.tsx` (usuário, CPF ou e-mail + senha; sem Google; sem "criar conta").
- **Fluxo no servidor**: `staffSession.ts#signInStaff` → `POST /api/auth/sign-in/email` com `scope: 'equipe'`; `resolveEmail` usa `staffIdentity.ts#staffLoginCpf` e busca em `usuarios_equipe` ativos.
- **Sessão do painel**: mesma sessão do Better Auth, mas o perfil de equipe só vale por `staffSessionHours` (8 h) a partir da criação da sessão (`state.ts#applyIdentity`).
- **Primeiro acesso**: administrador inicial criado por `ADMIN_EMAIL`/`ADMIN_PASSWORD` com troca obrigatória (`StaffPasswordChange.tsx`, `equipe/trocar-senha`).
- **Esqueci a senha (equipe)**: não há autoatendimento. Outro administrador redefine em Configurações › Usuários (`usuarios/redefinir-senha`).

### 1.4 O que está quebrado, incompleto ou simulado

| # | Problema | Evidência | Gravidade |
|---|---|---|---|
| D1 | **Recuperação de senha do cliente é simulada também em produção.** `requestRecovery` gera um código `REC-…` em `recuperacoes_senha`, mas nada envia esse código ao cliente. A página diz "o código aparece na caixa de recuperação simulada do suporte", e a equipe precisa consultá-lo em `suporte/recuperacoes` e repassar manualmente. | `local/accounts.ts:148-169`, `recuperar-senha/page.tsx:26`, `adminCatalog.ts:130`, `IMPLEMENTATION_STATUS.md` ("recuperação real… EXTERNA") | Alta |
| D2 | **Google em produção não está validado.** O checklist ainda tem "[ ] Validar Google com as credenciais OAuth do ambiente". Depende de: credencial Web de produção, URL de retorno exata no Google Cloud, `BETTER_AUTH_URL` no domínio que serve `/login`, e o app OAuth publicado (no modo "Teste" só usuários de teste conseguem entrar). | `CONTRATO_BACKEND.md:245`, `DATABASE-DEVELOPMENT.md:111`, `migracao/04-better-auth.md`, `migracao/CHECKLIST.md` ("Verificar hashes reais, OAuth, sessão e recuperação") | Alta |
| D3 | **Possível sessão órfã com Google (suspeita, precisa de reprodução pelo QA).** Um cliente cadastrado pela equipe **com e-mail mas sem acesso ao site** não tem usuário no Better Auth (`syncAuth` só cria com senha). Se ele entra com o Google usando esse e-mail, o Better Auth cria um usuário novo, `ensureAccount` tenta criar a `Conta` com e-mail já existente (`email @unique`), engole o erro `P2002` e `get-session` devolve `null`. Resultado provável: a pessoa "entra" no Google e volta deslogada, sem mensagem. | `authGateway.ts:107-114`, `prisma/schema.prisma` (`Conta.email @unique`), `db/state.ts:108-128` | Alta |
| D4 | **Regra "sem e-mail = sem acesso" não vale para contas existentes.** O cadastro novo bloqueia criar acesso sem e-mail (`clients.ts:86`), mas `syncAuth` ainda atribui `<id>@sem-email.invalid` a clientes sem e-mail e o comentário diz que eles "entram pelo usuário ou CPF". O contrato público diz a mesma coisa em `clientes/salvar`: "Sem e-mail, o cliente entra pelo usuário ou CPF". Contas antigas, ou contas cujo e-mail foi apagado depois, podem continuar entrando. | `db/state.ts:110-111`, `clients.ts:86`, `public/docs/openapi.yaml:1309-1310` | Média |
| D5 | **Limite de tentativas apenas em memória do processo.** Ele zera a cada deploy/reinício e não é compartilhado se houver mais de uma instância, o que contradiz "nada de estado em memória" do contrato. A recuperação de senha não tem limite próprio. | `authGateway.ts:21-37`, `CONTRATO_BACKEND.md:38`, `SECURITY.md:21` | Média |
| D6 | **Perfil incompleto após Google.** A conta social nasce sem CPF e sem WhatsApp (obrigatório por regra de negócio). Não está documentado o que é bloqueado até o perfil ser completado (inscrição, checkout, termo). | `authGateway.ts:112`, `AuthScreen.tsx` | Média |
| D7 | **Login Google não mescla o carrinho de forma explícita.** No login por senha, `mergeVisitorCart` roda no gateway. No retorno do Google, o caminho passa por `callback` → `get-session` e não há chamada equivalente visível. Precisa ser verificado. | `authGateway.ts:94` vs. `:116-122` | Média (impacta checkout) |
| D8 | **Docs desatualizados.** `ARQUITETURA.md` cita `src/middleware.ts` e o cookie `cg-admin.session_token`; o código usa `src/proxy.ts` e `gd.session_token`. `BUSINESS_RULES.md` diz "login por CPF ou e-mail" e omite "usuário". No contrato OpenAPI: a tag "Pagamentos" cita Stripe (o provedor é o Asaas); `customer-auth/sign-up` declara só `minLength: 8`, sem o restante da política de senha; a recuperação de senha não tem rota em `/api/auth/*` (só existe como comando de nível `publico` em `/api/painel/comandos`); e as respostas 400/429 do login não estão documentadas. | `docs/ARQUITETURA.md:24`, `docs/BUSINESS_RULES.md:7`, `public/docs/openapi.yaml:42,289,1291-1292` | Baixa |

O que **funciona** (precisa ser preservado): login por senha no servidor para cliente e equipe, separação de perfis (equipe não entra na loja e vice-versa), `returnTo` validado contra redirecionamento aberto, checagem de origem nas escritas (`sameOrigin`), cookies `httpOnly`/`secure`, troca obrigatória de senha temporária, revogação das outras sessões ao trocar a senha, redefinição de senha pela equipe.

---

## 2. Problema e objetivo

**Problema.** Em produção, o cliente que esquece a senha depende da equipe, que copia um código manualmente. O login com Google, apresentado como "Acesso recomendado", não foi validado no ambiente real e tem um caso provável de falha silenciosa (D3). Para quem compra, falhas de login no meio do checkout significam venda perdida. Para a equipe, significam chamados no WhatsApp.

**Objetivo.** Em produção, todo cliente com e-mail e toda pessoa da equipe consegue entrar, sair e recuperar o acesso sozinho, por senha ou Google (cliente), sem perder o carrinho nem o destino, com segurança e em conformidade com a LGPD.

**Métrica principal (norte).** Pelo menos 95% das tentativas de login com credenciais válidas terminam em sessão ativa no destino pedido (medido por 30 dias após o lançamento). Outras métricas na seção 8.

---

## 3. Personas e jornadas

**P-A · Aluno/cliente comprador** (prendas, peões, pais de alunos; maioria no celular; uso pontual em época de inscrição e evento). Quer comprar ingresso ou se inscrever rápido, sem criar mais uma senha. Muitos já têm conta Google no Android.

**P-B · Cliente cadastrado pela equipe** (aluno que se inscreveu presencialmente; a equipe criou o cadastro, às vezes sem e-mail). Recebe usuário e senha temporária, ou nunca acessa o site.

**P-C · Equipe** (administrador, professor, financeiro, portaria, suporte). Usa o painel diariamente, às vezes em aparelho compartilhado (portaria/check-in). Precisa de acesso confiável e expiração curta.

Jornadas principais:

1. **Compra → login → checkout** (P-A): Loja → Carrinho → `/checkout` → redirecionado a `/login?returnTo=/checkout` → entra (senha ou Google) → volta ao checkout com o carrinho intacto.
2. **Primeiro acesso com Google** (P-A): `/cadastro` → "Criar conta com o Google" → consentimento do Google → `/minha-conta/perfil?incompleto=1` → informa CPF, WhatsApp e endereço → segue para o destino original.
3. **Esqueci a senha** (P-A/P-B): `/login` → "Recuperar senha" → informa e-mail ou CPF → recebe código ou link no e-mail → define nova senha → entra.
4. **Senha temporária** (P-B/P-C): entra com a senha dada pela equipe → é obrigado a trocá-la → segue.
5. **Equipe** (P-C): `/admin` → usuário/CPF/e-mail + senha → seção pedida (`returnTo`) → expira em 8 h.

---

## 4. Escopo

### 4.1 Dentro (MVP "login certo")

1. Login de cliente por **e-mail, CPF ou usuário + senha** no modo `server` (já existe; estabilizar e cobrir com testes).
2. **Login com Google para clientes** em produção, com configuração de ambiente documentada e validada.
3. **Primeiro acesso via Google**: conta criada com dados mínimos e conclusão obrigatória de CPF e WhatsApp antes de comprar ou se inscrever.
4. **Conflito de e-mail** (D3 e `account_not_linked`): mensagem clara e caminho para entrar. Nunca falha silenciosa.
5. **Recuperação de senha self-service por e-mail** para clientes com e-mail (substitui a caixa simulada em produção).
6. **Sessão segura por cookie**, logout e expiração; troca de senha derruba as outras sessões.
7. **`returnTo` + mescla do carrinho** em todos os métodos de login (senha, Google, cadastro).
8. **Cliente sem e-mail não tem acesso ao site** (regra aplicada inclusive a contas antigas, conforme decisão em P4).
9. **Login da equipe** por usuário/CPF/e-mail + senha, troca obrigatória de senha temporária e redefinição por administrador (já existe; preservar e testar).
10. **Limite de tentativas** que sobreviva a reinícios no login e na recuperação.
11. Atualização dos docs desatualizados (D8), a cargo do responsável pela documentação.

### 4.2 Fora (depois do MVP)

- Login com Google para a **equipe** (aguarda P2; por padrão, fora).
- Vincular/desvincular Google a uma conta existente pela tela "Minha conta" (Could, H-10).
- Outros provedores (Apple, Facebook), login sem senha (link mágico), passkeys, 2FA.
- Recuperação por WhatsApp/SMS (exigiria canal verificado; ver P5).
- Recuperação self-service para a **equipe** (segue com o administrador).
- Verificação de e-mail obrigatória no cadastro por senha.
- Cookie compartilhado entre subdomínios (`AUTH_COOKIE_DOMAIN`): a loja e o painel continuam com sessões independentes (`docs/DOMINIOS.md`).
- Modo `api` (backend externo).

---

## 5. Histórias de usuário e critérios de aceite

Prioridade MoSCoW entre colchetes. Os critérios valem para o modo `server`, salvo indicação contrária.

### H-01 [Must] Entrar com senha (cliente)
Como **cliente com e-mail**, quero entrar com meu e-mail, CPF ou usuário e a senha, para acessar minha conta e comprar.

- **CA1** Dado um cliente ativo com e-mail e senha, quando informa o e-mail correto e a senha correta em `/login`, então é levado a `/minha-conta` (ou ao `returnTo`) e `GET /api/auth/get-session` retorna o `user.id` dele.
- **CA2** Dado o mesmo cliente, quando informa o CPF com ou sem máscara (`000.000.000-00` ou 11 dígitos) e a senha, então entra da mesma forma.
- **CA3** Dado o mesmo cliente com usuário cadastrado, quando informa o usuário (sem diferenciar maiúsculas) e a senha, então entra.
- **CA4** Dado qualquer identificador inexistente **ou** senha errada, quando envia, então recebe HTTP 401 com a mesma mensagem "CPF, e-mail ou senha incorretos." (a mensagem não revela se a conta existe).
- **CA5** Dado um usuário **da equipe**, quando tenta entrar em `/login`, então recebe 401 "Este acesso é da equipe. Entre pelo painel." e nenhum cookie de sessão permanece válido.
- **CA6** Dado o envio sem identificador ou sem senha, então recebe HTTP 400 e a sessão não é criada.

### H-02 [Must] Entrar com Google (cliente existente)
Como **cliente que já entrou com o Google antes**, quero entrar com um toque, para não digitar senha no celular.

- **CA1** Dado `AUTH_SOCIAL_PROVIDERS=google` e as credenciais configuradas, quando abro `/login`, então `GET /api/auth/providers` retorna `{"providers":["google"]}` e o botão "Entrar com o Google" aparece.
- **CA2** Dado o Google não configurado, quando abro `/login`, então o botão não aparece e o login por senha continua funcionando.
- **CA3** Dado um cliente com conta Google já vinculada, quando conclui o consentimento no Google, então volta ao `returnTo` original logado, em até 2 redirecionamentos após o Google.
- **CA4** Dado que cancelo no Google, então volto a `/login` com a mensagem "O login com o Google foi cancelado." e o `returnTo` preservado.
- **CA5** Dado `callbackURL` externo (`https://…`, `//…`) ou com quebra de linha, quando o cliente chama `POST /api/auth/sign-in/social`, então recebe HTTP 400 e nenhum redirecionamento é gerado.
- **CA6** Dado o domínio de produção, quando o fluxo é executado por uma conta Google **que não é usuária de teste** do projeto no Google Cloud, então o login é concluído (o app OAuth está publicado).

### H-03 [Must] Criar conta com Google e completar o perfil
Como **novo cliente**, quero criar minha conta com o Google, para não criar outra senha, e completar só o que falta.

- **CA1** Dado um e-mail Google sem cadastro no site, quando concluo o Google, então uma conta de cliente é criada com nome e e-mail do Google, e sou levado a `/minha-conta/perfil?incompleto=1&returnTo=<destino>`.
- **CA2** Dado o perfil incompleto (sem CPF válido ou sem WhatsApp válido), quando tento ir ao checkout ou fazer uma inscrição, então sou bloqueado com a mensagem para completar o perfil e um link para a tela de perfil (a mensagem exata fica com o web-designer).
- **CA3** Dado que completo CPF, WhatsApp e endereço válidos, quando salvo, então sou levado ao `returnTo` original e a mensagem de boas-vindas é enfileirada uma única vez.
- **CA4** Dado um CPF que já pertence a outra conta, quando salvo o perfil, então recebo HTTP 409 com orientação para entrar na conta existente ou falar com a equipe, e nenhum dado é sobrescrito.
- **CA5** Do Google são armazenados apenas nome, e-mail e o identificador do provedor. Foto, gênero, aniversário e contatos não são solicitados nem gravados (verificável pelos escopos pedidos na URL de autorização e pelas colunas gravadas).

### H-04 [Must] Conflito de e-mail com cadastro existente
Como **cliente que já tem cadastro com o mesmo e-mail**, quero entender por que o Google não me deixou entrar e o que fazer, para não ficar travado.

- **CA1** Dado uma conta com senha e o mesmo e-mail do Google, quando concluo o Google, então volto a `/login` com "Já existe uma conta com esse e-mail. Entre com seu e-mail, CPF ou usuário e a senha." e nenhuma conta nova é criada.
- **CA2** Dado um cliente **cadastrado pela equipe com e-mail e sem acesso ao site** (caso D3), quando entra com o Google usando esse e-mail, então **não** termina em sessão sem conta: o resultado segue a decisão de P3 (vincular ao cadastro existente **ou** mensagem orientando a recuperar o acesso). Em nenhuma hipótese volta deslogado sem mensagem.
- **CA3** Dado um e-mail de **usuário da equipe**, quando alguém entra com o Google com esse e-mail na loja, então não ganha acesso à conta da equipe nem ao painel.
- **CA4** Nenhum cenário de conflito deixa linha órfã: após o teste, todo usuário de autenticação tem uma `Conta` ou um `UsuarioEquipe` com o mesmo id (consulta de verificação documentada pelo QA).

### H-05 [Must] Voltar ao que eu estava fazendo, com o carrinho
Como **cliente comprando**, quero voltar ao checkout com meu carrinho depois de entrar, para não refazer a compra.

- **CA1** Dado um visitante com 2 itens no carrinho, quando entra **por senha** a partir de `/login?returnTo=/checkout`, então chega em `/checkout` com os 2 itens somados aos que já existiam na conta, sem duplicar o mesmo item.
- **CA2** Idem **pelo Google** (conta existente).
- **CA3** Idem **pelo cadastro** (senha ou Google, após completar o perfil).
- **CA4** Dado `returnTo` inválido (externo, `//`, `\`, quebra de linha), então o destino passa a ser `/minha-conta`.
- **CA5** Dado que o pagamento já foi iniciado antes do login, quando entro, então o pedido em andamento não é duplicado nem cancelado.

### H-06 [Must] Sair
Como **cliente ou equipe**, quero sair da conta, para proteger meus dados em aparelho compartilhado.

- **CA1** Dado um usuário logado, quando clica em "Sair", então o cookie de sessão é removido, a sessão é apagada no servidor e `get-session` retorna `null`.
- **CA2** Dado que saí, quando acesso `/minha-conta` ou volto pelo histórico, então sou redirecionado a `/login?returnTo=…`.
- **CA3** Dado um cookie de sessão de uma sessão já apagada, quando chamo qualquer rota protegida, então recebo 401.

### H-07 [Must] Recuperar a senha por e-mail (cliente)
Como **cliente que esqueceu a senha**, quero recebê-la no meu e-mail, para voltar a entrar sem depender da equipe.

- **CA1** Dado um cliente com e-mail e senha, quando informa o e-mail **ou** CPF em `/recuperar-senha`, então recebe, no e-mail cadastrado, um código ou link de uso único válido por no máximo 30 minutos, e a tela mostra a mesma mensagem neutra, exista ou não a conta.
- **CA2** Dado o código ou link válido, quando define uma nova senha que atende à política do contrato (8 a 64 caracteres, pelo menos uma letra e um número, sem espaços — `public/docs/openapi.yaml:1300-1301`), então a senha muda, **todas** as sessões abertas daquela pessoa são encerradas e ela consegue entrar com a nova senha.
- **CA3** Dado código usado, expirado ou inexistente, então recebe "Código inválido ou expirado." e a senha não muda.
- **CA4** Dado mais de 3 pedidos de recuperação para a mesma conta ou o mesmo IP em 15 minutos, então os pedidos seguintes são recusados com HTTP 429 sem enviar e-mail.
- **CA5** O código nunca aparece em log, auditoria, resposta da API nem na tela da equipe em produção.
- **CA6** Dado um cliente **criado pelo Google sem senha**, quando pede a recuperação, então recebe a mesma mensagem neutra e o e-mail orienta a "Entrar com o Google" (ou permite definir uma senha, conforme P6).
- **CA7** Dado o envio de e-mail indisponível, então a tela informa que não foi possível enviar e orienta procurar a equipe. A caixa simulada continua existindo só no modo demonstração.

### H-08 [Must] Trocar a senha temporária
Como **cliente ou colaborador com senha temporária**, quero ser obrigado a trocá-la no primeiro acesso, para que só eu conheça minha senha.

- **CA1** Dado `mustChangePassword = true`, quando entro, então qualquer operação além da troca retorna HTTP 403 com código `TROCA_SENHA` e a interface leva à tela de troca.
- **CA2** Dado que informo a senha atual correta e uma nova válida e diferente, então a troca é aceita, a obrigação some e as outras sessões caem.
- **CA3** Dado a nova senha igual à atual ou fora da política (8 a 64 caracteres, letra e número, sem espaços), então a troca é recusada com a mensagem da regra.
- **CA4** Dado o cadastro de cliente por `/api/customer-auth/sign-up`, quando a senha não segue essa mesma política, então recebe HTTP 400. A política é única em cadastro, troca, recuperação e redefinição pela equipe.

### H-09 [Must] Cliente sem e-mail não acessa o site
Como **equipe**, quero que clientes sem e-mail não tenham acesso ao site, para cumprir a regra de negócio e manter a recuperação de senha possível.

- **CA1** Dado um cliente sem e-mail, quando a equipe tenta criar o acesso, então recebe "Para criar o acesso ao site, informe o e-mail do cliente…" (comportamento atual preservado).
- **CA2** Dado um cliente **com acesso** que teve o e-mail removido (ou conta legada sem e-mail com senha), quando tenta entrar por CPF ou usuário, então o resultado segue P4 (bloqueio com orientação para procurar a equipe **ou** manutenção temporária do acesso).
- **CA3** Dado um cliente sem e-mail, inscrição, termo e WhatsApp continuam funcionando sem conta no site.

### H-10 [Could] Vincular o Google a uma conta existente
Como **cliente que já tem senha**, quero vincular o Google estando logado, para passar a entrar com um toque.

- **CA1** Dado que estou logado e o e-mail do Google é igual ao da conta, quando escolho "Vincular Google" em Minha conta, então o vínculo é criado e o próximo login com o Google entra nessa conta.
- **CA2** Dado um e-mail Google diferente do da conta, então o vínculo é recusado com mensagem clara.

### H-11 [Must] Entrar no painel (equipe)
Como **colaborador da equipe**, quero entrar com usuário, CPF ou e-mail e senha, para trabalhar no painel.

- **CA1** Dado um colaborador ativo, quando entra em `/admin` com credenciais válidas, então vê o painel do seu perfil; com `returnTo=/admin/<seção>` válido, é levado à seção.
- **CA2** Dado um colaborador **inativo**, então recebe 401 com a mensagem genérica.
- **CA3** Dado um **cliente** (sem cadastro de equipe), então não entra no painel (401).
- **CA4** Dado uma sessão de equipe criada há mais de 8 h, quando chamo uma operação do painel, então recebo 401 e volto ao login do painel.
- **CA5** O login do painel não exibe botão do Google nem "criar conta".

### H-12 [Must] Limite de tentativas
Como **responsável pela segurança**, quero bloquear tentativas repetidas, para dificultar a adivinhação de senhas.

- **CA1** Dado 5 erros de senha em 15 minutos para o mesmo IP + identificador, quando tento a 6ª vez, então recebo HTTP 429 "Muitas tentativas…", mesmo com a senha correta.
- **CA2** O bloqueio continua valendo após reiniciar ou fazer redeploy da aplicação.
- **CA3** Depois de um login bem-sucedido, a contagem daquele IP + identificador zera.

### H-13 [Must] Configuração de produção verificável
Como **equipe técnica/gerente**, quero um checklist de configuração e validação do login em produção, para saber que está "certo".

- **CA1** Existe um roteiro (em `docs/`) com as variáveis obrigatórias (sem valores), a URL exata de retorno do Google por domínio e o estado de publicação do app OAuth.
- **CA2** O comando de verificação de configuração (`npm run auth:status`, já citado nos docs) indica o que falta sem expor segredos.
- **CA3** O roteiro de testes de fumaça em produção cobre H-01, H-02, H-05, H-06, H-07 e H-11, e é executado e registrado antes do aceite.

---

## 6. Requisitos não funcionais

### Segurança
- **RNF-S1** Cookie de sessão `HttpOnly`, `Secure` (produção), `SameSite=Lax`, `Path=/`, sem `Domain` enquanto `AUTH_COOKIE_DOMAIN` estiver vazio.
- **RNF-S2** Escritas de autenticação só a partir das origens confiáveis (checagem de `Origin`/`Sec-Fetch-Site`); o OAuth valida `state`.
- **RNF-S3** Nenhum segredo no repositório; `.env.example` lista `BETTER_AUTH_SECRET` (≥ 32 caracteres), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SOCIAL_PROVIDERS`, `BETTER_AUTH_URL`, `SITE_URL`, `TRUSTED_ORIGINS` e SMTP sem valores. Segredos nunca em variáveis `NEXT_PUBLIC_*`.
- **RNF-S4** Mensagens de erro de login e de recuperação não revelam se a conta existe.
- **RNF-S5** Limite de tentativas no login e na recuperação, persistente entre reinícios (H-12, H-07 CA4).
- **RNF-S6** Logs sem senha, código de recuperação, CPF completo ou e-mail completo.
- **RNF-S7** Troca ou redefinição de senha encerra as outras sessões da pessoa.
- **RNF-S8** Coincidência de e-mail nunca concede acesso a outra conta (vínculo implícito desligado).

### LGPD (detalhar com o analista-dpo em `docs/privacidade.md`)
- **RNF-L1** Do Google, só `openid`, `email` e `profile` básico; gravar apenas nome, e-mail e id do provedor (H-03 CA5).
- **RNF-L2** O cookie `cg_last_login` só é gravado com consentimento de preferências e some ao revogá-lo.
- **RNF-L3** A tela de cadastro (senha ou Google) informa os Termos e a Política de Privacidade antes da criação da conta.
- **RNF-L4** Códigos de recuperação expiram em até 30 minutos e são apagados após o uso.

### Compatibilidade e operação
- **RNF-C1** Nenhuma alteração quebra carrinho, checkout, pagamento Asaas, inscrição, termo ou aulas. Os testes existentes desses fluxos continuam passando.
- **RNF-C2** Funciona com domínio único e com domínios separados (`docs/DOMINIOS.md`): o login do cliente roda no domínio da loja; o da equipe, no domínio do painel.
- **RNF-C3** O modo demonstração (`local`) continua funcionando com as credenciais públicas e a caixa de recuperação simulada.
- **RNF-C4** Celular primeiro: telas de login, recuperação e perfil utilizáveis em 390 px, com alvos ≥ 44 px.
- **RNF-C5** Login por senha responde em até 2 s (p95) em produção.

---

## 7. Priorização (MoSCoW) e riscos

| Prioridade | Itens |
|---|---|
| **Must** | H-01, H-02, H-03, H-04, H-05, H-06, H-07, H-08, H-09, H-11, H-12, H-13 |
| **Should** | Atualizar os docs desatualizados (D8); mensagem de "último acesso" consistente após recuperação |
| **Could** | H-10 (vincular Google pela Minha conta) |
| **Won't (agora)** | Google para a equipe, outros provedores, 2FA, passkeys, recuperação por WhatsApp, verificação obrigatória de e-mail |

Se o prazo apertar, a ordem de corte sugerida é: H-13 → H-02/H-03/H-04 (Google em produção) → H-05 → H-07 (recuperação real) → H-12 persistente.

| Risco | Impacto | Mitigação |
|---|---|---|
| App OAuth do Google em modo "Teste" ou URL de retorno divergente | Google falha para todos em produção | H-13 e H-02 CA6; credencial separada para produção |
| Sessão órfã no conflito de e-mail (D3) | Cliente "entra" e volta deslogado; perde a compra | H-04 CA2/CA4; decisão P3 |
| E-mail de recuperação cai no spam ou o SMTP (Gmail) atinge o limite diário | Recuperação não chega | Remetente do domínio próprio (P7); mensagem de falha (H-07 CA7); redefinição pela equipe como plano B |
| Mudanças no login quebram o checkout | Perda de vendas | RNF-C1; testes de fumaça do fluxo compra → login → checkout |
| Contas legadas sem e-mail perdem acesso de repente | Chamados e reclamação | Decisão P4 com plano de comunicação |
| Hashes de senha migrados incompatíveis | Clientes antigos não entram | Verificador de migração (`docs/migracao/04-better-auth.md`); recuperação individual |
| Várias mudanças locais não commitadas na branch | Conflitos e regressões | Tarefas em branches próprias a partir de base estável (com o gerente de projetos) |

---

## 8. Métricas de sucesso

| Métrica | Meta | Como medir |
|---|---|---|
| Logins válidos que terminam em sessão no destino | ≥ 95% | Logs/auditoria de login (sucesso × falha por motivo), 30 dias |
| Sessões órfãs (usuário de autenticação sem conta/equipe) | 0 | Consulta de verificação semanal |
| Participação do Google nos logins de clientes | ≥ 40% em 60 dias | Cookie/registro de último método (agregado, sem dado pessoal) |
| Contas Google com perfil completo em 24 h | ≥ 80% | `profile.complete` × data de criação |
| Pedidos de recuperação concluídos sem a equipe | ≥ 90% | Pedidos × redefinições concluídas |
| Chamados "não consigo entrar" para a equipe | −70% em relação ao mês anterior ao lançamento | Registro manual da equipe de suporte |
| Conversão carrinho → pedido no período | Sem queda maior que 2 p.p. | Painel financeiro |

---

## 9. Perguntas em aberto (para o humano)

Bloqueantes estão marcadas com **(B)**.

1. **P1 (B) O que é "feito login certo agora"?** Confirme se o objetivo é: (a) Google funcionando em produção; (b) recuperação de senha real; (c) corrigir algum erro específico que você viu (qual tela, qual mensagem, qual aparelho/navegador?); ou todos. Se houve um erro concreto, descreva os passos.
2. **P2 (B) Google é só para clientes ou também para a equipe?** A proposta é só para clientes; o painel continua com usuário/CPF/e-mail e senha.
3. **P3 (B) Cliente cadastrado pela equipe (com e-mail, sem acesso) entra com o Google usando o mesmo e-mail:** vincular automaticamente ao cadastro existente (mais prático, porque o Google verifica o e-mail) **ou** bloquear e mandar recuperar o acesso (mais conservador)?
4. **P4 (B) Contas antigas sem e-mail que já têm senha** (entram por CPF/usuário): bloquear já, manter até informarem um e-mail, ou pedir o e-mail no próximo login?
5. **P5 Login por CPF e por usuário continua?** A proposta é manter os dois para cliente e equipe. Confirme.
6. **P6 Cliente criado pelo Google pode definir uma senha** pela recuperação, para entrar também com senha? Sim/não.
7. **P7 (B) Envio da recuperação:** usar o SMTP atual (Gmail com senha de app) ou um remetente do domínio próprio (ex.: `nao-responda@…`)? Qual endereço aparece como remetente?
8. **P8 (B) Domínios e URLs de retorno na VPS:** a produção já usa domínios separados (`gdcoracaogaucho.com.br`, `loja.…`, `admin.…`) ou um domínio só? Qual é a URL exata de retorno do Google (ex.: `https://loja.gdcoracaogaucho.com.br/api/auth/callback/google`)?
9. **P9 (B) Google Cloud:** quem é dono do projeto OAuth? O app já está "Em produção" (publicado) ou em "Teste"? A tela de consentimento tem nome, logo e links de privacidade do Coração Gaúcho?
10. **P10 Tempo de sessão do cliente:** manter o padrão (cerca de 7 dias, renovado com o uso) ou definir outro? E o da equipe, 8 h, está bom para a portaria?
11. **P11 Perfil incompleto após o Google:** bloquear só checkout e inscrição, ou bloquear também a Minha conta até completar CPF e WhatsApp?
12. **P12 Existe hoje algum cliente real usando a caixa de recuperação simulada** em produção? Se sim, ela continua disponível para a equipe durante a transição?
13. **P13 Onde fica a documentação "oficial"?** Foi indicada a pasta `public/documentos`, que não existe no repositório. O que existe é `public/docs/` (Swagger + `openapi.yaml` + artes dos documentos oficiais), e foi isso que usei. Se há outra pasta ou outros arquivos (por exemplo, fora do Git), envie para eu revisar o PRD.

---

## 10. Dependências e próximos passos

- **tech-lead**: decidir a solução técnica para D3, D5, D7 e para a recuperação por e-mail (H-07), sem alterar o contrato público de `/api/auth/*` além do necessário.
- **analista-dpo**: validar RNF-L1 a L4 e atualizar `docs/privacidade.md` (dados do Google, cookie de último acesso, retenção de códigos).
- **web-designer/frontend**: mensagens de conflito (H-04), bloqueio por perfil incompleto (H-03 CA2) e telas de recuperação (H-07).
- **gerente-projetos**: quebrar em tarefas no `TASKS.md` após as respostas de P1 a P4, P7, P8 e P9.
