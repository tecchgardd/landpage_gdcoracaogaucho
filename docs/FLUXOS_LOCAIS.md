# Fluxos funcionais em demonstração

A demonstração usa as rotas e o visual do site existente. O estado fica em `localStorage` na chave `cg-fluxos-funcionais-v1`, compartilhada entre abas da mesma origem. Use pessoas, CPFs e endereços fictícios. Os papéis e a auditoria são simulações editáveis no navegador.

No modo local, o usuário `admin` com a senha `admin` abre todos os módulos do painel e a conta de demonstração da Área do Aluno. Pode ser digitado tanto em `/admin` quanto em `/login`.

## Correspondência com o documento funcional

| Fluxo | Ponto de entrada e comportamento |
| --- | --- |
| F01–F02 · Acesso e conta | A landing e a loja levam à inscrição. O login aceita CPF ou e-mail, preserva o destino e reúne o carrinho. Cadastro, sessão e recuperação ficam no navegador. A caixa de recuperação é consultada no painel de suporte. |
| F03–F04 · Inscrição e pagamento | Em `/inscricao`, escolha a turma, adicione o titular ou terceiros, revise e reserve as vagas. Registre Pix ou cartão em `/checkout/local/[id]`. Em `/admin/financeiro`, uma confirmação simulada gera uma matrícula por participante. |
| F05 · Compra avulsa | Na loja é possível reservar ingressos, indicar portadores opcionais e consultar QR e status na conta. A portaria valida o código do ingresso uma vez. A disponibilidade do evento é compartilhada com as cotas. |
| F06–F08 · Frequência e termo | Abra uma aula em `/admin/frequencia`. Registre presença pelo código do QR ou faça uma correção manual com motivo. O fechamento marca as faltas elegíveis. A central mostra ficha, QR e histórico. O termo fica disponível após o fechamento da primeira aula e registra a versão do aceite. Ocorrências têm revisão com justificativa. |
| F09 · Ingressos e acertos | A administração gera lotes impressos em `/admin/entrega-ingressos`. A partir da aula de entrega (4ª) e com o termo assinado, o professor da turma confirma a entrega física dos códigos ao aluno — nada é liberado automaticamente. O aluno acompanha saldo e histórico e solicita a quitação integral; o professor ou o financeiro aprova a cobrança simulada, simula a confirmação do gateway ou registra baixa manual. |
| F10 · Formatura | A turma controla quando a tela abre. O aluno informa o nome para o certificado, par e padrinhos. A equipe autoriza a emissão. O documento emitido guarda um identificador e pode ser impresso ou salvo em PDF pelo navegador. |
| F11–F12 · Comunicação e operação | O painel contém papéis, fila local, comprovantes de demonstração e histórico. Processar avisos registra as mensagens prontas no navegador. |

## Teste de ponta a ponta

1. Acesse `/inscricao` e entre com a conta de demonstração de `/login`.
2. Inscreva o titular com **Usar meus dados**. Adicione um participante fictício se quiser validar um pedido com várias pessoas.
3. Registre a forma de pagamento. Em outra aba do mesmo navegador, abra `/admin/financeiro`. Em **Credenciais de demonstração**, selecione **Administração**, clique em **Preencher acesso** e entre. Confirme o pagamento com uma referência fictícia.
4. Abra `/minha-conta/inscricoes`, copie o código da matrícula e use-o na primeira aula em `/admin/frequencia`. Encerre a aula e aceite o termo na central do aluno.
5. Encerre as aulas 2 e 3 e abra a 4ª. Em `/admin/entrega-ingressos`, gere um lote e entregue os ingressos ao aluno. Em Minha Conta, solicite a quitação do saldo; aprove e confirme em `/admin/solicitacoes-baixa`. Para testar a portaria, use um código pago em `/admin/eventos/check-in`.
6. Preencha os dados de formatura e autorize a emissão em `/admin/formaturas`.

Para testar a matrícula de terceiro, cadastre uma conta fictícia com o CPF daquele participante e use o convite emitido em `/admin/alunos`. O pagador vê o pedido, enquanto o participante vinculado acessa sua ficha e suas liberações.

## Parâmetros e limites

O catálogo inicial usa exemplos editáveis. A configuração inicial libera a entrega a partir da abertura da quarta aula, com o aceite vigente, sem mínimo de presenças. O professor de demonstração (`professor@coracaogaucho.test`) responde apenas pela turma de Palhoça. A formatura tem gatilho próprio, inicialmente na quarta aula. O alerta inicial considera três faltas acumuladas. A turma e seu evento controlam vagas, quantidade da cota, preço e estoque.

Os fluxos de pagamento, recuperação e comunicação são simulados. O uso em produção ainda depende de autenticação de staff no servidor, integração financeira, verificação de identidade para convites, envio por canal real e validação das regras jurídicas e comerciais. Cortesias, cobranças por descumprimento, lugares numerados e emissão fiscal dependem dessas definições. Com `NEXT_PUBLIC_DATA_MODE=api`, o BFF anterior volta a operar e o painel de demonstração fica indisponível.
