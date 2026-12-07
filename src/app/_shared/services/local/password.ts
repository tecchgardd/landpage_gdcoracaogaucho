// Política das senhas criadas no painel (acesso do aluno e usuários da equipe) e da troca obrigatória no 1º acesso.
export const passwordRules = ['Mínimo de 8 caracteres', 'Pelo menos uma letra e um número', 'Sem espaços'];

export function passwordProblem(value: string): string | null {
  if (value.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (value.length > 64) return 'A senha pode ter no máximo 64 caracteres.';
  if (/\s/.test(value)) return 'A senha não pode ter espaços.';
  if (!/\p{L}/u.test(value) || !/\d/.test(value)) return 'Use pelo menos uma letra e um número na senha.';
  return null;
}

// Senha temporária que já cumpre a política (sem caracteres ambíguos como 0/O e 1/l).
export function temporaryPassword() {
  const upper = 'ABCDEFGHJKMNPQRSTUVWXYZ', lower = 'abcdefghjkmnpqrstuvwxyz', digits = '23456789';
  const pick = (chars: string) => chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length];
  for (;;) {
    const value = [pick(upper), pick(lower), pick(digits), ...Array.from({ length: 5 }, () => pick(upper + lower + digits))].sort(() => crypto.getRandomValues(new Uint8Array(1))[0] - 128).join('');
    if (!passwordProblem(value)) return value;
  }
}
