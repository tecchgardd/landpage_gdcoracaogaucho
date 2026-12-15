# RN08 — Ocorrências, pendências e bloqueios

## Menu

O item próprio "Ocorrências" saiu do menu Curso.

- **Onde ficou:** tudo está na aba Ocorrências de Alunos.
- **Rota antiga:** `/admin/ocorrencias` redireciona para `/admin/alunos?aba=ocorrencias`.
- **Dados:** a tabela `ocorrencias` e os registros continuam como estavam, sem nenhuma exclusão.
- **Permissão:** os comandos `ocorrencias/*` agora pedem a permissão Alunos; Termos continua aceita para quem não tem Alunos.

## Classificação

Os níveis de `Pendency.level` aparecem com estes nomes:

| Nível | Nome na tela |
|---|---|
| INFORMATIVA | Informativa |
| RESTRITIVA | Restrição operacional |
| SUSPENSAO | Bloqueio |

"Atenção" e "Pendência" como classes separadas **não** foram criadas.

As pendências automáticas (`liveDerived`):

- são sincronizadas a cada gravação, sem duplicar;
- fecham sozinhas quando a regularização acontece;
- não são resolvidas por baixa manual: "Resolver" só aparece para as manuais.

## RN08.07 — Bloqueios

- **Fim do bloqueio por faltas seguidas:** `checkAbsences` não abre mais nada. O campo `consecutiveAbsenceLimit` saiu do cadastro da turma e ficou só para a leitura de dados antigos.
- **Bloqueio novo:** `INGRESSOS_NAO_RECEBIDOS`, de nível SUSPENSAO, derivado por `deliveryPending`. Ele aparece quando:
  - a aula da entrega foi **encerrada**;
  - a inscrição estava ativa e já existia nessa aula;
  - os ingressos não foram entregues, nem cancelados pela equipe;
  - não há certificado;
  - não há autorização `ENTREGA_PENDENTE`.
- **Presença e entrega são independentes:** estar presente sem receber também bloqueia, com a descrição "presente, sem a entrega".
- **Aviso:** ao encerrar a aula, sai um único WhatsApp `aluno-bloqueado`, com a chave `entrega:<aula>`, e o registro "Bloqueio por ingressos não recebidos" na auditoria.
- **O que o bloqueio alcança:** a inscrição, não o cliente. Ele fica fora do `suspended` (`scopedBlocks`), então presença, termo, pagamentos e regularização continuam liberados.
- **Liberação:** entregar com assinatura ou registrar `ENTREGA_PENDENTE`. Reativar não resolve esse bloqueio; a tela explica o motivo.
- **Motivos múltiplos:** `restrictionsOf` traz `blocked` (qualquer bloqueio), `suspended` (o que fecha a Área do Aluno) e `reasons`.

### Matriz

| Situação na aula da entrega encerrada | Resultado |
|---|---|
| Presente e recebeu (com assinatura) | regular |
| Presente, sem receber | bloqueio |
| Ausente, sem receber | bloqueio |
| Ausente, recebeu depois em outra aula | regular |
| Com autorização `ENTREGA_PENDENTE` | sem bloqueio |
| Aula da entrega ainda aberta ou agendada | sem bloqueio |
| Inscrito depois da aula da entrega | sem bloqueio |

### Bloqueios antigos por faltas

`legacyAbsenceBlocks` faz a prévia: aluno, turma, descrição e outros bloqueios que continuam. `pendencias/reavaliar-faltas` resolve **só os escolhidos**, com justificativa, sem desbloqueio em massa automático. Na tela, isso fica em Alunos › Bloqueados › "Reavaliar bloqueios por faltas".

## Comunicação

Ficaram do jeito que estavam:

- contato individual pelos botões WhatsApp/e-mail, com o texto do modelo;
- histórico em `contacts`.

Envio em lote com prévia, a partir das ocorrências, **não** foi implementado nesta entrega.
