# Plano de implementação

Este plano acompanha o prompt mestre e respeita a separação entre o frontend deste repositório e o backend de produção.

## Fase 1 · Fundamento e contrato

- Manter os quatro ambientes visíveis da plataforma: Landing Page, Loja Oficial, Minha Conta e Administrativo.
- Preservar os route groups atuais e remover duplicações apenas quando a rota equivalente estiver validada.
- Documentar regras, permissões, contratos e integrações.
- Fechar a representação de comprador, participante, beneficiário e portador.
- Garantir que o frontend não envie preço, subtotal ou total como fonte de verdade.

## Fase 2 · Loja e pagamentos

- Consolidar catálogo de produtos, cursos presenciais, cursos online, eventos e lotes.
- Persistir carrinho de visitante e mesclar o carrinho no login.
- Reservar vagas, estoque e lotes com expiração e operação atômica no backend.
- Enviar portadores de ingressos com nome e CPF no pedido.
- Integrar Asaas em sandbox, incluindo cobrança, webhook, idempotência, estorno e reconciliação.

## Fase 3 · Minha Conta

- Liberar menus pelos direitos de acesso e pelas condições das matrículas, mantendo pedidos e dados sempre disponíveis.
- Manter o gerenciamento de aparelhos restrito a contas com curso online ativo e acessá-lo pelo contexto de cursos.
- Exibir pedidos, ingressos individuais, QR Codes, matrículas, termos e documentos.
- Separar o acesso do comprador ao pedido do acesso do participante à própria matrícula.

## Fase 4 · Cursos online

- Implementar conteúdo, progresso, códigos de acesso, limite de aparelhos e sessões.
- Entregar playback assinado por sessão ativa.
- Adicionar gestão de módulos, aulas e materiais no administrativo.

## Fase 5 · Presencial e encerramento

- Consolidar calendário, presença, faltas, termos, cotas, acertos, coquetel, formatura e certificado.
- Processar avisos por fila e registrar histórico de comunicação.
- Validar ingresso individual na portaria e impedir reutilização.

## Fase 6 · Homologação

- Executar typecheck, lint, testes, build e testes de contrato.
- Testar concorrência de estoque, reservas expiradas, webhooks duplicados e pagamentos fora de ordem.
- Revisar acessibilidade, mobile, segurança, logs, privacidade, backups e recuperação.

## Critério de conclusão

Uma etapa só é considerada concluída quando a persistência, a autorização, os estados de erro e as regras de negócio estiverem validados. Uma tela que apenas apresenta o fluxo não encerra a etapa.
