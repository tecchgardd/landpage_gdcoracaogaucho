# Termo de compromisso: regras de negócio

Este documento descreve as regras de formalização do Termo de Compromisso, a liberação das cotas e as permissões. O fluxo passo a passo está em [commitment-term-acceptance-flow.md](commitment-term-acceptance-flow.md) e a segurança em [commitment-term-security.md](commitment-term-security.md).

A redação jurídica definitiva dos textos (termo, declarações e mensagens) e as regras de retenção precisam da homologação do responsável pelo Coração Gaúcho.

## Modalidades de formalização

| Modalidade | Como acontece | Identidade | Registro (`Acceptance`) |
|---|---|---|---|
| Assinatura manual | Minha Conta ou na aula, no aparelho da equipe. Desenho com mouse, touchpad, dedo ou caneta | Sessão do titular (CPF da conta = CPF da inscrição) ou equipe presente | `method: ASSINATURA`, imagem da assinatura e PDF |
| Aceite eletrônico pela plataforma | Minha Conta, com as duas declarações, sem desenhar | Sessão autenticada do titular, conferida no servidor | `method: ACEITE`, `identity: SESSAO` |
| Aceite eletrônico remoto | Link individual por WhatsApp, e-mail, link copiado ou "Coletar aceite presencial" | Código de 6 dígitos enviado ao telefone ou e-mail do cadastro | `method: ACEITE`, `identity: OTP_WHATSAPP` ou `OTP_EMAIL` |
| Termo físico | A equipe anexa o papel assinado e quem tem a permissão Termos valida | Conferência do documento | `method: FISICO`, `identity: DOCUMENTO`, hash do arquivo original |

Os registros antigos não têm `method`. Nesses, `channel: PAPEL` conta como físico e os demais como assinatura.

Enviar ou abrir o link não é aceite. Pedir o código também não. Anexar o termo físico não libera nada antes da validação.

## Estados

O estado do termo é calculado na hora por `termState` (`local/termNotices.ts`). Não é uma coluna, então não há como ficar desatualizado.

| Estado (código) | Equivalente na especificação | Quando |
|---|---|---|
| `PENDENTE` | PENDING | Nenhuma formalização da versão vigente |
| `ASSINADO` | SIGNED | Assinatura manual da versão vigente |
| `ACEITO` | ACCEPTED | Aceite eletrônico da versão vigente |
| `FISICO_PENDENTE` | PHYSICAL_PENDING | Termo físico da versão vigente aguardando validação |
| `FISICO_VALIDADO` | PHYSICAL_VALIDATED | Termo físico validado |
| `RECUSADO` | REJECTED | Recusa expressa da versão vigente, pelo link ou pela Minha Conta |

A solicitação de aceite tem um estado próprio (`TermRequest.status`). Ele não se mistura ao estado do termo nem ao da mensagem.

| Estado | Equivalente | Quando |
|---|---|---|
| `CRIADA` | CREATED | Link gerado |
| `ENVIADA` | SENT | Provedor aceitou a mensagem, ou a equipe registrou o envio manual |
| `VISUALIZADA` | VIEWED | A página do link foi aberta |
| `CONCLUIDA` | COMPLETED | Aceite (`outcome: ACEITO`) ou recusa (`outcome: RECUSADO`) |
| `EXPIRADA` | EXPIRED | Passou das 72 h (calculado na hora) |
| `REVOGADA` | REVOKED | Pela equipe, por uma nova solicitação ou porque o termo foi formalizado por outro caminho |
| `FALHOU` | FAILED | O envio falhou. O link continua válido para envio manual |

Uma falha de envio ou a expiração do link não altera um termo já formalizado.

## Cotas de ingressos

A regra continua centralizada em `quotaReady` e `reconcileQuotas` (`local/workflow.ts`). As condições são:

- inscrição ativa;
- a aula da cota (`rules.quotaLesson`, hoje a 4ª) encerrada;
- ~~termo formalizado na versão vigente~~: desde 14/12/2026 o termo não segura a entrega em nenhuma turma (continua como pendência e lembretes);
- presença mínima;
- vagas no evento da turma.

