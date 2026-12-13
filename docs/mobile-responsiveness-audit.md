# Auditoria de responsividade e experiência mobile (TASK 08)

Data: 09/12/2026 · Branch `feat/inscricao-whatsapp-ingressos` · Modo de dados da auditoria: `local` (demonstração, dados fictícios).

O objetivo foi deixar site, loja, Minha Conta e painel confortáveis no celular, como num app, sem criar uma segunda aplicação. Também não podiam ser duplicadas regras ou APIs, nem alterados o banco, os pagamentos, os PDFs ou os tamanhos de impressão.

## 1. Breakpoints

| Faixa | Comportamento |
|---|---|
| `< 720 px` (abaixo de `sm`) | Layout de celular: barra inferior de navegação, tabelas em cartões, modais como folha inferior, alvos de toque de pelo menos 44 px. |
| `720 px` a `1023 px` (`sm`/`md`) | Tablet: o painel já mostra a barra lateral recolhida e as tabelas voltam ao formato de tabela, com rolagem localizada quando não cabem. |
| `≥ 1024 px` (`lg`) | Desktop, sem alterações nesta tarefa. |

O breakpoint `sm` do Tailwind já estava em 720 px (`tailwind.config.ts`) e continua sendo o único corte mobile/desktop. `md` não é usado para essa decisão.

## 2. Inventário de rotas auditadas (70)

Cada rota foi medida em 17 larguras: 320, 360, 375, 390, 393, 414, 430, 480, 600, 719, 720, 768, 820, 1024, 1280, 1440 e 1920. Também foi medida em paisagem (844 × 390).

| Área | Rotas |
|---|---|
| Site | `/`, `/sobre`, `/curso`, `/blog`, `/termos`, `/privacidade`, `/cookies`, `/manutencao` |
| Loja | `/loja`, `/loja?categoria=produtos`, `/loja/eventos/[slug]`, `/loja/produtos/[slug]`, `/loja/cursos/[slug]`, `/carrinho`, `/inscricao?turma=`, `/checkout`, `/checkout/local/[id]`, `/checkout/sucesso`, `/checkout/cancelado` |
| Acesso | `/login` (com e sem sessão), `/cadastro`, `/recuperar-senha`, `/admin` (login do painel) |
| Minha Conta | `/minha-conta`, `pedidos`, `pedidos/[id]`, `ingressos`, `inscricoes`, `inscricoes/[id]`, `inscricoes/[id]/termo`, `inscricoes/[id]/documentos`, `cursos`, `perfil`, `dispositivos`, `/aulas/[curso]` |
| Painel | início, clientes, turmas, inscrições, alunos, ficha do aluno, crachás, termos, solicitações de baixa, ocorrências, formaturas, check-in, eventos (e ingressos, mesas), financeiro (resumo, lançamentos), loja (produtos, estoque, pedidos), automações, relatórios, acessos, atendimento, documentos/validação, configurações (usuários, perfis, empresa, mensagens, termo, certificado, site) |

## 3. Problemas encontrados

| # | Problema | Onde | Larguras |
|---|---|---|---|
| 1 | Tabela de cookies estourava a largura da página | `/cookies` | 320 a 480 |
| 2 | Rótulo `sr-only` (posição absoluta) escapava do contêiner rolável e alargava a página | Painel › Loja › Estoque | 720, 768, 820 |
| 3 | Sem navegação principal ao alcance do polegar. O menu ficava só no topo | site, loja, Minha Conta | < 720 |
| 4 | Links de texto e de "voltar" com 16 a 20 px de altura | rodapé, login, voltar da loja, inscrição, checkout, Minha Conta, aulas | todas |
| 5 | Pergunta do FAQ com área de toque só no texto | `/loja/cursos/[slug]` | < 720 |
| 6 | Radios e checkboxes de 16 px no perfil e em relatórios | `/minha-conta/perfil`, Painel › Relatórios | todas |
| 7 | Os traços sumiam ao girar o aparelho ou redimensionar o quadro de assinatura (o canvas era refeito com o tamanho novo) | `SignaturePad` (termo na Minha Conta e coleta presencial no painel) | rotação |
| 8 | Botão do WhatsApp e player de música ficariam por cima da nova barra inferior | site e loja | < 720 |
| 9 | Prévia do site em Configurações › Site retornava 404 quando o painel era aberto por um endereço fora dos três domínios configurados (localhost com as variáveis de domínio preenchidas) | Painel › Configurações › Site | todas |

