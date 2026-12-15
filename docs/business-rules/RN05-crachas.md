# RN05 — Crachás

Tela: Curso › Crachás (`BadgesPanel.tsx`). Comando `crachas/emitir` (`issueBadges`, `local/pendencies.ts`).

- **Geração:** na confirmação da inscrição, `Enrollment.badge = { id: CRA-…, createdAt }`. O QR é o da inscrição (`enrollment.qr`) e não leva CPF.
- **Impressão e reimpressão:** cada impressão fica em `Enrollment.badges`, com a auditoria. No lote, nenhum aluno vem marcado.
- **Termo:** por padrão o termo pendente não segura o crachá, que serve à chamada da 1ª aula, antes de o termo abrir. A turma pode exigir o termo (`termGates.badge`); aí só imprime com a autorização excepcional `CRACHA`, que vale uma vez.
- **Etapas separadas:**
  - geração: na confirmação;
  - impressão: em `crachas/emitir`;
  - entrega física: fora do sistema;
  - validação do QR: na chamada do Check-in.
