# RN15 — Comunicação contextual ("Enviar mensagem")

Botão único `SendMessageLink` (`admin/_components/messages/SendMessageLink.tsx`) nas telas de operação. Ele **não envia nada**: abre o formulário de disparo (RN13) na aba Disparos manuais, com o público já preenchido, e o disparo segue o mesmo caminho (prévia, confirmação explícita, revalidação).

## Onde aparece

| Tela | Público preenchido | Categoria |
|---|---|---|
| Clientes | clientes listados (`c:<id>`) | Clientes |
| Turmas | a turma (cartão e lista) | Cursos |
| Inscrições | inscrições listadas; com o filtro "Pendentes", os pedidos (`p:<id>`) com motivo "Pagamento pendente" | Inscrições |
| Alunos (Todos, Faltas, Ingressos, Ocorrências, Bloqueados) | inscrições ativas dos alunos selecionados ou listados | Comunicados ou Ocorrências (com filtro de situação) |
| Ingressos (Financeiro) | inscrições da turma escolhida | Ingressos |
| Termos | inscrições selecionadas ou listadas, motivo "Termo pendente" | Termos |

Presenças, faltas e ocorrências ficam em Alunos (abas) desde a TASK 02. Loja e formaturas usam o mesmo formulário a partir de Gestão de mensagens (público "Pedidos" ou condição de situação do aluno).

## Regras

- O botão só aparece para quem tem `campanha-criar` e acesso à Gestão de mensagens.
- O preenchimento vai pela URL (`?aba=disparos&novo=1&assunto=&categoria=&turmas=&ids=&aula=&motivo=`); o servidor valida tudo de novo (turmas da responsabilidade da pessoa, ids existentes, variáveis).
- Nada sai sem a confirmação explícita do disparo e todos os envios são revalidados na hora.
