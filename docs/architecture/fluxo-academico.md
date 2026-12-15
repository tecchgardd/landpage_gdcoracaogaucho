# Fluxo acadêmico

```mermaid
flowchart TD
  A[Cliente] -->|Novo aluno / busca| B[Inscrição pela equipe ou pelo site]
  B -->|Link| C[Reserva 7 dias] -->|Webhook Asaas| D[Confirmação]
  B -->|Pix, cartão, dinheiro, transferência, cortesia| D
  D --> E[Condições aceitas + compromisso + crachá]
  E --> F[Aulas e chamada por QR]
  F --> G{Aula da entrega}
  G -->|Entrega com assinatura| H[Ingressos COTA + recibo + prazo: baile 17h]
  G -->|Aula encerrada sem entrega| I[Bloqueio: ingressos não recebidos + WhatsApp]
  I -->|Entrega com assinatura ou autorização| H
  H --> J[Baixas até o prazo]
  J --> K[Formatura e certificado]
  E -.->|Termo: aceite, link, presencial ou físico| T[Termo formalizado]
  T -.->|segura a entrega, salvo autorização| G
```

O termo nunca é dado como assinado por uma autorização excepcional. Ingressos só são vinculados no passo H.