Já estavam adequados e foram preservados:

- tab bar do painel (`MobileNav`) com até cinco itens;
- `AdminDialog` como folha inferior;
- tabelas do painel em cartões (`.cg-mobile-table` com `data-label`);
- barra fixa do checkout (`.cg-checkout-mobile-bar`);
- leitor de QR (`QrScanner`): câmera traseira, mensagens de permissão em PT-BR, pausa após a leitura e campo manual.

## 4. Correções

| # | Correção |
|---|---|
| 1 | Nova classe `.cg-stack-table` (`src/app/globals.css`). Abaixo de 720 px, cada linha vira um cartão e cada célula mostra o rótulo de `data-label`; o cabeçalho fica oculto só visualmente e continua disponível para leitores de tela. Aplicada à tabela de `/cookies`. |
| 2 | `.cg-adm :is(.overflow-x-auto, .overflow-auto) { position: relative; }` em `admin/globals.css`: o rótulo acessível fica contido no próprio contêiner. Não foi usado `overflow-x: hidden`. |
| 3 | Novo `MobileTabBar`, a barra inferior do site, da loja e da Minha Conta. Na loja e na conta: Início, Buscar, Carrinho (com contador), Ingressos e Conta. No site: Início, Eventos, Loja e Conta. Marca a aba atual com `aria-current="page"` e respeita `env(safe-area-inset-bottom)`. Fica oculta no painel, no checkout, no pagamento, na inscrição, no login e cadastro, na manutenção e nas aulas, e enquanto o teclado está aberto num campo de texto. O corpo da página ganha a folga equivalente (`body:has(.cg-tabbar)`), e `scroll-padding-bottom` evita que o campo em foco fique atrás da barra. No celular, o carrinho do cabeçalho da loja sai, porque já está na barra. A aba Buscar foca o campo de busca da loja (`#busca`). |
| 4 | `min-h-11` (44 px) com `inline-flex items-center` nos links: rodapé (colunas e linha legal), troca login/cadastro, "Recuperar senha", voltar da loja, da inscrição, do checkout, da conta e das aulas, "Detalhes" e "Gerenciar aparelhos". O rodapé passou a duas colunas no celular. |
| 5 | O `summary` do FAQ virou a área de toque inteira, com altura mínima de 44 px. Os `summary` de "Ver a assinatura" e da inscrição ganharam `py-3`. |
| 6 | Radios e checkboxes do perfil e de Relatórios passaram a `size-5`, dentro de rótulos com `min-h-11`. |
| 7 | `SignaturePad` guarda o tamanho anterior do quadro e reescala os traços para o novo tamanho. A assinatura continua sendo gerada e conferida pelo mesmo caminho (`local/termSigning.ts`, `POST /api/termos/assinar`); o PDF não mudou. |
| 8 | O botão do WhatsApp e o player (`.cg-float-left`) sobem acima da barra inferior quando ela está presente. |
| 9 | `LandingPreview` só usa `/previa-do-site` quando a página está de fato no domínio do painel (`areaOfHost(window.location.host) === 'admin'`). Nos outros endereços, usa `/`. |

O zoom do navegador continua liberado. A meta viewport não tem `maximum-scale` nem `user-scalable=no`.

## 5. Componentes

**Criados**

- `src/app/_shared/components/layout/MobileTabBar.tsx`;
- classe utilitária `.cg-stack-table` (`src/app/globals.css`);
- `scripts/auditoria-mobile/` (scripts da auditoria, seção 6).

**Modificados (visual e toque, sem mudança de regra)**

