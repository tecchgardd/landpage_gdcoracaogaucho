import { nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { command } from './command';
import { deliveryLesson, dealSummary, termSigned } from './courseRules';
import { onDomainEvent } from './domainEvents';
import { allVariables, canMessage, categoryLabels, cleanConditions, commEvents, conditionText, createCommNotice, matches, recipientOf, renderFor, usedVariables, variablesFor, type CommContext, type Subject } from './messaging';
import { messageCatalog, type MessageKey } from './messages';
import { LocalError } from './mode';
import { restrictionsOf, staffGroups } from './pendencies';
import { onCommit, updateLocal } from './storage';
import { termState } from './termNotices';
import { whatsappNumber } from './welcome';
import { commCategories, type Automation, type CommSettings, type CommCategory, type CommChannel, type CommTiming, type ConditionGroup, type Enrollment, type Group, type LocalData, type Notice } from './types';

// RN12: automações. Duas famílias convivem na mesma tela:
//   PADRÃO: os avisos que o código já gerava (inscrição, ingressos, termo...). O texto é o modelo de messages.ts e
//           a equipe pode pausar e retomar o envio externo (WhatsApp/e-mail); as regras de quando sai ficam no código.
//   CRIADAS: a equipe escolhe o evento do catálogo, as condições, o momento, os canais e o texto. Nascem em rascunho.
// Ativar nunca envia nada para trás: só eventos e agendas depois de `activatedAt` geram mensagem.

const zone = 'America/Sao_Paulo';
const hourMs = 3_600_000, dayMs = 86_400_000;
const windowMs = 48 * hourMs;

// ---------- Automações padrão (as que já existiam no código) ----------
export type Builtin = { id: string; label: string; category: CommCategory; event: string; when: string; conditions: string; channels: CommChannel[]; keys: MessageKey[]; match: (key: string) => boolean; obsolete?: string };
const prefix = (...list: string[]) => (key: string) => list.some(item => key.startsWith(item));
export const builtinAutomations: Builtin[] = [
  { id: 'boas-vindas-cadastro', label: 'Boas-vindas do cadastro', category: 'CLIENTES', event: 'Cliente cadastrado', when: 'Logo após o cadastro.', conditions: 'WhatsApp válido. Cliente provisório (WhatsApp de preenchimento) não recebe.', channels: ['WHATSAPP'], keys: ['boas-vindas-cadastro'], match: prefix('boas-vindas:conta:') },
  { id: 'inscricao-reservada', label: 'Inscrição reservada (cobrança)', category: 'INSCRICOES', event: 'Inscrição reservada', when: 'Logo após a reserva.', conditions: 'Inscrição paga ainda pendente; leva o link de pagamento do Asaas ou do site.', channels: ['WHATSAPP', 'EMAIL', 'CENTRAL'], keys: ['whatsapp-inscricao-recebida', 'email-inscricao-recebida', 'inscricao-reservada'], match: prefix('boas-vindas:whatsapp:inscricao:', 'boas-vindas:email:inscricao:', 'link-inscricao:') },
  { id: 'inscricao-confirmada', label: 'Inscrição confirmada (ficha e comprovante)', category: 'INSCRICOES', event: 'Inscrição confirmada', when: 'Logo após a confirmação do pagamento, cortesia ou baixa.', conditions: 'Uma vez por inscrição. O e-mail leva o comprovante e a ficha em PDF; o WhatsApp leva as informações da primeira aula.', channels: ['WHATSAPP', 'EMAIL', 'CENTRAL'], keys: ['boas-vindas-inscricao', 'email-inscricao-confirmada', 'inscricao-confirmada'], match: prefix('boas-vindas:inscricao:', 'boas-vindas:email:confirmacao:', 'inscricao:') },
  { id: 'pedido-confirmado', label: 'Pedido confirmado', category: 'LOJA', event: 'Pedido confirmado', when: 'Logo após o pagamento.', conditions: 'Produtos, cursos online ou ingressos avulsos.', channels: ['WHATSAPP', 'CENTRAL'], keys: ['whatsapp-pedido-confirmado', 'ingressos-confirmados', 'pedido-confirmado'], match: prefix('boas-vindas:whatsapp:pedido:', 'boas-vindas:pedido:', 'pedido:') },
  { id: 'pedido-pronto', label: 'Pedido pronto para retirada', category: 'LOJA', event: 'Pedido pronto para retirada', when: 'Quando a equipe marca os produtos como separados.', conditions: 'Pedido com produtos da loja.', channels: ['WHATSAPP', 'CENTRAL'], keys: ['whatsapp-pedido-pronto', 'pedido-pronto'], match: prefix('boas-vindas:whatsapp:pronto:', 'pedido-pronto:') },
  { id: 'primeira-aula-lembrete', label: 'Lembretes da primeira aula', category: 'CURSOS', event: 'Aula próxima (1ª aula)', when: 'Às 9h da véspera e às 9h do dia.', conditions: 'Só se a aula continua programada; reagendar a turma refaz os lembretes. Para as demais aulas, use as automações do calendário acadêmico.', channels: ['CENTRAL'], keys: ['primeira-aula-vespera', 'primeira-aula-hoje'], match: prefix('D-1:', 'D0:') },
  { id: 'acesso-primeira-aula', label: 'Completar o cadastro na 1ª aula', category: 'CURSOS', event: 'Aula próxima (1ª aula)', when: 'No horário da 1ª aula (ou logo após a inscrição, se a aula já passou).', conditions: 'Só para inscrição da equipe com a opção marcada e aluno ainda sem acesso; o link individual (72 h) é criado na hora do envio.', channels: ['WHATSAPP'], keys: ['acesso-primeira-aula'], match: prefix('acesso:') },
  { id: 'aula-remarcada', label: 'Calendário das aulas alterado', category: 'CURSOS', event: 'Aula com dia ou horário alterado', when: 'Logo após a equipe salvar o calendário com a opção de avisar.', conditions: 'Alunos com inscrição ativa na turma; lista as aulas que mudaram.', channels: ['WHATSAPP', 'EMAIL', 'CENTRAL'], keys: ['aula-remarcada'], match: prefix('calendario:') },
  { id: 'primeira-aula-depois', label: 'Depois da primeira aula (presente e ausente)', category: 'PRESENCAS', event: 'Aula encerrada (1ª aula)', when: 'Ao encerrar a chamada da 1ª aula.', conditions: 'Texto diferente para presentes e ausentes. Para qualquer aula, use as automações do calendário acadêmico.', channels: ['CENTRAL'], keys: ['primeira-aula-presente', 'primeira-aula-ausente'], match: prefix('primeira-aula:') },
  { id: 'faltas', label: 'Alerta de faltas', category: 'PRESENCAS', event: 'Aula encerrada', when: 'Quando o aluno atinge o número de faltas do alerta da turma.', conditions: 'Só aviso de acompanhamento: faltas não bloqueiam a inscrição (TASK 02).', channels: ['CENTRAL'], keys: ['faltas'], match: prefix('faltas:') },
  { id: 'cota-entregue', label: 'Ingressos recebidos', category: 'INGRESSOS', event: 'Recebimento dos ingressos confirmado', when: 'Logo após a entrega com a assinatura do recebimento.', conditions: 'Só sai com o recibo assinado; quem já concluiu o compromisso é dispensado.', channels: ['WHATSAPP', 'CENTRAL'], keys: ['cota-entregue'], match: prefix('cota:'), obsolete: '"Ingressos entregues" (cota-disponivel) era da entrega automática, desligada na TASK 02.' },
  { id: 'cota-lembrete', label: 'Lembrete do prazo de acerto', category: 'INGRESSOS', event: 'Prazo de acerto próximo', when: 'Às 9h dos dias escolhidos antes do prazo.', conditions: 'Só para quem ainda tem saldo obrigatório (compromisso mínimo pendente).', channels: ['WHATSAPP', 'CENTRAL'], keys: ['cota-lembrete'], match: key => key.startsWith('cota-prazo:') && !key.endsWith(':vencido') },
  { id: 'cota-prazo-vencido', label: 'Prazo de acerto vencido', category: 'INGRESSOS', event: 'Prazo de acerto vencido', when: 'No dia seguinte ao prazo.', conditions: 'Só com saldo obrigatório real.', channels: ['WHATSAPP', 'CENTRAL'], keys: ['cota-prazo-vencido'], match: key => key.startsWith('cota-prazo:') && key.endsWith(':vencido') },
  { id: 'baixa-confirmada', label: 'Baixa de ingressos confirmada', category: 'INGRESSOS', event: 'Baixa de ingressos aprovada', when: 'Quando a equipe confirma a baixa.', conditions: '—', channels: ['CENTRAL'], keys: ['baixa-confirmada'], match: prefix('cota-paga:') },
  { id: 'beneficio', label: 'Benefícios (cortesia, mesa, revisão)', category: 'INGRESSOS', event: 'Benefício concedido', when: 'Quando a equipe decide o benefício.', conditions: 'Segue a configuração comercial da turma (cortesia a cada N pagos).', channels: ['CENTRAL'], keys: ['beneficio-cortesia', 'beneficio-mesa', 'beneficio-recusado'], match: prefix('beneficio:') },
  { id: 'termo-enviado', label: 'Termo enviado com prazo', category: 'TERMOS', event: 'Termo disponibilizado', when: 'Quando a equipe envia o termo com prazo.', conditions: 'Não sai para quem já formalizou.', channels: ['WHATSAPP', 'CENTRAL'], keys: ['termo-enviado'], match: prefix('termo:') },
  { id: 'termo-lembrete', label: 'Lembretes do prazo do termo', category: 'TERMOS', event: 'Termo pendente', when: 'Às 9h dos dias escolhidos antes do prazo e no dia seguinte ao prazo.', conditions: 'Só enquanto o termo não for formalizado (autorização excepcional não conta como assinatura).', channels: ['WHATSAPP', 'CENTRAL'], keys: ['termo-lembrete', 'termo-prazo-vencido'], match: prefix('termo-prazo:') },
  { id: 'termo-lembrete-aula', label: 'Termo pendente ao encerrar as aulas 1 a 4', category: 'TERMOS', event: 'Aula encerrada', when: 'Ao encerrar as aulas 1 a 4.', conditions: 'Turma com termo obrigatório e lembretes ligados; só termo pendente.', channels: ['WHATSAPP', 'EMAIL'], keys: ['termo-lembrete-aula'], match: prefix('termo-lembrete:') },
  { id: 'termo-confirmacao', label: 'Termo formalizado', category: 'TERMOS', event: 'Termo formalizado', when: 'Logo após a assinatura, o aceite ou a validação do termo físico.', conditions: 'Só com o registro efetivo da formalização.', channels: ['WHATSAPP', 'EMAIL'], keys: ['termo-confirmacao'], match: prefix('termo-confirmacao:') },
  { id: 'aluno-bloqueado', label: 'Inscrição bloqueada', category: 'OCORRENCIAS', event: 'Inscrição bloqueada', when: 'Logo após o bloqueio.', conditions: 'Motivo real do bloqueio; não sai se o bloqueio já foi resolvido.', channels: ['WHATSAPP'], keys: ['aluno-bloqueado'], match: prefix('boas-vindas:bloqueio:') },
  { id: 'aluno-reativado', label: 'Inscrição reativada', category: 'OCORRENCIAS', event: 'Inscrição desbloqueada', when: 'Logo após a reativação.', conditions: 'Não sai se ainda houver outro bloqueio na inscrição.', channels: ['WHATSAPP'], keys: ['aluno-reativado'], match: prefix('boas-vindas:reativacao:') }
];
export const builtinOf = (key: string) => key.startsWith('auto:') || key.startsWith('camp:') ? undefined : builtinAutomations.find(item => item.match(key));
export const builtinStatus = (data: Pick<LocalData, 'commSettings'>, id: string) => data.commSettings?.builtins?.[id] ?? 'ATIVA';
// Modelos que não pertencem a nenhuma automação: textos prontos dos botões da equipe e mensagens do termo por link.
export const teamTemplateKeys = (Object.keys(messageCatalog) as MessageKey[]).filter(key => key !== 'cota-disponivel' && !builtinAutomations.some(item => item.keys.includes(key)));

// ---------- Calendário acadêmico (modelos criados como rascunho; a equipe revisa e ativa) ----------
type Preset = Omit<Automation, 'id' | 'status' | 'version' | 'createdAt' | 'createdBy'> & { preset: string };
const none: ConditionGroup = { mode: 'E', items: [] };
const presence = (state: string): ConditionGroup => ({ mode: 'E', items: [{ field: 'presenca_aula', op: 'eq', value: state }, { field: 'situacao', op: 'eq', value: 'ATIVA' }] });
const active: ConditionGroup = { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }] };
const debt: ConditionGroup = { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }, { field: 'acerto', op: 'pending' }, { field: 'saldo_compromisso', op: 'gt', value: 0 }] };
const p = (preset: string, name: string, category: CommCategory, reason: string, event: string, timing: CommTiming, conditions: ConditionGroup, title: string, body: string, extra: Partial<Automation> = {}): Preset =>
  ({ preset, name, category, reason, description: 'Modelo do calendário de comunicação acadêmica (RN12.07). Revise o texto, as turmas e o momento antes de ativar.', event, conditions, channels: ['WHATSAPP'], timing, title, text: body, ...extra });
