import type { LocalData, Lesson } from '../local/types';
import { restrictionsOf } from '../local/pendencies';

// Chamada offline: o que fica no aparelho é o mínimo para a aula, sem CPF, telefone, e-mail, valores ou segredos.
// blocked: pendência do aluno, só como aviso (a equipe registra a presença do mesmo jeito).
// Os registros feitos sem internet entram numa fila e só valem depois que o servidor os aceita de novo.
export const OFFLINE_TTL_MS = 72 * 3_600_000;
export type OfflineStudent = { enrollmentId: string; name: string; qr: string; blocked: string };
export type OfflineLesson = { id: string; number: number; date: string; status: Lesson['status'] };
export type OfflineGroup = {
  groupId: number; title: string; city: string; staffUserId: string; preparedAt: string; expiresAt: string;
  lessons: OfflineLesson[]; students: OfflineStudent[]; attendance: Record<string, Record<string, string>>;
};
export type OfflineOpStatus = 'PENDENTE' | 'CONFLITO' | 'ENVIADA';
export type OfflineOp = {
  id: string; kind: 'presenca' | 'abrir-aula'; groupId: number; lessonId: string; at: string; staffUserId: string;
  identifier?: string; enrollmentId?: string; name?: string; state?: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA'; reason?: string;
  status: OfflineOpStatus; attempts: number; message?: string; sentAt?: string;
};

export function buildSnapshot(data: LocalData, groupId: number, staffUserId: string, now = new Date()): OfflineGroup {
  const group = data.groups.find(item => item.id === groupId);
  if (!group) throw new Error('Turma não encontrada.');
  const enrollments = data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA');
  return {
    groupId, title: group.title, city: group.city, staffUserId, preparedAt: now.toISOString(), expiresAt: new Date(now.getTime() + OFFLINE_TTL_MS).toISOString(),
    lessons: group.lessons.map((lesson, index) => ({ id: lesson.id, number: index + 1, date: lesson.date, status: lesson.status })),
    students: enrollments.map(item => {
      const restriction = restrictionsOf(data, item);
      const blocked = restriction.regular ? '' : restriction.reasons.join(', ') || 'pendência';
      return { enrollmentId: item.id, name: item.participant.name, qr: (item.qr ?? '').toUpperCase(), blocked };
    }).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    attendance: Object.fromEntries(enrollments.map(item => [item.id, Object.fromEntries(Object.entries(item.attendance).map(([lesson, record]) => [lesson, record.state]))]))
  };
}

export const expired = (group: OfflineGroup, now = Date.now()) => new Date(group.expiresAt).getTime() <= now;

// Situação vista no aparelho: o retrato preparado mais o que ainda está na fila (pendente ou em conflito).
export function applyQueue(group: OfflineGroup, ops: OfflineOp[]) {
  const lessons = group.lessons.map(lesson => ({ ...lesson }));
  const attendance: Record<string, Record<string, string>> = Object.fromEntries(Object.entries(group.attendance).map(([id, marks]) => [id, { ...marks }]));
  for (const op of ops.filter(item => item.groupId === group.groupId && item.status !== 'ENVIADA').sort((a, b) => a.at.localeCompare(b.at))) {
    if (op.kind === 'abrir-aula') { const lesson = lessons.find(item => item.id === op.lessonId); if (lesson?.status === 'AGENDADA') lesson.status = 'ABERTA'; }
    else if (op.enrollmentId && op.state) (attendance[op.enrollmentId] ??= {})[op.lessonId] = op.state;
  }
  return { lessons, attendance };
}

export function canOpenOffline(lessons: OfflineLesson[], lessonId: string) {
  const index = lessons.findIndex(item => item.id === lessonId);
  return index >= 0 && lessons[index].status === 'AGENDADA' && lessons.slice(0, index).every(item => item.status === 'ENCERRADA');
}

export const studentByQr = (group: OfflineGroup, code: string) => {
  const clean = code.trim().toUpperCase();
  return clean ? group.students.find(item => item.qr && item.qr === clean) : undefined;
};

type Sender = (op: OfflineOp) => Promise<unknown>;
type SendError = { status?: number; message?: string };

// Envia a fila em ordem. Sem conexão ou erro do servidor (5xx): para e tenta depois. Recusa da regra (4xx): conflito,
// com a mensagem do servidor, sem bloquear os demais registros. Registro de outro usuário não é enviado com esta sessão.
export async function processQueue(ops: OfflineOp[], staffUserId: string, send: Sender, now = () => new Date()) {
  const changed: OfflineOp[] = [];
  let stopped = false;
  for (const op of [...ops].filter(item => item.status === 'PENDENTE').sort((a, b) => a.at.localeCompare(b.at))) {
    if (op.staffUserId !== staffUserId) { changed.push({ ...op, status: 'CONFLITO', message: 'Registrado com outro usuário da equipe. Entre com a mesma conta para enviar ou descarte.' }); continue; }
    try {
      await send(op);
      changed.push({ ...op, status: 'ENVIADA', sentAt: now().toISOString(), message: undefined });
    } catch (caught) {
      const error = caught as SendError;
      const status = typeof error?.status === 'number' ? error.status : 0;
      if (status === 0 || status >= 500 || status === 401 || status === 429) {
        changed.push({ ...op, attempts: op.attempts + 1, message: status === 401 ? 'Sessão expirada: entre de novo para enviar.' : error?.message || 'Sem conexão.' });
        stopped = true;
        break;
      }
      changed.push({ ...op, status: 'CONFLITO', attempts: op.attempts + 1, message: error?.message || 'O servidor recusou este registro.' });
    }
  }
  return { changed, stopped };
}
