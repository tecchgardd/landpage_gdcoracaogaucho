# Contexto do projeto — Coração Gaúcho

Plataforma da escola e grupo de danças tradicionalistas gaúchas Coração Gaúcho (desenvolvimento Gardsoft). Centraliza apresentação institucional, loja (cursos online, cursos presenciais, ingressos de bailes), conta do cliente/aluno e administrativo da equipe.

## Princípio central

**Uma plataforma, uma conta por pessoa, uma loja, uma área logada e um administrativo.** Todo aluno é um usuário, mas nem todo usuário é aluno. Os direitos de acesso são cumulativos e nascem das aquisições confirmadas (ver [BUSINESS_RULES.md](BUSINESS_RULES.md)).

## Os quatro ambientes

| Ambiente | Rotas neste repositório | Observação |
|---|---|---|
| Landing page | `/`, `/sobre`, `/curso`, `/blog/**` | Grupo `(landinpage)/(site)` |
| Loja oficial | `/loja/**`, `/carrinho`, `/inscricao`, `/checkout/**`, `/pagamento/**` | Grupo `(loja)/(vendas)` |
| Minha Conta | `/minha-conta/**`, `/aulas/[curso]` | Grupo `(areadoaluno)/(portal)` — única área logada de clientes e alunos |
| Administrativo | `/admin/**` | Grupo `(admin)` — demonstração local; produção prevista no repositório `painel_adm_gdcoracaogaucho` |

## Repositórios

- **Este repositório** (`landpage_gdcoracaogaucho`): somente frontend Next.js 14 + BFF. Não há banco, Prisma, Asaas nem WhatsApp aqui.
- **Backend** (`backend_coracaogaucho`, Express + Prisma + PostgreSQL + better-auth): banco, autenticação, gateway e webhooks. **Não está disponível neste workspace.**
- **Painel de produção** (`painel_adm_gdcoracaogaucho`, Expo).

Por isso, as regras de negócio novas foram implementadas e testadas no **modo local** (`NEXT_PUBLIC_DATA_MODE=local`, padrão), que reproduz o backend no navegador (`src/app/_shared/services/local/`). Esse modo é a **especificação executável** que o backend precisa reproduzir no servidor. Ver [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) e [CONTRATO_BACKEND.md](CONTRATO_BACKEND.md).

## Jornada do curso presencial (10 aulas)

| Etapa | Acontecimento |
|---|---|
| Inscrição | Confirmação do pagamento → matrícula individual, número, ficha e QR Code, boas-vindas |
| Aula 1 | Recepção; ao encerrar, o termo é disponibilizado (configurável) |
| Aulas 2–3 | Frequência; preparação para a entrega |
| Aula 4 | Entrega física dos ingressos (exige termo assinado) |
| Aulas 5–6 | Comercialização; preparativos da formatura |
| Aulas 7–9 | Lembretes de acerto (só com saldo em aberto) e aviso de prazo |
| Aula 10 | Última aula, prazo final de acerto e coquetel de encerramento |
| Formatura | Baile de formatura (evento vinculado à turma) e certificado quando autorizado |

Frequência, termo, comunicação e acertos correm em paralelo; o calendário nunca é bloqueado por pendência individual.

## Documentos

[BUSINESS_RULES](BUSINESS_RULES.md) · [USER_FLOWS](USER_FLOWS.md) · [ARQUITETURA](ARQUITETURA.md) · [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [IMPLEMENTATION_STATUS](IMPLEMENTATION_STATUS.md) · [AUTOMATIONS](AUTOMATIONS.md) · [MESSAGE_TEMPLATES](MESSAGE_TEMPLATES.md) · [DATABASE_SCHEMA](DATABASE_SCHEMA.md) · [SECURITY](SECURITY.md) · [TEST_PLAN](TEST_PLAN.md) · [DECISIONS](DECISIONS.md) · [CHANGELOG](CHANGELOG.md) · [FLUXOS_LOCAIS](FLUXOS_LOCAIS.md) · [CONTRATO_BACKEND](CONTRATO_BACKEND.md)
