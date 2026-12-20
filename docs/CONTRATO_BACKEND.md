# Contrato frontend → backend (Coração Gaúcho)

Status: **v1 — 31/10/2026**. Este documento lista tudo o que o site (`landpage_gdcoracaogaucho`) espera do backend (`backend_coracaogaucho`) para funcionar em produção com muito tráfego. Os payloads detalhados estão em `public/docs/openapi.yaml` (Swagger em `/docs/index.html`). A visão de produto e os modelos novos estão em `docs/ARQUITETURA.md`.

O frontend mantém um modo local de demonstração enquanto o backend não está configurado. Em produção, `NEXT_PUBLIC_DATA_MODE=api` exige este contrato para catálogo, autenticação e compra.

---

## 1. Como o tráfego chega ao backend

```
Navegador ──► site (Vercel/CDN) ──► servidor do Next ──► balanceador ──► N instâncias do backend
                 │                      │                                   │
                 │ cache CDN            ├─ /api/public/**  → cache de leitura (60s, tags)
                 │ (s-maxage)           └─ /api/**         → BFF com lista fechada
                                                                            ├─ Postgres (primário: escrita)
                                                                            ├─ Postgres (réplica: leitura)
                                                                            ├─ Redis (rate limit, idempotência, locks)
                                                                            └─ Fila (webhooks, e-mails, revalidação)
```

- O navegador **só** chama a origem do site. Nada no cliente conhece a URL do backend.
- `src/app/api/public/[...path]/route.ts`: GETs do catálogo passam por cache (60s). Com o cache vazio, requisições iguais e simultâneas viram **uma** chamada ao backend por instância do Next. Respostas 200 e 404 entram no cache; erros (5xx, timeout) nunca, e se o backend cair continua valendo a última resposta boa. A CDN recebe `Cache-Control: public, max-age=15, s-maxage=60, stale-while-revalidate=300`.
- `src/app/api/[...path]/route.ts` (BFF): repassa **apenas** as rotas da seção 4. Qualquer outra rota do backend (admin, internas) responde 404 pelo site. Escritas vindas de outra origem respondem 403 (CSRF), exceto `auth/callback/*`. O corpo é limitado a 64 KB e o timeout é de 20s.
- Cabeçalhos que o BFF envia ao backend: `cookie`, `content-type`, `accept`, `accept-language`, `user-agent`, `origin`, `referer`, `idempotency-key`, `x-forwarded-for` (IP real do cliente), `x-forwarded-host`, `x-forwarded-proto` e, se configurado, `x-bff-key`.
- Do backend o BFF devolve todos os `Set-Cookie` e o status, inclusive 302 para OAuth. Força `Cache-Control: no-store`.

### Variáveis do lado do site
| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL pública do backend (fallback) |
| `API_INTERNAL_URL` | URL do balanceador/rede interna, usada só pelo servidor do Next |
| `REVALIDATE_SECRET` | segredo do `POST /api/revalidate` (seção 6) |
| `BACKEND_SHARED_SECRET` | enviado como `x-bff-key` em toda chamada do servidor do Next |

## 2. Requisitos gerais do backend

1. **Instâncias stateless** atrás de balanceador (round-robin ou menor número de conexões). Nada de estado em memória que precise sobreviver entre requisições: sessão, rate limit, idempotência e locks ficam em Postgres/Redis.
2. **Confiar no proxy**: ler o IP do cliente de `X-Forwarded-For` **somente** quando vier com `x-bff-key` válido (`app.set('trust proxy', …)` no Express + middleware que confere o segredo). Com `BACKEND_SHARED_SECRET` definido, recusar com 403 o que não vier do site, exceto webhooks e o painel admin.
3. **better-auth**: `trustedOrigins` deve conter o domínio do site (o BFF repassa o `Origin` original). Cookie de sessão `__Secure-gd.session_token` com `HttpOnly; Secure; SameSite=Lax; Path=/`. Renovar a sessão periodicamente e invalidar todas as sessões ao trocar a senha.
4. **Erros** sempre em JSON `{ message, code?, details? }`, com mensagem em PT-BR. O site mostra `message` quando vem `code`; senão, usa textos próprios para 401/404/409/422/429/503.
5. **429 com `Retry-After`** (em segundos). O cliente repete GETs com espera exponencial e jitter, até 2 vezes, respeitando `Retry-After`; escritas não são repetidas automaticamente.
6. **Pool de conexões**: PgBouncer (modo transação) ou o pool do Prisma dimensionado para `instâncias × conexões ≤ max_connections`. Em serverless, use o Prisma Accelerate ou um pooler.
7. **Timeouts**: responder em menos de 20s (limite do BFF). Trabalho lento, como e-mail, PDF ou nota fiscal, vai para a fila.

## 3. CQRS: separar leitura de escrita

