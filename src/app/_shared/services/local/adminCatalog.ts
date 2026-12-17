import { nowIso, text } from './accounts';
import { cleanNote } from './welcome';
import { eventAvailability, groupAvailability, moneyTotal } from './catalog';
import { LocalError } from './mode';
import { lessonsFrom } from './seed';
import { updateLocal } from './storage';
import type { Group, GroupDetails, LocalEvent } from './types';
import { audit } from './audit';
import { reconcileQuotas, requireStaff, scheduleReminders } from './workflow';
import { normalizeDetails } from './adminPeople';
import { command } from './command';
import { storedMediaUrl } from '../media/policy';
import { imageFocus } from '../../utils/imageFocus';

function slugFor(value: string, id: number) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + id;
}

export const dateInSaoPaulo = (value: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? new Date(`${value}:00-03:00`) : new Date(value);
function validCatalog(input: Pick<LocalEvent, 'title' | 'city' | 'place' | 'price' | 'capacity' | 'status'>, date: string) {
  if (!text(input.title) || !text(input.city) || !text(input.place)) throw new LocalError('Preencha título, cidade e local.');
  if (!Number.isInteger(input.capacity) || input.capacity < 1 || !Number.isFinite(input.price) || input.price < 0) throw new LocalError('Confira preço e capacidade.');
  if (!['RASCUNHO', 'PUBLICADO', 'ENCERRADO'].includes(input.status) || !Number.isFinite(dateInSaoPaulo(date).getTime())) throw new LocalError('Confira data e situação.');
}

// Compatibilidade com flyers locais antigos. Novos uploads do servidor usam URLs confirmadas do Cloudflare R2 (/api/media/public/...).
const uploadedFlyer = /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i;
function flyerUrl(value?: string) {
  const image = text(value);
  if (!image) return undefined;
  if (image.startsWith('data:')) {
    if (!uploadedFlyer.test(image)) throw new LocalError('Envie o flyer em JPG, PNG ou WebP.');
    if (image.length > 2_000_000) throw new LocalError('O flyer ficou grande demais. Use uma imagem menor.');
    return image;
  }
  const base = 'https://catalogo.invalid';
  try {
    const url = new URL(image, base);
    if (image.startsWith('/assets/') && url.origin === base && url.pathname.startsWith('/assets/')) return `${url.pathname}${url.search}`;
    if (storedMediaUrl(image, 'image')) return image;
    if (url.origin === 'https://res.cloudinary.com' && !url.username && !url.password) return url.href;
  } catch { /* A mensagem indica os caminhos aceitos. */ }
  throw new LocalError('Envie o flyer pelo botão de upload ou use um caminho /assets/.');
}

// Textos curtos da arte do ingresso (vazios ficam de fora).
const shortText = (value: unknown, max: number) => { const text = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max); return text || undefined; };
const ticketArt = (input: Partial<LocalEvent>) => ({ subtitle: shortText(input.subtitle, 80), attraction: shortText(input.attraction, 80), highlights: shortText(input.highlights, 160) });
export const saveEvent = command('eventos/salvar', (input: Omit<LocalEvent, 'slug'>) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  validCatalog(input, input.date);
  const previous = data.events.find(event => event.id === input.id);
  if (input.id && !previous) throw new LocalError('Evento não encontrado.', 404);
  const type = input.type ?? previous?.type ?? 'BAILE';
  if (type !== 'BAILE' && type !== 'EVENTO') throw new LocalError('Selecione o tipo do evento.');
  if (previous && input.capacity < previous.capacity - eventAvailability(data, previous)) throw new LocalError('A capacidade ficaria abaixo dos ingressos já atribuídos ou reservados.');
  const id = previous?.id ?? Math.max(299, ...data.groups.map(group => group.id), ...data.events.map(event => event.id)) + 1;
  const event: LocalEvent = { ...input, id, type, ticketSeq: previous?.ticketSeq, tableMap: previous?.tableMap, whatsappNote: cleanNote(input.whatsappNote), ...ticketArt(input), slug: previous?.slug ?? slugFor(input.title, id), image: flyerUrl(input.image), price: moneyTotal(input.price), date: dateInSaoPaulo(input.date).toISOString() };
  if (previous) data.events[data.events.indexOf(previous)] = event;
  else data.events.push(event);
  reconcileQuotas(data);
  audit(data, actor, 'Evento salvo', String(id), { before: previous?.status, after: event.status });
  return id;
}));

