import { nowIso, text } from './accounts';
import { eventAvailability, groupAvailability, moneyTotal } from './catalog';
import { LocalError } from './mode';
import { lessonsFrom } from './seed';
import { updateLocal } from './storage';
import type { Group, LocalEvent } from './types';
import { audit } from './audit';
import { reconcileQuotas, requireStaff, scheduleReminders } from './workflow';
import { normalizeDetails } from './adminPeople';

function slugFor(value: string, id: number) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + id;
}

export const dateInSaoPaulo = (value: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? new Date(`${value}:00-03:00`) : new Date(value);
function validCatalog(input: Pick<LocalEvent, 'title' | 'city' | 'place' | 'price' | 'capacity' | 'status'>, date: string) {
  if (!text(input.title) || !text(input.city) || !text(input.place)) throw new LocalError('Preencha título, cidade e local.');
  if (!Number.isInteger(input.capacity) || input.capacity < 1 || !Number.isFinite(input.price) || input.price < 0) throw new LocalError('Confira preço e capacidade.');
  if (!['RASCUNHO', 'PUBLICADO', 'ENCERRADO'].includes(input.status) || !Number.isFinite(dateInSaoPaulo(date).getTime())) throw new LocalError('Confira data e situação.');
}

function flyerUrl(value?: string) {
  const image = text(value);
  if (!image) return undefined;
  const base = 'https://catalogo.invalid';
  try {
    const url = new URL(image, base);
    if (image.startsWith('/assets/') && url.origin === base && url.pathname.startsWith('/assets/')) return `${url.pathname}${url.search}`;
    if (url.origin === 'https://res.cloudinary.com' && !url.username && !url.password) return url.href;
  } catch { /* A mensagem indica os caminhos aceitos. */ }
  throw new LocalError('Use o caminho /assets/ do flyer ou uma URL HTTPS do Cloudinary.');
}

export const saveEvent = (input: Omit<LocalEvent, 'slug'>) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  validCatalog(input, input.date);
  const previous = data.events.find(event => event.id === input.id);
  if (input.id && !previous) throw new LocalError('Evento não encontrado.', 404);
  const type = input.type ?? previous?.type ?? 'BAILE';
  if (type !== 'BAILE' && type !== 'EVENTO') throw new LocalError('Selecione o tipo do evento.');
  if (previous && input.capacity < previous.capacity - eventAvailability(data, previous)) throw new LocalError('A capacidade ficaria abaixo dos ingressos já atribuídos ou reservados.');
  const id = previous?.id ?? Math.max(299, ...data.groups.map(group => group.id), ...data.events.map(event => event.id)) + 1;
  const event = { ...input, id, type, slug: previous?.slug ?? slugFor(input.title, id), image: flyerUrl(input.image), price: moneyTotal(input.price), date: dateInSaoPaulo(input.date).toISOString() };
  if (previous) data.events[data.events.indexOf(previous)] = event;
  else data.events.push(event);
  reconcileQuotas(data);
  audit(data, actor, 'Evento salvo', String(id), { before: previous?.status, after: event.status });
  return id;
});

export const saveGroup = (input: Omit<Group, 'slug' | 'scheduleVersion' | 'lessons'> & { firstDate: string; lessonCount: number }) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  validCatalog(input, input.firstDate);
  const rule = input.rules;
  if (!Number.isInteger(input.lessonCount) || input.lessonCount < 1 || input.lessonCount > 52 ||
    ![rule.quotaLesson, rule.graduationLesson].every(value => Number.isInteger(value) && value >= 1 && value <= input.lessonCount) ||
    ![rule.minimumAttendances, rule.minimumCertificateAttendances, rule.absenceAlert].every(value => Number.isInteger(value) && value >= 0 && value <= input.lessonCount) ||
    !Number.isInteger(rule.quotaSize) || rule.quotaSize < 0 || rule.quotaSize > 200 ||
    (rule.quotaSize > 0 && !data.events.some(event => event.id === rule.eventId))) {
    throw new LocalError('Revise as quantidades, os gatilhos e o evento da cota.');
  }
  const previous = data.groups.find(group => group.id === input.id);
  if (input.id && !previous) throw new LocalError('Turma não encontrada.', 404);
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
    ...values, id, slug: previous?.slug ?? slugFor(input.title, id), image: flyerUrl(input.image), price: moneyTotal(input.price), details: normalizeDetails(input.details, previous?.details),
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
});

export const listRecoveryForSupport = () => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  audit(data, actor, 'Caixa de recuperação simulada consultada', nowIso());
  return data.recovery.filter(item => Date.parse(item.until) > Date.now()).map(item => ({
    ...item, email: data.accounts.find(account => account.id === item.accountId)?.profile.email
  }));
});
