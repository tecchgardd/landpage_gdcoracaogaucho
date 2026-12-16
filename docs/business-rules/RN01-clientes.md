# RN01 — Cadastro centralizado de clientes

Regras do módulo Clientes do painel (`/admin/clientes`), como estão implementadas. Código em `src/app/_shared/services/local/clients.ts`, tela em `admin/_components/ClientsPanel.tsx` e formulário único em `admin/_components/ClientForm.tsx`. Testes em `tests/clientes.test.mjs`.

## 1. Conceito e perfis

O **cliente** é o cadastro da pessoa (`Account`, tabela `contas`, campo JSON `dados`). Ele é a base de quatro perfis independentes.

| Perfil | Onde fica | Como nasce |
|---|---|---|
| Cliente | `contas` | cadastro no painel, no site, no login social, na importação ou na inscrição |
| Comprador | `pedidos.accountId` | primeiro pedido feito pela conta |
| Aluno | `alunos` (`Student.clientId`) | "Cadastrar também como aluno", "Tornar aluno", importação de alunos ou inscrição |
| Usuário da plataforma | `neon_auth.user` + senha | convite aceito, cadastro no site com senha ou login social |

O cadastro do cliente, sozinho, **não gera** inscrição, cobrança, pedido, ingresso, termo, cota, crachá nem certificado. Esses itens continuam com as regras do módulo Curso e da Loja, que não mudaram.

## 2. Campos (RN01.01)

| Tipo | Campos |
|---|---|
| Obrigatórios | nome completo; CPF com dígito verificador válido; WhatsApp com DDD |
| Opcionais | data de nascimento; e-mail (obrigatório só para liberar acesso); gênero; endereço completo; observações |
| Automáticos | `id`, `createdAt`, `updatedAt`, `origin`, `createdBy`, `updatedBy`, situação |

As regras de validação são as mesmas no navegador e no servidor.

- **CPF**: guardado só com dígitos, com conferência do dígito verificador. CPFs de dígitos repetidos (`111.111.111-11`) são recusados.
- **WhatsApp**: normalizado com `normalizePhone`, que tira o `+55` e o `0` do DDD. Números de preenchimento, como `(48) 99999-9999` ou sequências, são recusados com a mensagem "Número de preenchimento".
- **Data de nascimento**: digitada em sequência (`15031995` vira `15/03/1995`), recusada se for inválida ou futura.
- **Máscaras**: CPF, telefone e CEP.

## 3. Acesso à plataforma (RN01.02)

O formulário traz a opção "Liberar acesso à plataforma", **desmarcada por padrão**.

**Ao marcar:**
- O e-mail passa a ser obrigatório e não pode repetir em outra conta nem na equipe.
- Depois de salvar, o painel envia um **convite por e-mail** (`POST /api/clientes/convite`, `action: enviar`).
  - O token tem 256 bits e é guardado só como SHA-256. Vale 72 h, e um convite novo revoga o anterior.
  - O link `/acesso/convite/<token>` abre uma página pública (noindex) onde a própria pessoa cria a senha.
  - **Nenhuma senha padrão é gerada, e nenhuma senha é exibida ou guardada em texto.**
- Se o e-mail falhar, o cadastro é mantido, o convite fica com o estado FALHOU, a resposta devolve o link para envio manual, e a equipe pode reenviar em Detalhes › Acesso à plataforma.
- **Pelas Inscrições** (Curso › Inscrições › Ações, `AccessInviteButton.tsx`): o botão "Enviar acesso à plataforma" cria o mesmo convite para o cliente vinculado ao aluno (pelo `clientId` do aluno ou pelo CPF), envia por e-mail e pede o link de volta (`share: true`), para a equipe repassar pelo WhatsApp ou copiar. O link só aparece na tela de quem enviou; o histórico de mensagens registra o envio pelo WhatsApp com "[link de acesso individual]" no lugar do link. Sem e-mail válido, o botão fica indisponível com o motivo.

**Situações do acesso** (`accessStatus`):

| Situação | Quando |
|---|---|
| Sem acesso | sem senha e sem convite |
| Convite pendente | convite dentro do prazo |
| Convite expirado | convite vencido, sem senha |
| Acesso ativo | senha criada, ou conta de login social |
| Acesso desativado | desativado pela equipe ou pelo arquivamento |

**Gestão do acesso** (permissão "Liberar acesso"):
- **Enviar ou reenviar convite.** Quando a conta já tem senha, o convite serve para redefinir a senha.
- **Desativar**, com motivo. O login passa a ser recusado e **todas as sessões abertas são revogadas** (`syncAuth` em `server/db/state.ts`).
- **Reativar.**

O painel mostra o último acesso (`access.lastLoginAt`, gravado no login).

