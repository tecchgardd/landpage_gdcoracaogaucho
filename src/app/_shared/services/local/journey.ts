import { orderStatus } from './catalog';
import { trialCourse } from './seed';
import type { Enrollment, Group, Lesson, LocalData, Ticket } from './types';

// Regras centralizadas de liberação progressiva (docs/BUSINESS_RULES.md §Liberação progressiva).
// Funções puras sobre o estado: o dashboard, a central da matrícula e as operações do painel usam as mesmas regras.

export const detailsOf = (group: Group) => ({ schedule: '', address: '', professor: '', professorEmail: '', ...group.details });
export const closingOf = (group: Group) => ({ place: group.place, address: detailsOf(group).address, description: '', guidance: '', ...group.closing });
export const termLesson = (group: Group) => group.rules.termLesson ?? 1;
export const closingCardLesson = (group: Group) => group.rules.closingCardLesson ?? Math.max(1, group.lessons.length - 1);
const lessonAt = (group: Group, position: number): Lesson | undefined => group.lessons[position - 1];
export const lessonClosed = (group: Group, position: number) => lessonAt(group, position)?.status === 'ENCERRADA';
// Etapa alcançada: a aula de referência já foi aberta ou encerrada (a entrega acontece durante a aula).
export const lessonReached = (group: Group, position: number) => ['ABERTA', 'ENCERRADA'].includes(lessonAt(group, position)?.status ?? '');
export const deadlineOf = (group: Group) => group.lessons.at(-1)?.date;

