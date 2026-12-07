import { nowIso, text, uid } from './accounts';
import { moneyTotal, signupExpired } from './catalog';
import { LocalError } from './mode';
import { trialProduct } from './seed';
import { updateLocal } from './storage';
import { situations, type Enrollment, type Group, type GroupDetails, type GroupStage, type LocalData, type LocalProduct, type Publication, type Situation } from './types';
import { audit } from './audit';
import { requireStaff, scheduleReminders } from './workflow';
import { command } from './command';

// Padrões do documento mestre (seção 5). A inscrição é group.price e o compromisso é group.rules.quotaSize.
export const detailDefaults: GroupDetails = { teacher: '', address: '', weekday: '', time: '20:00', initialTickets: 10, ticketPrice: 40, courtesyEvery: 10, tableLimit: 2 };
export const groupDetails = (group: Group): GroupDetails => ({ ...detailDefaults, ...group.details });
export const isArchived = (group: Group) => Boolean(group.details?.archived);
export const isCurrent = (group: Group) => !isArchived(group) && group.status !== 'ENCERRADO';
export const groupStageLabels: Record<GroupStage, string> = { PREPARACAO: 'Em preparação', INSCRICOES: 'Inscrições abertas', ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída', ENCERRADA: 'Encerrada', CANCELADA: 'Cancelada' };
export const groupStageStatus: Record<GroupStage, Publication> = { PREPARACAO: 'RASCUNHO', INSCRICOES: 'PUBLICADO', ANDAMENTO: 'PUBLICADO', CONCLUIDA: 'ENCERRADO', ENCERRADA: 'ENCERRADO', CANCELADA: 'ENCERRADO' };
export const groupStarted = (group: Group) => group.lessons.some(lesson => lesson.status !== 'AGENDADA');
// O status de publicação manda; a situação escolhida só desempata dentro dele. Aberta a primeira aula ou vencido o prazo de inscrição, a turma está em andamento.
export function stageOf(group: Group): GroupStage {
  const stage = group.details?.stage;
  if (group.status === 'ENCERRADO') return stage && groupStageStatus[stage] === 'ENCERRADO' ? stage : 'ENCERRADA';
  if (group.status === 'PUBLICADO') return stage === 'ANDAMENTO' || groupStarted(group) || signupExpired(group) ? 'ANDAMENTO' : 'INSCRICOES';
  return 'PREPARACAO';
}

export const situationLabels: Record<Situation, string> = { INSCRITO: 'Inscrito', ATIVO: 'Ativo', ACOMPANHAMENTO: 'Em acompanhamento', DESISTENTE: 'Desistente', TRANSFERIDO: 'Transferido', FORMADO: 'Formado' };
// Nunca vira "desistente" por faltas: só por decisão da equipe ou cancelamento.
export function situationOf(enrollment: Enrollment): Situation {
  if (enrollment.situation) return enrollment.situation;
  if (enrollment.status === 'CANCELADA') return 'DESISTENTE';
  if (enrollment.certificate) return 'FORMADO';
  return Object.values(enrollment.attendance).some(item => item.state === 'PRESENTE') ? 'ATIVO' : 'INSCRITO';
}
export const commitmentOf = (group: Group | undefined, enrollment: Enrollment) => enrollment.commitment ?? group?.rules.quotaSize ?? 0;
export const lessonsDone = (group: Group) => group.lessons.filter(lesson => lesson.status === 'ENCERRADA').length;

export function normalizeDetails(input: Partial<GroupDetails> | undefined, previous?: GroupDetails): GroupDetails {
  const value = { ...detailDefaults, ...previous, ...input };
  const counts = [value.initialTickets, value.courtesyEvery, value.tableLimit];
  if (!counts.every(item => Number.isInteger(item) && item >= 0 && item <= 200) || !Number.isFinite(value.ticketPrice) || value.ticketPrice < 0) throw new LocalError('Revise ingressos, cortesia, mesas e preço do ingresso.');
  if (value.time && !/^\d{2}:\d{2}$/.test(value.time)) throw new LocalError('Informe o horário no formato HH:MM.');
  return { ...value, teacher: text(value.teacher).slice(0, 80), address: text(value.address).slice(0, 160), weekday: text(value.weekday).slice(0, 20), ticketPrice: moneyTotal(value.ticketPrice),
    graduationDate: text(value.graduationDate) || undefined, graduationPlace: text(value.graduationPlace).slice(0, 120) || undefined };
}

const staffEnrollment = (data: LocalData, id: string) => {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Aluno não encontrado.', 404);
  return enrollment;
};

export const setSituation = command('inscricoes/situacao', (id: string, situation: Situation, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  if (!situations.includes(situation)) throw new LocalError('Situação inválida.');
  if (text(reason).length < 3) throw new LocalError('Informe o motivo da mudança de situação.');
  const enrollment = staffEnrollment(data, id);
  const before = situationOf(enrollment);
  enrollment.situation = situation;
  audit(data, actor, 'Situação do aluno alterada', id, { before, after: situation, reason: text(reason) });
}));

