# Regras do time (valem para todos os agentes)

- Idioma: português do Brasil nos documentos e commits; código e nomes técnicos em inglês.
- Fonte da verdade: `docs/` (prd, requisitos, fluxos, arquitetura, api, dados, privacidade) e `TASKS.md`.
- Git: uma branch por tarefa (`feat/<agente>-<tarefa>`); nunca commitar direto na `main`; sem merge/deploy sem aprovação humana.
- Qualidade: nada é "pronto" sem testes passando e revisão do `tech-lead`.
- Segurança: sem segredos no repositório; `.env.example` documentado; validação de entrada sempre.
- Privacidade (LGPD): dados pessoais só conforme `docs/privacidade.md`.
- Ao terminar, todo agente devolve: o que fez, arquivos alterados, como testar e pendências.