O tráfego tem dois perfis bem diferentes: muita gente **olhando** o catálogo (barato, cacheável) e picos de **compra** na abertura de vendas (caro, precisa de consistência).

### 3.1 Lado de leitura (catálogo)
- Rotas `GET /api/public/*` leem da **réplica** do Postgres, ou de views/tabelas desnormalizadas: `vw_catalogo_eventos` já com o menor preço, o status do lote e o `soldOut` calculados.
- Respostas idempotentes e cacheáveis: o backend pode enviar `Cache-Control: public, s-maxage=30` e `ETag`.
- Disponibilidade no catálogo é **indicativa**. A verdade é sempre o checkout (seção 3.2), por isso 60s de cache são aceitáveis.
- Após qualquer escrita que mude o catálogo, o backend publica um evento e um worker chama `POST {site}/api/revalidate` (seção 6). Use **outbox** (tabela `OutboxEvent` gravada na mesma transação) para não perder invalidações.

### 3.2 Lado de escrita (pedido e pagamento)
- `POST /api/payments/checkout` e `POST /api/payments/{id}/retry` exigem **`Idempotency-Key`** (UUID; o site gera um por tentativa):
  - guardar a chave + `userId` → `{ status, resposta }` por 24h (Redis ou tabela com índice único);
  - mesma chave e mesmo corpo → devolver a **mesma** resposta, sem criar outro pedido;
  - mesma chave com corpo diferente → 422;
  - mesma chave ainda em processamento → 409 (`code: IDEMPOTENCY_IN_PROGRESS`).
- **Reserva de estoque/lote atômica**, sem ler e depois gravar:
  ```sql
  UPDATE "Lote" SET vendidos = vendidos + :qtd
  WHERE id = :id AND vendidos + :qtd <= capacidade
  RETURNING id;   -- 0 linhas = esgotado → 409
  ```
  O mesmo vale para `ProdutoVariante.estoque` e vagas de turma. Tudo na mesma transação que cria o `Pedido`.
- A reserva expira junto com a sessão de pagamento (ex.: 30 min). Pagamento `EXPIRADO`/`CANCELADO`/`FALHOU` devolve as unidades (job agendado + webhook).
- **Webhooks** do gateway (Stripe/Asaas): validar assinatura, gravar o evento com o id do provedor como chave única (`PaymentWebhookEvent`), responder 200 rápido e processar na fila. A confirmação libera ingresso/acesso ao curso uma única vez.
- **Limites por conta**: até 20 unidades por linha (o site já limita), cursos online e turmas com quantidade 1, e limite configurável de ingressos por CPF por evento contra cambistas.
- **Rate limit** (Redis, janela deslizante): por IP em `sign-in`, `sign-up` e `checkout`; por usuário em `checkout` e `retry`.
- **Fila virtual (opcional)** para aberturas de venda muito grandes: o checkout devolve 429 + `Retry-After`, e o site já trata isso.

## 4. Rotas que o site usa (lista do BFF)

Tudo abaixo é chamado em `/api/...` na origem do site e repassado igual ao backend. Detalhes de payload: `openapi.yaml`.

| Método | Rota | Situação |
|---|---|---|
| GET | `/api/public/events`, `/events/{idOrSlug}`, `/albums`, `/albums/{slug}`, `/albums/{slug}/photos`, `/empresas` | existe |
| GET | `/api/public/products`, `/products/{slug}`, `/courses`, `/courses/{slug}` | **novo** |
| GET | `/api/auth/get-session` | existe |
| POST | `/api/auth/sign-in/email`, `/api/auth/sign-out`, `/api/customer-auth/sign-up` | existe |
| GET | `/api/auth/providers` | Lista pública dos provedores habilitados com credenciais completas no modo servidor |
| POST | `/api/auth/sign-in/social` com `provider` e `callbackURL` | Inicia OAuth e devolve a URL para navegação pelo cliente |
| GET/POST | `/api/auth/callback/{provider}` | Valida o estado do fluxo e redireciona para a aplicação |
| GET/PATCH | `/api/me/profile` | existe |
| POST | `/api/me/checkout/validate` | existe (aceitar `productId`/`courseId`) |
| POST | `/api/payments/checkout` (+ `Idempotency-Key`) | existe → **exigir idempotência** |
| GET | `/api/payments/{orderId}/status` | existe |
| POST | `/api/payments/{orderId}/retry` (+ `Idempotency-Key`) | existe → **exigir idempotência** |
| GET | `/api/me/orders`, `/api/me/orders/{id}`, `/api/me/tickets`, `/api/me/enrollments` | existe |
| GET/DELETE | `/api/cart` | **novo** (seção 5) |
| POST | `/api/cart/items` | **novo** |
| PATCH/DELETE | `/api/cart/items/{key}` | **novo** |
| GET | `/api/me/courses`, `/api/me/courses/{slug}` | **novo** |
| POST | `/api/me/courses/redeem`, `/api/me/courses/{courseId}/sessions` | **novo** |
| POST | `/api/me/course-sessions/{id}/heartbeat`, `/api/me/course-sessions/{id}/end` | **novo** |
| DELETE | `/api/me/course-sessions/{id}` | **novo** |
| GET | `/api/me/lessons/{id}/playback?sessionId=` | **novo** |
| POST | `/api/me/lessons/{id}/progress` | **novo** |
| GET | `/api/me/devices` · DELETE `/api/me/devices/{id}` | **novo** |
| POST | `/api/consents` | **novo** (seção 7) |