export const addNote = command('inscricoes/anotacao', (id: string, note: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const value = text(note);
  if (value.length < 2) throw new LocalError('Escreva a anotação.');
  const enrollment = staffEnrollment(data, id);
  enrollment.notes = [{ id: uid(), at: nowIso(), actor, text: value.slice(0, 1000) }, ...(enrollment.notes ?? [])];
  audit(data, actor, 'Nota de acompanhamento registrada', id);
}));

// Acordo individual: muda só este aluno, nunca o padrão da turma nem o par. O motivo é interno.
export const adjustCommitment = command('inscricoes/compromisso', (id: string, value: number, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  if (!Number.isInteger(value) || value < 0 || value > 200) throw new LocalError('Informe uma quantidade entre 0 e 200.');
  if (text(reason).length < 3) throw new LocalError('Informe o motivo interno do ajuste.');
  const enrollment = staffEnrollment(data, id);
  const before = commitmentOf(data.groups.find(group => group.id === enrollment.groupId), enrollment);
  if (before === value) throw new LocalError('A quantidade é igual ao compromisso atual.');
  enrollment.commitment = value;
  enrollment.commitmentHistory = [{ at: nowIso(), actor, before, after: value, reason: text(reason) }, ...(enrollment.commitmentHistory ?? [])];
  audit(data, actor, 'Compromisso de ingressos ajustado', id, { before: String(before), after: String(value), reason: text(reason) });
}));

export const archiveGroup = command('turmas/arquivar', (id: number, archived: boolean) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const group = data.groups.find(item => item.id === id);
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  group.details = { ...groupDetails(group), archived };
  if (archived) { group.status = 'ENCERRADO'; for (const notice of data.notices) if (notice.status === 'AGENDADA' && data.enrollments.some(item => item.id === notice.enrollmentId && item.groupId === id)) notice.status = 'CANCELADA'; }
  audit(data, actor, archived ? 'Turma arquivada' : 'Turma reativada', String(id));
}));

export const setGroupStage = command('turmas/situacao', (id: number, stage: GroupStage) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const group = data.groups.find(item => item.id === id);
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  if (!Object.hasOwn(groupStageStatus, stage)) throw new LocalError('Selecione a situação da turma.');
  if (groupStarted(group) && (stage === 'PREPARACAO' || stage === 'INSCRICOES')) throw new LocalError('A primeira aula já foi aberta: a turma segue em andamento ou é finalizada.');
  if (stage === 'INSCRICOES' && signupExpired(group)) throw new LocalError('O prazo de inscrição já passou. Para reabrir, aumente “Inscrições até a aula nº” na turma.');
  const before = stageOf(group);
  const status = groupStageStatus[stage];
  const enrollments = data.enrollments.filter(item => item.groupId === id);
  if (status !== group.status) {
    group.scheduleVersion += 1;
    const calendarOnly = status !== 'ENCERRADO';
    for (const notice of data.notices) if (notice.status === 'AGENDADA' && (!calendarOnly || notice.calendar) && enrollments.some(item => item.id === notice.enrollmentId)) notice.status = 'CANCELADA';
    if (status === 'PUBLICADO') for (const enrollment of enrollments.filter(item => item.status === 'ATIVA')) scheduleReminders(data, enrollment, { ...group, status });
  }
  group.status = status;
  group.details = { ...groupDetails(group), stage, ...(status === 'ENCERRADO' ? {} : { archived: false }) };
  audit(data, actor, 'Situação da turma alterada', String(id), { before: groupStageLabels[before], after: groupStageLabels[stage] });
}));

export const currentProduct = (data: LocalData): LocalProduct => data.product ?? { ...trialProduct, status: 'PUBLICADO' };

export const saveProduct = command('loja/salvar-produto', (input: Omit<LocalProduct, 'id' | 'slug' | 'available'> & { status: Publication }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const previous = currentProduct(data);
  if (!text(input.title) || !Number.isFinite(input.price) || input.price < 0) throw new LocalError('Confira nome e preço do produto.');
  const variants = input.variants.map(item => ({ id: text(item.id) || text(item.label), label: text(item.label), available: item.available }));
  if (!variants.length || variants.some(item => !item.label || !Number.isInteger(item.available) || item.available < 0)) throw new LocalError('Cada variação precisa de nome e estoque inteiro.');
  if (new Set(variants.map(item => item.id)).size !== variants.length) throw new LocalError('Há variações repetidas.');
  data.product = { ...previous, ...input, title: text(input.title), category: text(input.category), description: text(input.description), price: moneyTotal(input.price), variants, available: variants.reduce((sum, item) => sum + item.available, 0) };
  audit(data, actor, 'Produto salvo', previous.id, { before: previous.status, after: input.status });
}));
