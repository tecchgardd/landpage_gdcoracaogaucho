# Fluxos de usuário

## Compra (todos os produtos)

Landing → Loja → Produto → Carrinho → Login/cadastro (`returnTo`, carrinho preservado) → Identificação dos participantes (inscrição) ou portadores (ingressos) → Revisão → Checkout → Pagamento → **confirmação pelo gateway** → liberação → Minha Conta.

O retorno à página de sucesso não libera nada: a liberação depende do evento confiável (webhook; no modo local, a confirmação em `/admin/financeiro`).

## Aluno presencial

1. Pagamento confirmado → matrícula, número, QR, boas-vindas; dashboard mostra curso, turma, professor, primeira aula, ficha, QR, caminhada e card do termo ("aguardando disponibilização").
2. Aula 1: professor lê o QR → presença aparece na caminhada. Ao encerrar, termo fica "aguardando assinatura".
3. Aluno lê e assina o termo em Minha Conta › matrícula › Termo.
4. Aula 4: professor abre a aula, seleciona o aluno em Entrega de ingressos, lê/preenche os códigos, confirma a entrega → painel financeiro aparece no dashboard.
5. Acerto: com o professor (baixa manual) ou "Solicitar quitação do saldo" → professor aprova → cobrança → confirmação → baixa automática.
6. Aula 9: card do coquetel. Aula 10: prazo final e coquetel. Depois: formatura e certificado.

## Professor (admin)

Chamada e frequência (só suas turmas) · Entrega de ingressos · Acertos e quitações.

## Comprador de terceiros

Vê o pedido e a lista "Inscrições feitas por você" com o status do vínculo. O participante cria a própria conta e vincula a matrícula com o convite do suporte (CPF deve coincidir).