A quantidade vem da turma: `rules.quotaSize` (compromisso de 7) e `details.initialTickets` (ingressos entregues, padrão 10). Nada é fixo no código.

- Formalizou antes da 4ª aula: o aceite fica registrado e a cota aguarda (`AGUARDANDO_AULA`).
- Formalizou depois da 4ª aula: toda formalização chama `reconcileQuotas`, que entrega na hora.
- `quotaIssued` impede a cota duplicada. A emissão passa por `emitTickets`, que preserva a numeração.
- Pendente, link enviado ou visto, código enviado, recusa e físico aguardando validação não liberam a cota.

`quotaSituation` resume a situação para o painel: `ENTREGUE`, `LIBERADA`, `BLOQUEADA` (pelo termo), `AGUARDANDO_AULA` ou `SEM_COTA`.

## Permissões (conferidas no servidor)

| Perfil | Pode |
|---|---|
| Aluno (titular da inscrição) | Ver o próprio termo, assinar, aceitar eletronicamente, recusar (`termos/recusar`) e baixar o próprio documento |
| Quem tem o link | Ler o termo da solicitação, pedir o código, aceitar com o código ou recusar. Nada além da própria solicitação |
| Professor (Frequência) | Enviar e reenviar solicitações, coletar assinatura ou aceite presencial e anexar o termo físico. Vê o status e o CPF mascarado |
| Equipe com Termos (administração) | Tudo acima, mais validar ou recusar o termo físico, abrir o arquivo original, baixar documentos, revogar solicitações, consultar o histórico, publicar versões e exportar |
| Demais perfis | Sem acesso aos documentos pessoais. O painel mostra só o que a seção permite |

Ninguém da equipe aceita pelo aluno. Não existe comando que marque o termo como aceito sem evidência:

- na coleta presencial, o próprio aluno marca as declarações e digita o código recebido no contato dele;
- o termo físico exige o arquivo e a validação.

O botão "Assinou no papel" saiu do painel. O comando antigo `termos/assinatura-papel` continua no servidor só para compatibilidade dos testes de API. Bloqueá-lo depois de migrar esses testes é uma das pendências (ver abaixo).

## Versionamento

Publicar o texto (`termos/publicar`) cria uma versão nova e preserva as anteriores. Cada formalização guarda:

- a versão;
- o snapshot do conteúdo lido;
- o SHA-256 do conteúdo;
- o protocolo (`TC-XXXX-XXXX-XXXX`);
- no servidor, o PDF imutável e a linha em `termos_assinados` (única por inscrição e versão).

Uma versão nova não apaga os aceites antigos, que ficam no histórico. O que muda é que a cota passa a exigir a versão vigente, e isso já era assim. Os links abertos de uma versão anterior respondem `TERMO_ATUALIZADO`, e a equipe envia um novo.

## Lembretes

Ao encerrar a 1ª, a 2ª, a 3ª e a 4ª aula (`aulas/alterar`), quem está `PENDENTE` recebe o aviso `termo-lembrete-aula`. A chave do aviso é `termo-lembrete:<inscrição>:<versão>:<aula>`, um por aula, sem duplicar.

- A mensagem vai pelo WhatsApp e/ou e-mail do cadastro.
- A 3ª aula avisa que a entrega dos ingressos está próxima.
- A 4ª aula avisa do bloqueio da cota.
- Não envia para quem formalizou, recusou ou tem termo físico aguardando validação.
- Desliga por turma com `rules.termReminders = false`.

Depois de formalizar, o aviso `termo-confirmacao` sai uma vez por versão. A falha de qualquer mensagem não cancela a inscrição.

A primeira solicitação ao confirmar a inscrição continua sendo a boas-vindas e a ficha. O link de aceite parte da equipe ("Enviar por WhatsApp" ou em lote), porque o termo só abre depois da 1ª aula.
