# Integração com a Evolution API (WhatsApp)

Código em `src/app/_shared/services/server/evolution.ts`, despacho em `server/whatsapp.ts`, webhook em `src/app/api/webhooks/evolution/route.ts`, diagnóstico em `src/app/api/painel/comunicacao/route.ts`. Credenciais só no servidor.

## Variáveis

| Variável | Uso |
|---|---|
| `EVOLUTION_API_URL` | endereço da Evolution (http/https) |
| `EVOLUTION_API_KEY` | chave global (cabeçalho `apikey`); nunca vai ao navegador |
| `EVOLUTION_INSTANCE` | nome da instância |
| `EVOLUTION_WEBHOOK_TOKEN` | token do webhook (`/api/webhooks/evolution?token=`), comparado em tempo constante |
| `WHATSAPP_ENVIO=false` | desliga só os envios automáticos |

## Endpoints usados (Evolution v2)

| Endpoint | Para quê |
|---|---|
| `GET /instance/connectionState/{instância}` | estado da conexão; reserva com `GET /instance/fetchInstances` |
| `GET /` | versão da API (diagnóstico) |
| `GET /webhook/find/{instância}` | webhook configurado (a URL é mostrada sem o token) |
| `POST /webhook/set/{instância}` | configura o webhook com `MESSAGES_UPSERT`, `MESSAGES_UPDATE`, `CONNECTION_UPDATE`, `base64: false` |
| `GET /instance/connect/{instância}` | QR code para reconectar |
| `POST /message/sendText/{instância}` | texto |
| `POST /message/sendMedia/{instância}` | imagem, vídeo, documento (PDF dos documentos oficiais) |
| `POST /message/sendWhatsAppAudio/{instância}` | áudio |
| `POST /chat/getBase64FromMediaMessage/{instância}` | baixar sob demanda a mídia recebida |

Tempo limite de 8 a 10 s em cada chamada. Sem resposta, o estado é "sem resposta" (nunca "conectado").

## Estados e motivos

`open` (conectado), `connecting` (QR pendente), `close` (desconectado), `unknown`. Motivos: `OK`, `QR_PENDENTE`, `DESCONECTADO`, `INSTANCIA_INEXISTENTE`, `CHAVE_INVALIDA`, `SEM_RESPOSTA`, `RESPOSTA_INVALIDA` (texto em `evolutionReasonText`).

## Webhook

- `MESSAGES_UPSERT`: mensagens recebidas e as enviadas pelo celular; grupos, status e reações ficam de fora; endereços `@lid` usam o `remoteJidAlt`. Idempotente pelo id da mensagem; o eco das mensagens enviadas pela plataforma é reconhecido e não duplica.
- `MESSAGES_UPDATE`: `DELIVERY_ACK` → entregue, `READ`/`PLAYED` → lida, `ERROR` → falha; `SERVER_ACK` e `PENDING` são ignorados.
- `CONNECTION_UPDATE`: guarda o último estado conhecido para o painel.
- Eventos de outra instância são ignorados. Token inválido: 401.

## Configurações técnicas (engrenagem da Gestão de mensagens)

Estado, número e nome do perfil, latência, versão, webhook (configurado, eventos, token correto), "Configurar webhook" (exige `EVOLUTION_WEBHOOK_TOKEN`), "Reconectar" (QR), teste de envio só para os contatos de teste. Tudo exige `integracoes` e vai para a auditoria.

## Homologação

Feita contra uma instância real com contatos de teste autorizados. Os testes automatizados (`tests/comunicacao.test.mjs`, `tests/whatsapp.test.mjs`) cobrem a leitura do webhook e a fila sem chamar a API.
