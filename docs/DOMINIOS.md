# Domínios separados: site, loja e painel

O projeto Next continua um só, com o mesmo banco, os mesmos componentes e as mesmas rotas internas. Três domínios atendem três ambientes:

| Domínio | Ambiente | Caminho público → rota interna |
|---|---|---|
| `gdcoracaogaucho.com.br` | Site institucional | `/`, `/sobre`, `/curso`, `/blog/**` (sem mudança) |
| `loja.gdcoracaogaucho.com.br` | Loja, checkout, login/cadastro, Minha Conta, aulas | `/` → `/loja`, `/eventos/x` → `/loja/eventos/x`, `/cursos/x`, `/produtos/x`; `/carrinho`, `/checkout/**`, `/pagamento/**`, `/inscricao`, `/login`, `/cadastro`, `/recuperar-senha`, `/minha-conta/**` e `/aulas/**` ficam iguais |
| `admin.gdcoracaogaucho.com.br` | Painel da equipe | `/` → `/admin`, `/alunos` → `/admin/alunos`, … (tudo recebe o prefixo `/admin`) |

`/privacidade`, `/termos`, `/cookies` e `/manutencao` funcionam no site e na loja. No painel, `/termos` é a seção Termos.

## Como funciona

- **`src/app/_shared/utils/hosts.ts`** centraliza as URLs: `appHref(caminho)` devolve o endereço do domínio dono do caminho (ex.: `/loja/eventos/x` vira `https://loja…/eventos/x`). `absoluteUrl(caminho, origem)` faz o mesmo para e-mail, WhatsApp e Asaas. Com as variáveis vazias, as duas devolvem o próprio caminho ou a origem informada, como antes.
- **`src/proxy.ts`** conhece só os três hosts configurados (lista explícita). Em cada domínio, reescreve o caminho público para a rota interna (`routeForHost`, em `hostRouting.ts`). Endereços antigos ou de outro ambiente recebem **308** para o domínio certo, sem o prefixo e com a query preservada. Exemplos: `gdcoracaogaucho.com.br/loja?categoria=ingressos` vai para `loja…/?categoria=ingressos`, e `…/admin/alunos` vai para `admin…/alunos`. O proxy não intercepta `/api/**`, `/_next/**` nem arquivos com extensão. Os webhooks e o BFF continuam respondendo em qualquer um dos domínios. Os testes conferem que nenhum redirecionamento gera outro, ou seja, não há loop.
- **Manutenção e sessão** são avaliadas sobre a rota interna. O login do painel volta para a seção pedida, e o da loja volta para o `returnTo`.
- **Cookies sem `Domain`**: a sessão do Neon Auth, o carrinho (`cg_visitante`), o consentimento e os demais cookies valem só no host que os criou. Assim, a sessão da loja e a do painel são independentes. **A separação de domínios não substitui a autorização.** Cada comando continua conferido no servidor (`access.ts`), em qualquer domínio.
- **Telas**: `useAppPath()` (`components/providers/AppPath.tsx`) devolve a rota interna em qualquer domínio. É ele que decide cabeçalho, pop-ups, WhatsApp e player.
- **Painel**: fica fora dos buscadores, com `X-Robots-Tag: noindex` e `robots.txt` com `Disallow: /`. A câmera do check-in está liberada pelo host (`next.config.mjs`, `has: host`). A prévia do site em Configurações › Site abre em `admin…/previa-do-site`, na mesma origem do painel.
- **Links que saem de um domínio**: e-mails da inscrição, boas-vindas e ingressos pelo WhatsApp, link de pagamento copiado pela equipe e QR da inscrição apontam para a **loja**. O QR de validação de documentos aponta para o **painel**. O retorno do Asaas (`successUrl`) aponta para a **loja**. O canônico e o sitemap incluem a vitrine em `loja…/`.

## Configuração externa (nesta ordem)

Nada aqui foi feito pelo código. Dependem de quem administra as contas.

