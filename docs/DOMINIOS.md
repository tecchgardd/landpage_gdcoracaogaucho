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
- **`src/proxy.ts`** reescreve o caminho público para a rota interna com `routeForHost`. No site e na loja, `/admin` e todos os seus subcaminhos retornam **404** sem cabeçalho `Location`, inclusive quando o caminho termina em uma extensão de arquivo. A equipe acessa o painel diretamente em `https://admin.gdcoracaogaucho.com.br/`. Os demais atalhos entre domínios preservam os parâmetros no redirecionamento **308**. Por exemplo, `gdcoracaogaucho.com.br/loja?categoria=ingressos` vai para `loja.gdcoracaogaucho.com.br/?categoria=ingressos`. A API, os webhooks e os arquivos do Next seguem fora dessa regra.
- **Manutenção e sessão** são avaliadas sobre a rota interna. O login do painel volta para a seção pedida, e o da loja volta para o `returnTo`.
- **Cookies sem `Domain`**: a sessão do Better Auth, o carrinho (`cg_visitante`), o consentimento e os demais cookies valem só no host que os criou. Assim, a sessão da loja e a do painel são independentes. **A separação de domínios não substitui a autorização.** Cada comando continua conferido no servidor (`access.ts`), em qualquer domínio.
- **Telas**: `useAppPath()` (`components/providers/AppPath.tsx`) devolve a rota interna em qualquer domínio. É ele que decide cabeçalho, pop-ups, WhatsApp e player.
- **Painel**: fica fora dos buscadores, com `X-Robots-Tag: noindex` e `robots.txt` com `Disallow: /`. A câmera do check-in está liberada pelo host (`next.config.mjs`, `has: host`). A prévia do site em Configurações › Site abre em `admin…/previa-do-site`, na mesma origem do painel.
- **Links que saem de um domínio**: e-mails da inscrição, boas-vindas e ingressos pelo WhatsApp, link de pagamento copiado pela equipe e QR da inscrição apontam para a **loja**. O QR de validação de documentos aponta para o **painel**. O retorno do Asaas (`successUrl`) aponta para a **loja**. O canônico e o sitemap incluem a vitrine em `loja…/`.

## Configuração externa (nesta ordem)

Nada aqui foi feito pelo código. Dependem de quem administra as contas.

1. Configurar os três domínios na aplicação Coolify e emitir certificados HTTPS pelo proxy após autorização do responsável pelo DNS na Hostinger.
2. Configurar SITE_URL, BETTER_AUTH_URL, TRUSTED_ORIGINS e as três URLs públicas conforme [o guia de variáveis](migracao/06-variaveis-ambiente.md).
3. Revisar a origem de retorno de cada provedor OAuth e a URL de retorno do Asaas na loja. O WhatsApp é manual. Os webhooks de Asaas e Instagram permanecem na aplicação.
4. Refazer o build para incorporar os endereços públicos e testar login e redirecionamentos.

## Homologação

Local, sem DNS: aponte `cg.test`, `loja.cg.test` e `admin.cg.test` para 127.0.0.1 (no arquivo `hosts` ou com `--host-resolver-rules` no Chrome). Depois rode:

```bash
DEV_ORIGINS=cg.test,loja.cg.test,admin.cg.test \
NEXT_PUBLIC_SITE_URL=http://cg.test:3000 NEXT_PUBLIC_STORE_URL=http://loja.cg.test:3000 NEXT_PUBLIC_ADMIN_URL=http://admin.cg.test:3000 \
npm run dev
```

O `localhost` não serve para esse teste, porque o Next reescreve redirecionamentos para hosts com "localhost" e isso gera loop só no ambiente local. A CSP tem `upgrade-insecure-requests`, então o navegador tenta https nos hosts `.test`; no teste local, desligue a CSP no navegador de teste (no Playwright, `bypassCSP`).

Depois do deploy em produção, confira:

- [ ] Confirmar que `/loja?categoria=ingressos` e `/minha-conta` no site redirecionam para a loja.
- [ ] Verificar que `/admin` e `/admin/alunos?q=a` no site e na loja retornam 404 sem redirecionar. Abrir a raiz do subdomínio `admin` e conferir o login.
- [ ] `loja…/sobre` → site; `loja…/loja/eventos/x` → `loja…/eventos/x`.
- [ ] Login por e-mail e social na loja; Minha Conta; carrinho → checkout → Asaas → volta em `loja…/checkout/sucesso`.
- [ ] Login no painel em `admin…/`; seções; check-in com câmera; prévia do site; link de pagamento copiado (aponta para a loja).
- [ ] E-mail de inscrição e WhatsApp de boas-vindas com links da loja.
- [ ] `admin…/robots.txt` com `Disallow: /`; `gdcoracaogaucho.com.br/sitemap.xml` com a vitrine da loja.

**Efeito esperado na virada:** quem estava logado no domínio raiz precisa entrar de novo na loja ou no painel, porque o cookie é de cada host. Carrinhos de visitante criados no domínio raiz não passam para a loja.

## Rollback

Apague as três variáveis `NEXT_PUBLIC_*_URL` em Production e faça um novo deploy. O site volta a atender tudo num domínio só, com `/loja` e `/admin`. Não há dado nem migration envolvidos. Os domínios `loja` e `admin` podem continuar ligados ao projeto. Sem as variáveis, eles respondem pelos caminhos internos: links já enviados, como `loja…/checkout/local/7` e `loja…/minha-conta`, continuam funcionando. Já `loja…/eventos/x` dá 404 até a configuração voltar.