export const academicPresets: Preset[] = [
  p('vespera-aula', 'Lembrete na véspera da aula', 'CURSOS', 'Lembrete de aula', 'aula.proxima', { mode: 'ANTES', amount: 1, unit: 'DIAS', hour: '18:00' }, active, 'Aula amanhã', 'Olá, {nome}! Amanhã tem a {numero_aula} da turma {turma}: {data_aula} às {horario_aula}, em {local_aula}. Venha com roupa e calçado confortáveis. Até lá!', { lesson: 'QUALQUER' }),
  p('horas-antes-aula', 'Lembrete algumas horas antes da aula', 'CURSOS', 'Lembrete de aula', 'aula.proxima', { mode: 'ANTES', amount: 3, unit: 'HORAS' }, active, 'Aula hoje', 'Olá, {nome}! Hoje tem a {numero_aula} da turma {turma}, às {horario_aula}, em {local_aula}. Te esperamos!', { lesson: 'QUALQUER' }),
  p('aula1-presente', 'Depois da 1ª aula: presentes', 'PRESENCAS', 'Agradecimento pela presença', 'aula.encerrada', { mode: 'DEPOIS', amount: 1, unit: 'HORAS' }, presence('PRESENTE'), 'Obrigado pela presença', 'Olá, {nome}! Obrigado pela presença na primeira aula da turma {turma}. A próxima aula é {proxima_aula}. O termo de compromisso já está disponível: {link_ficha}', { lesson: 1 }),
  p('aula1-ausente', 'Depois da 1ª aula: ausentes', 'PRESENCAS', 'Aviso de ausência', 'aula.encerrada', { mode: 'DEPOIS', amount: 1, unit: 'HORAS' }, presence('FALTA'), 'Sentimos sua falta', 'Olá, {nome}! Sentimos sua falta na primeira aula da turma {turma}. A próxima aula é {proxima_aula}, em {local_aula}. Qualquer dúvida, responda esta mensagem.', { lesson: 1 }),
  p('ausencia-acompanhamento', 'Acompanhamento de ausência (qualquer aula)', 'PRESENCAS', 'Acompanhamento de frequência', 'aula.encerrada', { mode: 'DEPOIS', amount: 2, unit: 'HORAS' }, presence('FALTA'), 'Sentimos sua falta', 'Olá, {nome}! Sentimos sua falta na {numero_aula} da turma {turma}. Aconteceu alguma coisa? A próxima aula é {proxima_aula}. Conte com a gente.', { lesson: 'QUALQUER' }),
  p('entrega-orientacao', 'Antes da aula da entrega: orientação', 'INGRESSOS', 'Orientação de entrega', 'aula.proxima', { mode: 'ANTES', amount: 1, unit: 'DIAS', hour: '18:00' }, active, 'Entrega dos ingressos', 'Olá, {nome}! Na {numero_aula} ({data_aula}, às {horario_aula}) acontece a entrega dos ingressos do {evento}: você recebe {ingressos_previstos}, com compromisso mínimo de {compromisso}. O recebimento é assinado na aula. Te esperamos!', { lesson: 'ENTREGA' }),
  p('entrega-recebida', 'Depois da entrega: recebimento e acerto', 'INGRESSOS', 'Ingressos recebidos', 'ingressos.recebidos', { mode: 'IMEDIATO' }, active, 'Ingressos recebidos', 'Olá, {nome}! Registramos o recebimento de {ingressos_recebidos} ingressos do {evento}. Compromisso mínimo: {compromisso} ingressos ({valor_unitario} cada). Prazo de acerto: {prazo_acerto}. Envie os comprovantes por aqui para registrarmos a baixa.'),
  p('entrega-pendente', 'Depois da entrega: ingressos não recebidos', 'INGRESSOS', 'Ingressos não recebidos', 'ingressos.nao_recebidos', { mode: 'DEPOIS', amount: 1, unit: 'HORAS' }, active, 'Entrega dos ingressos pendente', 'Olá, {nome}. A entrega dos ingressos da turma {turma} aconteceu na {numero_aula} e o seu recebimento ainda não foi registrado. Para regularizar, procure seu professor ou a coordenação na próxima aula ({proxima_aula}).'),
  p('resumo-aula7', 'Resumo do combinado (7ª aula)', 'INGRESSOS', 'Resumo do combinado', 'aula.encerrada', { mode: 'DEPOIS', amount: 2, unit: 'HORAS' }, { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }, { field: 'entrega', op: 'done' }] }, 'Resumo do seu combinado', 'Olá, {nome}! Resumo do seu combinado de ingressos do {evento}:\n\nRecebidos: {ingressos_recebidos}\nCompromisso mínimo: {compromisso}\nAcertados: {ingressos_acertados}\nFaltam para o compromisso: {saldo_compromisso} ({valor_pendente})\nPrazo: {prazo_acerto}', { lesson: 7 }),
  p('lembrete-aula8', 'Lembrete de acerto (8ª aula)', 'INGRESSOS', 'Lembrete de acerto', 'aula.encerrada', { mode: 'DEPOIS', amount: 2, unit: 'HORAS' }, debt, 'Acerto dos ingressos', 'Olá, {nome}! Faltam {saldo_compromisso} ingressos para concluir o seu compromisso mínimo ({valor_pendente}). O prazo é {prazo_acerto}. Envie os comprovantes por aqui.', { lesson: 8 }),
  p('orientacoes-aula9', 'Orientações finais (9ª aula)', 'FORMATURAS', 'Orientações de formatura', 'aula.encerrada', { mode: 'DEPOIS', amount: 2, unit: 'HORAS' }, active, 'Reta final do curso', 'Olá, {nome}! Estamos na reta final da turma {turma}. O baile {evento} é {data_evento}. Situação do seu combinado: {ingressos_acertados} de {compromisso} ingressos acertados. Pendências: {motivo_pendencia}', { lesson: 9 }),
  p('ultima-aula', 'Última aula e coquetel (véspera da 10ª aula)', 'FORMATURAS', 'Encerramento do curso', 'aula.proxima', { mode: 'ANTES', amount: 1, unit: 'DIAS', hour: '18:00' }, active, 'Última aula', 'Olá, {nome}! Amanhã é a última aula da turma {turma} ({data_aula}, às {horario_aula}), com o encerramento do curso. Te esperamos!', { lesson: 10 }),
  p('dia-baile-acerto', 'Dia do baile: prazo de acerto', 'INGRESSOS', 'Lembrete de acerto', 'acerto.prazo_proximo', { mode: 'ANTES', amount: 8, unit: 'HORAS' }, debt, 'Prazo de acerto hoje', 'Olá, {nome}! Hoje, até as 17h, vence o prazo de acerto dos ingressos. Faltam {saldo_compromisso} ingressos para o compromisso mínimo ({valor_pendente}). Envie os comprovantes por aqui.'),
  p('termo-pendente', 'Termo pendente (lembrete com repetição)', 'TERMOS', 'Termo pendente', 'termo.pendente', { mode: 'DEPOIS', amount: 2, unit: 'DIAS', hour: '10:00' }, { mode: 'E', items: [{ field: 'situacao', op: 'eq', value: 'ATIVA' }, { field: 'termo', op: 'pending' }] }, 'Termo de compromisso pendente', 'Olá, {nome}! O seu termo de compromisso da turma {turma} ainda está pendente. Faça o aceite pelo link individual: {link_termo} (vale {validade_link}).', { repeat: { everyHours: 72, max: 3 } })
];

