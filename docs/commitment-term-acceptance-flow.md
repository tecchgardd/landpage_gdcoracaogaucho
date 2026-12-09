# Termo de compromisso: fluxos, APIs e homologação

As regras estão em [commitment-term-business-rules.md](commitment-term-business-rules.md) e a segurança em [commitment-term-security.md](commitment-term-security.md).

## Onde fica cada parte

| Parte | Arquivo |
|---|---|
| Regras (local e servidor) | `src/app/_shared/services/local/termAcceptance.ts`: solicitações, link, código, aceite, recusa, termo físico, painel |
| Estados, lembretes e confirmação | `src/app/_shared/services/local/termNotices.ts` |
| Assinatura e aceite pela conta | `src/app/_shared/services/local/termSigning.ts` (`mode: 'ACEITE'`) |
| Bloco "DOCUMENTO ACEITO ELETRONICAMENTE" | `services/documents/templates.ts` (`electronicBlock`) e `local/documents.ts` (`termSignatureOf`) |
| Envio (Z-API e Gmail) e limite por IP | `src/app/_shared/services/server/termDelivery.ts` |
| Rotas | `src/app/api/termos/solicitacoes`, `aceite`, `fisico`, `fisico/[id]`, `assinar` e `[codigo]` |
| Página pública | `src/app/(loja)/termo/aceite/[token]` (domínio da loja: `loja.gdcoracaogaucho.com.br/termo/aceite/<token>`) |
| Painel | `admin/_components/TermControlPanel.tsx` (indicadores, filtros, lote, ficha do aluno), na seção Curso › Termos |
| Área do aluno | `(portal)/_components/account/TermSigning.tsx` |
| Chamadas do navegador | `services/account/termAcceptanceClient.ts` |
| Testes | `tests/term-acceptance.test.mjs` (e `tests/term-signing.test.mjs`) |

## Aceite remoto (WhatsApp, e-mail, link)

1. Em Curso › Termos, a equipe localiza o aluno (filtros ou "Gerenciar") ou seleciona vários.
2. Escolhe WhatsApp, e-mail ou "Copiar link individual". No lote, o painel mostra um resumo de quem recebe e quem fica de fora, e pede confirmação.
3. `POST /api/termos/solicitacoes` cria a solicitação: token de 256 bits, gravado só como hash, válido por 72 h. O link anterior é revogado.
4. O servidor envia pela Z-API ou pelo Gmail (modelos `termo-solicitacao`, `termo-reenvio`, `termo-email-solicitacao`) e grava `ENVIADA` ou `FALHOU`. Se o canal não estiver configurado ou falhar, o link volta para a equipe enviar pelo wa.me ou pelo e-mail e registrar o envio.
5. O aluno abre o link (`action=abrir`) e a solicitação passa a `VISUALIZADA`. A página mostra nome, CPF mascarado, curso, turma, unidade, o final da inscrição e o termo integral da versão certa, com download em PDF.
6. O aluno marca as duas declarações, que começam desmarcadas, e toca em "Confirmar aceite eletrônico".
7. `action=codigo` envia o código de 6 dígitos ao contato do cadastro (modelo `termo-codigo`). O código vale 5 minutos e pode ser reenviado depois de 60 s, o que invalida o anterior.
8. O aluno digita o código e `action=confirmar` faz, em duas gravações:
   - confere as declarações, a versão, o hash do conteúdo e o código (no máximo 5 tentativas);
   - gera o PDF, tenta guardá-lo e registra o aceite, as evidências (`termos_assinados`: IP, navegador, declarações, hash do conteúdo e do PDF) e o protocolo.

   Na mesma gravação, o servidor encerra as outras solicitações, agenda a confirmação (`termo-confirmacao`) e reavalia a cota (`reconcileQuotas`).
9. Se o aluno não concordar, "Não concordo com o termo" pede confirmação explícita (`action=recusar`). O estado passa a `RECUSADO` e os lembretes param.

Todas as etapas ficam na auditoria (categoria Termos) e no histórico da ficha do aluno.

## Outras modalidades

**Aceite pela Minha Conta.** Em Inscrições › Termo: "Ler o termo", as duas declarações e "Confirmar aceite eletrônico" (`POST /api/termos/assinar` com `mode=ACEITE`). "Prefiro assinar com o dedo ou mouse" abre o quadro de assinatura de antes. "Não concordo" registra a recusa.

**Coleta presencial.** Há dois caminhos:

- "Abrir assinatura manual": o quadro no aparelho da equipe, como antes.
- "Coletar aceite presencial": cria uma solicitação `PRESENCIAL` e abre a página de aceite no aparelho. O aluno confirma e digita o código que chegou no celular dele.

**Termo físico.**

1. "Anexar termo físico" (`POST /api/termos/fisico`) recebe o arquivo, a data da assinatura e observações. O termo fica `FISICO_PENDENTE`.
2. Quem tem Termos abre o original (`GET /api/termos/fisico/<id>`) e escolhe "Validar termo físico" ou "Recusar" (com motivo), pelo comando `termos/validar-fisico`.
3. Validado, o aceite é registrado com o hash do arquivo.

O original nunca é alterado. O download devolve o próprio arquivo.

## APIs

O contrato completo está em `public/docs/openapi.yaml`.

