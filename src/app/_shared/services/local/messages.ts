import type { LocalData } from './types';

// Régua de comunicação. Os textos são padrões editáveis em /admin/automacoes (LocalData.templates).
// `kind` separa mensagens de jornada, financeiras e de celebração: as financeiras só saem com saldo em aberto.
export type TemplateKind = 'jornada' | 'financeiro' | 'celebracao' | 'termo' | 'pedido';
export type Template = { key: string; moment: string; kind: TemplateKind; title: string; text: string };

const hug = 'Um grande abraço de toda a família Coração Gaúcho! 💚';

export const templates: Template[] = [
  { key: 'boas-vindas', moment: 'Inscrição confirmada', kind: 'jornada', title: 'Bem-vindo(a) à família Coração Gaúcho!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nÉ com muita alegria que recebemos você na família Coração Gaúcho!\n\nMais do que aprender a dançar, você está começando uma caminhada de amizade, tradição, cultura e momentos que ficarão guardados no coração.\n\nSua inscrição está confirmada!\n\nEstamos contando os dias para receber você em nossa primeira aula.\n\nLocal: {{local}}\nData: {{data_inicio}}\nHorário: {{horario}}\n\nSua ficha de inscrição e seu QR Code já estão disponíveis na plataforma.\n\n' + hug },
  { key: 'vespera-aula-1', moment: 'Véspera da primeira aula', kind: 'jornada', title: 'Amanhã começa a nossa caminhada!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nAmanhã é o nosso primeiro encontro e já estamos com o coração apertado de expectativa!\n\nLocal: {{local}} — {{endereco}}\nHorário: {{horario}}\n\nVenha com roupa confortável e traga seu QR Code (está na plataforma). Até amanhã!' },
  { key: 'dia-aula-1', moment: 'Dia da primeira aula', kind: 'jornada', title: 'Hoje é o grande dia!',
    text: 'Bom dia, {{primeiro_nome}}! 💚\n\nHoje é o grande dia! Às {{horario}} damos os primeiros passos juntos em {{local}}.\n\nNão esqueça seu QR Code para registrar a presença. Estamos esperando você de braços abertos!' },
  { key: 'pos-aula-1', moment: 'Após a primeira aula', kind: 'termo', title: 'Obrigado por fazer parte!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nQue alegria foi começar essa caminhada com você! Obrigado pela energia na nossa primeira aula.\n\nO termo de compromisso da turma já está disponível na plataforma. Leia com carinho e assine antes da {{aula_entrega}}ª aula, quando acontece a entrega dos ingressos da formatura.' },
  { key: 'aula-2', moment: 'Segunda aula', kind: 'jornada', title: 'Cada passo conta!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nHoje tem a nossa segunda aula, às {{horario}}. Cada passo aprendido é uma conquista — e a gente adora ver a evolução de vocês.\n\nContamos com sua presença!' },
  { key: 'aula-3', moment: 'Terceira aula', kind: 'jornada', title: 'Preparando a próxima etapa',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nHoje é nossa terceira aula! Já vamos nos preparando: na próxima semana acontece a entrega dos ingressos do baile de formatura.\n\nSe ainda não assinou o termo de compromisso, aproveite para fazer isso na plataforma.' },
  { key: 'termo-pendente', moment: 'Termo pendente', kind: 'termo', title: 'Seu termo está esperando por você',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nNotamos que o seu termo de compromisso ainda não foi assinado. Ele é necessário para receber os ingressos na {{aula_entrega}}ª aula.\n\nÉ rapidinho: acesse Minha Conta, abra sua matrícula e assine. Qualquer dúvida, fale com seu professor.' },
  { key: 'aula-4', moment: 'Quarta aula', kind: 'jornada', title: 'Uma etapa muito importante!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nNossa quarta aula está chegando e teremos uma etapa muito importante da nossa caminhada!\n\nNeste encontro, serão entregues os ingressos impressos destinados à comercialização do nosso baile de formatura.\n\nSua presença é muito importante para receber os ingressos e todas as orientações do professor.\n\nLembre-se de que o termo de compromisso precisa estar assinado na plataforma.\n\nContamos com você!' },
  { key: 'entrega-confirmada', moment: 'Entrega confirmada', kind: 'jornada', title: 'Ingressos recebidos!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nConfirmamos a entrega de {{quantidade_recebidos}} ingresso(s) do baile de formatura, totalizando {{valor_total}}.\n\nVocê pode acompanhar cada código, o que já foi acertado e o saldo restante em Minha Conta. Bora encher o salão!' },
  { key: 'aula-5', moment: 'Quinta aula', kind: 'jornada', title: 'Metade da caminhada!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nChegamos à metade da nossa caminhada! Que orgulho ver o quanto vocês já evoluíram.\n\nHoje tem aula às {{horario}}. Conte para os amigos sobre o baile de formatura — cada ingresso é um convite para celebrar com a gente.' },
  { key: 'aula-6', moment: 'Sexta aula', kind: 'jornada', title: 'A formatura vem aí!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nOs preparativos da formatura já começaram! Revise na plataforma o nome que vai no certificado, seu par e seus padrinhos.\n\nTe esperamos hoje às {{horario}}.' },
  { key: 'aula-7-financeiro', moment: 'Sétima aula', kind: 'financeiro', title: 'Organizando a nossa festa',
    text: 'Olá, {{primeiro_nome}}!\n\nNossa formatura está chegando e queremos organizar uma linda festa.\n\nVocê possui {{quantidade_pendentes}} ingressos pendentes, totalizando {{saldo_devedor}}.\n\nVocê poderá realizar o acerto diretamente com seu professor ou solicitar a quitação pela plataforma.\n\nO prazo final será nossa décima aula.\n\nAgradecemos seu compromisso e colaboração! 💚' },
  { key: 'aula-8-financeiro', moment: 'Oitava aula', kind: 'financeiro', title: 'Lembrete carinhoso do acerto',
    text: 'Olá, {{primeiro_nome}}!\n\nPassando para lembrar, com carinho, que ainda constam {{quantidade_pendentes}} ingresso(s) pendente(s), no total de {{saldo_devedor}}.\n\nO acerto pode ser feito com seu professor ou pela plataforma, em Solicitar quitação. O prazo final é a décima aula ({{prazo_final}}).\n\nObrigado por fazer parte! 💚' },
  { key: 'aula-9-prazo', moment: 'Nona aula', kind: 'financeiro', title: 'O prazo final está chegando',
    text: 'Olá, {{primeiro_nome}}!\n\nFaltam poucos dias para o prazo final de acerto dos ingressos: {{prazo_final}}, na nossa décima aula.\n\nSaldo em aberto: {{saldo_devedor}} ({{quantidade_pendentes}} ingresso(s)).\n\nSe precisar de ajuda, converse com seu professor. Estamos juntos! 💚' },
  { key: 'vespera-aula-10-coquetel', moment: 'Véspera da décima aula', kind: 'celebracao', title: 'Um convite especial para você',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nParece que foi ontem que demos nossos primeiros passos juntos!\n\nEstamos chegando à nossa décima e última aula, encerrando uma caminhada repleta de aprendizado, amizades e amor pela nossa tradição.\n\nPara celebrar esse momento tão especial, preparamos um coquetel de encerramento com toda a nossa turma!\n\nSua presença tornará esse momento ainda mais especial.\n\nEsperamos você para celebrar tudo o que construímos juntos!' },
  { key: 'aula-10-celebracao', moment: 'Décima aula', kind: 'celebracao', title: 'Hoje a gente celebra!',
    text: 'Bom dia, {{primeiro_nome}}! 💚\n\nHoje é dia de celebrar! Última aula, coquetel de encerramento e muita gratidão por cada passo dado juntos.\n\nTe esperamos às {{horario}} em {{local}}.' },
  { key: 'aula-10-prazo', moment: 'Décima aula', kind: 'financeiro', title: 'Hoje é o prazo final de acerto',
    text: 'Olá, {{primeiro_nome}}!\n\nHoje é o prazo final para o acerto dos ingressos da formatura. Constam {{quantidade_pendentes}} ingresso(s) pendente(s), totalizando {{saldo_devedor}}.\n\nVocê pode acertar com seu professor na aula de hoje ou solicitar a quitação pela plataforma. Obrigado pelo compromisso! 💚' },
  { key: 'pos-coquetel', moment: 'Após o coquetel', kind: 'celebracao', title: 'Obrigado por essa caminhada',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nQue noite especial! Obrigado por cada sorriso, cada passo e cada abraço ao longo dessas dez aulas.\n\nAgora é hora de brilhar no baile de formatura. As orientações estão na plataforma.\n\n' + hug },
  { key: 'terceira-falta', moment: 'Terceira falta', kind: 'jornada', title: 'Sentimos sua falta',
    text: 'Olá, {{primeiro_nome}}! Tudo bem com você?\n\nSentimos sua falta em nossos encontros e gostaríamos de saber como você está.\n\nIdentificamos que você possui {{faltas}} faltas registradas.\n\nSua presença é muito importante para nossa caminhada. Caso esteja enfrentando alguma dificuldade, converse com seu professor.\n\nEstamos à disposição para ajudar e esperamos encontrar você novamente em breve! 💚' },
  { key: 'quitacao-solicitada', moment: 'Solicitação de quitação', kind: 'pedido', title: 'Recebemos sua solicitação',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nRecebemos sua solicitação de quitação de {{valor_solicitacao}}. Seu professor vai analisar e, após a aprovação, o link de pagamento ficará disponível na plataforma.' },
  { key: 'quitacao-aprovada', moment: 'Solicitação aprovada', kind: 'pedido', title: 'Seu link de pagamento está pronto',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nSua solicitação de quitação foi aprovada. O link de pagamento de {{valor_solicitacao}} já está disponível em Minha Conta.\n\nAssim que o pagamento for confirmado, os ingressos são baixados automaticamente.' },
  { key: 'quitacao-confirmada', moment: 'Quitação confirmada', kind: 'pedido', title: 'Pagamento confirmado. Obrigado!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nConfirmamos o pagamento de {{valor_solicitacao}}. Os ingressos correspondentes já constam como liquidados na plataforma.\n\nMuito obrigado pelo compromisso com a nossa formatura!' },
  { key: 'vespera-formatura', moment: 'Véspera da formatura', kind: 'celebracao', title: 'Amanhã é o baile de formatura!',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nAmanhã é o nosso baile de formatura! Confira na plataforma o horário, o local e as orientações da cerimônia.\n\nPrepare a pilcha e o coração: vai ser inesquecível!' },
  { key: 'dia-formatura', moment: 'Dia da formatura', kind: 'celebracao', title: 'Hoje é dia de formatura!',
    text: 'Bom dia, {{primeiro_nome}}! 💚\n\nHoje é o grande dia da sua formatura! Celebre cada passo dessa caminhada — você merece.\n\nNos vemos no salão!' },
  { key: 'pedido-confirmado', moment: 'Pedido pago', kind: 'pedido', title: 'Pedido confirmado',
    text: 'Olá, {{primeiro_nome}}! 💚\n\nSeu pedido foi confirmado. Os itens liberados já estão em Minha Conta.' }
];

export function templateFor(data: LocalData, key: string) {
  const base = templates.find(item => item.key === key);
  if (!base) throw new Error(`Modelo de mensagem desconhecido: ${key}`);
  return { ...base, ...data.templates?.[key] };
}

export const render = (value: string, vars: Record<string, string | number>) =>
  value.replace(/\{\{(\w+)\}\}/g, (match, name: string) => name in vars ? String(vars[name]) : match);
