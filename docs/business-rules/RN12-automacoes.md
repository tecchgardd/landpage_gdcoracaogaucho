# RN12 — Mensagens automáticas (automações)

Regras da aba **Mensagens automáticas** em Configurações › Gestão de mensagens (`/admin/configuracoes/mensagens`), como estão implementadas. Código em `src/app/_shared/services/local/automations.ts` (regras e comandos), `local/messaging.ts` (condições, variáveis, permissões) e `local/whatsappQueue.ts` (fila). Tela em `admin/_components/messages/AutomationsTab.tsx`. Testes em `tests/comunicacao.test.mjs` e `tests/whatsapp.test.mjs`.

## 1. Duas famílias na mesma lista

| Família | De onde vem | O que a equipe faz |
|---|---|---|
| **Padrão** | Avisos que o código já gerava (boas-vindas, inscrição reservada e confirmada, lembretes da 1ª aula, faltas, ingressos recebidos, prazo de acerto, baixa, benefícios, termo, bloqueio e reativação; lista em `builtinAutomations`) | Edita o texto (o mesmo editor de modelos, `MessageTemplatesPanel`), pausa ou retoma o envio externo (`automacoes/padrao`), vê as execuções |
| **Criadas** | A equipe escolhe evento, condições, turmas, momento, canais e texto | Cria (rascunho), ativa, pausa, duplica, arquiva, vê versões e execuções |

As regras de *quando* uma automação padrão sai continuam no código (são regras de negócio das TASKS 01 e 02). Pausar uma padrão segura só o envio externo; o aviso continua registrado.

## 2. Ciclo de vida de uma automação criada (RN12.01)

`RASCUNHO` → `ATIVA` ⇄ `PAUSADA` → `ARQUIVADA`.

- Nasce sempre em **rascunho** (`automacoes/salvar`). Rascunho não gera mensagem.
- **Ativar não envia nada para trás**: só eventos ocorridos depois de `activatedAt` geram mensagem. A varredura da agenda só cria a ocorrência mais recente que venceu depois da ativação e há menos de 48 h (`sweepAutomations`).
- **Pausar** segura os envios já agendados (ficam `AGENDADA`, sem cancelar). Retomar libera-os, se ainda estiverem na janela de 48 h.
- **Arquivar** pede confirmação e motivo e cancela o que estava pendente. Automação arquivada não é editada; duplique para criar outra.
- Os **modelos do calendário acadêmico** (`automacoes/modelos-academicos`) são criados como rascunho, para revisão antes de ativar. Nenhum é ativado sozinho.

## 3. Eventos (RN12.02)

Catálogo fechado em `commEvents` (`local/messaging.ts`). Cada evento só existe se há um ponto no backend que o emite.

| Tipo | Eventos | Quem emite |
|---|---|---|
| EVENTO (na própria operação) | `cliente.cadastrado`, `inscricao.reservada`, `inscricao.confirmada`, `inscricao.cancelada`, `aula.encerrada`, `curso.concluido`, `ingressos.recebidos`, `ingressos.nao_recebidos`, `baixa.aprovada`, `compromisso.concluido`, `beneficio.concedido`, `termo.assinado`, `excecao.concedida`, `inscricao.bloqueada`, `inscricao.desbloqueada`, `ocorrencia.aberta`, `pedido.confirmado`, `pedido.pronto` | `emitDomainEvent` dentro da mesma gravação (ver [eventos-de-dominio.md](../architecture/eventos-de-dominio.md)) |
| AGENDA (pelo relógio) | `aula.proxima`, `acerto.prazo_proximo`, `acerto.prazo_vencido`, `termo.pendente`, `evento.proximo` | `sweepAutomations`, a cada 10 min no servidor, só se houver automação ativa |

Eventos de aula aceitam "qualquer aula", uma aula específica (nº) ou "a aula da entrega dos ingressos".

## 4. Condições (RN12.03)

- Catálogo fechado em `conditionFields`: situação da inscrição e do aluno, pagamento, termo, recebimento dos ingressos, acerto do compromisso, saldo do compromisso, ingressos recebidos e acertados, faltas, faltas justificadas, presenças, presença na aula de referência, bloqueio, ocorrências, e-mail; para clientes, acesso, cadastro, perfil de aluno; para pedidos, situação, tipo, retirada e valor.
- Combinação **E** ou **OU**, até 12 itens. Cada campo aceita só os operadores do seu tipo; valores de opção são conferidos (`cleanConditions`).
- Não há campo livre, expressão, JavaScript ou SQL. Um campo de outro assunto (por exemplo, "acesso" numa automação de inscrição) é recusado.
- **Saldo obrigatório**: lembretes de acerto usam `acerto pendente` + `saldo_compromisso > 0` (compromisso mínimo, `dealSummary`), nunca "ingressos sem baixa".

## 5. Momento do envio

`IMEDIATO`, `DEPOIS` (minutos, horas ou dias, opcionalmente numa hora do dia) ou `ANTES` (nas agendas: antes da aula, do prazo, do baile). Repetição só nos eventos que a permitem (`termo.pendente`), com intervalo mínimo igual ao intervalo entre lembretes das configurações e no máximo 10 vezes.

## 6. Texto, variáveis e versões

- Variáveis por assunto (`variableGroups`); variável desconhecida ou de outro assunto é recusada (`checkTemplate`). O texto é preenchido só com dados oficiais do destinatário (`resolveVariables`).
- `{link_termo}` vira o marcador `[link individual de aceite]`. O link individual é criado **na hora do envio** (`automaticTermRequest`, token de 256 bits guardado só como SHA-256). O histórico e a central guardam o marcador, nunca o token.
- Mudar o texto cria uma **versão** nova (as 10 últimas ficam guardadas). A equipe escolhe se os envios ainda pendentes passam a usar a versão nova; os já enviados nunca mudam.
- Prévia com uma pessoa real escolhida pela equipe e envio de teste só para os **contatos de teste** cadastrados nas configurações técnicas.

## 7. Revalidação na hora do envio (RN12.04)

Toda mensagem é conferida de novo quando sai da fila (`automationOutcome`, `builtinHold`):

| Situação | Resultado |
|---|---|
| Automação pausada ou pausa geral das automações | Segura (continua `AGENDADA`) |
| Automação arquivada ou removida | Cancela |
| Aula reagendada, aberta, encerrada ou removida | Cancela (a nova data gera um novo lembrete) |
| Termo já formalizado (evento de termo) | Cancela |
| Condições não valem mais | Cancela, com o motivo no histórico |
| Variável sem valor | Cancela |
| Fora do horário autorizado | Segura até o horário |

## 8. Permissões

`automacao-criar` (criar, editar, duplicar, arquivar), `automacao-pausar` (ativar, pausar, retomar) e `modelos` (texto das padrão). Quem tem as turmas limitadas (`StaffUser.groupIds`) só cria automações dessas turmas. Toda alteração vai para a auditoria.