1. **Vercel › Project › Settings › Domains** (o mesmo projeto): adicione `loja.gdcoracaogaucho.com.br` e `admin.gdcoracaogaucho.com.br`. Mantenha `gdcoracaogaucho.com.br`. Se existir `www`, deixe-o redirecionando para o domínio raiz, porque o `www` não está na lista do proxy.
2. **Registro.br › DNS**: crie um `CNAME` para `loja` e outro para `admin`, apontando para o valor que a Vercel mostrar na tela de domínios (normalmente `cname.vercel-dns.com`). Espere a Vercel marcar os dois como válidos, com certificado emitido.
3. **Neon Auth** (branch `production`): `neon neon-auth domain add https://loja.gdcoracaogaucho.com.br` e `neon neon-auth domain add https://admin.gdcoracaogaucho.com.br`. São necessários para o login social e para o retorno do OAuth. As origens dos três domínios já entram em `trustedOrigins` (CSRF) sozinhas; não precisam ir para `TRUSTED_ORIGINS`.
4. **Asaas** (Minha Conta › Informações): cadastre `loja.gdcoracaogaucho.com.br` como domínio do site, senão o Asaas recusa o `successUrl`. Os webhooks (`/api/webhooks/asaas`), assim como o da Z-API e o do Instagram, **continuam com a URL atual**, sem mudança.
5. **Vercel › Environment Variables**, **somente Production**:
   - `NEXT_PUBLIC_SITE_URL=https://gdcoracaogaucho.com.br`
   - `NEXT_PUBLIC_STORE_URL=https://loja.gdcoracaogaucho.com.br`
   - `NEXT_PUBLIC_ADMIN_URL=https://admin.gdcoracaogaucho.com.br`

   Mantenha `SITE_URL` no domínio raiz. As variáveis são embutidas no build, então **é preciso um novo deploy** para valerem. Os previews ficam sem elas e seguem num domínio só, com `/loja` e `/admin`.

## Homologação

Local, sem DNS: aponte `cg.test`, `loja.cg.test` e `admin.cg.test` para 127.0.0.1 (no arquivo `hosts` ou com `--host-resolver-rules` no Chrome). Depois rode:

```bash
DEV_ORIGINS=cg.test,loja.cg.test,admin.cg.test \
NEXT_PUBLIC_SITE_URL=http://cg.test:3000 NEXT_PUBLIC_STORE_URL=http://loja.cg.test:3000 NEXT_PUBLIC_ADMIN_URL=http://admin.cg.test:3000 \
npm run dev
```

O `localhost` não serve para esse teste, porque o Next reescreve redirecionamentos para hosts com "localhost" e isso gera loop só no ambiente local. A CSP tem `upgrade-insecure-requests`, então o navegador tenta https nos hosts `.test`; no teste local, desligue a CSP no navegador de teste (no Playwright, `bypassCSP`).

Depois do deploy em produção, confira:

- [ ] `gdcoracaogaucho.com.br/loja?categoria=ingressos` → 308 para `loja…/?categoria=ingressos`; `…/admin` → `admin…/`; `…/minha-conta` → `loja…/minha-conta`.
- [ ] `loja…/sobre` → site; `loja…/loja/eventos/x` → `loja…/eventos/x`.
- [ ] Login por e-mail e social na loja; Minha Conta; carrinho → checkout → Asaas → volta em `loja…/checkout/sucesso`.
- [ ] Login no painel em `admin…/`; seções; check-in com câmera; prévia do site; link de pagamento copiado (aponta para a loja).
- [ ] E-mail de inscrição e WhatsApp de boas-vindas com links da loja.
- [ ] `admin…/robots.txt` com `Disallow: /`; `gdcoracaogaucho.com.br/sitemap.xml` com a vitrine da loja.

**Efeito esperado na virada:** quem estava logado no domínio raiz precisa entrar de novo na loja ou no painel, porque o cookie é de cada host. Carrinhos de visitante criados no domínio raiz não passam para a loja.

## Rollback

Apague as três variáveis `NEXT_PUBLIC_*_URL` em Production e faça um novo deploy. O site volta a atender tudo num domínio só, com `/loja` e `/admin`. Não há dado nem migration envolvidos. Os domínios `loja` e `admin` podem continuar ligados ao projeto. Sem as variáveis, eles respondem pelos caminhos internos: links já enviados, como `loja…/checkout/local/7` e `loja…/minha-conta`, continuam funcionando. Já `loja…/eventos/x` dá 404 até a configuração voltar.
