# Fluxos funcionais em demonstração

A demonstração usa as rotas e o visual do site existente. O estado fica em `localStorage` na chave `cg-fluxos-funcionais-v1`, compartilhada entre abas da mesma origem. Use pessoas, CPFs e endereços fictícios. Os papéis e a auditoria são simulações editáveis no navegador.

No modo local, o usuário `admin` com a senha `admin` abre todos os módulos do painel e a conta de demonstração da Área do Aluno. Pode ser digitado tanto em `/admin` quanto em `/login`.

## Correspondência com o documento funcional

| Fluxo | Ponto de entrada e comportamento |
| --- | --- |
| F01–F02 · Acesso e conta | A landing e a loja levam à inscrição. O login aceita CPF ou e-mail, preserva o destino e reúne o carrinho. Cadastro, sessão e recuperação ficam no navegador. A caixa de recuperação é consultada no painel de suporte. |
| F03–F04 · Inscrição e pagamento | Em `/inscricao`, escolha a turma, adicione o titular ou terceiros, revise e reserve as vagas. Registre Pix ou cartão em `/checkout/local/[id]`. Em `/admin/financeiro`, uma confirmação simulada gera uma matrícula por participante. |
| F05 · Compra avulsa | Na loja é possível reservar ingressos, indicar portadores opcionais e consultar QR e status na conta. Em `/admin/check-in`, a portaria seleciona o evento e lê o QR de um ingresso pago uma única vez. A disponibilidade do evento é compartilhada com as cotas. |
| F06–F08 · Frequência e termo | Em **Check-in → Inscrições**, selecione a turma e abra uma aula. Registre presença pela câmera, pelo código do QR ou faça uma correção manual com motivo. O fechamento marca as faltas elegíveis. A central mostra ficha, QR e histórico. O termo fica disponível após o fechamento da primeira aula e registra a versão do aceite. Ocorrências têm revisão com justificativa. |
| F09 · Cota e baixa | Após os critérios da turma, a matrícula recebe sua cota uma vez. O aluno escolhe códigos em aberto. O financeiro aprova a cobrança simulada ou registra baixa manual com comprovante. A baixa afeta os códigos selecionados. |
| F10 · Formatura | A turma controla quando a tela abre. O aluno informa o nome para o certificado, par e padrinhos. A equipe autoriza a emissão. O documento emitido guarda um identificador e pode ser impresso ou salvo em PDF pelo navegador. |
| F11–F12 · Comunicação e operação | O painel contém papéis, fila local, comprovantes de demonstração e histórico. Processar avisos registra as mensagens prontas no navegador. |

## Teste de ponta a ponta

Entre em `/loja` para escolher um ingresso de baile ou uma turma presencial. Ingressos vão ao carrinho e passam pela revisão do pedido. Turmas pedem os dados e a revisão de cada participante antes de reservar vagas. Os dois caminhos usam o pagamento simulado e a confirmação no financeiro.

Cadastre o endereço do flyer em **Eventos** ou **Turmas** do painel local. A prévia usa a arte daquele item e aceita imagens da pasta `/assets/` ou arquivos enviados pelo botão de upload (`/api/media/public/...`).

1. Acesse `/inscricao` e entre com a conta de demonstração de `/login`.
2. Inscreva o titular com **Usar meus dados**. Adicione um participante fictício se quiser validar um pedido com várias pessoas.
3. Registre a forma de pagamento. Em outra aba do mesmo navegador, abra `/admin/financeiro`. Em **Credenciais de demonstração**, selecione **Administração**, clique em **Preencher acesso** e entre. Confirme o pagamento com uma referência fictícia.
4. Em **Check-in → Inscrições**, abra a primeira aula. Leia o QR da matrícula de `/minha-conta/inscricoes` com a câmera ou cole o código. Encerre a aula e aceite o termo na central do aluno.
5. Encerre as aulas até o gatilho configurado. Solicite baixa de parte da cota, aprove e confirme em `/admin/solicitacoes-baixa`. Para testar a portaria, use um código pago em `/admin/check-in`.
6. Preencha os dados de formatura e autorize a emissão em `/admin/formaturas`.

Para testar a matrícula de terceiro, cadastre uma conta fictícia com o CPF daquele participante e use o convite emitido em `/admin/alunos`. O pagador vê o pedido, enquanto o participante vinculado acessa sua ficha e suas liberações.

No Check-in, **Ingressos** registra a entrada no evento e **Inscrições** reúne a abertura da aula, a chamada e o encerramento. O endereço antigo `/admin/frequencia` abre a aba **Inscrições**. Administração pode usar os dois modos, Portaria usa Ingressos e Professor usa Inscrições. A câmera precisa de permissão do navegador e de HTTPS ou localhost. Também é possível colar o código ou usar um leitor USB que envia Enter.

No submenu **Eventos**, use **Cadastro de eventos** (`/admin/eventos`) para cadastrar bailes e outros eventos. Em **Ingressos** (`/admin/eventos/ingressos`), consulte os códigos por situação, imprima ingressos pagos e disponíveis ou valide a entrada pela câmera ou pelo código. Em **Mesas e reservas** (`/admin/eventos/mesas`), numere as mesas, defina a capacidade, faça ou cancele uma reserva e imprima a identificação. A reserva ocupa a mesa inteira. Ao vincular uma matrícula ativa do evento, aplica-se o limite de mesas da turma. A equipe gerencia essas reservas no painel de demonstração.

## Parâmetros e limites

O catálogo inicial usa exemplos editáveis. A configuração inicial exige a quarta aula encerrada e o aceite vigente para a cota, sem mínimo de presenças. A formatura tem gatilho próprio, inicialmente na quarta aula. O alerta inicial considera três faltas acumuladas. A turma e seu evento controlam vagas, quantidade da cota, preço e estoque. As inscrições vão até a terceira aula, inclusive, e cada turma pode mudar esse limite. Depois do prazo, o site deixa de aceitar inscrições. Em **Cadastro de alunos**, a equipe libera uma inscrição fora do prazo depois de confirmar a própria senha. Na demonstração, a senha é `admin` para o administrador e `CoracaoDemo!26` para os demais perfis.

Os fluxos de pagamento, recuperação e comunicação são simulados. O uso em produção ainda depende de autenticação de staff no servidor, integração financeira, verificação de identidade para convites, envio por canal real e validação das regras jurídicas e comerciais. Cortesias, cobranças por descumprimento, lugares numerados e emissão fiscal dependem dessas definições. Com `NEXT_PUBLIC_DATA_MODE=api`, o BFF anterior volta a operar e o painel de demonstração fica indisponível.