export const attendanceCount = (enrollment: Enrollment, state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA') =>
  Object.values(enrollment.attendance).filter(item => item.state === state).length;
export const currentAcceptance = (data: LocalData, enrollment: Enrollment) => enrollment.terms.find(item => item.version === data.terms.at(-1)?.version);
export const maySign = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && (termLesson(group) === 0 || lessonClosed(group, termLesson(group)));
export const mayGraduate = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && lessonClosed(group, group.rules.graduationLesson);

export type TermStatus = 'AGUARDANDO_DISPONIBILIZACAO' | 'AGUARDANDO_ASSINATURA' | 'ASSINADO';
export const termStatus = (data: LocalData, group: Group, enrollment: Enrollment): TermStatus =>
  currentAcceptance(data, enrollment) ? 'ASSINADO' : maySign(group, enrollment) && data.terms.length ? 'AGUARDANDO_ASSINATURA' : 'AGUARDANDO_DISPONIBILIZACAO';

export const assignedTickets = (data: LocalData, enrollment: Enrollment) =>
  data.tickets.filter(ticket => ticket.enrollmentId === enrollment.id && ticket.finance !== 'CANCELADO' && ticket.finance !== 'ESTOQUE');

// A quarta aula marca o início da possibilidade de entrega; a entrega efetiva é sempre confirmada pelo professor.
export function deliveryCheck(data: LocalData, group: Group, enrollment: Enrollment) {
  const reasons: string[] = [];
  const delivered = assignedTickets(data, enrollment).length;
  const remaining = Math.max(0, group.rules.quotaSize - delivered);
  if (enrollment.status !== 'ATIVA') reasons.push('A matrícula não está ativa.');
  if (!group.rules.quotaSize) reasons.push('A turma não tem quantidade de ingressos configurada.');
  if (!lessonReached(group, group.rules.quotaLesson)) reasons.push(`A entrega começa na aula ${group.rules.quotaLesson}.`);
  if (group.rules.requireTerm && !currentAcceptance(data, enrollment)) reasons.push('O termo de compromisso vigente ainda não foi assinado.');
  if (group.rules.deliveryRequiresAttendance && enrollment.attendance[lessonAt(group, group.rules.quotaLesson)?.id ?? '']?.state !== 'PRESENTE') {
    reasons.push(`A presença na aula ${group.rules.quotaLesson} é exigida para a entrega.`);
  }
  if (attendanceCount(enrollment, 'PRESENTE') < group.rules.minimumAttendances) reasons.push(`São necessárias ${group.rules.minimumAttendances} presenças.`);
  if (group.rules.quotaSize && !remaining) reasons.push('Todos os ingressos previstos já foram entregues.');
  return { allowed: !reasons.length, reasons, delivered, remaining };
}

export function financeOf(data: LocalData, group: Group, enrollment: Enrollment) {
  const tickets = assignedTickets(data, enrollment);
  const paid = tickets.filter(item => item.finance === 'PAGO');
  const pending = tickets.filter(item => item.finance === 'ABERTO' || item.finance === 'RESERVADO');
  const sum = (list: Ticket[]) => Math.round(list.reduce((total, item) => total + item.price, 0) * 100) / 100;
  const total = sum(tickets);
  const activeRequest = data.quotaRequests.find(item => item.enrollmentId === enrollment.id && ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(item.status) && Date.parse(item.expiresAt) > Date.now());
  return {
    tickets, received: tickets.length, settled: paid.length, pending: pending.length, total, paidValue: sum(paid), balance: sum(pending),
    percent: total ? Math.round(sum(paid) / total * 100) : 0, deadline: deadlineOf(group), activeRequest
  };
}

export type WalkState = 'AGUARDANDO' | 'PRESENTE' | 'AUSENTE' | 'JUSTIFICADA' | 'CANCELADA';
export function walkOf(group: Group, enrollment: Enrollment) {
  const steps = group.lessons.map((lesson, index) => {
    const record = enrollment.attendance[lesson.id]?.state;
    const state: WalkState = lesson.status === 'CANCELADA' ? 'CANCELADA' : record === 'PRESENTE' ? 'PRESENTE' : record === 'FALTA' ? 'AUSENTE' : record === 'JUSTIFICADA' ? 'JUSTIFICADA' : 'AGUARDANDO';
    return { number: index + 1, lesson, state };
  });
  const held = group.lessons.filter(item => item.status === 'ENCERRADA').length;
  const valid = group.lessons.filter(item => item.status !== 'CANCELADA').length;
  const present = steps.filter(item => item.state === 'PRESENTE').length;
  const recorded = steps.filter(item => ['PRESENTE', 'AUSENTE', 'JUSTIFICADA'].includes(item.state)).length;
  const next = steps.find(item => item.lesson.status === 'AGENDADA' || item.lesson.status === 'ABERTA');
  return {
    steps, present, absent: steps.filter(item => item.state === 'AUSENTE').length, justified: steps.filter(item => item.state === 'JUSTIFICADA').length,
    held, remaining: Math.max(0, valid - held), next,
    // Progresso do curso (aulas realizadas) e frequência do aluno (presenças sobre registros) são indicadores distintos.
    progress: valid ? Math.round(held / valid * 100) : 0, frequency: recorded ? Math.round(present / recorded * 100) : null,
    completed: valid > 0 && held === valid
  };
}

export function enrollmentView(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (!group) return null;
  const walk = walkOf(group, enrollment);
  const finance = financeOf(data, group, enrollment);
  const closingReached = lessonReached(group, closingCardLesson(group)) || lessonClosed(group, closingCardLesson(group) - 1);
  const event = data.events.find(item => item.id === group.rules.eventId);
  return {
    enrollment, group, details: detailsOf(group), closing: closingOf(group), walk, finance, event,
    number: enrollment.number ?? enrollment.qr.slice(-8),
    first: group.lessons[0], term: termStatus(data, group, enrollment), delivery: deliveryCheck(data, group, enrollment),
    features: {
      // Matrícula confirmada: curso, ficha, QR, calendário, frequência e card do termo.
      record: true, termCard: true,
      termSign: maySign(group, enrollment),
      sellTickets: finance.received > 0,
      settlement: enrollment.status === 'ATIVA' && finance.pending > 0,
      graduation: mayGraduate(group, enrollment),
      closing: enrollment.status === 'ATIVA' && closingReached && !walk.completed,
      certificate: Boolean(enrollment.certificate)
    },
    notices: data.notices.filter(item => item.enrollmentId === enrollment.id && item.status === 'REGISTRADA').slice(0, 3)
  };
}
export type EnrollmentView = NonNullable<ReturnType<typeof enrollmentView>>;

export function dashboardOf(data: LocalData) {
  const account = data.accounts.find(item => item.id === data.session);
  if (!account) return null;
  const mine = data.enrollments.filter(item => item.accountId === account.id);
  const enrollments = mine.map(item => enrollmentView(data, item)).filter((item): item is EnrollmentView => Boolean(item))
    .sort((a, b) => Number(b.enrollment.status === 'ATIVA') - Number(a.enrollment.status === 'ATIVA'));
  const orders = data.orders.filter(item => item.accountId === account.id);
  const pendingOrders = orders.filter(item => orderStatus(item) === 'PENDENTE');
  const lessons = trialCourse.modules.flatMap(module => module.lessons);
  const courses = data.onlineAccess.filter(item => item.accountId === account.id).map(access => ({
    access, course: trialCourse, progress: Math.round(access.completed.length / lessons.length * 100),
    lastLesson: lessons.find(item => item.id === access.lastLessonId),
    href: `/aulas/${trialCourse.slug}${access.lastLessonId ? `?aula=${access.lastLessonId}` : ''}`
  }));
  const owned = data.tickets.filter(item => item.accountId === account.id && item.orderId && item.finance === 'PAGO');
  const events = [...new Set(owned.map(item => item.eventId))].map(id => {
    const event = data.events.find(item => item.id === id);
    const list = owned.filter(item => item.eventId === id);
    return event && { event, total: list.length, available: list.filter(item => item.access === 'DISPONIVEL').length };
  }).filter((item): item is NonNullable<typeof item> => Boolean(item)).sort((a, b) => a.event.date.localeCompare(b.event.date));
  const upcoming = events.filter(item => Date.parse(item.event.date) >= Date.now() - 6 * 3_600_000);
  // Inscrições pagas por esta conta para outras pessoas (comprador ≠ participante).
  const sponsored = data.enrollments.filter(item => item.accountId !== account.id && orders.some(order => order.id === item.orderId))
    .map(item => ({ name: item.participant.name, linked: Boolean(item.accountId), group: data.groups.find(group => group.id === item.groupId)?.title ?? 'Turma' }));
  return {
    account, firstName: account.profile.name.split(/\s+/)[0] ?? '', enrollments, courses, events, upcoming, sponsored,
    pendingOrders: pendingOrders.map(item => ({ id: item.id, code: `CG-${String(item.id).padStart(4, '0')}`, total: item.total, items: item.items.map(entry => entry.name), expiresAt: item.expiresAt })),
    hasAcquisitions: Boolean(enrollments.length || courses.length || events.length)
  };
}
export type Dashboard = NonNullable<ReturnType<typeof dashboardOf>>;

// Matriz de acesso cumulativa do menu da conta. Itens básicos (visão geral, pedidos, dados) são sempre exibidos.
export function accountFeatures(data: LocalData) {
  const id = data.session;
  return {
    '/minha-conta/ingressos': data.tickets.some(item => item.accountId === id && item.orderId && item.finance !== 'ESTOQUE'),
    '/minha-conta/cursos': data.onlineAccess.some(item => item.accountId === id),
    '/minha-conta/inscricoes': data.enrollments.some(item => item.accountId === id)
  } as Record<string, boolean>;
}