Para expor uma rota nova ao site, inclua-a em `ALLOWED` no BFF (`src/app/api/[...path]/route.ts`) e na spec.

## 5. Carrinho no servidor

O site não guarda mais o carrinho no navegador.

- **Visitante**: o backend cria o cookie `cg_cart` (UUID aleatório, `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=30 dias`) no primeiro `GET /api/cart` ou `POST /api/cart/items`.
- **Logado**: carrinho ligado ao `customerId`. **No login** (hook do better-auth), mesclar o carrinho do visitante no da conta: somar as quantidades respeitando os limites, manter os cursos com quantidade 1, apagar o carrinho do visitante e o cookie.
- Todas as rotas respondem o **carrinho inteiro** (`Cart { items: CartLine[] }`). O site aplica a mudança na hora e depois substitui pelo que veio do servidor.
- `POST /api/cart/items` é **upsert**: `quantity` substitui, não soma. A chave é `EVENT:<id>`, `PRODUCT:<id>:<variantId|u>` ou `COURSE:<id>`.
- Linhas de evento podem carregar `holders: [{ name, cpf }]`, na mesma ordem da quantidade. O backend deve normalizar e validar o nome completo e o CPF antes de criar os ingressos. O comprador da conta não é automaticamente o portador.
- `CartLine.unitPrice` é uma prévia: o valor final é sempre recalculado no checkout. Item esgotado retorna 409.
- Após um pedido `PAGO`, o backend esvazia o carrinho da conta. O site também chama `DELETE /api/cart` no checkout gratuito.
- `POST /api/payments/checkout` continua recebendo `items` (contrato e testes atuais). O backend pode validar contra o carrinho do servidor.
- Carrinhos abandonados (sem alteração há mais de 30 dias) podem ser apagados por job.

## 6. Invalidação do cache do catálogo

O site expõe `POST {site}/api/revalidate` com o header `x-revalidate-secret: <REVALIDATE_SECRET>` e o corpo `{ "tags": ["catalog:events"] }`.

| Tag | Quando chamar |
|---|---|
| `catalog` | invalida tudo |
| `catalog:events` | evento, lote, preço ou esgotado alterado (inclui turmas, que são eventos `CURSO`) |
| `catalog:products` | produto, variante ou estoque |
| `catalog:courses` | curso online, módulo ou aula |
| `catalog:albums` | álbum ou foto |
| `catalog:empresas` | patrocinadores |

Chamar a partir do worker do outbox, com retry. Sem a chamada, o cache se atualiza sozinho em até 60s.

## 7. Cookies e LGPD

### Cookies que o backend cria (todos `HttpOnly; Secure; SameSite=Lax; Path=/`)
| Cookie | Uso | Duração |
|---|---|---|
| `__Secure-gd.session_token` | sessão | modo `server` com Better Auth autogerenciado e validação no PostgreSQL |
| `cg_cart` | carrinho do visitante | 30 dias |
| `cg_device` | aparelho nas aulas (limite de aparelhos) | 1 ano |

Os nomes e durações aparecem na página pública `/cookies`; se mudarem no backend, avise para atualizar a página.

### Cookies criados pelo próprio site (lidos no navegador)
`cg_consent` (escolha de cookies, 12 meses), `cg_checkout_order` (último pedido, 2 dias), `cg_cta` (pop-ups vistos, 30 dias, só com consentimento de preferências).

### O que o backend precisa ter
- `POST /api/consents { version, preferences, media }`: gravar com data/hora, IP, user-agent e `userId` (se logado). É a prova de consentimento (LGPD art. 8º §2º).
- Registros de acesso (IP, data e hora) guardados por **6 meses** (Marco Civil, art. 15).
- Senhas com hash forte (o better-auth já usa scrypt).
- Planejar endpoints de direitos do titular (art. 18): exportar dados da conta e pedir exclusão/anonimização. Pedidos com obrigação fiscal são anonimizados, não apagados.
- Enviar ao front os dados do controlador e do encarregado (razão social, CNPJ, endereço, e-mail do DPO), hoje marcados como `[PREENCHER]` em `/privacidade`, `/termos` e `/cookies`.

## 8. Aparelhos das aulas (mudança de contrato)

