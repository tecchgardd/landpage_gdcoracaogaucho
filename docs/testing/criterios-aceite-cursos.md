# Critérios de aceite — módulo de cursos (TASK 02)

Legenda: ✅ teste automatizado que passa (`npm test`), 🔧 teste de API escrito e **não executado** aqui (precisa do banco de teste), ⬜ sem teste automatizado.

| # | Critério | Situação | Onde |
|---|---|---|---|
| 1 | Encerrar a aula da entrega não vincula ingressos | ✅ | `local-flows`, `term-signing`, `term-acceptance` |
| 2 | Entrega exige assinatura do recebimento | ✅ 🔧 | `pendencias`, `api/curso` |
| 3 | Entrega dupla, inclusive simultânea, é recusada | ✅ | `pendencias` |
| 4 | Prazo automático: dia do baile às 17h | ✅ | `pendencias` |
| 5 | Termo pendente segura a entrega; autorização de uso único libera | ✅ | `term-acceptance` |
| 6 | Aula da entrega encerrada sem entrega bloqueia (presente ou ausente) | ✅ | `pendencias` (matriz) |
| 7 | Autorização `ENTREGA_PENDENTE` adia o bloqueio | ✅ | `pendencias` |
| 8 | Faltas seguidas não bloqueiam mais | ✅ | `pendencias` |
| 9 | Bloqueio antigo por faltas: prévia e reavaliação só dos escolhidos | ✅ | `pendencias` |
| 10 | Condições aceitas não mudam com a turma | ✅ | `cursos-regras` |
| 11 | Crachá registrado na confirmação; termo segura o crachá só se configurado | ✅ | `cursos-regras` |
| 12 | Cortesia com motivo; indicação pendente; sem autoindicação; valor original e auditoria | ✅ | `cursos-regras` |
| 13 | Transferência confirma na hora | ✅ | `cursos-regras` |
| 14 | Inscrições simultâneas do mesmo CPF: uma só | ✅ | `cursos-regras` |
| 15 | Auditoria de vínculos: pago, uso e recibo não desvinculam; códigos preservados | ✅ | `cursos-regras` |
| 16 | Área do aluno liberada por autorização com validade; revogação volta a restringir | ✅ | `cursos-regras` |
| 17 | Entregas em lote fechadas no servidor (404) | 🔧 | `api/curso` |
| 18 | `/admin/ocorrencias` redireciona para Alunos › Ocorrências | ⬜ | conferência manual |
| 19 | Telas no celular (< 720 px) sem rolagem horizontal da página | ⬜ | conferência manual |
| 21 | Combinado: recebido só com recibo, percentual pelo compromisso, sem baixa separado do saldo mínimo, mesma fonte em Termos | ✅ | `cursos-regras` |
| 22 | Combinado por inscrição quando a pessoa tem duas turmas; prazo vencido | ✅ | `cursos-regras` |
| 23 | Combinado em Inscrições, Alunos, ficha e Ingressos (celular e desktop, sem rolagem lateral) | ⬜ conferência manual feita em 390 e 1440 px | — |
| 20 | Estados de turma, publicação separada, reagendamento, ficha em 8 abas | ⬜ não implementado | — |