**No site:** quem tenta se cadastrar com um CPF que já existe sem senha recebe a mensagem genérica `CADASTRO_SEM_ACESSO`, e o servidor manda o convite ao e-mail **do cadastro** (no máximo 1 a cada 10 minutos, com limite por IP). A tela nunca mostra dados do cadastro existente.

O caminho antigo do painel, que gravava usuário e senha pela equipe (`clientes/salvar` com `username`/`password`, e `clientes/redefinir-senha`), ficou só para compatibilidade com os testes de API e exige a permissão "Liberar acesso". A tela não o usa mais.

## 4. Perfil de aluno (RN01.03)

A opção "Cadastrar também como aluno" chama `ensureStudent`.

- **Idempotente**: reaproveita o aluno ligado ao cliente ou o aluno sem vínculo com o mesmo CPF. Nunca duplica.
- **Não cria** inscrição, pagamento, crachá, termo nem ingresso.
- **Recusado** para cliente arquivado ou com cadastro provisório pendente, porque o aluno precisa de CPF e WhatsApp.
- O perfil de aluno **não é removido** pelo módulo Clientes. Quem tem histórico acadêmico continua aluno.

## 5. Duplicidade (RN01.04)

| Dado | Regra |
|---|---|
| CPF | único. O formulário avisa enquanto se digita e oferece "Usar este cadastro" ou "Ver e editar"; o servidor recusa com 409. O banco ganha índice único em `contas.cpf` (migration `20261215120000_contas_cpf_unico`). Gravações concorrentes são serializadas pelo lock do estado (`withState`, advisory lock 7141). |
| WhatsApp | **só aviso**: pode ser da família ou do casal. Os cadastros continuam separados, sem mesclagem. |
| Nome | o formulário mostra os nomes parecidos (sem acento, em qualquer ordem). |
| E-mail | único entre as contas e a equipe. |

A mesma conferência vale no painel, nas inscrições (o "Novo aluno" usa o mesmo formulário), na importação (o CPF existente é reaproveitado sem alteração) e na loja (o cadastro do site recusa CPF repetido).

## 6. Cadastro provisório (RN01.05)

Serve para registros antigos ou importados sem CPF ou WhatsApp. Exige a permissão "Cadastro provisório" e um motivo com pelo menos 5 caracteres.

- **Nunca** se inventa CPF ou telefone: o campo fica em branco e entra em `provisional.fields`.
- O cliente aparece em "Cadastros incompletos" e no **Relatório de regularização**, que lista CPF ou WhatsApp ausentes, inválidos ou de preenchimento, CPFs de exemplo (`123.456.789-09`, …), CPF repetido e e-mail interno (`.invalid`).
- Ao completar os campos, a marcação sai e fica a auditoria "Cadastro regularizado".
- As boas-vindas por WhatsApp não são enviadas para número de preenchimento (`welcome.ts`).
- Nada é excluído nem juntado automaticamente.

## 7. Formulário único (RN01.06)

`ClientDialog` é usado em Clientes, Alunos, Inscrições ("Novo aluno", com o perfil de aluno já marcado) e na regularização. Pagamento, turma e forma de pagamento ficam na inscrição, fora do cadastro do cliente.

## 8. Rascunho (RN01.07)

O formulário guarda o rascunho 1,2 s depois de cada alteração. Ao reabrir, aparecem as opções "Continuar rascunho", "Descartar" ou "Limpar e começar um novo cadastro".

- O rascunho é separado por operador e por contexto (`cliente-novo`, `cliente:<id>`, `inscricao-novo` …).
- **Modo `server`**: arquivo privado no armazenamento (Cloudflare R2) (`/api/painel/rascunhos`), válido por 7 dias. Sem o armazenamento configurado, usa a `sessionStorage` da aba.
- **Demonstração**: `localStorage`.
- Senha, token e campos parecidos nunca são guardados. O rascunho não cria nada no banco.

## 9. Loja (RN01.08)

- A compra continua exigindo conta, como já era a regra do checkout. O cadastro pelo site cria o cliente com origem SITE.
- CPF já cadastrado sem acesso: a pessoa recebe o convite no e-mail do cadastro, em vez de abrir uma segunda conta.
- A loja não cria perfil de aluno. O acesso nasce da senha criada pela própria pessoa.
- Nenhuma consulta pública por CPF devolve dados pessoais.

## 10. Edição e sincronização (RN01.09)

- Nome, CPF, telefone, e-mail e nascimento atualizam o aluno ligado (`syncStudentFromClient`) e as inscrições abertas.
- Documentos assinados (termos, PDFs) e pedidos guardam os dados do momento e não mudam.
- **CPF**: a troca exige a permissão "Alterar CPF" e é auditada só com o número mascarado.
- **E-mail de quem tem acesso**: exige "Liberar acesso", é auditado mascarado e revoga o convite pendente.