- `POST /api/me/courses/{courseId}/sessions` agora recebe só `{ deviceName }`. O backend lê o cookie `cg_device` (ou o cria), usa-o como `Dispositivo.id` e responde `{ sessionId, heartbeatSeconds }`.
- `GET /api/me/devices` marca `current: true` no aparelho cujo id é igual ao cookie da requisição.
- O `sessionId` é opaco para o site e pode conter `:` (o BFF aceita `[\w:%.-]`).

## 9. Prazo de inscrição das turmas

Cada turma define até qual aula aceita inscrições (`signupUntilLesson`, padrão 3). O prazo vai até o fim do dia dessa aula, no horário de Brasília. Se a primeira aula é numa segunda, dia 7, e as aulas são semanais, as inscrições vão até o dia 21. Depois do prazo:

- a turma sai das listagens públicas e a inscrição online responde `409` com mensagem em PT-BR;
- a turma aparece como "Em andamento · inscrições encerradas";
- a equipe só inscreve um aluno depois de confirmar a própria senha. A liberação vale para um aluno, expira em 15 minutos e fica registrada na auditoria com o nome de quem liberou.

Pedidos criados dentro do prazo e pagos depois continuam valendo.

## 10. Ingressos e cotas no painel do aluno

No modo `server`, `POST /api/painel/comandos/turmas/combinado-ingressos` recebe `{ args: [turmaId, combinado] }`, com permissão `financeiro`. Além das regras de entrega, o combinado aceita `studentTicketsEnabled` (boolean opcional). O valor fica em `groups[].rules.studentTicketsEnabled` no `GET /api/painel/estado`, persistido no banco com os dados da turma. Omissão preserva o valor anterior; configuração ausente e turmas novas ficam desabilitadas. Os exemplos novos da demonstração local vêm habilitados.

- Habilitar mostra “Ingressos e cotas” no menu, resumo e matrícula somente para a conta vinculada a uma inscrição `ATIVA` na turma escolhida, inclusive enquanto a cota aguarda entrega. O comprador de inscrição para outra pessoa não recebe acesso à cota do beneficiário.
- Desabilitar oculta a opção da turma e bloqueia novas solicitações por `POST /api/painel/comandos/cotas/solicitar-baixa` com `403`. A equipe mantém o acesso às cotas, baixas e solicitações já registradas. A habilitação de exibição não substitui as regras de entrega existentes (aula, termo, presenças e disponibilidade).
- A conta acompanha seus ingressos pelo `enrollmentId`: `finance`, `paidAt`, `access`, solicitações e mesas reservadas para aquela inscrição. Pagos/pendentes são calculados sem cortesias nem cancelados; o compromisso usa `enrollment.commitment ?? group.rules.quotaSize`. O saldo em aberto inclui todos os ingressos de venda ainda não pagos.
- Solicitar baixa reserva ingressos e não confirma pagamento. A confirmação do financeiro registra `paidAt` e libera QR Code apenas para ingresso `PAGO` com acesso `DISPONIVEL`. As telas consultam novamente ao receber foco e a cada 30 segundos.
- Ingressos comprados diretamente na loja continuam acessíveis independentemente da habilitação das cotas. O modo `local` serve só para demonstração; o piloto com dados reais exige `server` e banco configurado. Esta regra usa o contrato de estado/comandos do modo `server`; não acrescenta endpoints ao backend externo do modo `api`.

## 11. Configurações do painel

No modo `server`, as operações abaixo usam `POST /api/painel/comandos/{nome}` com `{ args: [...] }`, exigem sessão da equipe e permissão `configuracoes`. Validações retornam `400`, falta de permissão `403`, registros ou seções inexistentes `404` e duplicidades `409`.

O botão E-mail do painel usa `POST /api/painel/email` no modo servidor. Recebe `{ target, subject, text }` com exatamente um entre `clientId`, `enrollmentId` e `orderId`. Assunto e texto têm limite de 140 e 4.000 caracteres. O destinatário vem do cadastro. Mensagens de pedido usam o comprador, e mensagens de inscrição usam o inscrito.

O endpoint usa a sessão da equipe, verifica origem e acesso ao módulo, e reserva a tentativa antes de enviar ao Gmail. A mesma mensagem do mesmo operador fica bloqueada por um minuto, com até 20 tentativas por minuto. O retorno `{ data: { sent: true, registered: boolean } }` indica envio aceito pelo SMTP e se entrou no histórico. A confirmação do SMTP não garante entrega na caixa de entrada. Configure `SMTP_HOST` e `SMTP_PORT` no servidor. Os valores padrão são `smtp.gmail.com` e `465` (TLS direto). A porta `587` exige STARTTLS. A autenticação usa `SMTP_USER` e `SMTP_APP_PASSWORD`. Sem credenciais, o botão abre o aplicativo de e-mail do aparelho. Os outros modos continuam usando o aplicativo local.