// ---------- Programação ----------
const dayOf = (at: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(at));
const unitMs = (timing: CommTiming) => (timing.amount ?? 0) * (timing.unit === 'MINUTOS' ? 60_000 : timing.unit === 'HORAS' ? hourMs : dayMs);
// IMEDIATO: agora; DEPOIS: base + intervalo; ANTES: âncora − intervalo. Em dias com hora marcada, a hora do dia em Brasília.
export function scheduleAt(timing: CommTiming, base: number) {
  if (timing.mode === 'IMEDIATO') return base;
  const shifted = timing.mode === 'ANTES' ? base - unitMs(timing) : base + unitMs(timing);
  if (timing.unit === 'DIAS' && timing.hour && /^\d{2}:\d{2}$/.test(timing.hour)) return Date.parse(`${dayOf(shifted)}T${timing.hour}:00-03:00`);
  return shifted;
}
export const timingText = (timing: CommTiming, event?: string) => {
  if (timing.mode === 'IMEDIATO') return 'Imediatamente após o evento';
  const unit = { MINUTOS: 'minuto', HORAS: 'hora', DIAS: 'dia' }[timing.unit ?? 'HORAS'];
  const amount = `${timing.amount ?? 0} ${unit}${(timing.amount ?? 0) === 1 ? '' : 's'}`;
  const anchor = { AULA: 'da aula', PRAZO: 'do prazo de acerto', BAILE: 'do baile', TERMO: 'da liberação do termo' }[commEvents[event ?? '']?.anchor ?? 'AULA'];
  return `${amount} ${timing.mode === 'ANTES' ? `antes ${anchor}` : commEvents[event ?? '']?.kind === 'AGENDA' ? `depois ${anchor}` : 'depois do evento'}${timing.unit === 'DIAS' && timing.hour ? `, às ${timing.hour}` : ''}`;
};
const lessonMatches = (automation: Pick<Automation, 'lesson'>, group: Group | undefined, number: number) =>
  !automation.lesson || automation.lesson === 'QUALQUER' || (automation.lesson === 'ENTREGA' ? Boolean(group) && number === deliveryLesson(group!) : automation.lesson === number);