// Regras de uma turma nova. O combinado de ingressos fica em Ingressos e cotas; a formatura, no seu módulo.
export const ruleDefaults: Group['rules'] = { studentTicketsEnabled: false, eventId: 0, quotaSize: 7, quotaLesson: 4, graduationLesson: 4, requireTerm: true, minimumAttendances: 0, absenceAlert: 3, minimumCertificateAttendances: 0, ceremony: '', signupUntilLesson: 3 };
type GroupInput = Omit<Group, 'slug' | 'scheduleVersion' | 'lessons' | 'rules' | 'details'> & { firstDate: string; lessonCount: number; rules?: Partial<Group['rules']>; details?: Partial<GroupDetails> };

export const saveGroup = command('turmas/salvar', (input: GroupInput) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  validCatalog(input, input.firstDate);
  if (!Number.isInteger(input.lessonCount) || input.lessonCount < 1 || input.lessonCount > 52) throw new LocalError('Informe de 1 a 52 aulas.');
  if (input.rules?.signupUntilLesson !== undefined && (!Number.isInteger(input.rules.signupUntilLesson) || input.rules.signupUntilLesson < 1 || input.rules.signupUntilLesson > input.lessonCount)) throw new LocalError(`O prazo de inscrição precisa ser entre a aula 1 e a aula ${input.lessonCount}.`);
  const previous = data.groups.find(group => group.id === input.id);
  if (input.id && !previous) throw new LocalError('Turma não encontrada.', 404);
  const merged = { ...ruleDefaults, ...previous?.rules, ...input.rules };
  const fit = (value: number, min: number) => Math.max(min, Math.min(value, input.lessonCount));
  const rules = { ...merged, quotaLesson: fit(merged.quotaLesson, 1), graduationLesson: fit(merged.graduationLesson, 1), minimumAttendances: fit(merged.minimumAttendances, 0), minimumCertificateAttendances: fit(merged.minimumCertificateAttendances, 0), absenceAlert: fit(merged.absenceAlert, 0), signupUntilLesson: fit(merged.signupUntilLesson ?? 3, 1), consecutiveAbsenceLimit: Math.max(0, Math.min(Math.trunc(Number(merged.consecutiveAbsenceLimit ?? 2)) || 0, input.lessonCount)) };
  if (previous && input.capacity < previous.capacity - groupAvailability(data, previous)) throw new LocalError('A capacidade ficaria abaixo das matrículas e reservas.');
  const firstDate = dateInSaoPaulo(input.firstDate).toISOString();
  const scheduleChanged = !previous || previous.lessons.length !== input.lessonCount || previous.lessons[0]?.date !== firstDate ||
    previous.place !== input.place || previous.title !== input.title || previous.status !== input.status;
  if (previous?.lessons.some(lesson => lesson.status !== 'AGENDADA') && (previous.lessons.length !== input.lessonCount || previous.lessons[0]?.date !== firstDate)) {
    throw new LocalError('O calendário original fica protegido após a abertura da primeira aula.');
  }
  const id = previous?.id ?? Math.max(299, ...data.groups.map(group => group.id), ...data.events.map(event => event.id)) + 1;
  const { lessonCount, firstDate: unused, ...values } = input;
  const update = {
    ...values, id, rules, whatsappNote: cleanNote(input.whatsappNote), slug: previous?.slug ?? slugFor(input.title, id), image: flyerUrl(input.image), imageFocus: input.image ? imageFocus(input.imageFocus) : undefined, price: moneyTotal(input.price), details: normalizeDetails(input.details, previous?.details),
    lessons: previous?.lessons[0]?.date === firstDate && previous.lessons.length === lessonCount ? previous.lessons : lessonsFrom(firstDate, lessonCount, id),
    scheduleVersion: (previous?.scheduleVersion ?? 0) + (scheduleChanged ? 1 : 0)
  };
  if (previous) data.groups[data.groups.indexOf(previous)] = update;
  else data.groups.push(update);
  if (scheduleChanged) {
    for (const enrollment of data.enrollments.filter(item => item.groupId === id && item.status === 'ATIVA')) {
      for (const item of data.notices.filter(item => item.enrollmentId === enrollment.id && item.calendar && item.status === 'AGENDADA')) item.status = 'CANCELADA';
      if (update.status === 'PUBLICADO') scheduleReminders(data, enrollment, update);
    }
  }
  reconcileQuotas(data);
  audit(data, actor, 'Turma salva', String(id), { before: previous?.status, after: update.status });
  return id;
}));

