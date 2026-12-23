import type { LocalData } from './types';

// Modelos das mensagens para alunos e clientes, editáveis em Configurações › Gestão de mensagens (aba Mensagens automáticas).
//   AUTOMATICA: avisos que o sistema gera sozinho (aparecem na central do aluno e na fila de comunicação).
//   EQUIPE: textos prontos dos botões de WhatsApp e e-mail usados pela equipe no painel.
// Os campos entre chaves ({nome}, {turma}...) são trocados pelos dados de cada envio.
export type MessageGroup = 'AUTOMATICA' | 'EQUIPE';
export type MessageTemplate = { title: string; text: string };
type Definition = MessageTemplate & { group: MessageGroup; label: string; description: string; fields: Record<string, string> };

const nome = { nome: 'Primeiro nome da pessoa' };
const turma = { turma: 'Nome da turma' };

export const messageCatalog = {
  'inscricao-reservada': { group: 'AUTOMATICA', label: 'Inscrição reservada (link de pagamento)', description: 'Quando a equipe reserva a vaga com link de pagamento.',
    title: 'Inscrição reservada', text: 'Pague {valor} para confirmar a inscrição em {turma}. A reserva vale {dias} dias.', fields: { ...turma, valor: 'Valor da inscrição', dias: 'Dias de validade da reserva' } },
  'boas-vindas-cadastro': { group: 'AUTOMATICA', label: 'Boas-vindas do cadastro (WhatsApp)', description: 'Enviada pelo WhatsApp quando a conta é criada (site, Google ao completar o perfil ou pela equipe) e pelo botão em Clientes.',
    title: 'Bem-vindo ao Coração Gaúcho', text: 'Olá, {nome}! Seja bem-vindo(a) ao Grupo de Danças Coração Gaúcho. Seu cadastro está pronto: em {site}/minha-conta você acompanha pedidos, ingressos e inscrições.\n\nQualquer dúvida, é só responder esta mensagem.', fields: { ...nome, site: 'Endereço do site' } },
  'inscricao-confirmada': { group: 'AUTOMATICA', label: 'Inscrição confirmada', description: 'Quando a matrícula é criada (pagamento confirmado).',
    title: 'Inscrição confirmada', text: 'Sua inscrição em {turma} está confirmada. A ficha e o QR da matrícula já estão disponíveis na central.', fields: { ...turma } },
  'pedido-confirmado': { group: 'AUTOMATICA', label: 'Pedido confirmado', description: 'Quando a equipe dá baixa num pedido como pago.',
    title: 'Pedido confirmado', text: 'O pedido {pedido} foi confirmado. Consulte os itens liberados na sua conta.', fields: { pedido: 'Número do pedido' } },
  'pedido-pronto': { group: 'AUTOMATICA', label: 'Pedido pronto para retirada', description: 'Quando a equipe marca os produtos do pedido como separados.',
    title: 'Pedido pronto para retirada', text: 'Os produtos do pedido {pedido} estão separados e prontos para retirada com a equipe do Coração Gaúcho.', fields: { pedido: 'Número do pedido' } },
  'primeira-aula-vespera': { group: 'AUTOMATICA', label: 'Lembrete: primeira aula amanhã', description: 'Enviado às 9h do dia anterior à primeira aula.',
    title: 'Sua primeira aula é amanhã', text: '{turma}, em {local} — {data}.', fields: { ...turma, local: 'Local da turma', data: 'Data e hora da aula' } },
  'primeira-aula-hoje': { group: 'AUTOMATICA', label: 'Lembrete: primeira aula hoje', description: 'Enviado às 9h do dia da primeira aula.',
    title: 'Sua primeira aula é hoje', text: '{turma}, em {local} — {data}.', fields: { ...turma, local: 'Local da turma', data: 'Data e hora da aula' } },
  'acesso-primeira-aula': { group: 'AUTOMATICA', label: 'Primeira aula: completar o cadastro', description: 'Enviada pelo WhatsApp no horário da 1ª aula para o aluno inscrito pela equipe com a opção marcada e que ainda não tem acesso à plataforma.',
    title: 'Complete o seu cadastro', text: '{nome}, que bom ter você na {turma}! Crie a sua senha e complete o seu cadastro para acompanhar ingressos, termo e presenças na plataforma:\n\n{link}\n\nO link vale por 72 horas. Depois, entre com o seu CPF ou e-mail.', fields: { ...nome, ...turma, link: 'Link individual de acesso (criado na hora do envio)' } },
  'aula-remarcada': { group: 'AUTOMATICA', label: 'Calendário das aulas alterado', description: 'Quando a equipe muda o dia ou o horário das aulas da turma, com a opção de avisar os alunos marcada.',
    title: 'Mudança no calendário das aulas', text: '{nome}, o calendário da {turma} mudou:\n\n{aulas}\n\nLocal: {local}. Qualquer dúvida, fale com a equipe.', fields: { ...nome, ...turma, aulas: 'Aulas alteradas (antes e depois)', local: 'Local da turma' } },
  'primeira-aula-presente': { group: 'AUTOMATICA', label: 'Depois da primeira aula (presente)', description: 'Quando a primeira aula é encerrada e o aluno estava presente.',
    title: 'Obrigado pela presença!', text: 'O termo de compromisso de {turma} já pode ser consultado e aceito na sua matrícula.', fields: { ...turma } },
  'primeira-aula-ausente': { group: 'AUTOMATICA', label: 'Depois da primeira aula (ausente)', description: 'Quando a primeira aula é encerrada e o aluno faltou.',
    title: 'A primeira aula terminou', text: 'O termo de compromisso de {turma} já pode ser consultado e aceito na sua matrícula.', fields: { ...turma } },
  faltas: { group: 'AUTOMATICA', label: 'Alerta de faltas', description: 'Quando o aluno atinge o número de faltas do alerta da turma. Só acompanhamento: faltas não bloqueiam.',
    title: 'Vamos acompanhar sua frequência?', text: 'Você atingiu {faltas} faltas em {turma}. Confira suas aulas na central.', fields: { ...turma, faltas: 'Número de faltas' } },
  'cota-disponivel': { group: 'AUTOMATICA', label: 'Ingressos entregues (obsoleto)', description: 'Era da entrega automática, desligada na TASK 02. Mantido só para os registros antigos.',
    title: 'Seus ingressos estão disponíveis', text: 'Você recebeu {quantidade} ingressos da turma {turma}. Consulte na central da sua matrícula.', fields: { ...turma, quantidade: 'Ingressos entregues' } },
  'cota-entregue': { group: 'AUTOMATICA', label: 'Ingressos recebidos (com prazo)', description: 'Quando a entrega é registrada com a assinatura do recebimento. Também vai pelo WhatsApp.',
    title: 'Seus ingressos estão disponíveis', text: 'Olá, {nome}! Você recebeu {quantidade} ingressos da turma {turma} para o {baile} ({data_baile}), a {valor} cada.\n\nO acerto dos ingressos vai até {prazo}. Envie o comprovante dos ingressos vendidos para darmos baixa.{pendencias}',
    fields: { ...nome, ...turma, saldo_compromisso: 'Ingressos que faltam para o compromisso mínimo', valor_pendente: 'Saldo obrigatório em R$', compromisso: 'Compromisso mínimo', acertados: 'Ingressos já acertados', baile: 'Nome do baile', data_baile: 'Data do baile', em_aberto: 'Ingressos ainda sem baixa', valor_aberto: 'Valor dos ingressos sem baixa', pendencias: 'O que falta na inscrição (par, padrinhos, e-mail...)', quantidade: 'Ingressos entregues', valor: 'Valor de cada ingresso', prazo: 'Data limite para pagamento' } },
  'cota-lembrete': { group: 'AUTOMATICA', label: 'Lembrete do prazo dos ingressos', description: 'Nos dias escolhidos antes do prazo, enquanto houver ingressos sem baixa. Também vai pelo WhatsApp.',
    title: 'Prazo dos ingressos se aproximando', text: 'Olá, {nome}! O prazo para acertar os ingressos da turma {turma} termina {quando} ({prazo}).\n\nPara concluir o compromisso mínimo de {compromisso} ingressos faltam {saldo_compromisso} ({valor_pendente}). Envie o comprovante dos ingressos vendidos respondendo esta mensagem.{pendencias}',
    fields: { saldo_compromisso: 'Ingressos que faltam para o compromisso mínimo', valor_pendente: 'Saldo obrigatório em R$', compromisso: 'Compromisso mínimo', acertados: 'Ingressos já acertados', ...nome, ...turma, baile: 'Nome do baile', data_baile: 'Data do baile', em_aberto: 'Ingressos ainda sem baixa', valor_aberto: 'Valor dos ingressos sem baixa', pendencias: 'O que falta na inscrição (par, padrinhos, e-mail...)', prazo: 'Data limite para pagamento', quando: 'hoje, amanhã ou em N dias' } },
  'cota-prazo-vencido': { group: 'AUTOMATICA', label: 'Prazo dos ingressos vencido', description: 'No dia seguinte ao prazo, se ainda houver ingressos sem baixa. Também vai pelo WhatsApp.',
    title: 'Prazo dos ingressos encerrado', text: 'Olá, {nome}! O prazo para acertar os ingressos da turma {turma} terminou em {prazo} e ainda faltam {saldo_compromisso} para o compromisso mínimo de {compromisso} ({valor_pendente}).\n\nResponda esta mensagem para combinarmos a regularização.{pendencias}',
    fields: { saldo_compromisso: 'Ingressos que faltam para o compromisso mínimo', valor_pendente: 'Saldo obrigatório em R$', compromisso: 'Compromisso mínimo', acertados: 'Ingressos já acertados', ...nome, ...turma, baile: 'Nome do baile', data_baile: 'Data do baile', em_aberto: 'Ingressos ainda sem baixa', valor_aberto: 'Valor dos ingressos sem baixa', pendencias: 'O que falta na inscrição (par, padrinhos, e-mail...)', prazo: 'Data limite para pagamento' } },
  'termo-enviado': { group: 'AUTOMATICA', label: 'Termo enviado com prazo', description: 'Quando a equipe envia o termo de compromisso pelo modal.',
    title: 'Termo de compromisso disponível', text: 'O termo de compromisso de {turma} já pode ser aceito na central da sua matrícula. O prazo para o aceite é {prazo}.', fields: { ...turma, prazo: 'Data limite para o aceite' } },
  'termo-lembrete': { group: 'AUTOMATICA', label: 'Lembrete do prazo do termo', description: 'Nos dias escolhidos antes do prazo, enquanto o termo não for aceito.',
    title: 'Assine o termo de compromisso', text: 'O prazo para aceitar o termo de compromisso de {turma} termina {quando} ({prazo}).', fields: { ...turma, prazo: 'Data limite para o aceite', quando: 'hoje, amanhã ou em N dias' } },
  'termo-prazo-vencido': { group: 'AUTOMATICA', label: 'Prazo do termo vencido', description: 'No dia seguinte ao prazo, se o termo não foi aceito.',
    title: 'Prazo do termo encerrado', text: 'O prazo para aceitar o termo de compromisso de {turma} terminou em {prazo}. Fale com a equipe.', fields: { ...turma, prazo: 'Data limite para o aceite' } },
  'baixa-confirmada': { group: 'AUTOMATICA', label: 'Baixa de ingressos confirmada', description: 'Quando a equipe confirma o pagamento de ingressos do aluno.',
    title: 'Baixa confirmada', text: '{quantidade} ingresso(s) seus foram liquidados.', fields: { quantidade: 'Ingressos com baixa' } },
  'beneficio-cortesia': { group: 'AUTOMATICA', label: 'Benefício: cortesia', description: 'Quando a equipe libera uma cortesia pelas vendas.',
    title: 'Você ganhou um benefício!', text: 'Parabéns pelos {vendidos} ingressos vendidos: uma cortesia foi liberada na sua central.', fields: { vendidos: 'Ingressos vendidos' } },
  'beneficio-mesa': { group: 'AUTOMATICA', label: 'Benefício: mesa no baile', description: 'Quando a equipe libera uma mesa pelas vendas.',
    title: 'Você ganhou um benefício!', text: 'Parabéns pelos {vendidos} ingressos vendidos: você ganhou uma mesa no baile.', fields: { vendidos: 'Ingressos vendidos' } },
  'beneficio-recusado': { group: 'AUTOMATICA', label: 'Benefício revisado', description: 'Quando a equipe recusa o benefício.',
    title: 'Benefício revisado', text: 'A equipe revisou o benefício das suas vendas.', fields: {} },

  saudacao: { group: 'EQUIPE', label: 'Contato avulso (clientes e alunos)', description: 'Botões de WhatsApp e e-mail nas listas de Clientes e Alunos.',
    title: 'Coração Gaúcho', text: 'Olá, {nome}! Aqui é a equipe do Coração Gaúcho.', fields: { ...nome } },
  'ficha-inscricao': { group: 'EQUIPE', label: 'Boas-vindas da inscrição (ficha)', description: 'Enviada pelo WhatsApp quando a matrícula é criada e pelo botão em Inscrições.',
    title: 'Ficha de inscrição · Coração Gaúcho', text: 'Olá, {nome}! Sua inscrição na turma {turma} está confirmada.\n\nMatrícula: {matricula}\nPrimeira aula: {primeira_aula}\nLocal: {local}\n\nPara começar: chegue uns minutos antes, com roupa e calçado confortáveis, e apresente o código da matrícula na chamada.\nSua ficha de inscrição: {ficha}\nÁrea do aluno (termo, ingressos e certificados): {acesso}\n\nBem-vindo ao Coração Gaúcho!',
    fields: { ...nome, ...turma, matricula: 'Código da matrícula', primeira_aula: 'Data e hora da primeira aula', local: 'Local, endereço e cidade', ficha: 'Link da ficha de inscrição na Área do Aluno', acesso: 'Link da Área do Aluno' } },
  'email-inscricao-recebida': { group: 'AUTOMATICA', label: 'Inscrição recebida (e-mail)', description: 'E-mail com a ficha de inscrição em anexo, quando a inscrição é reservada e aguarda o pagamento.',
    title: 'Inscrição recebida · {turma}', text: 'Olá, {nome}!\n\nRecebemos a sua inscrição na turma {turma}. Ela está aguardando o pagamento para ser confirmada.\n\nPedido: {pedido}\nValor: {valor}\nPrimeira aula: {primeira_aula}\nLocal: {local}\n\nPara pagar: {pagamento}\nA vaga fica reservada até {validade}.\n\nA ficha de inscrição segue em anexo. Assim que o pagamento for confirmado, enviamos a confirmação com o comprovante.\n\nEquipe Coração Gaúcho',
    fields: { ...nome, ...turma, pedido: 'Número do pedido', valor: 'Valor da inscrição', primeira_aula: 'Data e hora da primeira aula', local: 'Local, endereço e cidade', pagamento: 'Link de pagamento (ou como pagar)', validade: 'Data limite da reserva' } },
  'email-inscricao-confirmada': { group: 'AUTOMATICA', label: 'Inscrição confirmada (e-mail)', description: 'E-mail com o comprovante de compra e a ficha confirmada em anexo, quando o pagamento da inscrição é confirmado.',
    title: 'Inscrição confirmada · {turma}', text: 'Olá, {nome}!\n\nO pagamento foi confirmado e a sua inscrição na turma {turma} está garantida.\n\nPedido: {pedido}\nValor pago: {valor} · {forma}\nMatrícula: {matricula}\nPrimeira aula: {primeira_aula}\nLocal: {local}\n\nEm anexo seguem o comprovante de compra e a ficha de inscrição confirmada. A ficha, o termo de compromisso e o QR da matrícula também ficam em {acesso}.\n\nNos vemos na primeira aula!\nEquipe Coração Gaúcho',
    fields: { ...nome, ...turma, pedido: 'Número do pedido', valor: 'Valor pago', forma: 'Forma de pagamento', matricula: 'Código da matrícula (um por pessoa)', primeira_aula: 'Data e hora da primeira aula', local: 'Local, endereço e cidade', acesso: 'Link da Área do Aluno' } },
  'boas-vindas-inscricao': { group: 'AUTOMATICA', label: 'Boas-vindas da inscrição (WhatsApp)', description: 'Enviada pelo WhatsApp uma vez por inscrição, quando ela é registrada no servidor (pagamento confirmado, cortesia ou baixa da equipe). Não leva o QR da matrícula.',
    title: 'Bem-vindo(a) ao Coração Gaúcho', text: 'Olá, {nome}! Tudo bem?\n\nSeja muito bem-vindo(a) à família Coração Gaúcho!\n\nSua inscrição no curso {curso} foi registrada com sucesso.\n\nConfira as informações da sua turma:\n\nTurma: {turma}\nPrimeira aula: {data_primeira_aula}\nHorário: {horario}\nLocal: {local}\n\nEstamos muito felizes em ter você conosco!\n\nPara acompanhar suas informações, acessar o termo de compromisso e verificar suas pendências, utilize nossa plataforma:\n\n{acesso}\n\nEsperamos você na primeira aula!\n\nGrupo de Danças Coração Gaúcho',
    fields: { ...nome, curso: 'Nome do curso (título da turma)', turma: 'Cidade, dia da semana e horário da turma', data_primeira_aula: 'Data da primeira aula', horario: 'Horário da primeira aula', local: 'Local, endereço e cidade', acesso: 'Link da plataforma (Área do Aluno)' } },
  'aluno-bloqueado': { group: 'AUTOMATICA', label: 'Inscrição bloqueada (WhatsApp)', description: 'Enviada pelo WhatsApp quando a inscrição é suspensa (ingressos sem recibo de entrega assinado ao encerrar a 4ª aula, ou a aula de entrega se for depois, ou bloqueio da coordenação).',
    title: 'Inscrição bloqueada · Coração Gaúcho', text: 'Olá, {nome}.\n\nSua inscrição na turma {turma} encontra-se temporariamente bloqueada devido a pendências relacionadas ao curso: {motivo}.\n\nPara regularizar sua situação, compareça à próxima aula e procure seu professor ou a coordenação do Grupo de Danças Coração Gaúcho.',
    fields: { ...nome, ...turma, motivo: 'Motivo do bloqueio' } },
  'aluno-reativado': { group: 'AUTOMATICA', label: 'Inscrição reativada (WhatsApp)', description: 'Enviada pelo WhatsApp quando o professor ou a coordenação reativa a inscrição.',
    title: 'Inscrição reativada · Coração Gaúcho', text: 'Olá, {nome}! Sua inscrição na turma {turma} foi reativada. Que bom ter você de volta!\n\nAcompanhe suas informações em {acesso}.',
    fields: { ...nome, ...turma, acesso: 'Link da Área do Aluno' } },
  'whatsapp-inscricao-recebida': { group: 'AUTOMATICA', label: 'Inscrição recebida (WhatsApp)', description: 'Enviada pelo WhatsApp quando a inscrição é reservada e aguarda o pagamento (site ou link da equipe).',
    title: 'Inscrição recebida · Coração Gaúcho', text: 'Olá, {nome}! Recebemos a inscrição na turma {turma} ({pedido}).\n\nValor: {valor}\nPagamento: {pagamento}\nA vaga fica reservada até {validade}.\n\nPrimeira aula: {primeira_aula}\nLocal: {local}',
    fields: { ...nome, ...turma, pedido: 'Número do pedido', valor: 'Valor total', pagamento: 'Link de pagamento', validade: 'Fim da reserva', primeira_aula: 'Data e hora da primeira aula', local: 'Local, endereço e cidade' } },
  'whatsapp-pedido-confirmado': { group: 'AUTOMATICA', label: 'Pedido da loja ou curso online confirmado (WhatsApp)', description: 'Enviada pelo WhatsApp quando o pagamento de produtos ou cursos online é confirmado.',
    title: 'Pedido confirmado · Coração Gaúcho', text: 'Olá, {nome}! O pagamento do pedido {pedido} foi confirmado.\n\n{itens}\n\nAcompanhe em {acesso}',
    fields: { ...nome, pedido: 'Número do pedido', itens: 'Lista dos itens', acesso: 'Link dos pedidos na Minha Conta' } },
  'whatsapp-pedido-pronto': { group: 'AUTOMATICA', label: 'Pedido pronto para retirada (WhatsApp)', description: 'Enviada pelo WhatsApp quando a equipe marca os produtos do pedido como separados.',
    title: 'Pedido pronto · Coração Gaúcho', text: 'Olá, {nome}! Os produtos do pedido {pedido} estão separados e prontos para retirada.\n\n{itens}',
    fields: { ...nome, pedido: 'Número do pedido', itens: 'Lista dos itens' } },
  'ingressos-confirmados': { group: 'AUTOMATICA', label: 'Ingressos confirmados (WhatsApp)', description: 'Enviada pelo WhatsApp quando o pagamento de ingressos avulsos é confirmado.',
    title: 'Seus ingressos · Coração Gaúcho', text: 'Olá, {nome}! Seu pagamento foi confirmado.\n\n{evento}\nData: {data}\nLocal: {local}\nIngressos: {quantidade} ({numeros})\n\nO QR Code de cada ingresso está em {acesso}. Apresente um QR por pessoa na entrada.',
    fields: { ...nome, evento: 'Nome do evento', data: 'Data e hora do evento', local: 'Local e cidade', quantidade: 'Quantidade de ingressos', numeros: 'Números dos ingressos', acesso: 'Link dos ingressos na Minha Conta' } },
  'cobranca-inscricao': { group: 'EQUIPE', label: 'Cobrança da inscrição reservada', description: 'Inscrição com link de pagamento, em Inscrições.',
    title: 'Pagamento da inscrição · Coração Gaúcho', text: 'Olá, {nome}! Sua inscrição em {turma} está reservada.\n\nPedido {pedido} · {valor}\n{como_pagar}\n\nA reserva vale até {validade}. Depois da confirmação enviamos a ficha de inscrição.',
    fields: { ...nome, ...turma, pedido: 'Número do pedido', valor: 'Valor', como_pagar: 'Link de pagamento ou chave Pix', validade: 'Data limite da reserva' } },
  recibo: { group: 'EQUIPE', label: 'Recibo de pagamento', description: 'Pedidos pagos, em Pedidos e pagamentos.',
    title: 'Recibo {pedido} · Coração Gaúcho', text: 'Olá, {nome}! Confirmamos o pagamento do pedido {pedido}.\n\n{itens}\nTotal: {total} · {forma}\nPago em {pago_em}\n\nObrigado! Equipe Coração Gaúcho.',
    fields: { ...nome, pedido: 'Número do pedido', itens: 'Itens do pedido (um por linha)', total: 'Total pago', forma: 'Forma de pagamento', pago_em: 'Data do pagamento' } },
  'cota-resumo': { group: 'EQUIPE', label: 'Resumo dos ingressos do aluno', description: 'Ingressos, por aluno.',
    title: 'Seus ingressos · Coração Gaúcho', text: 'Olá, {nome}! Dos seus {entregues} ingressos entregues, {pagos} já têm baixa e {abertos} ainda estão em aberto (compromisso: {compromisso}). Quando vender, envie o comprovante por aqui para darmos baixa.',
    fields: { ...nome, entregues: 'Ingressos entregues', pagos: 'Ingressos com baixa', abertos: 'Ingressos em aberto', compromisso: 'Compromisso de venda', prazo: 'Prazo de pagamento (ou "a combinar")' } },
  'termo-pendente': { group: 'EQUIPE', label: 'Termo de compromisso pendente', description: 'Termos, para quem ainda não assinou.',
    title: 'Termo de compromisso · Coração Gaúcho', text: 'Olá, {nome}! Falta assinar o termo de compromisso da turma {turma}. Você pode aceitar na Área do Aluno, em Minha Conta › Inscrições, ou assinar no papel na próxima aula.',
    fields: { ...nome, ...turma, prazo: 'Prazo do aceite (ou "a combinar")' } },
  'faltas-contato': { group: 'EQUIPE', label: 'Contato por faltas', description: 'Ocorrências, para alunos no limite de faltas.',
    title: 'Sentimos sua falta · Coração Gaúcho', text: 'Olá, {nome}! Sentimos sua falta nas últimas aulas de {turma}. Aconteceu alguma coisa? Conte com a gente para ajudar a voltar ao ritmo.',
    fields: { ...nome, ...turma } },
  'ingressos-sem-baixa': { group: 'EQUIPE', label: 'Ingressos do aluno sem baixa', description: 'Ocorrências, para quem tem ingressos sem baixa.',
    title: 'Ingressos sem baixa · Coração Gaúcho', text: 'Olá, {nome}! Você tem {quantidade} ingresso(s) sem baixa ({valor}). Quando vender, envie o comprovante por aqui para registrarmos.',
    fields: { ...nome, quantidade: 'Ingressos sem baixa', valor: 'Valor em aberto' } },
  'termo-solicitacao': { group: 'AUTOMATICA', label: 'Termo: solicitação de aceite (WhatsApp)', description: 'Primeiro envio do link individual de aceite eletrônico do termo.',
    title: 'Termo de compromisso · Coração Gaúcho', text: 'Olá, {nome}! Tudo bem? ❤️💚\n\nAqui é a equipe do Grupo de Dança Coração Gaúcho!\n\nSeu termo de comprometimento referente ao curso {curso} está disponível para formalização.\n\nPara facilitar, você pode realizar o aceite eletrônico sem precisar desenhar sua assinatura.\n\nBasta acessar o link abaixo, ler o documento e confirmar sua concordância:\n\n{link}\n\nA regularização do termo é importante para a organização das aulas e para a liberação dos seus ingressos.\n\nGrupo de Dança Coração Gaúcho.',
    fields: { ...nome, curso: 'Curso e turma', link: 'Link individual de aceite' } },
  'termo-reenvio': { group: 'AUTOMATICA', label: 'Termo: reenvio da solicitação (WhatsApp)', description: 'Novo link individual (o anterior deixa de valer).',
    title: 'Termo de compromisso · Coração Gaúcho', text: 'Olá, {nome}! Enviamos um novo link para o aceite eletrônico do seu termo de comprometimento do curso {curso}. O link anterior não vale mais.\n\n{link}\n\nGrupo de Dança Coração Gaúcho.',
    fields: { ...nome, curso: 'Curso e turma', link: 'Link individual de aceite' } },
  'termo-email-solicitacao': { group: 'AUTOMATICA', label: 'Termo: solicitação de aceite (e-mail)', description: 'E-mail com o link individual de aceite.',
    title: 'Seu termo de comprometimento — Coração Gaúcho', text: 'Olá, {nome}!\n\nSeu termo de comprometimento referente ao curso {curso} está disponível.\n\nPara facilitar, você poderá realizar o aceite eletrônico diretamente pelo seu celular ou computador, sem precisar desenhar sua assinatura.\n\nAcesse o link abaixo para ler e confirmar o documento:\n{link}\n\nO link é individual e possui validade limitada.\n\nAtenciosamente,\nGrupo de Dança Coração Gaúcho.',
    fields: { ...nome, curso: 'Curso e turma', link: 'Link individual de aceite' } },
  'termo-codigo': { group: 'AUTOMATICA', label: 'Termo: código de validação', description: 'Código de segurança enviado por e-mail para o aceite eletrônico.',
    title: 'Código de segurança · Coração Gaúcho', text: 'Olá, {nome}!\n\nSeu código de segurança para confirmar o aceite eletrônico do termo de comprometimento é:\n\n{codigo}\n\nO código vale por {minutos} minutos. Não compartilhe esse código com outras pessoas.',
    fields: { ...nome, codigo: 'Código de 6 dígitos', minutos: 'Validade em minutos' } },
  'termo-lembrete-aula': { group: 'AUTOMATICA', label: 'Termo: lembrete de pendência', description: 'Ao encerrar as aulas 1 a 4, para quem ainda não formalizou o termo.',
    title: 'Termo de compromisso pendente · Coração Gaúcho', text: 'Olá, {nome}! {aviso}\n\nVocê pode aceitar o termo do curso {curso} sem desenhar assinatura, em {area}, ou pedir o link individual para a equipe.\n\nGrupo de Dança Coração Gaúcho.',
    fields: { ...nome, curso: 'Curso e turma', aviso: 'Frase da etapa (1ª a 4ª aula)', area: 'Endereço da área do aluno' } },
  'termo-confirmacao': { group: 'AUTOMATICA', label: 'Termo: confirmação da formalização', description: 'Depois do aceite, da assinatura ou da validação do termo físico.',
    title: 'Termo formalizado · Coração Gaúcho', text: 'Olá, {nome}!\n\nSeu termo de comprometimento foi formalizado com sucesso! Protocolo {protocolo}.\n\nO documento está disponível na sua área do aluno.\n\n{area}\n\nAgradecemos pelo compromisso e por fazer parte do Coração Gaúcho! ❤️💚',
    fields: { ...nome, protocolo: 'Protocolo do termo', area: 'Endereço da área do aluno' } }
} satisfies Record<string, Definition>;