- `usuarios/criar ({ name, email, profileId, password, cpf?, username?, photo?, mustChange? })` retorna o ID. E-mail é obrigatório e único entre clientes e equipe. CPF e nome de usuário são opcionais e únicos dentro da equipe. Armazena o CPF válido sem máscara e o usuário em minúsculas, com 3 a 30 caracteres (letras, números, ponto, hífen ou sublinhado). Em `POST /api/auth/sign-in/email`, `scope: "equipe"` permite passar e-mail, CPF ou nome de usuário no campo `email`, usando apenas os identificadores da equipe para resolver CPF e usuário. O login do site resolve os identificadores dos clientes.
- A senha manual ou gerada segue a política compartilhada (8 a 64 caracteres, letra e número, sem espaços). Criação e `usuarios/redefinir-senha (id, senha, mustChange?)` exigem troca no primeiro acesso por padrão. Com `mustChange: false`, a senha pode ser usada continuamente. Redefinição retorna `true` e atualiza a regra de troca na própria sessão.
- `usuarios/atualizar (id, { name, profileId, active, cpf?, username?, photo? })` protege os acessos administrativos da própria sessão. Campos opcionais omitidos mantêm o cadastro e uma string vazia remove o valor. Em criação e atualização, fotos novas no servidor exigem upload confirmado para `equipe` (seção 13).
- `perfis/salvar ({ id?, label, description, grants, sections? })` retorna o ID. `sections` é uma lista opcional de chaves do painel sem o prefixo /admin (por exemplo, `financeiro/resumo` e `configuracoes/site`). Omissão conserva a seleção anterior. Perfis antigos sem seleção explícita continuam usando as permissões de operação.
- A lista explícita é devolvida em `accessProfiles[].sections` no `GET /api/painel/estado` e controla navegação, acesso direto às páginas e os comandos da equipe associados a elas. Os comandos continuam exigindo a permissão da operação. A Administração mantém Usuários e Perfis de acesso, e a própria sessão mantém os acessos de gestão que já possui. Um perfil limitado pode gerenciar usuários e perfis dentro dos seus acessos. `perfis/excluir (id)` retorna `true` somente após excluir. Perfis padrão ou em uso não podem ser excluídos.
- Quando o perfil tem uma seleção explícita e não acessa Usuários nem Perfis de acesso, o estado entrega só o próprio registro da equipe e seu perfil nos campos `staffUsers` e `accessProfiles`. O campo `cpf` é restrito a quem gerencia Usuários. O nome de usuário e a foto também aparecem para o titular. As demais coleções seguem o recorte de estado já usado pelas telas e seus dados compartilhados.
- `empresa/salvar (campos)` aceita os campos conhecidos como strings, preserva os campos omitidos e normaliza o WhatsApp com DDI. Links das redes sociais devem ser URLs HTTPS completas. Logo e imagens do site usam `/assets/` ou URLs de uploads confirmados do Cloudflare R2 (`/api/media/public/...`, seção 13). Data URLs JPG/PNG/WebP antigos, até 1.400.000 caracteres, são preservados sem alteração; novos uploads no servidor guardam somente a URL.
- `site/salvar (secao, conteudo)` aceita apenas as oito seções de `SiteContent`, com todos os campos da seção e listas com o formato esperado. Dados antigos inválidos recebem valores padrão na leitura. `site/restaurar (secao)` remove a personalização e retorna `true`.
- `configuracoes/certificado (modelo)` mantém as validações de título, campos `{nome}`/`{nomes}`, assinatura e cor. O upload usa o serviço da seção 13, com até 5 MB por arquivo e transparência de PNG/WebP preservada; a chamada do cadastro recebe URLs. O limite legado de 1.400.000 caracteres vale para data URLs já salvos, sem novos envios em base64 no modo servidor.
- `configuracoes/mensagens ({ [chave]: { title?, text? } })` grava os modelos das mensagens para alunos e clientes (avisos automáticos e textos de WhatsApp/e-mail da equipe), definidos em `local/messages.ts`. Título até 120 e texto até 2.000 caracteres; campos `{...}` desconhecidos pela mensagem são recusados. Guarda só o que difere do padrão (chave `modelos-mensagem` em `configuracoes`) e retorna o número de mensagens alteradas. O texto do termo é publicado em Configurações › Termo de compromisso (`termos/publicar`, permissão `termos`).
- `cotas/entregar (turmaId, inscricaoIds, { quantity, price, dueDate, reminders, alertStudent, alertTeam, expectedNewIds?, paper? })` e `termos/enviar (turmaId, inscricaoIds, { dueDate, reminders, alertStudent, alertTeam })` entregam a cota ou enviam o termo com data limite. Lembretes (7, 3, 1 dia antes ou no dia, às 9h de Brasília) e o aviso de prazo vencido (dia seguinte) entram na fila de avisos e só aparecem para o aluno enquanto a pendência existir. O alerta à equipe é calculado no painel (Visão geral, Ingressos e cotas, Termos).
- Prazo das entregas novas: a entrega automática, `cotas/gerar-turma`, `pendencias/entregar-ingressos` e a primeira entrega por `cotas/registrar-papel` gravam `quotaPlan` com a data da última aula da turma (23h59 de Brasília) e lembretes 3, 1 e 0 dias, quando a data ainda não passou. Sem data futura, a entrega fica sem prazo. Em `cotas/entregar` vale o prazo escolhido. Entregas já existentes não são alteradas. `pendencias/entregar-ingressos (inscricaoId, aulaId, registrarPresenca)` retorna `{ count, lesson, present, prazo }`, com `prazo` em dd/mm/aaaa ou vazio.
- Aviso da entrega: a primeira entrega usa a chave `cota:<inscricao>`. `cotas/cancelar-entrega` marca os avisos `cota:` e `cota-prazo:` como `CANCELADA`, e uma nova entrega cria `cota:<inscricao>:<n>`. Turma com `studentTicketsEnabled=false` recebe o modelo `cota-disponivel-aula`, que não indica a central. Aviso de matrícula usa só o telefone do aluno (cadastro, aviso ou conta da própria matrícula), nunca o do comprador ou de outro participante do pedido.
- `cotas/cancelar-entrega (inscricaoId, DEVOLVIDO|CANCELADO, motivo, codigosExibidos)`: `codigosExibidos` é obrigatório e lista os códigos dos ingressos válidos que a tela mostrava. Ausente ou inválido retorna 400; diferente da lista atual retorna 409 `INGRESSOS_MUDARAM` sem alterar nada. `cotas/adicionar (inscricaoId, quantidade, motivo, quantidadeExibida?)` retorna 409 quando o total de ingressos da inscrição mudou.
- Solicitação de baixa (`cotas/solicitar-baixa`) não expira desde 20/12/2026: os ingressos ficam `RESERVADO` até a equipe confirmar (`PAGA`) ou devolver (`REJEITADA`). `expiresAt` continua no registro só como histórico, inclusive nas antigas, sem migration. Cada solicitação abre uma ocorrência (`Incident.kind = 'SOLICITACAO_BAIXA'`, `quotaRequestId`, `quantity`) que fecha sozinha na resposta (`ENCAMINHADA` na confirmação, `ARQUIVADA` na devolução), com `resolution`, `answeredAt` e `answeredBy`. `ocorrencias/resolver` recusa com 409 `PEDIDO_ABERTO` a ocorrência de solicitação aberta e o pedido de ingressos sem resposta.
- `cotas/pedir-adicionais (inscricaoId, quantidade 1–30, mensagem?)` (conta) retorna `{ incidentId }`. Exige matrícula própria ativa, não desistente nem transferida, sem suspensão (409 `ALUNO_BLOQUEADO`), com entrega feita (409) e `studentTicketsEnabled` (403). Um pedido aberto por matrícula (409 `PEDIDO_ABERTO`). Cria a ocorrência `kind = 'PEDIDO_INGRESSOS'` com `quantity` e `message`.
- `cotas/responder-pedido-adicionais (ocorrenciaId, aceitar, motivo?)` (equipe, `financeiro`) retorna a quantidade entregue (0 na recusa). Aceitar segue a regra de `cotas/adicionar` (preço da entrega ou do baile, prazo padrão se ainda não houver) e fecha como `ENCAMINHADA`; recusar exige motivo e fecha como `ARQUIVADA`. Segunda resposta: 409 `PEDIDO_RESPONDIDO`. Aviso ao aluno pelos modelos editáveis `ingressos-adicionais-aceitos` e `ingressos-adicionais-recusados`.
- Na consulta do aluno, `incidents` traz só as próprias ocorrências desses dois tipos, com `id`, `enrollmentId`, `kind`, `quotaRequestId`, `quantity`, `message`, `createdAt`, `decision`, `resolution` e `answeredAt` (`reason` vazio). Ocorrências abertas pela equipe não saem.
- A aula `quotaLesson` libera a entrega automática quando é aberta ou encerrada; `aulas/alterar` reconcilia ao abrir e ao encerrar. O mínimo de presenças continua valendo. Inscrição não `ATIVA` ou com situação `DESISTENTE` não gera benefício, e o benefício pendente deixa de ser elegível.
- `aulas/alterar` e `aulas/presenca` retornam 403 quando a turma está fora de `StaffUser.groupIds` do usuário (vazio = todas), como `pendencias/*` e `crachas/emitir`.
- Recorte do estado (`GET /api/painel/estado`): usuário da equipe com `groupIds` e sem as permissões `clientes` ou `financeiro` recebe só as matrículas, alunos, contas, solicitações e benefícios das suas turmas; ingressos de matrícula de outras turmas chegam anônimos (código oculto, evento, situação e acesso), para a ocupação dos bailes continuar certa. Na consulta do aluno, a própria matrícula vem sem `notes`, com `contacts[].note`, `release.justification` e `quotaCanceled.reason` vazios, e as solicitações abertas continuam reservadas até a resposta da equipe.