| Rota | Quem | Faz |
|---|---|---|
| `POST /api/termos/solicitacoes` | Equipe (Termos ou Frequência) | Cria e envia as solicitações |
| `POST /api/termos/aceite` | Quem tem o link | `abrir`, `codigo`, `confirmar`, `recusar` |
| `POST /api/termos/assinar` | Titular logado (ou equipe na aula, assinatura) | Assinatura ou aceite eletrônico pela conta |
| `POST /api/termos/fisico` | Equipe | Anexa o termo físico |
| `GET /api/termos/fisico/<id>` | Equipe com Termos | Arquivo original |
| `GET /api/termos/<protocolo>` | Titular ou equipe com Termos | PDF formalizado (refeito igual se faltar no armazenamento) ou original do físico |

Comandos do painel (`/api/painel/comandos`):

- `termos/registrar-envio`, `termos/revogar-solicitacao` e `termos/validar-fisico`: equipe.
- `termos/recusar`: conta.

`termos/solicitar`, `termos/aceite-*` e `termos/anexar-fisico` ficam bloqueados ali, porque só valem pelas rotas acima.

## Modelo de dados

O projeto guarda cada registro como JSON nas tabelas do Prisma. O termo, as solicitações e as evidências ficam assim:

| Especificação | Onde ficou |
|---|---|
| CommitmentTerm | A inscrição (`inscricoes.dados`): `terms[]` (formalizações), `termRequests[]`, `physicalTerms[]`, `termRefusal` |
| CommitmentTermVersion | `termos` (versão, texto e data), sem mudança |
| TermAcceptanceRequest | `inscricoes.dados.termRequests[]`, com o hash do token, canal, destino mascarado, estado e datas |
| TermAcceptanceVerification | `termRequests[].code`, com o HMAC, canal, validade, tentativas, `verifiedAt` e `consumedAt` |
| TermAcceptanceEvidence | `termos_assinados` (único por inscrição e versão): IP, navegador, snapshot com `evidencia` (método, identidade, solicitação, declarações), SHA-256 do conteúdo e do PDF, status `ASSINADO` ou `ACEITO_ELETRONICAMENTE` |
| TermAuditLog | `auditoria` (categoria Termos) |

**Não há migration nova.** Os campos novos são opcionais dentro do JSON, e `termos_assinados` já tinha as colunas necessárias. No aceite eletrônico, `assinatura_chave` fica vazia. `pdf_chave` também fica vazia quando o armazenamento falhou.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `TERM_OTP_SECRET` (novo) | Segredo do HMAC dos códigos. Sem ele, vale `NEON_AUTH_COOKIE_SECRET` |
| `ZAPI_*`, `WHATSAPP_ENVIO` | Envio do link e do código pelo WhatsApp |
| `SMTP_USER`, `SMTP_APP_PASSWORD`, `EMAIL_ENVIO` | Envio do link e do código por e-mail |
| `AWS_*`, `STORAGE_*` | PDFs e termos físicos na área privada |
| `NEXT_PUBLIC_STORE_URL` | Domínio do link de aceite |

O schema `teste` e `WHATSAPP_ENVIO=false` / `EMAIL_ENVIO=false` nunca enviam mensagens reais.

## Testes

- `npm test` roda os testes do aceite em `tests/term-acceptance.test.mjs`, que cobrem:
  - link, token e hash;
  - código por HMAC, reenvio, expiração e tentativas;
  - link inválido, expirado, revogado e substituído;
  - versão alterada e confirmações simultâneas;
  - recusa e termo físico (anexo e validação);
  - PDF com o bloco eletrônico, determinístico;
  - cotas antes e depois da 4ª aula, sem duplicar;
  - lembretes e lote sem disparos desnecessários.
- `tests/term-signing.test.mjs` continua cobrindo a assinatura manual.
- O fluxo no navegador (Playwright, modo local) foi conferido em 320, 360, 390, 414, 719, 720, 768 e 1440 px, sem rolagem horizontal.

## Homologação (checklist)

- [ ] Aplicar `TERM_OTP_SECRET` na Vercel (Production e Preview).
- [ ] Conferir a Z-API conectada e o Gmail configurado (`/admin/atendimento` e Mensagens automáticas).
- [ ] Publicar o texto final do termo e das declarações, revisados pelo jurídico.
- [ ] Revisar os modelos `termo-*` em Configurações › Modelos de mensagem.
- [ ] Com um aluno de teste:
  - [ ] enviar por WhatsApp, abrir no celular, pedir o código, errar uma vez e aceitar;
  - [ ] baixar o PDF na Minha Conta e no painel.
- [ ] Repetir por e-mail e por "Copiar link".
- [ ] Coletar aceite presencial num aparelho da equipe, com o código chegando no celular do aluno.
- [ ] Anexar um termo físico, validar com outro usuário (Termos) e conferir o original.
- [ ] Recusar por um link e conferir o estado `Recusado` e o fim dos lembretes.
- [ ] Encerrar a 4ª aula de uma turma de teste e conferir as cotas: entregue para quem formalizou, bloqueada para quem não formalizou.
- [ ] Conferir que o link aberto num domínio errado é redirecionado para `loja.` e não aparece em buscadores (noindex).

## Configurações externas pendentes

- Z-API e Gmail já estão integrados. Sem eles, os links saem pelo envio manual e o código não sai (a página orienta a procurar a equipe).
- Os contatos do cadastro não têm verificação própria. O código vai para o telefone ou e-mail cadastrado, e trocar esse contato só é possível pela equipe ou pela Minha Conta, nunca pela página do link.
- Responsável legal (aluno menor de idade): o fluxo ainda não tem a etapa do responsável. Até lá, use o termo físico assinado pelo responsável.
