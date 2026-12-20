# Time de agentes de IA para entrega de projetos

Time de 9 agentes para o Claude Code.

## Instalar
Copie esta pasta para a raiz do seu projeto (ou junte `.claude/`, `CLAUDE.md`, `TASKS.md` ao repositório existente). Para uso em todos os projetos, copie `.claude/agents/` para `~/.claude/agents/`.

## Usar
```bash
cd seu-projeto
git init            # se ainda não for um repositório
claude --agent gerente-projetos
```
Depois, na conversa:
```
/entrega App de agendamento para clínicas, com painel web e app mobile
```

## Central de agentes (interface gráfica ao vivo)
Escritório animado com chat, quadro de tarefas e aprovações, ligado ao Claude Code de verdade.

```bash
cd seu-projeto            # onde está a pasta .claude
node ui/server.js         # precisa de Node 18+ e do Claude Code instalado e logado
```
Abre em http://localhost:3377. Descreva o projeto no chat; o gerente delega aos subagentes e você aprova os 3 portões na tela. Use `@backend`, `@web-designer` etc. para falar direto com um agente.

- Só escuta em `localhost`, exige um token gerado a cada execução e recusa requisições de outros sites.
- Por padrão roda o Claude Code com `--permission-mode acceptEdits` (edita arquivos sem perguntar). Para liberar outros comandos, defina `CLAUDE_ARGS`, por exemplo `CLAUDE_ARGS="--permission-mode acceptEdits --allowedTools Bash(git:*) Bash(npm:*)"`.
- Variáveis: `PORT` (3377), `CLAUDE_BIN` (claude), `NO_OPEN=1` (não abrir o navegador).
- Os agentes trabalham na pasta do projeto: use um repositório Git e revise o que foi feito antes do merge.

## Time
| Agente | Papel |
|---|---|
| gerente-projetos | Orquestra, delega, controla tarefas e portões de aprovação |
| product-manager | PRD, histórias, critérios de aceite |
| analista-dpo | Documentação, fluxos, requisitos e LGPD |
| tech-lead | Arquitetura, contrato de API, code review |
| web-designer | UX/UI, wireframes, protótipo, QA visual |
| design-system | Tokens, componentes, guidelines, acessibilidade |
| backend | Node/TS/JS, Python, Rust |
| dados | MySQL, MariaDB, PostgreSQL, NoSQL |
| frontend | HTML/CSS/Tailwind/Sass, React, React Native, Next.js |

## Notas
- Só a sessão principal delega. Por isso o gerente roda como `--agent`; os demais são subagentes e não chamam uns aos outros.
- Você aprova em 3 pontos: PRD, plano técnico e merge/deploy.
- Ajuste `model:` de cada agente (opus/sonnet/haiku) para equilibrar custo e qualidade.
- O papel DPO aqui cobre privacidade/LGPD; não substitui um jurídico.
