import { uid } from './accounts';
import { accessStatus, accessStatusLabels, pendingFields } from './clients';
import { dealSummary, deliveryLabels, deliveryLesson, settlementLabels } from './courseRules';
import { paymentLink } from './emails';
import { fillFields } from './messages';
import { restrictionsOf, studentStatusLabels } from './pendencies';
import { termState, termStateLabels } from './termNotices';
import type { Automation, Campaign, CommCategory, CommChannel, CommSettings, CommSubject, CommTiming, Condition, ConditionGroup, ConditionOp, Enrollment, Group, LocalData, LocalOrder, MessagePermission, Notice } from './types';
import { messagePermissions } from './types';
import { siteOf, whatsappNumber } from './welcome';
import { profileOf } from './workflow';
import { isGenericPhone } from '../../utils/validators';

// Serviço central da comunicação (TASK 03, RN12–RN15): catálogo de eventos da plataforma, condições estruturadas,
// variáveis dinâmicas, programação e revalidação. Automações, disparos e avisos do sistema viram registros de `notices`
// (uma só base de mensagens, tabela avisos) e saem pela mesma fila (whatsappQueue.ts + server/whatsapp.ts e email.ts).
// Nada aqui executa código digitado pela equipe: condições são campo + operador + valor, conferidos contra o catálogo.

export const categoryLabels: Record<CommCategory, string> = {
  CLIENTES: 'Clientes', INSCRICOES: 'Inscrições', CURSOS: 'Cursos e turmas', PRESENCAS: 'Presenças e faltas', INGRESSOS: 'Combinado de ingressos', TERMOS: 'Termos de compromisso',
  OCORRENCIAS: 'Ocorrências e bloqueios', FINANCEIRO: 'Financeiro', LOJA: 'Loja', EVENTOS: 'Bailes e eventos', FORMATURAS: 'Formaturas', COMUNICADOS: 'Comunicados', ATENDIMENTO: 'Atendimento'
};
export const commChannelLabels: Record<CommChannel, string> = { WHATSAPP: 'WhatsApp', EMAIL: 'E-mail', CENTRAL: 'Central do aluno (Minha Conta)' };
export const subjectLabels: Record<CommSubject, string> = { INSCRICAO: 'Alunos (por inscrição)', CLIENTE: 'Clientes', PEDIDO: 'Pedidos e compradores' };
export const opLabels: Record<ConditionOp, string> = { eq: 'é igual a', ne: 'é diferente de', gt: 'maior que', gte: 'maior ou igual a', lt: 'menor que', lte: 'menor ou igual a', between: 'está entre', filled: 'está preenchido', pending: 'está pendente', done: 'está concluído', overdue: 'está vencido' };

// Motivos sugeridos por assunto (os mesmos nas automações e nos disparos manuais).
export const reasonsByCategory: Record<CommCategory, string[]> = {
  CLIENTES: ['Boas-vindas', 'Cadastro incompleto', 'Acesso à plataforma', 'Comunicado'],
  INSCRICOES: ['Inscrição reservada', 'Cobrança da inscrição', 'Inscrição confirmada', 'Ficha e comprovante', 'Orientações iniciais'],
  CURSOS: ['Lembrete de aula', 'Aula reagendada', 'Orientações da turma', 'Comunicado à turma'],
  PRESENCAS: ['Agradecimento pela presença', 'Aviso de ausência', 'Acompanhamento de frequência'],
  INGRESSOS: ['Orientação de entrega', 'Ingressos recebidos', 'Ingressos não recebidos', 'Lembrete de acerto', 'Acerto parcial', 'Compromisso concluído', 'Prazo vencido', 'Benefício disponível', 'Resumo do combinado'],
  TERMOS: ['Solicitar assinatura', 'Termo pendente', 'Termo formalizado'],
  OCORRENCIAS: ['Solicitar regularização', 'Inscrição bloqueada', 'Inscrição desbloqueada'],
  FINANCEIRO: ['Cobrança', 'Comprovante', 'Pagamento confirmado', 'Estorno'],
  LOJA: ['Pedido confirmado', 'Pedido pronto para retirada', 'Situação do pedido'],
  EVENTOS: ['Divulgação de baile', 'Evento próximo', 'Ingresso disponível', 'Mudança no evento'],
  FORMATURAS: ['Orientações de formatura', 'Coquetel', 'Encerramento do curso'],
  COMUNICADOS: ['Comunicado geral', 'Aviso importante'],
  ATENDIMENTO: ['Retorno do atendimento', 'Mensagem pronta']
};

