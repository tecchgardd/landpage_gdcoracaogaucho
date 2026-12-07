# Laudo do módulo Curso: painel, API e banco de dados

Data: 07/12/2026. Este laudo cobre o código atual do repositório, ainda sem commit.

## 1. Resumo

O módulo Curso está pronto para entrega no modo `server`. Nesse modo, o painel e o site gravam no banco por meio da API do próprio projeto Next.js, sem `localStorage`.

Todas as baterias automáticas passaram na última execução:

- 14 testes da API;
- 13 testes de contrato e de regras;
- typecheck, lint e build de produção;
- os fluxos de tela no desktop e no celular.

A verificação encontrou cinco defeitos, todos corrigidos e verificados de novo (seção 5). Os limites conhecidos estão na seção 6. O principal: não há gateway de pagamento no modo `server`, então a baixa é sempre feita pela equipe em Financeiro.

## 2. O que foi entregue

| Área | O que faz |
|---|---|
| **Clientes** | Módulo próprio no menu, fora de Curso e Eventos. Cadastro único da pessoa: nome, CPF único, WhatsApp, e-mail opcional e único, nascimento, gênero e endereço. O acesso ao site é criado aqui: usuário único e senha gerada pelo sistema ou digitada pela equipe, com a opção de exigir a troca no primeiro acesso. A senha tem no mínimo 8 caracteres, com pelo menos uma letra e um número, e pode ser redefinida. Sem e-mail, o cliente entra pelo usuário ou pelo CPF. |
| **Alunos** | O aluno é um cliente com par e padrinhos. O modal busca o cliente (ou cadastra um novo ali mesmo) e puxa os dados pessoais dele. Um cliente vira no máximo um aluno. O checkbox "Liberar acesso à plataforma" liga o aluno e as inscrições dele à conta do cliente, com o mesmo usuário e senha; ele continua podendo comprar bailes e outros cursos. Editar o cliente atualiza o aluno. |
| **Inscrições** | Tabela com as abas Todas, Confirmadas e A pagar, e o modal "Nova inscrição": turma, aluno existente ou novo, e pagamento por link ou avulso (Pix, débito, crédito, dinheiro ou cortesia). Com link, o pedido fica pendente por 7 dias, e a matrícula só é criada na baixa em Financeiro. A ficha de inscrição é gerada aqui e enviada por WhatsApp ou e-mail. Fora do prazo, a inscrição exige a senha da equipe, vale para um aluno e fica registrada. |
| **Financeiro** | Pedidos com as abas A receber, Pagos e Todos. A baixa registra a operação, a forma e a referência e confirma a inscrição. O recibo pode ser impresso e enviado por WhatsApp ou e-mail. |
| **Termos** | Termo por aluno ou pela turma inteira, impresso, e registro da assinatura em papel. Um alerta lista os alunos inscritos fora do prazo que ainda não têm termo. |
| **Cotas** | Cota por turma e por pessoa: cada pessoa do par tem a própria. São 10 ingressos para o compromisso de 7, ao preço do evento. Os ingressos extras são entregues a pedido (1 a 30 por vez). A baixa é por código. A cada 10 ingressos pagos, um pop-up pede à equipe que decida o benefício: cortesia, mesa ou recusa com justificativa. Quem está sem termo assinado fica de fora, e a tela avisa. |
| **Ocorrências** | Alerta com 3 faltas, contato por WhatsApp ou e-mail e registro do contato. Também lista os alunos com ingressos sem baixa. |
| **Formatura** | Certificados da turma inteira: um por aluno e um por casal de padrinhos. Cada cartão mostra quantos certificados foram gerados e para quem. O modelo do certificado (arte, texto com campos como `{nome}` e `{curso}`, assinatura e nome) fica em Configurações, com prévia. |
| **Documentos** | Em `/admin/documentos`: ficha, recibo, termos e certificados prontos para imprimir ou salvar em PDF (A4). |
| **API e banco** | Postgres em produção ou PGlite em desenvolvimento, com migration SQL. Cada operação roda numa transação, e só as linhas alteradas são gravadas. As sessões ficam em cookies httpOnly. Há proteção contra outra origem (CSRF). Os hashes de senha nunca saem do servidor. Cada operação fica registrada na auditoria com o nome de quem a fez. O administrador inicial vem do `.env.local`, com senha temporária. |

