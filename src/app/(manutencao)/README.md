# Manutenção

A página em `manutencao/page.tsx` usa a logo do Coração Gaúcho, com atalhos para voltar ao site e falar pelo WhatsApp.

- `/manutencao` exibe o aviso genérico.
- `/manutencao?area=loja` exibe o aviso da Loja.
- `/manutencao?area=aluno` exibe o aviso da Área do Aluno.

O middleware ativa os avisos por área em produção. Consulte as variáveis do deploy na [arquitetura do projeto](../../../docs/ARQUITETURA.md#publicação-com-áreas-em-manutenção).