const inScope = (data: LocalData, automation: Pick<Automation, 'groupIds'>, subject: Subject) => {
  if (!automation.groupIds?.length) return true;
  const { enrollment, order } = recipientOf(data, subject);
  const groupId = enrollment?.groupId ?? (order?.items[0]?.itemType === 'DANCE' ? order.items[0].eventId : undefined);
  return groupId !== undefined && automation.groupIds.includes(groupId);
};
const subjectId = (subject: Subject) => subject.enrollmentId ?? (subject.orderId !== undefined ? `pedido-${subject.orderId}` : subject.accountId ?? '');

function schedule(data: LocalData, automation: Automation, subject: Subject, ctx: CommContext, base: number, now: number, suffix: string) {
  if (!inScope(data, automation, subject) || !matches(data, automation.conditions, subject, ctx)) return false;
  const at = automation.timing.mode === 'IMEDIATO' ? now : scheduleAt(automation.timing, base);
  const preview = renderFor(data, automation, subject, ctx);
  const created = createCommNotice(data, { key: `auto:${automation.id}:${subjectId(subject)}:${suffix}`, source: 'AUTOMACAO', automationId: automation.id, version: automation.version, category: automation.category, reason: automation.reason,
    subject, channels: automation.channels, title: preview.title || automation.name, text: preview.text, at: new Date(Math.max(at, now)).toISOString(), ref: { lessonId: ctx.lessonId, anchor: ctx.anchor }, documents: automation.documents });
  if (created) { automation.lastRunAt = new Date(now).toISOString(); automation.runs = (automation.runs ?? 0) + 1; }
  return created;
}

