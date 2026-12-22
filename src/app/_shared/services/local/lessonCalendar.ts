import { isValidEmail } from '../../utils/validators';
import { nowIso } from './accounts';
import { dateInSaoPaulo } from './adminCatalog';
import { audit } from './audit';
import { command } from './command';
import { renderMessage } from './messages';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import type { Group, LocalData, Notice } from './types';
import { whatsappNumber, withNote } from './welcome';
import { requireStaff, scheduleReminders } from './workflow';

// Calendário das aulas da turma (Turmas › Calendário das aulas): muda o dia e o horário das aulas ainda não abertas,
// acrescenta aulas e retira as programadas sem registro de presença. As aulas abertas ou encerradas não mudam.
// O id de cada aula continua o mesmo, então a presença já registrada acompanha a aula. A ordem segue as datas.
// Com "avisar os alunos", cada inscrição ativa recebe a lista do que mudou (WhatsApp e e-mail, aviso calendario:).
export type LessonInput = { id?: string; date: string };
export type CalendarChange = { kind: 'ALTERADA' | 'NOVA' | 'RETIRADA'; position: number; before?: string; after?: string };

const zone = 'America/Sao_Paulo';
export const lessonLabel = (iso: string) => {
  const date = new Date(iso);
  const day = date.toLocaleDateString('pt-BR', { timeZone: zone, weekday: 'short', day: '2-digit', month: '2-digit' });
  return `${day} às ${date.toLocaleTimeString('pt-BR', { timeZone: zone, hour: '2-digit', minute: '2-digit' })}`;
};

export function planCalendar(data: LocalData, group: Group, input: LessonInput[]) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 52) throw new LocalError('A turma precisa ter de 1 a 52 aulas.');
  const byId = new Map(group.lessons.map((lesson, index) => [lesson.id, { lesson, position: index + 1 }]));
  const seen = new Set<string>();
  const stamp = Date.now().toString(36);
  const lessons = input.map((item, index) => {
    const date = dateInSaoPaulo(String(item?.date ?? ''));
    if (!Number.isFinite(date.getTime())) throw new LocalError(`Confira a data e o horário da aula ${index + 1}.`);
    if (!item.id) return { id: `${group.id}-n${stamp}${index}`, date: date.toISOString(), status: 'AGENDADA' as const };
    const found = byId.get(item.id);
    if (!found || seen.has(item.id)) throw new LocalError('O calendário mudou enquanto você editava. Feche e abra de novo.', 409);
    seen.add(item.id);
    if (found.lesson.status !== 'AGENDADA' && Date.parse(found.lesson.date) !== date.getTime()) throw new LocalError(`A ${found.position}ª aula já foi aberta: o dia e o horário não mudam mais.`, 409);
    return { ...found.lesson, date: found.lesson.status === 'AGENDADA' ? date.toISOString() : found.lesson.date };
  });
  const removed = group.lessons.filter(lesson => !seen.has(lesson.id));
  for (const lesson of removed) {
    const position = byId.get(lesson.id)!.position;
    if (lesson.status !== 'AGENDADA') throw new LocalError(`A ${position}ª aula já foi aberta: ela não pode sair do calendário.`, 409);
    if (data.enrollments.some(item => item.groupId === group.id && item.attendance[lesson.id])) throw new LocalError(`A ${position}ª aula tem presença registrada: ela não pode sair do calendário.`, 409);
  }
  lessons.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  for (let index = 1; index < lessons.length; index += 1) {
    if (lessons[index].date === lessons[index - 1].date) throw new LocalError(`Há duas aulas no mesmo dia e horário (${lessonLabel(lessons[index].date)}).`);
  }
  // As aulas já abertas ficam antes das programadas: uma aula programada não passa para antes de uma aula dada.
  const firstScheduled = lessons.findIndex(lesson => lesson.status === 'AGENDADA');
  if (firstScheduled >= 0 && lessons.slice(firstScheduled).some(lesson => lesson.status !== 'AGENDADA')) throw new LocalError('Uma aula programada não pode ficar antes de uma aula que já foi aberta.');
  const changes: CalendarChange[] = [];
  lessons.forEach((lesson, index) => {
    const before = byId.get(lesson.id)?.lesson;
    if (!before) changes.push({ kind: 'NOVA', position: index + 1, after: lesson.date });
    else if (before.date !== lesson.date) changes.push({ kind: 'ALTERADA', position: index + 1, before: before.date, after: lesson.date });
  });
  for (const lesson of removed) changes.push({ kind: 'RETIRADA', position: byId.get(lesson.id)!.position, before: lesson.date });
  return { lessons, changes };
}

