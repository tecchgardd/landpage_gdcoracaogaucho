# Área administrativa

O painel de demonstração está em `/admin`. Use `admin` como usuário e senha para entrar com acesso a todos os módulos e abrir também a conta de demonstração da Área do Aluno. Para testar um perfil específico, abra **Credenciais de demonstração** e selecione o perfil. A sessão local da equipe expira em oito horas.

O painel de produção está no repositório `painel_adm_gdcoracaogaucho`, em Expo / React Native. Com `NEXT_PUBLIC_DATA_MODE=api`, o painel de demonstração fica indisponível.

## Estrutura para uma integração

| Local | Responsabilidade |
| --- | --- |
| `admin/layout.tsx` | Layout comum do painel em `/admin/**`, com navegação e composição da interface administrativa. |
| `admin/globals.css` | Estilos exclusivos do painel, importados pelo layout. |
| `admin/page.tsx` | Visão geral com acesso aos módulos disponíveis para a equipe. |
| `admin/eventos/` | Agenda, publicação de bailes e gestão dos ingressos. |
| `admin/cursos/` | Turmas presenciais, cursos online, módulos, aulas e acessos. |
| `admin/loja/` | Produtos, variantes, estoque e disponibilidade. |
| `admin/pedidos/` | Pedidos e acompanhamento de pagamentos. |
| `admin/_components/` | Componentes internos do painel. Peças exclusivas de um módulo ficam junto de suas rotas. |
| `admin/_services/` | Integração com os contratos administrativos do backend. |

`(admin)` organiza o código no App Router. O segmento interno `admin/` é o que formaria o prefixo `/admin`.

## Sessão e integração com o backend

Uma integração deve validar no servidor a sessão e as permissões da equipe. O backend deve autorizar cada operação administrativa, inclusive chamadas feitas por usuários com sessão ativa. As rotas públicas e de cliente seguem o contrato atual do BFF; os contratos administrativos pertencem ao backend e ao painel.

Veja os repositórios e a divisão de responsabilidades na [arquitetura do projeto](../../../docs/ARQUITETURA.md).