// Evento da plataforma: chamado pela própria operação, na mesma gravação (o aviso fica salvo junto com a operação).
export function fireEvent(data: LocalData, event: string, subject: Subject, ctx: CommContext = {}) {
  const list = data.automations?.filter(item => item.status === 'ATIVA' && item.event === event) ?? [];
  if (!list.length || !commEvents[event]) return 0;
  const now = Date.now();
  let count = 0;
  for (const automation of list) {
    if (commEvents[event].lesson) {
      const { enrollment } = recipientOf(data, subject);
      const group = data.groups.find(item => item.id === enrollment?.groupId);
      const number = ctx.lessonId && group ? group.lessons.findIndex(item => item.id === ctx.lessonId) + 1 : 0;
      if (!lessonMatches(automation, group, number)) continue;
    }
    if (schedule(data, automation, subject, ctx, now, now, ctx.lessonId ?? ctx.anchor ?? event)) count += 1;
  }
  return count;
}

onDomainEvent((data, event, subject, ctx) => { fireEvent(data, event, subject, ctx); });

// Agenda: aulas, prazo de acerto, baile e termo pendente. Só cria o que venceu depois da ativação e há menos de 48 h.
function anchorsOf(data: LocalData, automation: Automation, group: Group, enrollment: Enrollment): Array<{ at: number; ctx: CommContext; key: string }> {
  const kind = commEvents[automation.event]?.anchor;
  if (kind === 'AULA') return group.lessons.map((lesson, index) => ({ lesson, number: index + 1 })).filter(item => item.lesson.status === 'AGENDADA' && lessonMatches(automation, group, item.number))
    .map(item => ({ at: Date.parse(item.lesson.date), ctx: { lessonId: item.lesson.id, anchor: item.lesson.date }, key: `${item.lesson.id}:${item.lesson.date}` }));
  if (kind === 'PRAZO') { const due = dealSummary(data, enrollment).dueAt; return due ? [{ at: Date.parse(due), ctx: { anchor: due }, key: due }] : []; }
  if (kind === 'BAILE') { const event = data.events.find(item => item.id === (enrollment.conditions?.eventId ?? group.rules.eventId)); return event ? [{ at: Date.parse(event.date), ctx: { anchor: event.date }, key: `${event.id}:${event.date}` }] : []; }
  if (kind === 'TERMO') {
    const opened = enrollment.termOpenedAt ?? group.lessons[0]?.closedAt;
    // Turma que não exige o termo (só o recibo da entrega): nada de lembrete do termo.
    return opened && group.rules.requireTerm && termState(data, enrollment) === 'PENDENTE' ? [{ at: Date.parse(opened), ctx: { anchor: opened }, key: 'termo' }] : [];
  }
  return [];
}
export function sweepAutomations(data: LocalData, now = Date.now()) {
  let count = 0;
  for (const automation of data.automations?.filter(item => item.status === 'ATIVA' && commEvents[item.event]?.kind === 'AGENDA') ?? []) {
    const since = Date.parse(automation.activatedAt ?? automation.updatedAt ?? automation.createdAt);
    for (const enrollment of data.enrollments.filter(item => item.status === 'ATIVA')) {
      const group = data.groups.find(item => item.id === enrollment.groupId);
      if (!group || group.status === 'ENCERRADO') continue;
      for (const anchor of anchorsOf(data, automation, group, enrollment)) {
        const first = scheduleAt(automation.timing, anchor.at);
        const repeats = automation.repeat && commEvents[automation.event].repeat ? Math.max(1, Math.min(10, automation.repeat.max)) : 1;
        const gap = Math.max(1, automation.repeat?.everyHours ?? 24) * hourMs;
        // Só a ocorrência mais recente que já venceu (nada de recuperar lembretes atrasados em massa).
        let index = -1;
        for (let n = 0; n < repeats; n += 1) if (first + n * gap <= now) index = n;
        if (index < 0) continue;
        const target = first + index * gap;
        if (target < since || now - target > windowMs || Date.parse(enrollment.joinedAt) > target) continue;
        if (automation.timing.mode === 'ANTES' && anchor.at <= now) continue;
        if (schedule(data, automation, { enrollmentId: enrollment.id }, anchor.ctx, anchor.at, now, `${anchor.key}:${index}`)) count += 1;
      }
    }
  }
  return count;
}

// ---------- Revalidação na hora do envio ----------
export type Outcome = { hold: string } | { cancel: string } | { message: { title: string; text: string }; termLink?: boolean };
export function automationOutcome(data: LocalData, notice: Notice): Outcome {
  const automation = data.automations?.find(item => item.id === notice.automationId);
  if (!automation) return { cancel: 'A automação foi removida.' };
  if (automation.status === 'ARQUIVADA') return { cancel: 'Automação arquivada.' };
  if (automation.status !== 'ATIVA') return { hold: 'Automação pausada.' };
  const subject = { enrollmentId: notice.enrollmentId, orderId: notice.orderId, accountId: notice.enrollmentId || notice.orderId ? undefined : notice.accountId };
  const { enrollment } = recipientOf(data, subject);
  const group = data.groups.find(item => item.id === enrollment?.groupId);
  if (notice.ref?.lessonId && commEvents[automation.event]?.anchor === 'AULA') {
    const lesson = group?.lessons.find(item => item.id === notice.ref!.lessonId);
    if (!lesson || lesson.status !== 'AGENDADA') return { cancel: 'A aula não está mais programada (aberta, encerrada ou removida).' };
    if (notice.ref.anchor && lesson.date !== notice.ref.anchor) return { cancel: 'Aula reagendada: a nova data gera um novo lembrete.' };
  }
  if (commEvents[automation.event]?.anchor === 'TERMO' && enrollment && !group?.rules.requireTerm) return { cancel: 'A turma não exige o termo de compromisso.' };
  if (commEvents[automation.event]?.anchor === 'TERMO' && enrollment && termSigned(data, enrollment)) return { cancel: 'Termo já formalizado.' };
  const ctx = { lessonId: notice.ref?.lessonId };
  if (!matches(data, automation.conditions, subject, ctx)) return { cancel: `Não elegível após revalidação (${automation.conditions.items.map(conditionText).join(automation.conditions.mode === 'OU' ? ' ou ' : ' e ')}).` };
  const version = notice.version && notice.version !== automation.version ? automation.versions?.find(item => item.version === notice.version) : undefined;
  const rendered = renderFor(data, version ?? automation, subject, ctx);
  if (rendered.missing.length) return { cancel: `Sem valor para ${rendered.missing.map(name => `{${name}}`).join(', ')}.` };
  return { message: { title: rendered.title, text: rendered.text }, termLink: rendered.termLink };
}

