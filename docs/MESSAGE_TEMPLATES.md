# Modelos de mensagem

**Fonte única dos textos padrão**: `src/app/_shared/services/local/messages.ts` (não duplique os textos aqui). Os textos podem ser editados em `/admin/automacoes › Modelos de mensagem`; a edição vale para mensagens enviadas a partir dali.

## Tom

Carinho, acolhimento, tradição gaúcha, amizade, expectativa pela próxima aula e celebração. Mensagens financeiras são separadas das de celebração, sempre gentis e sem ameaça. A mensagem de faltas demonstra preocupação, nunca cobrança.

## Variáveis

| Variável | Conteúdo |
|---|---|
| `{{primeiro_nome}}` | primeiro nome do participante |
| `{{local}}`, `{{endereco}}` | local e cidade da turma; endereço completo |
| `{{data_inicio}}`, `{{horario}}` | data da 1ª aula; horário configurado da turma |
| `{{aula_entrega}}` | número da aula de entrega |
| `{{quantidade_pendentes}}`, `{{saldo_devedor}}` | ingressos pendentes e saldo atual |
| `{{quantidade_recebidos}}`, `{{valor_total}}` | ingressos entregues e valor atribuído |
| `{{prazo_final}}` | data da última aula |
| `{{faltas}}` | faltas registradas |
| `{{valor_solicitacao}}` | valor da solicitação de quitação |

## Catálogo

`boas-vindas`, `vespera-aula-1`, `dia-aula-1`, `pos-aula-1`, `aula-2`, `aula-3`, `termo-pendente`, `aula-4`, `entrega-confirmada`, `aula-5`, `aula-6`, `aula-7-financeiro`, `aula-8-financeiro`, `aula-9-prazo`, `vespera-aula-10-coquetel`, `aula-10-celebracao`, `aula-10-prazo`, `pos-coquetel`, `terceira-falta`, `quitacao-solicitada`, `quitacao-aprovada`, `quitacao-confirmada`, `vespera-formatura`, `dia-formatura`, `pedido-confirmado`.

Os modelos de boas-vindas, quarta aula, terceira falta, lembrete financeiro e convite do coquetel reproduzem literalmente os exemplos aprovados no documento de requisitos. Os demais foram redigidos no mesmo tom e **precisam de revisão da escola**. Para WhatsApp oficial, cada modelo precisará ser cadastrado e aprovado no provedor.