- **Compartilhados**: `Providers.tsx`, `Header.tsx`, `Footer.tsx`, `YoutubePlaylistPlayer.tsx`, `SignaturePad.tsx`, `TermSignatureKit.tsx`, `src/app/globals.css`.
- **Site**: `cookies/page.tsx`.
- **Loja**: `Storefront.tsx`, `loja/cursos/[slug]/page.tsx`, `loja/produtos/[slug]/page.tsx`, `inscricao/page.tsx`, `checkout/cancelado/page.tsx`, `CheckoutStatusPage.tsx`. Só classes e links; chamadas, ordem de `rememberCheckoutOrder` e polling intactos, e `tests/payment-contract.test.mjs` passa.
- **Minha Conta**: `AuthScreen.tsx`, `recuperar-senha/page.tsx`, `AccountOverview.tsx`, `EnrollmentDetail.tsx`, `ProfileForm.tsx`, `aulas/[curso]/page.tsx`.
- **Painel**: `admin/globals.css`, `StudentsPanel.tsx`, `ReportsPanel.tsx`, `LandingPreview.tsx`.

**Impressão (alteração pedida à parte, não para caber no celular)**

O crachá do aluno (`printStudentBadges.ts`, `BadgesPanel.tsx`) passou a 70 × 72 mm, com 6 cartões por folha A4 (2 × 3), para ficar justo na capa plástica. O ingresso impresso saiu da tira de 200 × 29 mm: agora é a arte oficial no cupom da impressora térmica, 72 mm de largura (`printTickets.ts`). Os documentos oficiais (termo, ficha e comprovante) mantêm a arte e as medidas em A4.

## 6. Testes

- **Auditoria automatizada** (`scripts/auditoria-mobile/`, Playwright + Chrome):
  - `node seed-demo.cjs` monta um estado de demonstração fictício, com 14 alunos inventados e CPFs gerados válidos, inscrições, pedidos e ingressos;
  - `node audit.cjs <rótulo> [filtro]` abre cada rota com esse estado e mede, em cada largura, os elementos fora da tela que não estão dentro de um contêiner rolável;
  - também mede os alvos de toque menores que 32 px e os erros de console e de rede (≥ 400);
  - grava `<rótulo>.json` e capturas em 360, 390 e 1440 px (pasta `AUDIT_OUT`; padrão: a pasta temporária do sistema);
  - precisa do servidor em modo `local` (`NEXT_PUBLIC_DATA_MODE=local MAINTENANCE_STORE=false MAINTENANCE_STUDENT=false npx next dev -p 3147`) e de `playwright-core` disponível (`npm i --no-save playwright-core`).
- `npm run typecheck`: ok.
- `npm run lint`: ok, sem erros.
- `npm test`: 107 testes passando e nenhuma falha (inclui o contrato de pagamento e os fluxos locais).
- `npm run build`: ok (build de produção completo, com o proxy).

## 7. Resultados

| Medida | Antes | Depois |
|---|---|---|
| Rotas com rolagem horizontal da página (em alguma das 17 larguras ou em paisagem) | 2 (`/cookies` de 320 a 480 px; Estoque de 720 a 820 px) | 0 |
| Alvos < 32 px em 390 px, site e loja (por página) | 13 a 18 | 4 a 5, que são os links pequenos do aviso legal (veja a seção 8) |
| Alvos < 32 px em 390 px, login e cadastro | 1 a 3 | 0 |
| Erros de console e de rede | 1 (404 da prévia do site) | 0 |

Nas páginas com dados do painel (Início, Inscrições, Crachás, ficha do aluno), a contagem "antes" foi feita com a demonstração vazia. Por isso ela aparece menor que a "depois". Os itens restantes são:

- as barras do gráfico do Início;
- os nomes-link dentro dos cartões (a linha tem 20 px, mas o cartão inteiro é a área de leitura e as ações têm 44 px);
- checkboxes de 20 px dentro de rótulos de 44 px (o rótulo é a área de toque);
- inputs de arquivo `sr-only` (o botão visível é o alvo).

A captura "antes" foi parcialmente afetada pelo hot reload: a barra inferior entrou durante a primeira rodada. Os números de overflow do "antes" foram confirmados isoladamente.

## 8. Capturas (depois)

As capturas foram feitas em 360 × 780, com o aviso de cookies já respondido, e estão em [`docs/mobile-audit/`](mobile-audit/):

- **Site e loja**:
  - `site-home-360.png`;
  - `site-cookies-360.png`: a tabela virou cartões;
  - `loja-vitrine-360.png` e `loja-vitrine-1440.png`;
  - `loja-evento-360.png`;
  - `carrinho-360.png`;
  - `checkout-local-360.png`.
