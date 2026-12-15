# Permissões do módulo de cursos

Cada comando tem nível e seções fixos em `server/access.ts`. A permissão de operação é conferida de novo na regra (`requireStaff`).

| Comando | Quem |
|---|---|
| `ingressos/entregar` | Alunos, Frequência ou Financeiro; professor só nas turmas dele (`StaffUser.groupIds`) |
| `ingressos/desvincular` | Financeiro |
| `excecoes/autorizar`, `excecoes/revogar` | Alunos **e** administração (perfil admin ou Configurações) |
| `pendencias/reavaliar-faltas` | Alunos |
| `ocorrencias/abrir`, `ocorrencias/resolver` | Alunos (ou Termos, para perfis antigos sem Alunos) |
| `inscricoes/cadastrar-equipe` com cortesia | Alunos; a cortesia fica registrada com o operador |
| `turmas/combinado-ingressos` | Financeiro |
| `cotas/entregar`, `cotas/gerar-turma`, `pendencias/entregar-ingressos` (removido) | **bloqueados** no servidor |

## Menu

A seção `ocorrencias` saiu de `adminSections` e a rota antiga redireciona para Alunos. Um perfil antigo com páginas escolhidas que tinha só "Ocorrências" precisa receber "Alunos" em Configurações › Perfis.