// Avisos padrão: revalidação das regras de bloqueio e reativação (as do combinado e do termo ficam em whatsappQueue).
export function builtinHold(data: LocalData, notice: Notice): Outcome | null {
  const builtin = builtinOf(notice.key);
  if (!builtin) return null;
  if (builtinStatus(data, builtin.id) === 'PAUSADA' || data.commSettings?.pauseAutomations) return { hold: 'Automação pausada.' };
  const enrollment = notice.enrollmentId ? data.enrollments.find(item => item.id === notice.enrollmentId) : undefined;
  if (builtin.id === 'aluno-bloqueado' && enrollment && !restrictionsBlocked(data, enrollment)) return { cancel: 'O bloqueio já foi resolvido antes do envio.' };
  if (builtin.id === 'aluno-reativado' && enrollment && restrictionsBlocked(data, enrollment)) return { cancel: 'A inscrição ainda tem outro bloqueio.' };
  return null;
}
const restrictionsBlocked = (data: LocalData, enrollment: Enrollment) => restrictionsOf(data, enrollment).blocked;

// Pausa do envio externo antes da fila de e-mail ler o banco: o e-mail de um aviso padrão pausado espera como AGENDADA.
onCommit(data => {
  for (const notice of data.notices) {
    if (notice.email?.status !== 'PENDENTE' || notice.email.attempts || notice.source) continue;
    const builtin = builtinOf(notice.key);
    if (builtin && (builtinStatus(data, builtin.id) === 'PAUSADA' || data.commSettings?.pauseAutomations)) notice.email = { ...notice.email, status: 'AGENDADA' };
  }
});

// ---------- Comandos ----------
const actorOf = (data: LocalData) => data.staff?.name ?? data.staff?.role ?? 'equipe';
function requireMessage(data: LocalData, permission: Parameters<typeof canMessage>[1]) {
  if (!data.staff) throw new LocalError('Entre no painel para continuar.', 401);
  if (data.staff.mustChangePassword) throw new LocalError('Troque a senha temporária antes de continuar.', 403);
  if (!canMessage(data, permission)) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  return data.staff.role;
}
export { requireMessage };
const channelsOf = (value: unknown) => { const list = (Array.isArray(value) ? value : []).filter((item): item is CommChannel => item === 'WHATSAPP' || item === 'EMAIL' || item === 'CENTRAL'); if (!list.length) throw new LocalError('Escolha ao menos um canal.'); return [...new Set(list)]; };
export function checkTemplate(title: string, body: string, subject: 'INSCRICAO' | 'CLIENTE' | 'PEDIDO') {
  if (title.length < 2) throw new LocalError('Informe o título da mensagem.');
  if (body.length < 5) throw new LocalError('Escreva o conteúdo da mensagem.');
  if (body.length > 3500) throw new LocalError('A mensagem passou de 3.500 caracteres.');
  const unknown = usedVariables(`${title}\n${body}`).filter(name => !allVariables.has(name));
  if (unknown.length) throw new LocalError(`Variável desconhecida: ${unknown.map(name => `{${name}}`).join(', ')}.`);
  const own = new Set(Object.keys(resolveVariablesShape(subject)));
  const foreign = usedVariables(`${title}\n${body}`).filter(name => !own.has(name));
  if (foreign.length) throw new LocalError(`Estas variáveis não existem para este assunto: ${foreign.map(name => `{${name}}`).join(', ')}.`);
}
const resolveVariablesShape = (subject: 'INSCRICAO' | 'CLIENTE' | 'PEDIDO') => Object.fromEntries(variablesFor(subject).flatMap(group => Object.keys(group.vars)).map(name => [name, true]));

function timingOf(value: unknown, event: string): CommTiming {
  const input = value as Partial<CommTiming> | undefined;
  const modes = commEvents[event].timings;
  const mode = modes.includes(input?.mode as CommTiming['mode']) ? input!.mode as CommTiming['mode'] : modes[0];
  if (mode === 'IMEDIATO') return { mode };
  const amount = Math.trunc(Number(input?.amount));
  const unit = input?.unit === 'MINUTOS' || input?.unit === 'DIAS' ? input.unit : 'HORAS';
  if (!Number.isFinite(amount) || amount < 0 || amount > (unit === 'MINUTOS' ? 1440 : unit === 'HORAS' ? 720 : 60)) throw new LocalError('Confira o intervalo do momento do envio.');
  const hour = unit === 'DIAS' && typeof input?.hour === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(input.hour) ? input.hour : undefined;
  return { mode, amount, unit, ...(hour ? { hour } : {}) };
}