export type TicketDeal = Pick<Group['rules'], 'studentTicketsEnabled' | 'eventId' | 'quotaSize' | 'quotaLesson' | 'minimumAttendances' | 'requireTerm' | 'termGates' | 'settlementHour'> & Pick<GroupDetails, 'initialTickets' | 'courtesyEvery' | 'tableLimit'>;

// Combinado de ingressos do documento mestre, por turma: evento, entrega, compromisso, cortesia e mesas.
export const saveTicketDeal = command('turmas/combinado-ingressos', (groupId: number, deal: TicketDeal) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const group = data.groups.find(item => item.id === groupId);
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  const lessons = group.lessons.length;
  if (deal.studentTicketsEnabled !== undefined && typeof deal.studentTicketsEnabled !== 'boolean') throw new LocalError('Informe se os ingressos estão habilitados para os alunos.');
  const counts = [deal.quotaSize, deal.initialTickets, deal.courtesyEvery, deal.tableLimit];
  if (!counts.every(value => Number.isInteger(value) && value >= 0 && value <= 200)) throw new LocalError('Use números inteiros de 0 a 200 nas quantidades.');
  if (!Number.isInteger(deal.quotaLesson) || deal.quotaLesson < 1 || deal.quotaLesson > lessons) throw new LocalError(`A liberação precisa ser entre a aula 1 e a aula ${lessons}.`);
  if (!Number.isInteger(deal.minimumAttendances) || deal.minimumAttendances < 0 || deal.minimumAttendances > lessons) throw new LocalError(`As presenças mínimas vão de 0 a ${lessons}.`);
  if (deal.settlementHour !== undefined && (!Number.isInteger(deal.settlementHour) || deal.settlementHour < 0 || deal.settlementHour > 23)) throw new LocalError('A hora do acerto vai de 0 a 23.');
  if (deal.eventId && !data.events.some(event => event.id === deal.eventId)) throw new LocalError('Evento não encontrado.', 404);
  if (deal.quotaSize > 0 && !deal.eventId) throw new LocalError('Escolha o evento dos ingressos para definir o compromisso.');
  if (group.rules.eventId !== deal.eventId && data.enrollments.some(item => item.groupId === groupId && item.quotaIssued)) throw new LocalError('Os ingressos desta turma já foram atribuídos. O evento não pode mais ser trocado.', 409);
  const before = `${group.rules.quotaSize} ingressos · evento ${group.rules.eventId || '—'} · painel do aluno ${group.rules.studentTicketsEnabled ? 'habilitado' : 'desabilitado'}`;
  group.rules = { ...group.rules, studentTicketsEnabled: deal.studentTicketsEnabled ?? group.rules.studentTicketsEnabled ?? false, eventId: deal.eventId, quotaSize: deal.quotaSize, quotaLesson: deal.quotaLesson, minimumAttendances: deal.minimumAttendances, requireTerm: Boolean(deal.requireTerm),
    ...(deal.termGates ? { termGates: { delivery: deal.termGates.delivery !== false, badge: deal.termGates.badge === true } } : {}), ...(deal.settlementHour !== undefined ? { settlementHour: deal.settlementHour } : {}) };
  group.details = normalizeDetails({ initialTickets: deal.initialTickets, courtesyEvery: deal.courtesyEvery, tableLimit: deal.tableLimit }, group.details);
  reconcileQuotas(data);
  audit(data, actor, 'Combinado de ingressos salvo', String(groupId), { before, after: `${deal.quotaSize} ingressos · evento ${deal.eventId || '—'} · painel do aluno ${group.rules.studentTicketsEnabled ? 'habilitado' : 'desabilitado'}` });
}));

export const listRecoveryForSupport = command('suporte/recuperacoes', () => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  audit(data, actor, 'Caixa de recuperação simulada consultada', nowIso());
  return data.recovery.filter(item => Date.parse(item.until) > Date.now()).map(item => ({
    ...item, email: data.accounts.find(account => account.id === item.accountId)?.profile.email
  }));
}));