## 12. Financeiro: caixa, vendas e despesas

No modo `server`, os dados vêm do `GET /api/painel/estado`, e as escritas usam os comandos existentes, sempre com permissão `financeiro`. O módulo aparece para quem tem a permissão `financeiro`.

- `financeiro/lancar ({ kind, category, description, amount, date, method, groupId?, eventId?, segment? })` retorna o ID. `segment` aceita `INSCRICOES`, `INGRESSOS`, `LOJA` ou `GERAL`; omitido, infere inscrições pela turma, ingressos pelo evento ou geral. `amount` é numérico, positivo e até R$ 1.000.000; `date` deve ser uma data existente até hoje em Brasília. O vínculo pode ser com turma ou evento, nunca os dois. Categorias incluem compra de mercadorias, embalagens e frete. Erros de validação retornam `400` e vínculos inexistentes `404`.
- `financeiro/remover-lancamento (id, motivo)` retorna `true`, inclusive em repetição após excluir. Marca `removed` com data, operador e motivo; o registro e a auditoria são preservados.
- `pagamentos/baixa (pedidoId, ESTORNADO, motivo)` agora registra `LocalOrder.refundedAt`. Pedidos pagos/estornados mantêm a entrada em `paidAt`; o estorno gera saída em `refundedAt` ou na data da auditoria. Na ausência de ambas, usa a data original com indicação de estimativa na interface. Não há estorno parcial nesse contrato.
- O total do pedido é rateado proporcionalmente entre os itens, preservando centavos, inclusive para pedidos mistos. Inscrições presenciais pertencem a `INSCRICOES`, eventos a `INGRESSOS`, produtos e cursos online a `LOJA`. Cotas e adicionais pagos são lidos dos ingressos, sem somar novamente a solicitação de baixa. Usam `paidAt`, a solicitação paga ou a auditoria da baixa manual; recebimentos antigos sem data são sinalizados e não entram nos períodos.
- Cards de vendas incluem somente pagamentos confirmados de pedidos/cotas. Pendências, cancelamentos, cortesias e lançamentos avulsos não são vendas confirmadas. Receitas avulsas, despesas e estornos entram no caixa; `saldo = entradas - saídas`. “Em aberto agora” é a posição atual de pedidos pendentes não vencidos e ingressos atribuídos em aberto/reservados, sem restrição ao período selecionado.
- Hoje, semana (segunda-feira), mês e ano são calculados em Brasília. As comparações usam o período anterior até o dia equivalente; 90 dias inclui hoje e os 89 anteriores. O período personalizado compara com a janela imediatamente anterior de igual duração. Gráficos agrupam por dia, semana ou mês; o CSV exporta as linhas efetivamente filtradas.

