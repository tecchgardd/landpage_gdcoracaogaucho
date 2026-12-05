# Auditoria inicial da plataforma

Atualizado em 03/12/2026.

## Diagnóstico

Este repositório é o frontend da plataforma Coração Gaúcho. Ele usa Next.js 14 com App Router, React 18, TypeScript e Tailwind CSS. O backend, o banco de dados, a autenticação de produção e o gateway de pagamentos ficam em um repositório separado e são acessados pelo BFF em `src/app/api`.

O modo padrão de desenvolvimento é local. Ele utiliza `localStorage` na chave `cg-fluxos-funcionais-v1`, permite testar a jornada comercial e acadêmica no navegador e mantém o usuário de demonstração `admin/admin`. Esse estado não deve ser tratado como persistência de produção.

## Funcionalidades existentes

- Landing institucional com catálogo de turmas, bailes, álbuns, WhatsApp e navegação para Loja e Minha Conta.
- Loja com ingressos, turmas presenciais, cursos online e produtos de demonstração.
- Carrinho persistente no backend quando `NEXT_PUBLIC_DATA_MODE=api` e adaptado para `localStorage` no modo local.
- Checkout com revalidação de preço e disponibilidade, idempotência, retorno de pagamento e estados de erro.
- Fluxo local de inscrição de vários participantes em uma turma presencial.
- Matrículas, frequência, termos, cotas, formatura, certificados e check-in disponíveis no modo local.
- Minha Conta com pedidos, ingressos, QR Code, matrículas e cursos online. Os dispositivos são gerenciados dentro da sala de cursos.
- Causa corrigida no dashboard local: o acesso de demonstração `acesso-demo` não possuía `accountId`, então a consulta por conta o filtrava. A semente e os estados já existentes agora são migrados para vincular esse acesso à conta de demonstração.
- Menu e visão geral da Minha Conta são cumulativos: pedidos e dados ficam disponíveis para toda conta; ingressos, cursos online e inscrições aparecem conforme os direitos retornados pelos serviços autenticados.
- Painel administrativo de demonstração com catálogo, financeiro, frequência, alunos, solicitações, termos, automações e auditoria.
- Modais com flyer, descrição, programação, disponibilidade e instruções de acesso.
- Metadados, favicon, sitemap, robots e modo de manutenção por ambiente.

## Limitações atuais

- Não há Prisma, migrations ou banco neste repositório. A modelagem real precisa ser implementada no backend.
- O contrato de produção ainda usa o gateway configurado no backend. Asaas, emissão fiscal e webhooks reais dependem da alteração do backend.
- Cursos online, produtos físicos, documentos e comunicações reais usam o contrato existente ou dados locais de demonstração.
- O carrinho local agora transporta nome e CPF dos portadores de ingressos. O BFF e o backend de produção ainda precisam aceitar e persistir esses campos.
- Os dados de portadores são exigidos no fluxo local antes do registro do pagamento. Comprador e portador continuam sendo entidades diferentes.
- O dashboard remoto usa os endpoints autenticados atuais para pedidos, ingressos, cursos e matrículas. Frequência detalhada, termo, cota e formatura dependem da ampliação do contrato do backend para uma consulta de matrícula completa.

## Regras confirmadas

- Uma conta pode comprar ingressos para si ou para terceiros.
- Cada ingresso possui um portador próprio, com nome completo e CPF no fluxo local.
- A quantidade de ingressos não representa a quantidade de compradores.
- A emissão do ingresso e a liberação de direitos dependem da confirmação do pagamento.
- Turmas presenciais permitem vários participantes no mesmo pedido, com matrícula individual.
- O catálogo público é indicativo. Preço, estoque e vagas devem ser revalidados no checkout.
- A interface não substitui autorização no backend.
- O modo local serve para homologar fluxos e não representa uma integração financeira real.

## Pendências por dependência

| Área | Situação | Dependência |
| --- | --- | --- |
| Portador no carrinho local | Implementado | Nenhuma |
| Portador no carrinho de produção | Contrato preparado no frontend | Backend precisa aceitar `holders` |
| Asaas | Pendente | Backend, credenciais sandbox e webhook |
| Nota fiscal | Pendente | Configuração fiscal e emissor autorizado |
| Upload de vídeo | Pendente | Provedor de streaming e URLs assinadas |
| Convite de participante sem conta | Simulado localmente | Identidade e envio real |
| WhatsApp e e-mail | Mensagens locais | Provedor e templates aprovados |
| Prisma e migrations | Fora deste repositório | Repositório backend |

## Próximas etapas

1. Fechar o contrato de carrinho e ingresso no backend, incluindo portador e CPF.
2. Modelar produtos, lotes, cursos online, acessos e documentos no backend.
3. Migrar checkout e webhooks para Asaas em sandbox.
4. Sincronizar catálogo e painel administrativo com as entidades persistidas.
5. Homologar Minha Conta, frequência, termos, cotas, acertos e formatura contra o banco real.
6. Executar testes de segurança, concorrência, acessibilidade, responsividade e pagamento antes da produção.