// ---------- Condições ----------
// As listas de opções que vêm de outros módulos são lidas na hora (getter): há importação circular entre eles e, no
// carregamento do build, o valor importado ainda não existe.
type FieldDef = { label: string; subject: CommSubject; kind: 'numero' | 'opcao' | 'estado'; options?: Record<string, string>; ops: ConditionOp[]; lesson?: boolean };
const num: ConditionOp[] = ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'between'];
const opt: ConditionOp[] = ['eq', 'ne'];
export const conditionFields: Record<string, FieldDef> = {
  situacao: { label: 'Situação da inscrição', subject: 'INSCRICAO', kind: 'opcao', options: { ATIVA: 'Ativa', CANCELADA: 'Cancelada' }, ops: opt },
  situacao_aluno: { label: 'Situação do aluno', subject: 'INSCRICAO', kind: 'opcao', get options() { return studentStatusLabels; }, ops: opt },
  pagamento: { label: 'Pagamento da inscrição', subject: 'INSCRICAO', kind: 'estado', options: { PAGO: 'Pago', PENDENTE: 'A pagar', CORTESIA: 'Cortesia' }, ops: [...opt, 'pending', 'done'] },
  termo: { label: 'Termo de compromisso', subject: 'INSCRICAO', kind: 'estado', get options() { return termStateLabels; }, ops: [...opt, 'pending', 'done'] },
  entrega: { label: 'Recebimento dos ingressos', subject: 'INSCRICAO', kind: 'estado', get options() { return deliveryLabels; }, ops: [...opt, 'pending', 'done'] },
  acerto: { label: 'Acerto do compromisso', subject: 'INSCRICAO', kind: 'estado', get options() { return settlementLabels; }, ops: [...opt, 'pending', 'done', 'overdue'] },
  saldo_compromisso: { label: 'Ingressos que faltam para o compromisso', subject: 'INSCRICAO', kind: 'numero', ops: num },
  ingressos_recebidos: { label: 'Ingressos recebidos', subject: 'INSCRICAO', kind: 'numero', ops: num },
  ingressos_acertados: { label: 'Ingressos acertados', subject: 'INSCRICAO', kind: 'numero', ops: num },
  faltas: { label: 'Faltas (aulas encerradas)', subject: 'INSCRICAO', kind: 'numero', ops: num },
  faltas_justificadas: { label: 'Faltas justificadas', subject: 'INSCRICAO', kind: 'numero', ops: num },
  presencas: { label: 'Presenças', subject: 'INSCRICAO', kind: 'numero', ops: num },
  presenca_aula: { label: 'Presença na aula de referência', subject: 'INSCRICAO', kind: 'opcao', options: { PRESENTE: 'Presente', FALTA: 'Ausente', JUSTIFICADA: 'Falta justificada', SEM_REGISTRO: 'Sem registro' }, ops: opt, lesson: true },
  bloqueio: { label: 'Bloqueio da inscrição', subject: 'INSCRICAO', kind: 'opcao', options: { BLOQUEADA: 'Bloqueada', LIVRE: 'Sem bloqueio' }, ops: opt },
  ocorrencias: { label: 'Ocorrências abertas', subject: 'INSCRICAO', kind: 'numero', ops: num },
  email: { label: 'E-mail', subject: 'INSCRICAO', kind: 'estado', ops: ['filled'] },
  acesso: { label: 'Acesso à plataforma', subject: 'CLIENTE', kind: 'opcao', get options() { return accessStatusLabels; }, ops: opt },
  cadastro: { label: 'Cadastro', subject: 'CLIENTE', kind: 'estado', options: { COMPLETO: 'Completo', INCOMPLETO: 'Incompleto' }, ops: [...opt, 'pending', 'done'] },
  aluno: { label: 'Perfil de aluno', subject: 'CLIENTE', kind: 'opcao', options: { SIM: 'É aluno', NAO: 'Não é aluno' }, ops: opt },
  email_cliente: { label: 'E-mail', subject: 'CLIENTE', kind: 'estado', ops: ['filled'] },
  pedido: { label: 'Situação do pedido', subject: 'PEDIDO', kind: 'estado', options: { PAGO: 'Pago', PENDENTE: 'Aguardando pagamento', CANCELADO: 'Cancelado', EXPIRADO: 'Expirado', ESTORNADO: 'Estornado' }, ops: [...opt, 'pending', 'done'] },
  tipo_pedido: { label: 'Tipo do pedido', subject: 'PEDIDO', kind: 'opcao', options: { LOJA: 'Produtos da loja', INGRESSOS: 'Ingressos', INSCRICAO: 'Inscrição em turma', CURSO_ONLINE: 'Curso online' }, ops: opt },
  retirada: { label: 'Retirada dos produtos', subject: 'PEDIDO', kind: 'opcao', options: { SEPARAR: 'A separar', PRONTO: 'Pronto para retirada', ENTREGUE: 'Entregue' }, ops: opt },
  total: { label: 'Valor do pedido', subject: 'PEDIDO', kind: 'numero', ops: num }
};