export const changeLines = (changes: CalendarChange[]) => changes.map(item =>
  item.kind === 'NOVA' ? `• Nova aula (${item.position}ª): ${lessonLabel(item.after!)}`
    : item.kind === 'RETIRADA' ? `• Aula cancelada: ${lessonLabel(item.before!)}`
      : `• ${item.position}ª aula: ${lessonLabel(item.after!)} (antes: ${lessonLabel(item.before!)})`).join('\n');

export const saveLessonCalendar = command('turmas/calendario', (groupId: number, input: LessonInput[], notify: boolean) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const group = data.groups.find(item => item.id === Number(groupId));
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  const { lessons, changes } = planCalendar(data, group, input);
  if (!changes.length) throw new LocalError('Nenhuma aula mudou.');
  const count = lessons.length;
  const fit = (value: number, min: number) => Math.max(min, Math.min(value, count));
  const rules = group.rules;
  group.rules = { ...rules, quotaLesson: fit(rules.quotaLesson, 1), graduationLesson: fit(rules.graduationLesson, 1), minimumAttendances: fit(rules.minimumAttendances, 0), minimumCertificateAttendances: fit(rules.minimumCertificateAttendances, 0), absenceAlert: fit(rules.absenceAlert, 0), signupUntilLesson: fit(rules.signupUntilLesson ?? 3, 1) };
  group.lessons = lessons;
  group.scheduleVersion += 1;
  const active = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  // Lembretes ligados à data (1ª aula, convite de acesso) são refeitos pelo calendário novo.
  for (const enrollment of active) {
    for (const notice of data.notices) if (notice.enrollmentId === enrollment.id && notice.calendar && notice.status === 'AGENDADA') notice.status = 'CANCELADA';
    if (group.status === 'PUBLICADO') scheduleReminders(data, enrollment, group);
  }
  let notified = 0;
  if (notify) {
    const aulas = changeLines(changes);
    for (const enrollment of active) {
      const key = `calendario:${group.id}:${group.scheduleVersion}:${enrollment.id}`;
      const phone = whatsappNumber(enrollment.participant.phone), email = enrollment.participant.email?.trim().toLowerCase() ?? '';
      if (data.notices.some(item => item.key === key) || (!phone && !isValidEmail(email))) continue;
      const message = withNote(renderMessage(data, 'aula-remarcada', { nome: enrollment.participant.name.split(/\s+/)[0], turma: group.title, aulas, local: group.place }), group.whatsappNote);
      const notice: Notice = { key, enrollmentId: enrollment.id, ...message, at: nowIso(), status: 'REGISTRADA' };
      if (phone) notice.whatsapp = { phone, status: 'PENDENTE', attempts: 0 };
      if (isValidEmail(email)) notice.email = { to: email, status: 'PENDENTE', attempts: 0, files: [] };
      data.notices.unshift(notice);
      notified += 1;
    }
  }
  audit(data, actor, 'Calendário das aulas alterado', String(group.id), { after: changeLines(changes).replace(/\n/g, ' · ').slice(0, 600), reason: notify ? `${notified} aluno(s) avisado(s)` : 'Sem aviso aos alunos' });
  return { changes: changes.length, notified };
}));