- **Minha Conta**:
  - `conta-inicio-360.png`;
  - `conta-ingressos-360.png` e `conta-ingressos-1440.png`;
  - `conta-perfil-360.png`.
- **Painel**:
  - `admin-inicio-360.png`;
  - `admin-inscricoes-360.png` e `admin-inscricoes-1440.png`;
  - `admin-check-in-360.png`;
  - `admin-crachas-360.png`.

O botão redondo "N" no canto inferior esquerdo é o indicador do `next dev` e não existe em produção. As capturas "antes" e "depois" das 70 rotas (em 360, 390 e 1440 px) ficaram fora do repositório, por tamanho. Para refazê-las, use `scripts/auditoria-mobile`.

## 9. Pendências

- Os links "Política de Privacidade", "Termos de Uso", "Política de Cookies" e "Preferências de cookies" do aviso legal ficam com 16 px de altura, mas estão separados entre si por 20 px ou mais. Ficaram assim de propósito, para o aviso não crescer.
- "Recuperar senha" na tela de login só aparece no modo demonstração (`localDataMode`). Isso já era assim antes desta tarefa; vale conferir se o modo `server` deve oferecer o link.
- Os nomes-link nas listas do painel têm 20 px de altura. Aumentar o cartão inteiro como link mudaria a interação das ações da linha; fica para uma revisão do painel.

## 10. Limitações

- Só o Chromium (Google Chrome, `channel: 'chrome'`) foi usado. Firefox e WebKit não estão instalados nesta máquina (`npx playwright install firefox webkit` para incluí-los).
- O comportamento de câmera (leitor de QR), impressão (crachás, ingressos, documentos) e assinatura com o dedo depende do aparelho e precisa de homologação manual (seção 11).
- A auditoria roda no modo `local`. Os modos `api` e `server` usam as mesmas telas, mas não foram medidos com dados reais.
- A emulação de celular não reproduz teclado virtual, barra de endereço que encolhe nem entalhes de tela. `safe-area-inset` foi conferido só no código.

## 11. Checklist de homologação (num aparelho real)

**Navegação e layout**

- [ ] iPhone (Safari) e Android (Chrome), em retrato e paisagem: nenhuma página rola para os lados.
- [ ] A barra inferior aparece no site, na loja e na Minha Conta, e some no checkout, no pagamento, na inscrição, no login, nas aulas e no painel.
- [ ] A barra some ao abrir o teclado num campo e volta ao fechar.
- [ ] Buscar leva à loja e foca a busca.
- [ ] O contador do carrinho atualiza ao adicionar e remover itens.
- [ ] O botão do WhatsApp e o player ficam acima da barra e não cobrem conteúdo.
- [ ] O zoom de pinça funciona em todas as páginas.

**Loja e Minha Conta**

- [ ] Checkout completo no celular, com a barra fixa do total, a ida ao Asaas e a volta para `/checkout/sucesso`.
- [ ] Minha Conta › Ingressos: o QR aparece inteiro e legível com o brilho no máximo.
- [ ] Assinatura do termo com o dedo; girar o aparelho no meio mantém os traços. O PDF assinado sai igual ao do computador.
- [ ] Perfil: os radios e checkboxes são fáceis de marcar; o CEP preenche o endereço.

**Painel**

- [ ] Check-in pela câmera traseira: pedido de permissão, leitura, pausa após a leitura e digitação manual do número do ingresso em papel.
- [ ] Inscrições, Alunos e Clientes em cartões, com as ações acessíveis.
- [ ] Os modais abrem como folha inferior, com o botão Fechar (44 px) ao alcance e o conteúdo rolando dentro da folha.
- [ ] Coleta presencial da assinatura ("Assinar agora") no celular e no tablet.

**Impressão**

- [ ] Crachás do aluno: 70 × 72 mm, seis por folha A4, encaixam na capa plástica (imprimir com escala 100%, sem "ajustar à página").
- [ ] Ingresso: cupom térmico de 72 mm de largura, impresso em tamanho real.
- [ ] Prévia do site (Configurações › Site) carrega no domínio do painel e no localhost.
