# RN14 — Atendimento integrado (central de Mensagens)

A central continua em **Mensagens** (`/admin/atendimento`, `InboxApp.tsx`). Nada foi recriado; a TASK 03 completou a integração. Código em `src/app/_shared/services/local/inbox.ts`, `server/evolution.ts`, `api/painel/mensagens/**` e `api/webhooks/evolution`. Componentes novos em `admin/_components/messages/InboxExtras.tsx`.

## 1. Conexão do WhatsApp (RN14.01)

- O estado vem da Evolution API (`evolutionStatus`): aberta, conectando (QR pendente), fechada, instância inexistente, chave inválida, sem resposta. É conferido a cada 60 s na central e no cabeçalho da Gestão de mensagens, e atualizado pelo evento `CONNECTION_UPDATE` do webhook.
- **Nunca se simula conexão**: sem resposta da API, o estado é "sem resposta".
- Reconectar (QR) e configurar o webhook ficam nas configurações técnicas (permissão `integracoes`).
- Sem conexão, a fila espera sem gastar tentativas; os e-mails continuam saindo.

## 2. Mensagens e mídia

- Recebidas e enviadas pelo celular entram pelo webhook `MESSAGES_UPSERT` (idempotente pelo id da mensagem).
- Mídia recebida (foto, vídeo, áudio, documento, figurinha) fica registrada com o tipo e o nome; o arquivo é buscado sob demanda na Evolution (`/api/painel/mensagens/midia`, sem cache), não é copiado para o banco.
- Envio de arquivo (imagem, PDF, áudio, até 5 MB) e dos documentos oficiais do próprio aluno (ficha de inscrição e comprovante), sempre da inscrição daquele contato.
- Confirmações `MESSAGES_UPDATE` (entregue, lida, erro) só andam para frente; eventos fora de ordem não voltam o estado (`applyMessageStatus`). "Aceita pelo servidor" não conta como entregue.
- Cada mensagem mostra a origem: cliente, equipe (com o nome), celular da equipe, mensagem automática, automação (nome) ou disparo (nome).

## 3. Conversas (RN14.02)

- Estados `FILA` → `ATENDIMENTO` → `ENCERRADA`; resposta do cliente reabre na fila.
- **Assumir** conversa já assumida por outra pessoa é recusado (`409 JA_ASSUMIDO`).
- **Transferir** para outra fila ou para uma pessoa da equipe (permissão `transferir`).
- **Notas internas** nunca saem da central.
- Protocolos, conversas e mensagens existentes não são apagados.

## 4. Vínculo com o cliente (RN14.03)

- O contato é ligado ao cliente pelo WhatsApp normalizado.
- **Telefone compartilhado** (mesmo número em mais de um cadastro): a equipe escolhe qual cliente vincular; a escolha vai para a auditoria.
- Resumo acadêmico do contato (permissão `academico`): inscrições, turma, situação, presenças e faltas, termo, combinado de ingressos, bloqueios e ocorrências. Professores veem só as turmas deles.

## 5. Permissões

`ver`, `responder` (respostas, notas, arquivos), `assumir`, `transferir`, `academico`, `historico` (reenvio). Ver [permissões](../architecture/comunicacao.md#permissões).
