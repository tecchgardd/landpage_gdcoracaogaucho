import { onlyDigits } from '../../utils/validators';
import type { StaffUser } from './types';

export const staffUsernamePattern = /^[a-z0-9][a-z0-9._-]{2,29}$/;

export function staffLoginCpf(identifier: string) {
  const digits = onlyDigits(identifier);
  return /^[\d.\-\s]+$/.test(identifier) && digits.length === 11 ? digits : '';
}

export function matchesStaffLogin(user: Pick<StaffUser, 'email' | 'username' | 'cpf'>, identifier: string) {
  if (identifier.includes('@')) return user.email.toLowerCase() === identifier;
  const cpf = staffLoginCpf(identifier);
  return cpf ? user.cpf === cpf : user.username?.toLowerCase() === identifier;
}
