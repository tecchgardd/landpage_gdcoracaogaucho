# RN06 — Termo de compromisso

Regras completas do aceite em [../commitment-term-business-rules.md](../commitment-term-business-rules.md) (TASK 09). Esta página registra o que a TASK 02 acrescentou.

## Formas de formalizar

Todas já existiam:

- assinatura presencial no painel (`InPersonTermDialog`, `TermSignatureKit`, quadro `SignaturePad` com Pointer Events: mouse, toque e caneta);
- aceite pela Minha Conta;
- link individual por WhatsApp ou e-mail, com código de 6 dígitos;
- termo físico validado.

## Configuração por função

Na turma, em `rules.termGates`:

| Função | Padrão | Efeito do termo pendente |
|---|---|---|
| Entrega dos ingressos | segura | 409 `TERMO_PENDENTE`, salvo autorização `ENTREGA_INGRESSOS` |
| Impressão do crachá | não segura | com `badge: true`, exige autorização `CRACHA` |
| Área do Aluno | pendência restritiva (como antes) | a autorização `AREA_ALUNO` com validade rebaixa a pendência a informativa |

## Autorização excepcional

Ficam em `Enrollment.exceptions`, sem migration. Comandos `excecoes/autorizar` e `excecoes/revogar`, com ações na ficha do aluno.

- **Quem autoriza:** só a administração (perfil admin ou permissão Configurações).
- **O que registra:** escopo, justificativa (pelo menos 10 letras), responsável, data e validade opcional (até 120 dias). Não pode haver duas autorizações vigentes com o mesmo escopo.
- **Uso:** sem validade, `CRACHA` e `ENTREGA_INGRESSOS` valem para uma operação (`usedAt`). `ENTREGA_PENDENTE` adia o bloqueio por ingressos não recebidos (falha da equipe ou falta de ingressos).
- **Revogação:** pede motivo e fica na auditoria.
- **Nunca marca o termo como assinado:** `currentAcceptance` continua vazio, e os lembretes seguem.

## Histórico

Termos assinados não são sobrescritos. Uma nova versão pede novo aceite e mantém os documentos anteriores, como já era desde a TASK 09.

## Não revisado nesta entrega

O componente de assinatura não foi alterado. Ele já usa Pointer Events com `touch-none` e redesenha ao girar a tela. Não houve teste manual em aparelho com caneta.

## Turma sem termo

Com "Exigir o termo de compromisso" desmarcado no combinado da turma, o termo não é cobrado: não vira pendência, não segura a entrega nem o crachá, não entra no contador do menu Termos, não dispara lembretes (inclusive a automação "Termo pendente") e aparece como "Não exigido" na tela de Ingressos. A única prova da operação é o recibo assinado na entrega dos ingressos, que é um documento distinto do termo.
