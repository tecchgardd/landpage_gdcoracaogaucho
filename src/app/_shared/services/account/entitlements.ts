import { courseAccessService } from '../courses/courseAccessService';
import { meService } from './meService';
import type { SessionUser } from './authService';
export { accountEntitlementsFromState } from '../local/studentTickets';

export type AccountEntitlements = {
  tickets: boolean;
  onlineCourses: boolean;
  enrollments: boolean;
};

export const emptyAccountEntitlements: AccountEntitlements = { tickets: false, onlineCourses: false, enrollments: false };

/** Decide os atalhos da conta. Cada página e endpoint continua validando autorização. */
export async function loadAccountEntitlements(user: SessionUser | null): Promise<AccountEntitlements> {
  if (!user) return emptyAccountEntitlements;
  const [tickets, courses, enrollments] = await Promise.allSettled([
    meService.tickets(),
    courseAccessService.myCourses(),
    meService.enrollments()
  ]);
  return {
    tickets: tickets.status === 'fulfilled' && tickets.value.data.length > 0,
    onlineCourses: courses.status === 'fulfilled' && courses.value.some(item => item.status === 'ATIVO'),
    enrollments: enrollments.status === 'fulfilled' && enrollments.value.data.some(item => String(item.status ?? '').toUpperCase() !== 'CANCELADA')
  };
}
