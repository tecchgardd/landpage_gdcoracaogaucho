# Arquitetura da comunicação

Um serviço central, uma base de mensagens, uma fila. Nada de serviço paralelo, segundo editor ou histórico duplicado.

## Peças

| Peça | Arquivo | Papel |
|---|---|---|
| Serviço central | `local/messaging.ts` | catálogos (eventos, condições, variáveis, categorias), `renderFor`, `matches`, `recipientOf`, `createCommNotice`, configurações, permissões, origem |
| Automações | `local/automations.ts` | automações padrão e criadas, `fireEvent`, `sweepAutomations`, revalidação (`automationOutcome`, `builtinHold`), configurações (`comunicacao/configurar`) |
| Disparos | `local/campaigns.ts` | público, prévia, confirmação, pausa, cancelamento, revalidação (`campaignOutcome`) |
| Eventos de domínio | `local/domainEvents.ts` | `emitDomainEvent` / `onDomainEvent`, sem dependências (evita ciclos) |
| Fila | `local/whatsappQueue.ts` | `dueWhatsapp`, `claimWhatsapp`, `settleWhatsapp` |
| Despacho | `server/whatsapp.ts` | a cada minuto e depois das gravações: reserva, envia fora da transação, grava o resultado; varredura da agenda a cada 10 min |
| E-mail | `server/email.ts` | Gmail SMTP, documentos em PDF |
| WhatsApp | `server/evolution.ts` | Evolution API v2 (estado, texto, mídia, webhook, QR) |
| Central | `local/inbox.ts`, `InboxApp.tsx` | conversas, protocolos, notas, transferência, vínculo |
| Modelos | `local/messages.ts`, `MessageTemplatesPanel.tsx` | o único editor de textos (reusado nas automações padrão) |

## Base única: a tabela `avisos`

Todo envio é um `Notice` (JSON em `avisos.dados`): automático do código, de automação (`source: 'AUTOMACAO'`, `automationId`, `version`) ou de disparo (`source: 'CAMPANHA'`, `campaignId`). Canais em sub-objetos (`whatsapp`, `email`); `central: false` quando não vai para a Minha Conta; `history` guarda a linha do tempo. O histórico de envios é uma leitura dessa tabela.

Automações, disparos e configurações ficam em `configuracoes` (chaves `automacoes`, `campanhas`, `comunicacao`), lidas e gravadas em `server/db/tables.ts`. **Sem migration.**

## O que o aluno enxerga

`server/db/scope.ts` e `noticeVisible` (`local/deadlines.ts`): o aluno só vê avisos com `central !== false` e, se vierem de automação ou disparo, só depois de liberados (`REGISTRADA`). `history`, `by`, automações, disparos e configurações não saem no estado do aluno.

## Permissões

`AccessProfile.messagePermissions` (Configurações › Perfis › "Operações de mensagens"). Sem lista, valem as padrão (`defaultMessagePermissions`): a página Mensagens dá `ver`, `responder`, `assumir`, `transferir`, `academico`, `historico`; Configurações e o perfil Administração dão todas.

| Permissão | Libera |
|---|---|
| `ver` | abrir a central e ler conversas e mídias |
| `responder` | responder, notas internas, arquivos e documentos |
| `assumir`, `transferir` | assumir; mudar fila ou responsável |
| `academico` | resumo acadêmico do contato |
| `campanha-criar` / `-aprovar` / `-cancelar` | rascunho; confirmar, pausar, retomar; cancelar, arquivar |
| `modelos` | editar textos |
| `automacao-criar` / `-pausar` | criar, editar, duplicar, arquivar; ativar, pausar |
| `integracoes` | diagnóstico, webhook, reconexão, testes de canal, configurações gerais |
| `historico` | histórico de envios e reprocessamento |

Todas são conferidas no servidor em cada comando (`requireMessage`/`needMessage`) e nas rotas (`api/painel/comunicacao`, `api/painel/mensagens/**`). `StaffUser.groupIds` limita automações, disparos e resumo acadêmico às turmas da pessoa.

## Credenciais

`EVOLUTION_*`, `SMTP_*`, `INSTAGRAM_*` só no servidor. O diagnóstico mostra a URL do webhook sem o token, o remetente de e-mail mascarado e nunca a chave.

## Telas

Configurações › **Gestão de mensagens** (`configuracoes/mensagens`, `MessagesManagement.tsx`): cabeçalho com a conexão do WhatsApp e as pendências e falhas, engrenagem das **Configurações técnicas** (`TechnicalSettings.tsx`) e as abas Mensagens automáticas, Disparos manuais e Histórico de envios. A central continua em Mensagens (`/admin/atendimento`). Nenhuma página ou item de menu novo.