export type MessageKey = keyof typeof messageCatalog;
export const messageKeys = Object.keys(messageCatalog) as MessageKey[];
export type MessageTemplates = Partial<Record<MessageKey, Partial<MessageTemplate>>>;

export const templateOf = (data: Pick<LocalData, 'messageTemplates'> | undefined, key: MessageKey): MessageTemplate => {
  const saved = data?.messageTemplates?.[key];
  return { title: saved?.title?.trim() || messageCatalog[key].title, text: saved?.text?.trim() || messageCatalog[key].text };
};

export const fillFields = (template: string, values: Record<string, string | number | undefined>) =>
  template.replace(/\{([a-z_]+)\}/g, (match, name: string) => name in values ? String(values[name] ?? '') : match);

export function renderMessage(data: Pick<LocalData, 'messageTemplates'> | undefined, key: MessageKey, values: Record<string, string | number | undefined> = {}) {
  const template = templateOf(data, key);
  return { title: fillFields(template.title, values), text: fillFields(template.text, values) };
}

// Campos usados no texto que a mensagem não conhece (erro de digitação, por exemplo {nme}).
export const unknownFields = (key: MessageKey, value: string) =>
  [...new Set([...value.matchAll(/\{([^{}\s]+)\}/g)].map(match => match[1]))].filter(name => !(name in messageCatalog[key].fields));
