# Fila de mensagens

A fila é a própria tabela `avisos` no PostgreSQL. Não há fila em memória: reiniciar o servidor não perde nada.

## Ciclo

1. **Criação** (na gravação da operação): `AGENDADA`, com `whatsapp.status = PENDENTE` e `email.status = AGENDADA` quando o canal vale.
2. **Seleção** (`dueWhatsapp`): agendados vencidos há no máximo 48 h, sem `whatsapp.retryAt` no futuro; automáticos primeiro, disparos depois.
3. **Reserva** (`claimWhatsapp`, numa gravação):
   - revalida (RN12 §7, RN13 §4); `hold` segura, `cancel` cancela com o motivo no histórico;
   - confere horário autorizado e limite diário dos disparos;
   - libera o e-mail (`AGENDADA` → `PENDENTE`, com os documentos) e o aviso (`AGENDADA` → `REGISTRADA`, aparece na Minha Conta se tiver o canal Central);
   - marca o WhatsApp `ENVIANDO` e cria o link individual do termo, se o texto tiver o marcador.
4. **Envio** fora da transação (`server/whatsapp.ts`): texto e depois cada documento em PDF; 2,5 s entre mensagens.
5. **Resultado** (`settleWhatsapp`, nova gravação): `ENVIADA` (vira conversa encerrada na central, com a origem), nova tentativa com espera de 2ⁿ minutos (`retryAt`) até o máximo das configurações (padrão 3), `FALHOU` em erro permanente (número sem WhatsApp), ou volta para `PENDENTE` sem gastar tentativa se o aparelho está desconectado.
6. **Confirmações** (webhook `MESSAGES_UPDATE`): `deliveredAt`, `readAt` e o estado da mensagem na central, só para frente.

## Quando roda

- Depois de cada gravação (`withState` → `scheduleWhatsapp`) e a cada minuto (`src/instrumentation.ts`).
- Uma consulta leve (`hasDue`) evita carregar o estado quando não há nada vencido. Sem WhatsApp conectado, só os e-mails e as liberações contam.
- A varredura da agenda (`sweepAutomations`) roda a cada 10 min e só se houver automação ativa.
- `WHATSAPP_ENVIO=false` e o schema `teste` nunca enviam; `EMAIL_ENVIO=false` desliga os e-mails.

## Garantias

- Uma mensagem por chave (idempotência).
- Nada antigo em massa: fora da janela de 48 h, o aviso fica para o envio manual.
- Cancelado nunca sai; pausado espera.
- Sem simulação: "enviada" só com o aceite do WhatsApp, "entregue" e "lida" só com a confirmação do aparelho.
