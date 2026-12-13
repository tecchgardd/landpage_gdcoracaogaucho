// Datas digitadas como DD/MM/AAAA e guardadas como AAAA-MM-DD, sem passar por Date/fuso:
// o dia informado é o dia gravado.

const pad = (value: number) => String(value).padStart(2, '0');
export const maskDigits = (digits: string) => digits.slice(0, 2) + (digits.length > 2 ? `/${digits.slice(2, 4)}` : '') + (digits.length > 4 ? `/${digits.slice(4, 8)}` : '');

export const isoToBr = (iso?: string) => { const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? ''); return match ? `${match[3]}/${match[2]}/${match[1]}` : ''; };

export const daysInMonth = (year: number, month: number) => [31, (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;

export function isValidIsoDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return year >= 1900 && year <= 2200 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

// "31/12/2024" → "2024-12-31"; data incompleta ou inexistente → null.
export function brToIso(text: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return isValidIsoDate(iso) ? iso : null;
}

export const dateToIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Uma edição no campo: aplica a máscara mantendo o cursor depois do mesmo dígito.
// Apagar a barra apaga o dígito antes dela; colar "AAAA-MM-DD" também funciona.
export function applyDateEdit(previous: string, raw: string, caret: number) {
  const pasted = /^\s*(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (pasted) { const text = `${pasted[3]}/${pasted[2]}/${pasted[1]}`; return { text, caret: text.length }; }
  let digits = raw.replace(/\D/g, '');
  let before = raw.slice(0, caret).replace(/\D/g, '').length;
  if (raw.length < previous.length && digits === previous.replace(/\D/g, '') && before > 0) { digits = digits.slice(0, before - 1) + digits.slice(before); before -= 1; }
  digits = digits.slice(0, 8);
  before = Math.min(before, digits.length);
  const text = maskDigits(digits);
  let position = 0;
  for (let count = 0; position < text.length && count < before; position++) if (/\d/.test(text[position])) count++;
  if (raw.length > previous.length && text[position] === '/') position++;
  return { text, caret: position };
}

// Mensagem do campo: '' quando está vazio, incompleto ou válido.
export function dateProblem(text: string, min?: string, max?: string) {
  if (text.length < 10) return '';
  const iso = brToIso(text);
  if (!iso) return 'Data inexistente. Confira o dia, o mês e o ano.';
  if (min && iso < min) return `A data deve ser a partir de ${isoToBr(min)}.`;
  if (max && iso > max) return `A data deve ser até ${isoToBr(max)}.`;
  return '';
}
