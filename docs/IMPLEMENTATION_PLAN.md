# Plano de implementação

| Prioridade | Escopo | Situação |
|---|---|---|
| 1 Diagnóstico | Repositório, git, dados, causa do dashboard | Concluído (CHANGELOG) |
| 2 Fundação | Vínculos pedido/matrícula, reconciliação, regras centralizadas, autorização por turma | Concluído no modo local |
| 3 Minha Conta | Dashboard por aquisições, primeira/próxima aula, ficha, QR, caminhada, termo | Concluído no modo local; modo API básico |
| 4 Presencial | Calendário, cancelamento, chamada por câmera, faltas, termo com evidências | Concluído no modo local |
| 5 Ingressos/financeiro | Lotes, entrega pelo professor, baixa manual, quitação integral, baixa automática | Concluído no modo local; Asaas pendente |
| 6 Automações | Modelos editáveis, agenda, checagem no envio, histórico | Concluído no modo local; WhatsApp pendente |
| 7 Encerramento | Coquetel, prazo final, formatura, certificado | Concluído no modo local (datas a validar) |
| 8 Homologação | Testes, lint, tipos, build, docs | Concluído |

## Próximos passos (ordem sugerida)

1. **Backend** (`backend_coracaogaucho`): reproduzir `journey.ts`/`workflow.ts` no servidor com Prisma ([DATABASE_SCHEMA](DATABASE_SCHEMA.md)), transações e unicidades; expor endpoints de jornada (ver CONTRATO_BACKEND § Jornada presencial).
2. **Asaas**: cobrança do checkout e da quitação; webhook idempotente; sandbox primeiro.
3. **Frontend modo API**: ligar `EnrollmentDetail` e `AccountDashboard` aos novos endpoints (hoje `inscricoes/[id]` dá 404 no modo API).
4. **WhatsApp**: provedor oficial, templates aprovados, scheduler.
5. **Painel de produção**: portar Entrega, Acertos, Chamada com câmera para `painel_adm_gdcoracaogaucho` ou adotar o `/admin` deste repo com sessão real.
6. Validações do cliente ([DECISIONS](DECISIONS.md) § Pendentes).
