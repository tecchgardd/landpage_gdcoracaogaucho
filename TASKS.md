# TASKS

Status: `todo` | `doing` | `review` | `done` | `blocked`

| ID | Tarefa | Dono | Depende de | Status | Critério de pronto |
|----|--------|------|------------|--------|--------------------|
| T1 | PRD do projeto | product-manager | — | todo | `docs/prd.md` aprovado |
| T2 | Fluxos, requisitos e privacidade | analista-dpo | T1 | todo | `docs/fluxos.md`, `docs/requisitos.md`, `docs/privacidade.md` |
| T3 | Arquitetura, contrato de API e plano | tech-lead | T1 | todo | `docs/arquitetura.md`, `docs/api.md` |
| T3b | Direção visual e wireframes | web-designer | T1 | todo | `docs/design/` |
| T3c | Tokens e componentes | design-system | T3b | todo | `design-system/` com README |
| T4 | Modelagem e migrations | dados | T2, T3 | todo | schema + migrations rodando |
| T5 | API | backend | T3, T4 | todo | testes passando |
| T6 | Telas | frontend | T3, T3c | todo | build + testes passando |
| T7 | Revisão final, QA visual e documentação | tech-lead / web-designer / analista-dpo | T5, T6 | todo | aprovado + changelog |