O envio por WhatsApp ou e-mail abre o aplicativo do aparelho da equipe (`wa.me` ou `mailto:`) com a mensagem pronta e registra o envio no histórico da inscrição.

## 3. Como foi testado

Os testes rodaram no build de produção (`next build` e `next start`), no banco PGlite em `.data/pgdata`, criado com `DB_SEED_DEMO=true`.

### 3.1 API (`npm run test:api`): 14 de 14

A suíte foi executada três vezes: uma com o banco recém-criado e duas com o banco já usado. Ela passou nas três, então os testes não dependem de um banco vazio. Os dados são injetados pela própria API, e cada teste confere o estado gravado.

| Teste | O que verifica |
|---|---|
| Estado anônimo | Sem sessão, a resposta não traz dados pessoais. |
| Demonstração | Os atalhos de demonstração ficam desligados com banco. |
| Administrador | Entra com a senha do `.env.local`, é obrigado a trocá-la, e a política de senha é aplicada. |
| Turma | Validações, criação e regra do prazo de inscrição (até a 3ª aula). |
| Aluno | Validações, CPF único, criação do acesso com senha temporária segura. |
| Login do aluno | Entra pelo nome de usuário e só usa a conta depois de trocar a senha (403 `TROCA_SENHA` antes disso). |
| Inscrição | A avulsa confirma na hora. Com link, fica pendente até a baixa com a forma de pagamento. |
| Fora do prazo | Bloqueia, libera com a senha da equipe por uma única vez e marca a inscrição. |
| Termos | A assinatura em papel é registrada uma vez, e o alerta mostra quem se inscreveu fora do prazo. |
| Cotas | 10 ingressos para o compromisso de 7 ao preço do evento, extras, baixa, benefício aos 10 pagos e cortesia. |
| Ocorrências | 3 faltas geram um aviso, e o contato e a mensagem ficam registrados. |
| Formatura | 4 alunos e 2 casais de padrinhos geram 6 certificados, e o modelo é configurável. |
| Segurança | Sem sessão, aluno tentando usar o painel, outra origem e operação desconhecida são recusados. |
| Auditoria | Cada operação registra quem a fez. |

### 3.2 Regras e contrato de pagamento (`npm test`): 13 de 13

Esta suíte inclui os 4 testes que travam o fluxo de pagamento da loja, todos sem alteração, e 9 testes de regras no modo local.

Um deles esperava 7 ingressos por cota, que era a regra antiga. Ele foi atualizado para a regra pedida para este módulo: 10 ingressos para o compromisso de 7.

### 3.3 Telas (Playwright, Chromium)

**Rolagem lateral.** As 9 telas do módulo foram abertas em 1366 px e em 390 px (celular): Alunos, Inscrições, Termos, Cotas, Ocorrências, Formaturas, Financeiro, Modelo do certificado e Turmas. Nenhuma tem rolagem lateral (0 px).

**Fluxo completo pela interface, sem atalhos:**

1. Cadastrar o aluno com acesso: o aviso mostra o usuário e a senha temporária.
2. Criar a inscrição por link: aparece o painel de envio.
3. "Dar baixa" abre o modal no Financeiro.
4. A baixa confirma o pedido e cria a matrícula.

**Documentos:**

| Documento | Páginas |
|---|---|
| Ficha | 1 |
| Recibo | 1 |
| Termos da turma | 6 (uma por aluno) |
| Certificados da turma | 6 |

**Console.** Em algumas execuções aparecem de 0 a 9 avisos "Failed to fetch RSC payload". Eles vêm de pré-carregamentos de link interrompidos pelo próprio script, que troca de página por endereço sem esperar. Para confirmar, as 7 telas foram percorridas clicando nos links do menu, como faz uma pessoa: 0 erros.

### 3.4 Build e qualidade

`tsc --noEmit`, `next lint` e `next build` terminaram sem erros nem avisos.

Um build falhou uma vez ao baixar as fontes do Google (`next/font`). O build seguinte passou sem nenhuma mudança no código, o que indica uma falha de rede.

### 3.5 Dados gravados no banco