export type AutomationInput = Partial<Omit<Automation, 'status' | 'version' | 'versions' | 'createdAt' | 'createdBy'>>;
export const saveAutomation = command('automacoes/salvar', (input: AutomationInput, options: { applyPending?: boolean } = {}) => updateLocal(data => {
  const actor = requireMessage(data, 'automacao-criar');
  const list = data.automations ??= [];
  const previous = input.id ? list.find(item => item.id === input.id) : undefined;
  if (input.id && !previous) throw new LocalError('Automação não encontrada.', 404);
  if (previous?.status === 'ARQUIVADA') throw new LocalError('Automação arquivada não pode ser editada. Duplique para criar outra.', 409);
  const name = text(input.name), event = String(input.event ?? '');
  if (name.length < 3) throw new LocalError('Dê um nome à automação.');
  const def = commEvents[event];
  if (!def) throw new LocalError('Escolha um evento do catálogo.');
  const category = commCategories.includes(input.category as CommCategory) ? input.category as CommCategory : def.category;
  const reason = text(input.reason);
  if (reason.length < 3) throw new LocalError('Informe o motivo da automação.');
  let conditions: ConditionGroup;
  try { conditions = cleanConditions(input.conditions, def.subject); } catch (caught) { throw new LocalError(caught instanceof Error ? caught.message : 'Condição inválida.'); }
  if (conditions.items.some(item => item.field === 'presenca_aula') && !def.lesson) throw new LocalError('A presença na aula só vale para eventos de aula.');
  const title = text(input.title).slice(0, 120), body = String(input.text ?? '').replace(/\r\n?/g, '\n').trim();
  checkTemplate(title, body, def.subject);
  const channels = channelsOf(input.channels);
  const lesson = def.lesson ? (input.lesson === 'ENTREGA' || input.lesson === 'QUALQUER' ? input.lesson : Number.isInteger(Number(input.lesson)) && Number(input.lesson) >= 1 && Number(input.lesson) <= 60 ? Number(input.lesson) : 'QUALQUER') : undefined;
  const gap = data.commSettings?.reminderGapHours ?? 24;
  const repeat = def.repeat && input.repeat ? { everyHours: Math.max(gap, Math.min(720, Math.trunc(Number(input.repeat.everyHours) || gap))), max: Math.max(1, Math.min(10, Math.trunc(Number(input.repeat.max) || 1))) } : undefined;
  const groupIds = (Array.isArray(input.groupIds) ? input.groupIds : []).map(Number).filter(id => data.groups.some(group => group.id === id));
  const own = staffGroups(data);
  if (own && (!groupIds.length || groupIds.some(id => !own.has(id)))) throw new LocalError('Escolha só as turmas sob sua responsabilidade.', 403);
  const fields = { name, category, reason, description: text(input.description).slice(0, 400), event, lesson, conditions, groupIds: groupIds.length ? groupIds : undefined, channels, timing: timingOf(input.timing, event), repeat, title, text: body, documents: undefined };
  const at = nowIso(), by = actorOf(data);
  if (!previous) {
    const created: Automation = { id: uid(), ...fields, status: 'RASCUNHO', version: 1, versions: [{ version: 1, at, by, title, text: body }], createdAt: at, createdBy: by, preset: input.preset };
    list.push(created);
    audit(data, actor, 'Automação criada', created.id, { after: name });
    return created.id;
  }
  const changedText = previous.title !== title || previous.text !== body;
  Object.assign(previous, fields, { updatedAt: at });
  if (changedText) {
    previous.version += 1;
    previous.versions = [...(previous.versions ?? []), { version: previous.version, at, by, title, text: body }].slice(-10);
    // Pendentes elegíveis passam a usar a nova versão quando a equipe escolhe; já enviados nunca mudam.
    if (options.applyPending) for (const notice of data.notices) if (notice.automationId === previous.id && notice.status === 'AGENDADA') notice.version = previous.version;
  }
  audit(data, actor, 'Automação editada', previous.id, { after: `${name} · v${previous.version}`, reason: changedText ? (options.applyPending ? 'Texto novo também nos envios pendentes' : 'Texto novo só nos próximos envios') : undefined });
  return previous.id;
}));

export const setAutomationStatus = command('automacoes/estado', (id: string, status: 'ATIVA' | 'PAUSADA' | 'ARQUIVADA', reason = '') => updateLocal(data => {
  const actor = requireMessage(data, status === 'ARQUIVADA' ? 'automacao-criar' : 'automacao-pausar');
  const automation = data.automations?.find(item => item.id === id);
  if (!automation) throw new LocalError('Automação não encontrada.', 404);
  if (automation.status === 'ARQUIVADA') throw new LocalError('Automação arquivada não volta a operar. Duplique para criar outra.', 409);
  if (!['ATIVA', 'PAUSADA', 'ARQUIVADA'].includes(status)) throw new LocalError('Situação inválida.');
  const before = automation.status;
  if (status === 'ATIVA') {
    checkTemplate(automation.title, automation.text, commEvents[automation.event]?.subject ?? 'INSCRICAO');
    // Nada para trás: eventos e agendas só contam a partir de agora. Pendentes de uma pausa voltam a ser revalidados no envio.
    automation.activatedAt = nowIso();
  }
  automation.status = status;
  automation.updatedAt = nowIso();
  if (status === 'ARQUIVADA') for (const notice of data.notices.filter(item => item.automationId === id && item.status === 'AGENDADA')) {
    notice.status = 'CANCELADA';
    if (notice.whatsapp?.status === 'PENDENTE') notice.whatsapp = { ...notice.whatsapp, status: 'DISPENSADA', error: 'Automação arquivada.' };
    if (notice.email?.status === 'AGENDADA') notice.email = { ...notice.email, status: 'CANCELADA', error: 'Automação arquivada.' };
    (notice.history ??= []).push({ at: nowIso(), status: 'CANCELADA', note: 'Automação arquivada.' });
  }
  audit(data, actor, status === 'ATIVA' ? 'Automação ativada' : status === 'PAUSADA' ? 'Automação pausada' : 'Automação arquivada', id, { before, after: status, reason: text(reason) || undefined });
  return true;
}));

