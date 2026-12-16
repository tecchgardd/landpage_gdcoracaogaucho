# RN13 — Disparos manuais e histórico de envios

Regras das abas **Disparos manuais** e **Histórico de envios** em Configurações › Gestão de mensagens. Código em `src/app/_shared/services/local/campaigns.ts`; telas em `admin/_components/messages/CampaignsTab.tsx` e `HistoryTab.tsx`. Testes em `tests/comunicacao.test.mjs`.

## 1. Criação em 5 passos (RN13.01)

1. **Identificação**: nome, categoria, motivo (obrigatório) e descrição.
2. **Público**: alunos (por inscrição, escolhendo turmas ou todas), clientes ou pedidos; aula de referência quando a condição usa presença na aula; condições do mesmo catálogo das automações (RN12 §4).
3. **Mensagem**: canais (WhatsApp, e-mail, central do aluno), título e texto com variáveis, ou um modelo pronto.
4. **Revisão**: prévia com elegíveis, excluídos e o motivo de cada exclusão (removido pela equipe, turma fora da responsabilidade, sem contato válido, pediu para não receber, variável sem valor), duplicados (mesmo telefone) e a mensagem individual de cada pessoa. A equipe pode tirar pessoas da lista.
5. **Confirmação**: caixa de confirmação explícita com a quantidade; envio agora ou agendado.

O disparo fica em **rascunho** até a confirmação. Rascunho não cria envio nenhum.

## 2. Confirmação no servidor (RN13.02)

`campanhas/confirmar` recalcula o público no servidor. Se a quantidade for diferente da que a equipe viu na prévia, recusa com `409 PREVIA_DESATUALIZADA` e a equipe revisa de novo. Confirmado, cada destinatário vira um aviso (`avisos`, `source: CAMPANHA`) com a chave `camp:<disparo>:<destinatário>`, que impede duplicar.

## 3. Estados

`RASCUNHO` → `AGENDADA` / `AGUARDANDO` → `EM_ANDAMENTO` → `CONCLUIDA` ou `CONCLUIDA_FALHAS`; `PAUSADA` e `CANCELADA` a partir dos estados ativos; `ARQUIVADA` depois de concluído ou cancelado.

- **Pausar** segura o que ainda não saiu (nada é cancelado). Durante a pausa dá para tirar destinatários.
- **Retomar** libera o restante.
- **Cancelar** exige motivo; os envios pendentes são cancelados e nunca saem. O que já saiu não é desfeito.
- **Editar** depois de confirmado muda só o conteúdo e a programação; o público aprovado não recebe gente nova sem nova aprovação.
- **Duplicar** cria um rascunho novo.

## 4. Revalidação e limites (RN13.03)

- Com "revalidar antes de enviar" (padrão ligado), cada envio confere as condições na hora; quem deixou de se encaixar é cancelado com o motivo. Pessoas incluídas à mão pela equipe não são revalidadas pelas condições.
- Horário autorizado, limite diário de WhatsApps de disparo e pausa geral dos disparos (configurações técnicas) seguram os envios sem cancelar.
- Disparos ficam atrás das mensagens automáticas na fila.
- Sem técnicas de evasão de limites: o envio respeita o intervalo de 2,5 s entre mensagens e a janela de 48 h.

## 5. Restrições

- Motivo obrigatório; variável desconhecida ou de outro assunto é recusada.
- A central do aluno (Minha Conta) só vale para alunos (inscrições).
- Quem tem turmas limitadas (`StaffUser.groupIds`) só dispara para alunos dessas turmas: público de clientes ou pedidos e inclusões de fora das turmas são recusados com 403.
- Permissões: `campanha-criar` (rascunho), `campanha-aprovar` (confirmar, pausar, retomar), `campanha-cancelar` (cancelar, arquivar).
- Não há disparo retroativo em massa: nada é criado sem confirmação explícita.

## 6. Histórico de envios (RN13.08)

Lista única dos avisos (automáticos, automações e disparos), sem cópia: a fonte é a tabela `avisos`.

- Indicadores: na fila, enviados, entregues, lidos, falhas, cancelados.
- Filtros por origem, canal, situação, categoria, período e busca por nome ou telefone.
- Detalhe com a linha do tempo (`notice.history`: agendado, liberado, enviado, entregue, lido, falha, cancelado), a origem (automação ou disparo), o texto enviado e o erro.
- **Reprocessar** uma falha (`mensagens/reenviar-whatsapp`, `mensagens/reenviar-email`) exige a permissão `historico` e passa pela revalidação de novo.
- "Enviada" significa aceita pelo WhatsApp; "entregue" e "lida" só com a confirmação do aparelho (webhook `MESSAGES_UPDATE`).