## 11. Arquivamento (RN01.10)

O arquivamento é lógico (`archived: { at, by, reason }`). Nada é apagado e não há exclusão em cascata.

- **Impedem arquivar**: inscrição ativa, pedido pendente e ingresso de cota em aberto ou reservado.
- **Só avisam**: ingressos válidos e conta de acesso.
- **Ao arquivar**: o acesso é desativado (motivo "Cliente arquivado"), as sessões são revogadas e os avisos agendados são cancelados. O cadastro fica só para consulta, não pode ser editado e não pode ser usado em novas inscrições ou importações.
- **Reativar** devolve o cadastro e só reativa o acesso que tinha sido desativado pelo arquivamento.

## 12. Permissões

As permissões são conferidas no servidor (`requireClient`) antes de cada regra. Os perfis de acesso podem ter uma lista própria em `clientPermissions`, editada em Configurações › Perfis › "Operações de clientes".

| Permissão | Libera |
|---|---|
| Visualizar | lista e detalhes |
| Cadastrar | novo cliente (painel, inscrição, importação) |
| Editar | dados pessoais, contato e endereço |
| Cadastro provisório | cadastro sem CPF ou WhatsApp, com motivo |
| Liberar acesso | convite, desativar, reativar acesso, trocar o e-mail de quem tem acesso |
| Perfil de aluno | "Cadastrar também como aluno" e "Tornar aluno" |
| Alterar CPF | troca de CPF de cliente existente |
| Arquivar / Reativar | arquivamento lógico e volta |
| Exportar | CSV da lista (registrado na auditoria) |

Padrões quando o perfil não tem uma lista própria:
- O administrador tem todas.
- O perfil com o módulo Clientes tem todas.
- O perfil só com Alunos tem Visualizar, Cadastrar, Editar e Perfil de aluno.

A auditoria nunca grava CPF ou e-mail inteiros, nem senha ou token.

## 13. Relacionamentos

```text
contas (cliente) 1 ── 0..1 alunos (Student.clientId)
contas           1 ── 0..n pedidos (order.accountId) ── itens → ingressos / inscrições / produtos
alunos           1 ── 0..n inscrições (Enrollment.studentId) ── termos, cotas, presenças, crachá
contas           1 ── 0..1 neon_auth.user (mesmo id; só com senha ou login social)
```

## 14. Critérios de aceite

Cada critério é verificado em `tests/clientes.test.mjs` (15 testes) e na tela com Playwright, no computador e a 390 px.

1. Cadastro sem e-mail e sem endereço salva e não cria inscrição, cobrança, ingresso nem termo.
2. CPF inválido, WhatsApp de preenchimento e data inválida são recusados no navegador e no servidor.
3. Acesso marcado sem e-mail é recusado. Com e-mail, o convite cria a senha escolhida pela pessoa, sem senha padrão.
4. A falha no envio do convite mantém o cadastro e permite reenviar.
5. O perfil de aluno é idempotente e não gera itens financeiros nem acadêmicos.
6. CPF duplicado é recusado, WhatsApp compartilhado só gera aviso e e-mail de conta não se repete.
7. O cadastro provisório exige motivo, aparece nos indicadores e no relatório, e pode ser regularizado.
8. O rascunho volta depois de fechar o modal e some ao descartar ou salvar.
9. A inscrição e a importação reaproveitam o cliente pelo CPF.
10. A loja não cria uma segunda conta para um CPF existente.
11. Desativar o acesso revoga as sessões sem mexer nas inscrições, e reativar devolve o acesso.
12. Arquivar com pendência é recusado. Sem pendência, o histórico é preservado e a edição fica bloqueada até reativar.
13. Um perfil sem Clientes não opera, e um perfil só de Alunos não libera acesso nem arquiva.
14. A edição se reflete no aluno e nas inscrições, e a troca de CPF fica auditada sem o número inteiro.
15. No celular (< 720 px) não há rolagem horizontal, as listas viram cartões e o menu de ações abre acima da barra inferior.

## 15. Limites conhecidos

- **Paginação e filtros rodam no navegador**: o painel recebe o estado inteiro (`GET /api/painel/estado`). Mudar isso exige mudar a leitura do estado em todo o painel.
- **A permissão Visualizar ainda não recorta o estado enviado**: o recorte por sessão (`scope.ts`) é por papel. A tela e os comandos respeitam a permissão.
- **Login social × cliente existente**: um login social com o mesmo e-mail de um cliente criado pela equipe não é ligado automaticamente a esse cliente.
- **Migration do índice único de CPF**: antes de aplicá-la, rode a consulta de duplicados que está no próprio arquivo. Aplicar exige backup e aprovação.