// ---------- Catálogo de eventos (somente os integrados ao backend) ----------
// EVENTO: disparado pela própria operação (fireEvent). AGENDA: verificado pelo relógio (sweepAutomations), com âncora.
export type CommEventDef = { label: string; category: CommCategory; subject: CommSubject; kind: 'EVENTO' | 'AGENDA'; description: string; lesson?: boolean; anchor?: 'AULA' | 'PRAZO' | 'BAILE' | 'TERMO'; timings: CommTiming['mode'][]; repeat?: boolean };
const now0: CommTiming['mode'][] = ['IMEDIATO', 'DEPOIS'];
export const commEvents: Record<string, CommEventDef> = {
  'cliente.cadastrado': { label: 'Cliente cadastrado', category: 'CLIENTES', subject: 'CLIENTE', kind: 'EVENTO', description: 'Conta criada no site, pelo login social ou pela equipe.', timings: now0 },
  'inscricao.reservada': { label: 'Inscrição reservada (pagamento pendente)', category: 'INSCRICOES', subject: 'PEDIDO', kind: 'EVENTO', description: 'Inscrição reservada pelo site ou com link de pagamento da equipe.', timings: now0 },
  'inscricao.confirmada': { label: 'Inscrição confirmada', category: 'INSCRICOES', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Pagamento confirmado, cortesia autorizada ou baixa da equipe: a matrícula foi criada.', timings: now0 },
  'inscricao.cancelada': { label: 'Inscrição cancelada', category: 'INSCRICOES', subject: 'INSCRICAO', kind: 'EVENTO', description: 'A inscrição foi cancelada (estorno ou decisão da equipe).', timings: now0 },
  'aula.proxima': { label: 'Aula próxima', category: 'CURSOS', subject: 'INSCRICAO', kind: 'AGENDA', anchor: 'AULA', lesson: true, description: 'Antes de uma aula programada (qualquer aula, uma aula específica ou a aula da entrega). Aula reagendada muda a programação; aula encerrada não recebe lembrete.', timings: ['ANTES'] },
  'aula.encerrada': { label: 'Aula encerrada (chamada consolidada)', category: 'PRESENCAS', subject: 'INSCRICAO', kind: 'EVENTO', lesson: true, description: 'Ao encerrar a chamada. Use a condição "Presença na aula de referência" para separar presentes e ausentes.', timings: now0 },
  'curso.concluido': { label: 'Curso concluído', category: 'FORMATURAS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Ao encerrar a última aula da turma.', timings: now0 },
  'ingressos.recebidos': { label: 'Recebimento dos ingressos confirmado', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Entrega individual registrada com a assinatura do recebimento.', timings: now0 },
  'ingressos.nao_recebidos': { label: 'Ingressos não recebidos', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Encerramento da aula da entrega sem o recebimento assinado.', timings: now0 },
  'baixa.aprovada': { label: 'Baixa de ingressos aprovada', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'A equipe confirmou o pagamento de ingressos do aluno.', timings: now0 },
  'compromisso.concluido': { label: 'Compromisso mínimo concluído', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'A baixa fez o aluno atingir o compromisso mínimo.', timings: now0 },
  'beneficio.concedido': { label: 'Benefício concedido', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Cortesia ou mesa liberada pelas vendas.', timings: now0 },
  'acerto.prazo_proximo': { label: 'Prazo de acerto próximo', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'AGENDA', anchor: 'PRAZO', description: 'Antes do prazo de acerto (dia do baile, na hora configurada na turma). Combine com "Acerto do compromisso está pendente".', timings: ['ANTES'] },
  'acerto.prazo_vencido': { label: 'Prazo de acerto vencido', category: 'INGRESSOS', subject: 'INSCRICAO', kind: 'AGENDA', anchor: 'PRAZO', description: 'Depois do prazo de acerto, só para quem ainda tem saldo obrigatório.', timings: ['DEPOIS'] },
  'termo.pendente': { label: 'Termo pendente', category: 'TERMOS', subject: 'INSCRICAO', kind: 'AGENDA', anchor: 'TERMO', repeat: true, description: 'Depois que o termo fica disponível (fim da 1ª aula ou liberação), enquanto não for formalizado. Pode repetir com intervalo e limite.', timings: ['DEPOIS'] },
  'termo.assinado': { label: 'Termo formalizado', category: 'TERMOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Assinatura, aceite eletrônico ou termo físico validado.', timings: now0 },
  'excecao.concedida': { label: 'Autorização excepcional concedida', category: 'TERMOS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'A administração liberou crachá, entrega ou área do aluno sem o termo (não conta como termo assinado).', timings: now0 },
  'inscricao.bloqueada': { label: 'Inscrição bloqueada', category: 'OCORRENCIAS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Bloqueio da coordenação ou ingressos não recebidos na aula da entrega.', timings: now0 },
  'inscricao.desbloqueada': { label: 'Inscrição desbloqueada', category: 'OCORRENCIAS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Reativação pela equipe. Use "Bloqueio da inscrição é Sem bloqueio" para não avisar quem ainda tem outra restrição.', timings: now0 },
  'ocorrencia.aberta': { label: 'Ocorrência aberta', category: 'OCORRENCIAS', subject: 'INSCRICAO', kind: 'EVENTO', description: 'Ocorrência registrada em Alunos.', timings: now0 },
  'pedido.confirmado': { label: 'Pedido confirmado', category: 'LOJA', subject: 'PEDIDO', kind: 'EVENTO', description: 'Pagamento de produtos, ingressos ou curso online confirmado.', timings: now0 },
  'pedido.pronto': { label: 'Pedido pronto para retirada', category: 'LOJA', subject: 'PEDIDO', kind: 'EVENTO', description: 'A equipe marcou os produtos como separados.', timings: now0 },
  'evento.proximo': { label: 'Baile da turma próximo', category: 'EVENTOS', subject: 'INSCRICAO', kind: 'AGENDA', anchor: 'BAILE', description: 'Antes do baile vinculado à turma.', timings: ['ANTES'] }
};

// ---------- Variáveis ----------
export const variableGroups: Array<{ title: string; subject?: CommSubject; categories?: CommCategory[]; vars: Record<string, string> }> = [
  { title: 'Pessoa', vars: { nome: 'Primeiro nome', primeiro_nome: 'Primeiro nome', nome_completo: 'Nome completo', whatsapp: 'WhatsApp', email: 'E-mail', link_acesso: 'Link da Minha Conta (só para quem tem acesso liberado)' } },
  { title: 'Inscrição', subject: 'INSCRICAO', vars: { codigo_inscricao: 'Código da matrícula', turma: 'Turma', valor_inscricao: 'Valor da inscrição', forma_pagamento: 'Forma de pagamento', situacao_inscricao: 'Situação do aluno', link_ficha: 'Link da ficha na Minha Conta', link_pagamento: 'Link de pagamento (inscrição a pagar)' } },
  { title: 'Aulas', subject: 'INSCRICAO', vars: { numero_aula: 'Número da aula de referência', data_aula: 'Data da aula', horario_aula: 'Horário da aula', local_aula: 'Local da aula', proxima_aula: 'Data e hora da próxima aula', total_presencas: 'Total de presenças', total_faltas: 'Total de faltas' } },
  { title: 'Combinado de ingressos', subject: 'INSCRICAO', vars: { evento: 'Baile da turma', ingressos_previstos: 'Ingressos previstos', ingressos_recebidos: 'Ingressos recebidos (com recibo)', compromisso: 'Compromisso mínimo', ingressos_acertados: 'Ingressos acertados', ingressos_sem_baixa: 'Ingressos sem baixa', saldo_compromisso: 'Ingressos que faltam para o compromisso', valor_unitario: 'Valor de cada ingresso', valor_acertado: 'Valor acertado', valor_pendente: 'Saldo obrigatório em R$', percentual_compromisso: 'Percentual do compromisso', prazo_acerto: 'Prazo de acerto' } },
  { title: 'Termo', subject: 'INSCRICAO', vars: { situacao_termo: 'Situação do termo', link_termo: 'Link individual de aceite (criado no envio)', validade_link: 'Validade do link' } },
  { title: 'Pendências', subject: 'INSCRICAO', vars: { motivo_pendencia: 'Pendências restritivas', motivo_bloqueio: 'Motivo do bloqueio', orientacao_regularizacao: 'Como regularizar', situacao_ocorrencia: 'Ocorrências abertas' } },
  { title: 'Pedido e evento', subject: 'PEDIDO', vars: { numero_pedido: 'Número do pedido', nome_evento: 'Evento', data_evento: 'Data do evento', horario_evento: 'Horário do evento', local_evento: 'Local do evento', link_ingresso: 'Link dos ingressos na Minha Conta', link_pedido: 'Link dos pedidos na Minha Conta' } }
];
export const variablesFor = (subject: CommSubject) => variableGroups.filter(group => !group.subject || group.subject === subject || (subject === 'INSCRICAO' && group.title === 'Pedido e evento'));
export const allVariables = new Set(variableGroups.flatMap(group => Object.keys(group.vars)));
export const usedVariables = (value: string) => [...new Set([...value.matchAll(/\{([a-z_]+)\}/g)].map(match => match[1]))];
// O link do termo é criado só na hora do envio (token novo, guardado como hash); na prévia e no registro fica o marcador.
export const termLinkMarker = '[link individual de aceite]';

const zone = 'America/Sao_Paulo';
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dateOf = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('pt-BR', { timeZone: zone }) : '';
const timeOf = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: zone }) : '';
const firstName = (name?: string) => (name ?? '').trim().split(/\s+/)[0] ?? '';
const orderCode = (id: number) => `CG-${String(id).padStart(4, '0')}`;
const paymentNames: Record<string, string> = { PIX: 'Pix', DEBITO: 'Cartão de débito', CREDITO: 'Cartão de crédito', CARTAO: 'Cartão', DINHEIRO: 'Dinheiro', TRANSFERENCIA: 'Transferência', CORTESIA: 'Cortesia' };
const paymentName = (order?: LocalOrder) => order ? paymentNames[order.payment ?? order.method ?? ''] ?? '' : '';
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export type Subject = { enrollmentId?: string; accountId?: string; orderId?: number };
export type CommContext = { lessonId?: string; lessonNumber?: number; anchor?: string };

export const groupOfOrder = (data: LocalData, order?: LocalOrder) => order?.items[0]?.itemType === 'DANCE' ? data.groups.find(item => item.id === order.items[0].eventId) : undefined;
function lessonOf(group: Group | undefined, ctx: CommContext) {
  if (!group) return undefined;
  if (ctx.lessonId) { const index = group.lessons.findIndex(item => item.id === ctx.lessonId); return index >= 0 ? { lesson: group.lessons[index], number: index + 1 } : undefined; }
  if (ctx.lessonNumber) { const lesson = group.lessons[ctx.lessonNumber - 1]; return lesson ? { lesson, number: ctx.lessonNumber } : undefined; }
  return undefined;
}
// Faltas e presenças só das aulas encerradas depois da inscrição (aulas futuras e anteriores não contam).
export function attendanceStats(group: Group | undefined, enrollment: Enrollment) {
  const closed = (group?.lessons ?? []).filter(lesson => lesson.status === 'ENCERRADA' && Date.parse(lesson.closedAt ?? lesson.date) >= Date.parse(enrollment.joinedAt) - 86_400_000);
  const count = (state: string) => closed.filter(lesson => enrollment.attendance[lesson.id]?.state === state).length;
  return { presencas: count('PRESENTE'), faltas: count('FALTA'), justificadas: count('JUSTIFICADA') };
}
export const enrollmentOrderStatus = (data: LocalData, enrollment: Enrollment) => {
  const order = data.orders.find(item => item.id === enrollment.orderId);
  return order?.courtesy || order?.payment === 'CORTESIA' ? 'CORTESIA' : order?.status === 'PAGO' || !order ? 'PAGO' : 'PENDENTE';
};
const orderKind = (order: LocalOrder) => order.items.some(item => item.itemType === 'DANCE') ? 'INSCRICAO' : order.items.some(item => item.itemType === 'EVENT') ? 'INGRESSOS' : order.items.some(item => item.itemType === 'ONLINE_COURSE') ? 'CURSO_ONLINE' : 'LOJA';

// Destinatário de cada assunto: nome, WhatsApp e e-mail atuais do cadastro.
export function recipientOf(data: LocalData, subject: Subject) {
  const enrollment = subject.enrollmentId ? data.enrollments.find(item => item.id === subject.enrollmentId) : undefined;
  const order = subject.orderId ? data.orders.find(item => item.id === subject.orderId) : undefined;
  const account = data.accounts.find(item => item.id === (subject.accountId ?? enrollment?.accountId ?? order?.accountId));
  const name = enrollment?.participant.name || account?.profile.name || order?.participants?.[0]?.name || '';
  const rawPhone = enrollment?.participant.phone || account?.profile.phone || order?.participants?.[0]?.phone || '';
  const phone = isGenericPhone(rawPhone) ? '' : whatsappNumber(rawPhone);
  const email = (enrollment?.participant.email || account?.profile.email || '').trim().toLowerCase();
  return { enrollment, order, account, name, phone, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/@(interno|equipe)\./.test(email) ? email : '' };
}

// Valores de cada campo de condição para um assunto (lidos dos serviços de cada regra; nada é copiado).
export function fieldValue(data: LocalData, field: string, subject: Subject, ctx: CommContext = {}): string | number | undefined {
  const { enrollment, order, account, email } = recipientOf(data, subject);
  if (conditionFields[field]?.subject === 'INSCRICAO') {
    if (!enrollment) return undefined;
    const group = data.groups.find(item => item.id === enrollment.groupId);
    if (field === 'situacao') return enrollment.status;
    if (field === 'situacao_aluno') return restrictionsOf(data, enrollment).status;
    if (field === 'pagamento') return enrollmentOrderStatus(data, enrollment);
    if (field === 'termo') return termState(data, enrollment);
    if (field === 'bloqueio') return restrictionsOf(data, enrollment).blocked ? 'BLOQUEADA' : 'LIVRE';
    if (field === 'ocorrencias') return data.incidents.filter(item => item.enrollmentId === enrollment.id && !item.decision).length;
    if (field === 'email') return email;
    if (['faltas', 'faltas_justificadas', 'presencas'].includes(field)) { const stats = attendanceStats(group, enrollment); return field === 'faltas' ? stats.faltas : field === 'presencas' ? stats.presencas : stats.justificadas; }
    if (field === 'presenca_aula') { const ref = lessonOf(group, ctx); return ref ? enrollment.attendance[ref.lesson.id]?.state ?? 'SEM_REGISTRO' : undefined; }
    const deal = dealSummary(data, enrollment);
    if (field === 'entrega') return deal.delivery;
    if (field === 'acerto') return deal.settlement;
    if (field === 'saldo_compromisso') return deal.pendingCommitment;
    if (field === 'ingressos_recebidos') return deal.received;
    if (field === 'ingressos_acertados') return deal.settled;
    return undefined;
  }
  if (conditionFields[field]?.subject === 'CLIENTE') {
    if (!account) return undefined;
    if (field === 'acesso') return accessStatus(account);
    if (field === 'cadastro') return pendingFields(account.profile).length || account.provisional ? 'INCOMPLETO' : 'COMPLETO';
    if (field === 'aluno') return data.enrollments.some(item => item.accountId === account.id || item.participant.cpf === account.profile.cpf) ? 'SIM' : 'NAO';
    if (field === 'email_cliente') return email;
    return undefined;
  }
  if (!order) return undefined;
  if (field === 'pedido') return order.status;
  if (field === 'tipo_pedido') return orderKind(order);
  if (field === 'retirada') return order.delivery?.status === 'PRONTO' ? 'PRONTO' : order.delivery?.status === 'ENTREGUE' ? 'ENTREGUE' : 'SEPARAR';
  if (field === 'total') return order.total;
  return undefined;
}

const pendingStates: Record<string, string[]> = { pagamento: ['PENDENTE'], termo: ['PENDENTE', 'FISICO_PENDENTE', 'RECUSADO'], entrega: ['NAO_RECEBIDOS', 'SEM_RECIBO', 'LIBERADA', 'BLOQUEADA'], acerto: ['NAO_INICIADO', 'PENDENTE', 'PARCIAL', 'VENCIDO'], cadastro: ['INCOMPLETO'], pedido: ['PENDENTE'] };
const doneStates: Record<string, string[]> = { pagamento: ['PAGO', 'CORTESIA'], termo: ['ASSINADO', 'ACEITO', 'FISICO_VALIDADO'], entrega: ['ENTREGUE'], acerto: ['CONCLUIDO'], cadastro: ['COMPLETO'], pedido: ['PAGO'] };

export function checkCondition(value: string | number | undefined, condition: Condition) {
  const { op } = condition;
  if (op === 'filled') return value !== undefined && String(value).trim() !== '';
  if (value === undefined) return false;
  if (op === 'pending') return (pendingStates[condition.field] ?? []).includes(String(value));
  if (op === 'done') return (doneStates[condition.field] ?? []).includes(String(value));
  if (op === 'overdue') return String(value) === 'VENCIDO';
  if (op === 'eq') return String(value) === String(condition.value ?? '');
  if (op === 'ne') return String(value) !== String(condition.value ?? '');
  const n = Number(value), a = Number(condition.value), b = Number(condition.to);
  if (!Number.isFinite(n) || !Number.isFinite(a)) return false;
  return op === 'gt' ? n > a : op === 'gte' ? n >= a : op === 'lt' ? n < a : op === 'lte' ? n <= a : op === 'between' ? Number.isFinite(b) && n >= Math.min(a, b) && n <= Math.max(a, b) : false;
}
export function matches(data: LocalData, group: ConditionGroup | undefined, subject: Subject, ctx: CommContext = {}) {
  const items = group?.items ?? [];
  if (!items.length) return true;
  const results = items.map(item => checkCondition(fieldValue(data, item.field, subject, ctx), item));
  return group!.mode === 'OU' ? results.some(Boolean) : results.every(Boolean);
}
export const conditionText = (condition: Condition) => {
  const field = conditionFields[condition.field];
  const show = (value?: string | number) => field?.options?.[String(value)] ?? String(value ?? '');
  return `${field?.label ?? condition.field} ${opLabels[condition.op]}${['filled', 'pending', 'done', 'overdue'].includes(condition.op) ? '' : ` ${show(condition.value)}${condition.op === 'between' ? ` e ${show(condition.to)}` : ''}`}`;
};
// Validação no servidor: só campos e operadores do catálogo, valores curtos (nenhuma expressão executável).
export function cleanConditions(input: unknown, subject: CommSubject): ConditionGroup {
  const value = input as Partial<ConditionGroup> | undefined;
  const items = (Array.isArray(value?.items) ? value.items : []).slice(0, 12).map(item => {
    const condition = item as Partial<Condition>;
    const field = conditionFields[String(condition?.field ?? '')];
    if (!field || field.subject !== subject) throw new Error(`Condição desconhecida: ${String(condition?.field ?? '')}.`);
    const op = String(condition.op ?? '') as ConditionOp;
    if (!field.ops.includes(op)) throw new Error(`Operador inválido para ${field.label}.`);
    const cell = (raw: unknown) => raw === undefined || raw === '' ? undefined : field.kind === 'numero' ? (Number.isFinite(Number(raw)) ? Number(raw) : (() => { throw new Error(`Informe um número em ${field.label}.`); })()) : String(raw).slice(0, 40);
    const out: Condition = { field: String(condition.field), op };
    const first = cell(condition.value), second = cell(condition.to);
    if (!['filled', 'pending', 'done', 'overdue'].includes(op)) {
      if (first === undefined) throw new Error(`Informe o valor de ${field.label}.`);
      if (field.options && !(String(first) in field.options)) throw new Error(`Valor inválido em ${field.label}.`);
      out.value = first;
      if (op === 'between') { if (second === undefined) throw new Error(`Informe os dois valores de ${field.label}.`); out.to = second; }
    }
    return out;
  });
  return { mode: value?.mode === 'OU' ? 'OU' : 'E', items };
}

// Resolvedor central das variáveis, sempre com os dados oficiais do assunto (uma inscrição nunca empresta dado de outra).
export function resolveVariables(data: LocalData, subject: Subject, ctx: CommContext = {}): Record<string, string> {
  const { enrollment, order, account, name, phone, email } = recipientOf(data, subject);
  const site = siteOf(data);
  const values: Record<string, string> = { nome: firstName(name), primeiro_nome: firstName(name), nome_completo: name.trim(), whatsapp: phone ? `+${phone}` : '', email };
  const owner = account ?? (enrollment ? data.accounts.find(item => item.profile.cpf === enrollment.participant.cpf) : undefined);
  values.link_acesso = owner && accessStatus(owner) === 'ATIVO' ? `${site}/minha-conta` : '';
  if (enrollment) {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    const enrollmentOrder = data.orders.find(item => item.id === enrollment.orderId);
    const restrictions = restrictionsOf(data, enrollment);
    const stats = attendanceStats(group, enrollment);
    const ref = lessonOf(group, ctx);
    const next = group?.lessons.find(item => item.status === 'AGENDADA' && Date.parse(item.date) > Date.now());
    const deal = dealSummary(data, enrollment);
    const status = enrollmentOrderStatus(data, enrollment);
    Object.assign(values, {
      codigo_inscricao: enrollment.qr, turma: group?.title ?? '', valor_inscricao: enrollmentOrder ? money(enrollmentOrder.total) : '', forma_pagamento: paymentName(enrollmentOrder),
      situacao_inscricao: studentStatusLabels[restrictions.status], link_ficha: `${site}/minha-conta/inscricoes/${enrollment.id}`,
      link_pagamento: status === 'PENDENTE' && enrollmentOrder ? paymentLink(data, enrollmentOrder) : '',
      numero_aula: ref ? `${ref.number}ª aula` : '', data_aula: ref ? dateOf(ref.lesson.date) : '', horario_aula: ref ? timeOf(ref.lesson.date) : '', local_aula: [group?.place, group?.details?.address, group?.city].filter(Boolean).join(' · '),
      proxima_aula: next ? `${dateOf(next.date)} às ${timeOf(next.date)}` : '', total_presencas: String(stats.presencas), total_faltas: String(stats.faltas),
      evento: deal.event?.title ?? '', ingressos_previstos: deal.expected ? plural(deal.expected, 'ingresso') : '', ingressos_recebidos: String(deal.received), compromisso: String(deal.commitment),
      ingressos_acertados: String(deal.settled), ingressos_sem_baixa: String(deal.open), saldo_compromisso: String(deal.pendingCommitment), valor_unitario: deal.unitPrice ? money(deal.unitPrice) : '',
      valor_acertado: money(deal.settledValue), valor_pendente: money(deal.balance), percentual_compromisso: `${deal.percent}%`, prazo_acerto: deal.dueAt ? `${dateOf(deal.dueAt)}, até as ${timeOf(deal.dueAt)}` : '',
      situacao_termo: termStateLabels[termState(data, enrollment)], link_termo: termLinkMarker, validade_link: '72 horas',
      motivo_pendencia: restrictions.reasons.join('; '), motivo_bloqueio: restrictions.blocked ? restrictions.pendencies.filter(item => item.level === 'SUSPENSAO').map(item => item.description).join('; ') : '',
      orientacao_regularizacao: restrictions.blocked || restrictions.blocking.length ? 'procure seu professor ou a coordenação na próxima aula' : '',
      situacao_ocorrencia: String(data.incidents.filter(item => item.enrollmentId === enrollment.id && !item.decision).length),
      nome_evento: deal.event?.title ?? '', data_evento: dateOf(deal.event?.date), horario_evento: timeOf(deal.event?.date), local_evento: [deal.event?.place, deal.event?.city].filter(Boolean).join(' · ')
    });
  }
  if (order) {
    const ticket = data.tickets.find(item => item.orderId === order.id);
    const event = ticket ? data.events.find(item => item.id === ticket.eventId) : undefined;
    Object.assign(values, { numero_pedido: orderCode(order.id), link_pedido: `${site}/minha-conta/pedidos`, link_ingresso: ticket ? `${site}/minha-conta/ingressos` : '',
      ...(event ? { nome_evento: event.title, data_evento: dateOf(event.date), horario_evento: timeOf(event.date), local_evento: [event.place, event.city].filter(Boolean).join(' · ') } : {}) });
  }
  return values;
}

// Mensagem individual: as variáveis usadas precisam ter valor (senão o envio para esta pessoa não sai).
export function renderFor(data: LocalData, template: { title: string; text: string }, subject: Subject, ctx: CommContext = {}) {
  const values = resolveVariables(data, subject, ctx);
  const used = usedVariables(`${template.title}\n${template.text}`);
  const unknown = used.filter(name => !allVariables.has(name));
  const missing = used.filter(name => allVariables.has(name) && !values[name]?.trim());
  return { title: fillFields(template.title, values).trim(), text: fillFields(template.text, values).trim(), missing, unknown, termLink: used.includes('link_termo') };
}

// ---------- Configurações gerais ----------
export const commDefaults: Required<Pick<CommSettings, 'hours' | 'dailyLimit' | 'reminderGapHours' | 'maxAttempts' | 'retentionDays'>> = { hours: { start: '08:00', end: '21:00' }, dailyLimit: 300, reminderGapHours: 24, maxAttempts: 3, retentionDays: 730 };
export const settingsOf = (data: Pick<LocalData, 'commSettings'>) => ({ ...commDefaults, ...data.commSettings, hours: { ...commDefaults.hours, ...data.commSettings?.hours } });
export const brasiliaClock = (at = Date.now()) => new Intl.DateTimeFormat('pt-BR', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(at));
export const withinHours = (data: Pick<LocalData, 'commSettings'>, at = Date.now()) => { const { hours } = settingsOf(data); const clock = brasiliaClock(at); return hours.start <= hours.end ? clock >= hours.start && clock < hours.end : clock >= hours.start || clock < hours.end; };
export const optedOut = (data: Pick<LocalData, 'commSettings'>, phone: string) => Boolean(phone && data.commSettings?.optOut?.some(item => whatsappNumber(item) === phone));

// ---------- Permissões ----------
export const messagePermissionInfo: Record<MessagePermission, { label: string; text: string }> = {
  ver: { label: 'Visualizar atendimentos', text: 'Abre a central de Mensagens e lê as conversas.' },
  responder: { label: 'Responder', text: 'Envia respostas, notas internas e documentos na conversa.' },
  assumir: { label: 'Assumir atendimento', text: 'Assume conversas da fila.' },
  transferir: { label: 'Transferir atendimento', text: 'Muda a fila ou o responsável da conversa.' },
  academico: { label: 'Consultar dados acadêmicos', text: 'Vê turmas, presenças, termos, bloqueios e combinado do contato.' },
  'campanha-criar': { label: 'Criar disparos', text: 'Cria e edita disparos manuais (rascunho).' },
  'campanha-aprovar': { label: 'Aprovar disparos', text: 'Confirma, agenda, pausa e retoma disparos.' },
  'campanha-cancelar': { label: 'Cancelar disparos e mensagens', text: 'Cancela e arquiva disparos e exclui mensagens pendentes da fila, preservando o histórico.' },
  modelos: { label: 'Editar modelos', text: 'Altera o texto das mensagens automáticas e prontas.' },
  'automacao-criar': { label: 'Criar automações', text: 'Cria, edita, duplica e arquiva automações.' },
  'automacao-pausar': { label: 'Ativar e pausar automações', text: 'Ativa, pausa e retoma automações.' },
  integracoes: { label: 'Gerenciar integrações', text: 'Diagnóstico do WhatsApp, e-mail e Instagram, reconexão e configurações gerais.' },
  historico: { label: 'Consultar histórico de envios', text: 'Vê e reprocessa os envios.' }
};
export function defaultMessagePermissions(grants: string[]): MessagePermission[] {
  const list = new Set<MessagePermission>();
  if (grants.includes('automacoes')) ['ver', 'responder', 'assumir', 'transferir', 'academico', 'historico'].forEach(item => list.add(item as MessagePermission));
  if (grants.includes('configuracoes')) messagePermissions.forEach(item => list.add(item));
  return messagePermissions.filter(item => list.has(item));
}
export function messagePermissionsOf(data: LocalData): MessagePermission[] {
  const profile = profileOf(data);
  if (!data.staff || !profile) return [];
  if (profile.id === 'admin') return [...messagePermissions];
  return profile.messagePermissions ? messagePermissions.filter(item => profile.messagePermissions!.includes(item)) : defaultMessagePermissions(profile.grants);
}
export const canMessage = (data: LocalData, permission: MessagePermission) => messagePermissionsOf(data).includes(permission);

// ---------- Registro único das mensagens ----------
export type CommNoticeInput = { key: string; source: 'AUTOMACAO' | 'CAMPANHA'; automationId?: string; campaignId?: string; version?: number; category: CommCategory; reason: string;
  subject: Subject; channels: CommChannel[]; title: string; text: string; at: string; ref?: Notice['ref']; by?: string; documents?: string[] };
export function createCommNotice(data: LocalData, input: CommNoticeInput) {
  if (data.notices.some(item => item.key === input.key)) return false;
  const { phone, email, enrollment, order } = recipientOf(data, input.subject);
  const notice: Notice = { key: input.key, enrollmentId: enrollment?.id, orderId: order?.id ?? input.subject.orderId, accountId: input.subject.accountId ?? enrollment?.accountId ?? order?.accountId,
    title: input.title.slice(0, 140), text: input.text.slice(0, 4000), at: input.at, status: 'AGENDADA', source: input.source, category: input.category, reason: input.reason,
    ...(input.automationId ? { automationId: input.automationId } : {}), ...(input.campaignId ? { campaignId: input.campaignId } : {}), ...(input.version ? { version: input.version } : {}),
    ...(input.ref ? { ref: input.ref } : {}), ...(input.by ? { by: input.by } : {}), ...(input.channels.includes('CENTRAL') && enrollment ? {} : { central: false as const }),
    history: [{ at: new Date().toISOString(), status: 'AGENDADA', note: input.source === 'CAMPANHA' ? 'Destinatário aprovado no disparo.' : 'Criado pela automação.' }] };
  if (input.channels.includes('WHATSAPP')) notice.whatsapp = phone ? (optedOut(data, phone) ? { phone, status: 'DISPENSADA', attempts: 0, error: 'A pessoa pediu para não receber mensagens.' } : { phone, status: 'PENDENTE', attempts: 0 }) : { phone: '', status: 'DISPENSADA', attempts: 0, error: 'Sem WhatsApp válido no cadastro.' };
  if (input.channels.includes('EMAIL') && email) notice.email = { to: email, status: 'AGENDADA', attempts: 0, files: [] };
  if (input.documents?.length) notice.docs = input.documents;
  data.notices.unshift(notice);
  return true;
}
export const noticeSubject = (notice: Notice): Subject => ({ enrollmentId: notice.enrollmentId, orderId: notice.orderId, accountId: notice.enrollmentId || notice.orderId ? undefined : notice.accountId });
export const pushHistory = (notice: Notice, status: string, note?: string, at = new Date().toISOString()) => { (notice.history ??= []).push({ at, status, ...(note ? { note } : {}) }); if (notice.history.length > 30) notice.history.splice(0, notice.history.length - 30); };
export const newCommId = () => uid();

// Campanha e automação em formato curto, para o histórico e a central de atendimento.
export const originLabel = (data: Pick<LocalData, 'automations' | 'campaigns'>, notice: Notice) =>
  notice.source === 'CAMPANHA' ? `Disparo: ${data.campaigns?.find(item => item.id === notice.campaignId)?.name ?? 'manual'}`
    : notice.source === 'AUTOMACAO' ? `Automação: ${data.automations?.find(item => item.id === notice.automationId)?.name ?? 'removida'}` : 'Mensagem automática';
export type { Automation, Campaign };