## 13. Uploads de fotos e vídeos

No modo `server`, `GET/POST /api/midias` usa a sessão do Better Auth e `Cache-Control: no-store`. Apenas equipe ativa, com permissão `configuracoes` ou `catalogo` e sem troca de senha pendente, tem acesso. Escritas exigem mesma origem e JSON até 4.096 caracteres. Sem sessão retorna `401`; sem permissão/origem, `403`; sem configuração Cloudflare R2 ou fora do modo servidor, `503`.

- `GET` retorna `{ used, pending, limit: 1000, maxBytes: 5242880, configured }`. `used` inclui arquivos confirmados e reservas pendentes/canceladas ainda não limpas; não inclui mídias estáticas. Sem credenciais do Cloudflare R2, `configured=false`.
- `POST { action: preparar, name, size, type, kind, purpose }`: `kind=image|video`; `purpose=site|catalogo|certificado|equipe`. Site/certificado exigem `configuracoes`, catálogo exige `catalogo` e equipe exige o submenu Usuários. Vídeos só são aceitos em `site`. Retorna `{ id, key, url, method: 'PUT', headers }` com URL assinada (5 min), `If-None-Match: *` e `Content-Type` fixados na assinatura. A chave é `public/<pasta>/<destino>/<uuid>.<ext>` ou `privado/<pasta>/equipe/<uuid>.<ext>` para a foto do colaborador.
- O navegador envia o arquivo direto ao bucket (`PUT url`, com os `headers`); o corpo binário não passa pelas rotas do Next. As credenciais nunca são devolvidas. O bucket precisa aceitar `PUT` por CORS das origens do site.
- `POST { action: concluir, id }`: exige o dono da reserva, lê tamanho e tipo reais do objeto (`HeadObject`) e retorna `{ asset: { id, url, kind, bytes, name }, usage }`, com `url = /api/media/<key>`. Só confirma tamanho positivo até 5 MB, igual ao declarado, e tipo igual ao reservado e aceito para o `kind`. Objeto recusado é apagado do bucket.
- `POST { action: cancelar, id }` marca a reserva do próprio usuário como abandonada e retorna `true`. Arquivos já confirmados são preservados. Vagas abandonadas só retornam após 70 minutos e limpeza no bucket bem-sucedida, feita oportunisticamente ao preparar novo upload; não é exclusão de mídia publicada.
- Os comandos existentes `empresa/salvar`, `site/salvar`, `turmas/salvar`, `eventos/salvar`, `loja/salvar-produto` e `configuracoes/certificado` continuam recebendo URLs nos mesmos campos. No modo servidor, novas referências (`/api/media/public/...`) precisam corresponder a uploads confirmados; novos data URLs são recusados. Referências antigas sem alteração e caminhos estáticos válidos são preservados. O arquivo original não é excluído ao trocar/remover a referência em um cadastro.
- `GET /api/media/<key>` serve arquivos sob `public/` pela própria origem, com `Cache-Control: public, max-age=31536000, immutable` e suporte a `Range`. Fotos em `privado/<pasta>/equipe/` exigem sessão ativa do titular ou de quem gerencia Usuários, sem troca de senha pendente. A resposta privada usa `Cache-Control: private, no-store`. Chaves privadas fora desse destino e pedidos sem acesso retornam `404`.

