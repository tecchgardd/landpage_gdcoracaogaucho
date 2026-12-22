# RN05 — Crachás

Tela: Curso › Crachás (`BadgesPanel.tsx`). Comando `crachas/emitir` (`issueBadges`, `local/pendencies.ts`).

- **Geração:** na confirmação da inscrição, `Enrollment.badge = { id: CRA-…, createdAt }`. O QR é o da inscrição (`enrollment.qr`) e não leva CPF.
- **Impressão e reimpressão:** cada impressão fica em `Enrollment.badges`, com a auditoria. No lote, nenhum aluno vem marcado.
- **Lembrete de atenção:** a administração (permissão Alunos e acesso a Crachás) marca, edita e resolve manualmente um lembrete por inscrição ativa: Correção ou Reimpressão, com observação opcional de até 500 caracteres. A lista destaca o cartão e permite filtrar os lembretes. `crachas/salvar-lembrete` e `crachas/resolver-lembrete` respeitam as turmas do operador e registram responsável, data e alterações na auditoria. `Enrollment.badgeReminder` fica no JSON da inscrição no banco, sem migration, e não sai no estado do aluno/visitante. Imprimir não resolve o lembrete, que não bloqueia o aluno nem altera o QR ou os dados pessoais.
- **Termo:** por padrão o termo pendente não segura o crachá, que serve à chamada da 1ª aula, antes de o termo abrir. A turma pode exigir o termo (`termGates.badge`); aí só imprime com a autorização excepcional `CRACHA`, que vale uma vez.
- **Etapas separadas:**
  - geração: na confirmação;
  - impressão: em `crachas/emitir`;
  - entrega física: fora do sistema;
  - validação do QR: na chamada do Check-in.
