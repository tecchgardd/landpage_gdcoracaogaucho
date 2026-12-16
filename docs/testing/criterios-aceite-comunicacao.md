# Critérios de aceite — Comunicação (TASK 03)

Legenda: **A** = teste automatizado (`tests/comunicacao.test.mjs`, `tests/whatsapp.test.mjs`); **M** = conferência manual pendente de homologação com WhatsApp real e contatos de teste.

| # | Critério | Como |
|---|---|---|
| 1 | Condições só do catálogo; operador e valor conferidos; campo de outro assunto recusado | A |
| 2 | Variável desconhecida ou de outro assunto recusada; nenhuma expressão é avaliada | A |
| 3 | Automação nasce em rascunho; rascunho não gera mensagem | A |
| 4 | Ativar não envia para trás; evento seguinte gera uma mensagem só | A |
| 5 | Automação pausada segura sem cancelar; condição que deixou de valer cancela com motivo | A |
| 6 | Mensagem de automação só aparece na Minha Conta depois de liberada e se tiver o canal Central | A |
| 7 | Disparo em rascunho não cria envio; confirmação com lista diferente: `PREVIA_DESATUALIZADA` | A |
| 8 | Disparo pausado não sai; cancelado nunca sai | A |
| 9 | Motivo obrigatório; turma obrigatória para alunos; central só para alunos | A |
| 10 | Equipe com turmas limitadas: só alunos dessas turmas (403 no resto) | A |
| 11 | Assumir conversa de outra pessoa: `JA_ASSUMIDO` | A |
| 12 | Confirmações do WhatsApp só para frente | A |
| 13 | Webhook: status, conexão, mídia (documento com legenda, áudio), outra instância ignorada | A |
| 14 | Nova tentativa com espera (2ⁿ min) e limite de tentativas | A |
| 15 | Cabeçalho mostra o estado real da conexão; sem resposta não vira "conectado" | M |
| 16 | Configurar webhook e reconectar (QR) numa instância real | M |
| 17 | Envio de arquivo e documento oficial pela central; download de mídia recebida | M |
| 18 | Botão "Enviar mensagem" abre o disparo preenchido em Clientes, Turmas, Inscrições, Alunos, Ingressos e Termos | M |
| 19 | Perfil sem `campanha-criar` não vê o botão; sem `integracoes` não abre as configurações técnicas | M |
| 20 | Mobile (< 720 px): abas, formulário de disparo e histórico sem estouro horizontal | M |