Configuração, comportamento dos modos de dados e roteiro de homologação em [UPLOADS.md](UPLOADS.md).

## 14. Checklist para o backend

- [ ] Instâncias stateless + balanceador; Redis para rate limit, idempotência e locks
- [ ] Réplica de leitura para `/api/public/*` e views desnormalizadas do catálogo
- [ ] `Idempotency-Key` em checkout e retry
- [ ] Reserva atômica de lote/estoque/vagas com expiração
- [ ] Prazo de inscrição por turma (seção 9), inclusive a liberação fora do prazo com senha e auditoria
- [ ] Webhooks idempotentes processados em fila
- [ ] Outbox + chamada a `POST /api/revalidate` do site
- [ ] Carrinho no servidor (`/api/cart*`) com cookie `cg_cart` e mescla no login
- [ ] Persistir e validar portadores de ingresso no carrinho, pedido e emissão individual
- [ ] Validar Google com as credenciais OAuth do ambiente
- [ ] Cookie `cg_device` e novo body de sessões de curso
- [ ] `POST /api/consents` e logs de acesso por 6 meses
- [ ] 429 com `Retry-After`; erros JSON em PT-BR
- [ ] `trust proxy` + validação de `x-bff-key`; `trustedOrigins` com o domínio do site
- [ ] Desligar a Vercel Authentication do deploy de produção do backend (hoje responde 302 para tudo)

## Infraestrutura Coolify

GET /api/health é público e responde 200 com `{"ok":true}` sem cache. Mede apenas a resposta do processo.
No modo servidor, `GET /api/auth/providers` responde, por exemplo, `{"providers":["google"]}`. Uma lista vazia mantém o login por e-mail ou CPF e senha. O cadastro com senha passa por `/api/customer-auth/sign-up`. A equipe usa o login próprio com `scope` igual a `equipe`.

Com cookies de preferências aceitos, o último acesso bem-sucedido de cliente define `cg_last_login` como `google` ou `email` por 30 dias. A preferência é informativa e não autentica ninguém. Falhas, cancelamentos e login da equipe não alteram o método.

Em `POST /api/auth/sign-in/social`, somente `provider=google` é aceito e o retorno deve ser um caminho interno como `/minha-conta`. Provedor indisponível ou destino inválido gera HTTP 400. O cliente navega até `url`. No primeiro acesso social, o cadastro solicita a conclusão do perfil. Contas com e-mail coincidente não são vinculadas automaticamente.

GET ou POST /api/auth/callback/{provider} recebe a volta OAuth dos provedores habilitados no Better Auth. O servidor valida state e redireciona para o destino autorizado. URLs de PUT de mídia expiram em 300 segundos.

## Mensagens no servidor da VPS

O WhatsApp funciona por abertura manual de wa.me. As antigas rotas /api/webhooks/whatsapp e /api/painel/whatsapp respondem 404. GET /api/painel/mensagens conserva o campo whatsapp com valor false. POST /api/painel/mensagens mantém o Instagram e recusa o canal WhatsApp com 422. Abertura de conversa ou aviso manual não confirma entrega.

POST /api/termos/solicitacoes com WHATSAPP retorna o link para envio manual. Novos códigos em POST /api/termos/aceite usam apenas o e-mail cadastrado. Sem e-mail válido, o aluno precisa atualizar o cadastro ou seguir pelo termo físico. Os aceites já registrados continuam válidos.
