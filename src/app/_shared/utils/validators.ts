export const onlyDigits = (value: string) => value.replace(/\D/g, '');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 10 || digits.length > 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  if (digits.length === 11 && digits[2] !== '9') return false;
  return true;
}

export function isValidCpf(formatted: string): boolean {
  const value = onlyDigits(formatted);
  if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
  const digit = (length: number) => {
    const sum = value.slice(0, length).split('').reduce((total, number, index) => total + Number(number) * (length + 1 - index), 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return digit(9) === Number(value[9]) && digit(10) === Number(value[10]);
}

export function isValidCepFormat(value: string): boolean {
  return onlyDigits(value).length === 8;
}

export function isValidBirthDate(value: string): boolean {
  if (!value) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  const minDate = new Date(now.getFullYear() - 120, now.getMonth(), now.getDate());
  return date <= now && date >= minDate;
}

export const formatCpf = (value?: string) => onlyDigits(value ?? '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');

// WhatsApp brasileiro guardado só com DDD + número (10 ou 11 dígitos); aceita +55, 55 ou 0 na frente.
export function nationalPhone(value?: string) {
  let digits = onlyDigits(value ?? '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
  else if ((digits.length === 11 || digits.length === 12) && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}
// Formato internacional E.164, usado para enviar o WhatsApp: +5551999998888.
export const internationalPhone = (value?: string) => { const digits = nationalPhone(value); return isValidPhone(digits) ? `+55${digits}` : ''; };
export const maskPhoneInput = (value?: string) => { const d = nationalPhone(value).slice(0, 11); return d.length > 10 ? d.replace(/^(\d{2})(\d{5})(\d{0,4})$/, '($1) $2-$3') : d.length > 6 ? d.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3') : d.length > 2 ? d.replace(/^(\d{2})(\d{0,5})$/, '($1) $2') : d; };
export const phoneLabel = (value?: string) => { const digits = nationalPhone(value); return isValidPhone(digits) ? `+55 ${maskPhoneInput(digits)}` : ''; };
// Normalização do WhatsApp antes de gravar: a mesma de nationalPhone (sem +55 nem o 0 de longa distância).
export const normalizePhone = (value: string) => nationalPhone(value);
// CPF de preenchimento (000.000.000-00): nunca vale. Os de exemplo (123.456.789-09) têm dígito válido e só entram no relatório.
export const isGenericCpf = (value: string) => /^(\d)\1{10}$/.test(onlyDigits(value));
const exampleCpfs = new Set(['12345678909', '01234567890', '98765432100']);
export const isSuspiciousCpf = (value: string) => exampleCpfs.has(onlyDigits(value));
// WhatsApp de preenchimento: número da linha com um dígito só (9999-9999, 0000-0000) ou sequência (1234-5678).
export function isGenericPhone(value: string) {
  const digits = normalizePhone(value);
  if (!isValidPhone(digits)) return true;
  const line = digits.slice(-8);
  return /^(\d)\1{7}$/.test(line) || '0123456789'.includes(line) || '9876543210'.includes(line);
}
// Data de nascimento digitada (DD/MM/AAAA, com ou sem barras) ↔ formato do banco (AAAA-MM-DD).
export const maskBirthDate = (value: string) => onlyDigits(value).slice(0, 8).replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
export function birthDateFromBr(value: string) {
  const digits = onlyDigits(value);
  if (digits.length !== 8) return '';
  const iso = `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
  const date = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : 'invalida';
}
export const birthDateToBr = (iso?: string) => iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '';
