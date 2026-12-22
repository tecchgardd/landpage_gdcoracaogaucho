import { audit } from './audit';
import { command } from './command';
import { LocalError } from './mode';
import { canSeeGroup } from './pendencies';
import { updateLocal } from './storage';
import type { Enrollment, LocalData } from './types';
import { requireStaff } from './workflow';

export type BadgeReminderReason = NonNullable<Enrollment['badgeReminder']>['reason'];
export const badgeReminderLabels: Record<BadgeReminderReason, string> = { CORRECAO: 'Correção', REIMPRESSAO: 'Reimpressão' };

function enrollmentOf(data: LocalData, id: string) {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  return enrollment;
}

// Administração (permissão Alunos): marca ou edita um lembrete interno de correção/reimpressão do crachá.
export const saveBadgeReminder = command('crachas/salvar-lembrete', (enrollmentId: string, input: { reason: BadgeReminderReason; note?: string }) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = enrollmentOf(data, enrollmentId);
  if (enrollment.status !== 'ATIVA') throw new LocalError('O lembrete exige uma inscrição ativa.', 409);
  if (input?.reason !== 'CORRECAO' && input?.reason !== 'REIMPRESSAO') throw new LocalError('Escolha correção ou reimpressão.');
  if (input.note !== undefined && typeof input.note !== 'string') throw new LocalError('A observação deve ser um texto.');
  const note = (input.note ?? '').trim();
  if (note.length > 500) throw new LocalError('Use até 500 caracteres na observação.');
  const before = enrollment.badgeReminder;
  if (before?.reason === input.reason && before.note === note) return before;
  const reminder = { reason: input.reason, note, at: new Date().toISOString(), by: data.staff!.name || actor };
  enrollment.badgeReminder = reminder;
  audit(data, actor, 'Lembrete de crachá salvo', enrollment.id, { before: before && JSON.stringify(before), after: JSON.stringify(reminder) });
  return reminder;
}));

// Administração (permissão Alunos): resolve manualmente o lembrete, preservando o registro na auditoria.
export const resolveBadgeReminder = command('crachas/resolver-lembrete', (enrollmentId: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = enrollmentOf(data, enrollmentId);
  if (!enrollment.badgeReminder) return true;
  const before = enrollment.badgeReminder;
  delete enrollment.badgeReminder;
  audit(data, actor, 'Lembrete de crachá resolvido', enrollment.id, { before: JSON.stringify(before) });
  return true;
}));