`npm run db:contagem`, depois das execuções acima:

| Tabela | Linhas |
|---|---|
| alunos | 22 |
| inscricoes | 18 |
| pedidos | 18 |
| ingressos | 99 |
| beneficios | 3 |
| certificados | 18 |
| termos | 1 |
| turmas | 8 |
| contas | 7 |
| sessoes | 15 |
| avisos | 93 |
| auditoria | 207 |

Os contatos e as mensagens enviadas ficam gravados dentro de cada inscrição. A tabela `contatos` guarda o formulário de contato do site, por isso está vazia. As liberações fora do prazo são apagadas quando usadas.

## 4. Revisão visual

Telas sem problemas:

- os modais de aluno, inscrição e baixa;
- Termos, Ocorrências e Formaturas;
- o modelo do certificado e os documentos;
- a versão para celular, em que as tabelas viram cartões e há uma barra inferior.

Os problemas encontrados estão na seção 5.

## 5. Defeitos encontrados na verificação e corrigidos

| # | Defeito | Correção |
|---|---|---|
| 1 | Na tabela de Alunos, os botões das ações quebravam em duas linhas e os e-mails quebravam no meio. | Os botões de WhatsApp e e-mail viraram ícones (com nome acessível), ficam numa linha só, e o e-mail é abreviado. |
| 2 | Os ingressos da cota usavam um preço padrão de R$ 40, enquanto a tela informava "R$ 30,00, definido no cadastro do evento". | A cota e os extras agora usam o preço do evento, e o teste confere isso. |
| 3 | Cotas e Termos abriam na primeira turma da lista, mesmo vazia, e o botão mostrava "Cotas geradas" sem nenhum aluno. | A tela abre na primeira turma que tem alunos, e o botão mostra "Gerar cotas". |
| 4 | O botão "Gerar cotas (N alunos)" contava também os alunos sem termo, que depois ficavam de fora. | O botão conta só quem pode receber a cota. A tela mostra "Aguardando termos" e informa quantos estão sem termo. |
| 5 | O teste de regras esperava 7 ingressos por cota (regra antiga). | O teste foi atualizado para a regra de 10 ingressos para o compromisso de 7. |

## 6. Limites conhecidos

1. **Pagamento.** Não há gateway no modo `server`. O link de pagamento leva a uma página que mostra o pedido reservado e as instruções, e a confirmação é a baixa feita pela equipe em Financeiro. Para uma integração (Asaas ou Stripe), falta a chamada ao gateway e o webhook que faz a baixa automática.
2. **Envio por WhatsApp e e-mail.** O painel registra cada envio, mas quem envia de fato é o aparelho da equipe, pelo `wa.me` ou pelo aplicativo de e-mail. Não há envio automático pelo servidor (API do WhatsApp Business ou SMTP).
3. **Banco Neon com Prisma.** As migrations rodam com `npm run db:migrate` no deploy (conexão `DIRECT_URL`); o app usa a conexão do pooler em `DATABASE_URL`.
4. **Troca de senha do aluno.** A troca obrigatória aparece nas telas de Minha Conta. A página `/aulas/[curso]` não mostra o formulário de troca, mas o servidor recusa o uso da conta com 403 enquanto a senha temporária não for trocada.
5. **Escopo dos testes de tela.** Os testes de tela rodaram só no Chromium, nas larguras de 1366 px e 390 px. Safari e Firefox não foram testados.
6. **Teste da API.** O teste da API troca a senha temporária do administrador do `.env.local`. Rode-o num banco descartável, nunca no banco de produção.

## 7. Como reproduzir

```bash
cp .env.example .env.local         # ajuste ADMIN_EMAIL e ADMIN_PASSWORD; para testes, use DB_SEED_DEMO=true
npm run db:migrate
npm run build && npx next start -p 3147
npm run test:api                   # em outro terminal, com o servidor rodando
npm test && npm run typecheck && npm run lint
npm run db:contagem                # com o servidor parado (o PGlite aceita um processo por vez)
```

A especificação das rotas `/api/painel/estado` e `/api/painel/comandos/{nome}`, com as operações do módulo, está em `public/docs/openapi.yaml` (Swagger em `/docs/index.html`).