export const duplicateAutomation = command('automacoes/duplicar', (id: string) => updateLocal(data => {
  const actor = requireMessage(data, 'automacao-criar');
  const source = data.automations?.find(item => item.id === id);
  if (!source) throw new LocalError('Automação não encontrada.', 404);
  const at = nowIso(), by = actorOf(data);
  const copy: Automation = { ...structuredClone(source), id: uid(), name: `${source.name} (cópia)`.slice(0, 120), status: 'RASCUNHO', version: 1, versions: [{ version: 1, at, by, title: source.title, text: source.text }], createdAt: at, createdBy: by, activatedAt: undefined, updatedAt: undefined, lastRunAt: undefined, runs: 0, preset: undefined };
  data.automations!.push(copy);
  audit(data, actor, 'Automação duplicada', copy.id, { before: source.name });
  return copy.id;
}));

// Calendário acadêmico: cria os modelos que ainda não existem, sempre em rascunho (nunca ativa nem dispara nada).
export const addAcademicPresets = command('automacoes/modelos-academicos', () => updateLocal(data => {
  const actor = requireMessage(data, 'automacao-criar');
  const list = data.automations ??= [];
  const at = nowIso(), by = actorOf(data);
  let added = 0;
  for (const preset of academicPresets) {
    if (list.some(item => item.preset === preset.preset)) continue;
    list.push({ id: uid(), ...structuredClone(preset), status: 'RASCUNHO', version: 1, versions: [{ version: 1, at, by, title: preset.title, text: preset.text }], createdAt: at, createdBy: by });
    added += 1;
  }
  if (added) audit(data, actor, 'Modelos do calendário acadêmico adicionados', String(added));
  return added;
}));

export const setBuiltinStatus = command('automacoes/padrao', (id: string, status: 'ATIVA' | 'PAUSADA') => updateLocal(data => {
  const actor = requireMessage(data, 'automacao-pausar');
  if (!builtinAutomations.some(item => item.id === id)) throw new LocalError('Automação não encontrada.', 404);
  if (status !== 'ATIVA' && status !== 'PAUSADA') throw new LocalError('Situação inválida.');
  const settings = data.commSettings ??= {};
  const before = builtinStatus(data, id);
  settings.builtins = { ...settings.builtins, [id]: status };
  audit(data, actor, status === 'ATIVA' ? 'Automação ativada' : 'Automação pausada', id, { before, after: status });
  return true;
}));

// Execuções de uma automação (padrão pelos prefixos; criada pelo id), para o histórico e a próxima execução.
export const automationNotices = (data: LocalData, id: string) => {
  const builtin = builtinAutomations.find(item => item.id === id);
  return data.notices.filter(notice => builtin ? builtinOf(notice.key)?.id === id : notice.automationId === id);
};
export const nextRun = (data: LocalData, id: string) => automationNotices(data, id).filter(item => item.status === 'AGENDADA' && Date.parse(item.at) > Date.now()).map(item => item.at).sort()[0];
export { categoryLabels };

// Configurações técnicas › Geral: horário permitido, limites, intervalo entre lembretes, tentativas, retenção, contatos de
// teste, números que pediram para não receber e as pausas globais (o atendimento humano não é afetado pelas pausas).
export type CommSettingsInput = Partial<Pick<CommSettings, 'hours' | 'dailyLimit' | 'reminderGapHours' | 'maxAttempts' | 'retentionDays' | 'testContacts' | 'optOut' | 'pauseAutomations' | 'pauseCampaigns'>>;
const clockOk = (value: unknown) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const between = (value: unknown, min: number, max: number, label: string) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) throw new LocalError(`${label}: use um número de ${min} a ${max}.`);
  return number;
};
const contactOf = (value: string) => { const email = value.trim().toLowerCase(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return email; return whatsappNumber(value); };
export const saveCommSettings = command('comunicacao/configurar', (input: CommSettingsInput) => updateLocal(data => {
  const keys = Object.keys(input ?? {}) as Array<keyof CommSettingsInput>;
  const onlyPauses = keys.every(key => key === 'pauseAutomations' || key === 'pauseCampaigns');
  const actor = onlyPauses ? requireMessage(data, keys.includes('pauseCampaigns') ? 'campanha-cancelar' : 'automacao-pausar') : requireMessage(data, 'integracoes');
  if (onlyPauses && keys.includes('pauseAutomations') && keys.includes('pauseCampaigns')) requireMessage(data, 'automacao-pausar');
  const settings = data.commSettings ??= {};
  const before = JSON.stringify({ ...settings, builtins: undefined, whatsappState: undefined });
  if (input.hours !== undefined) {
    if (!clockOk(input.hours?.start) || !clockOk(input.hours?.end) || input.hours.start >= input.hours.end) throw new LocalError('Informe o horário permitido (início antes do fim, HH:MM).');
    settings.hours = { start: input.hours.start, end: input.hours.end };
  }
  if (input.dailyLimit !== undefined) settings.dailyLimit = between(input.dailyLimit, 1, 5000, 'Limite diário de disparos');
  if (input.reminderGapHours !== undefined) settings.reminderGapHours = between(input.reminderGapHours, 1, 168, 'Intervalo mínimo entre lembretes (horas)');
  if (input.maxAttempts !== undefined) settings.maxAttempts = between(input.maxAttempts, 1, 5, 'Tentativas de envio');
  if (input.retentionDays !== undefined) settings.retentionDays = between(input.retentionDays, 30, 3650, 'Retenção do histórico (dias)');
  if (input.testContacts !== undefined) {
    const list = [...new Set((Array.isArray(input.testContacts) ? input.testContacts : []).map(item => contactOf(String(item))).filter(Boolean))];
    if (list.length > 10) throw new LocalError('Cadastre no máximo 10 contatos de teste.');
    settings.testContacts = list;
  }
  if (input.optOut !== undefined) settings.optOut = [...new Set((Array.isArray(input.optOut) ? input.optOut : []).map(item => whatsappNumber(String(item))).filter(Boolean))].slice(0, 2000);
  if (input.pauseAutomations !== undefined) settings.pauseAutomations = Boolean(input.pauseAutomations);
  if (input.pauseCampaigns !== undefined) settings.pauseCampaigns = Boolean(input.pauseCampaigns);
  const after = JSON.stringify({ ...settings, builtins: undefined, whatsappState: undefined });
  if (after !== before) audit(data, actor, 'Configurações da comunicação alteradas', 'comunicacao', { after: keys.join(', ') });
  return true;
}));
