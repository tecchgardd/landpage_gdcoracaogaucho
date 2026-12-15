export const CONSENT_VERSION = 1;
export const CONSENT_COOKIE = 'cg_consent';
export const LAST_LOGIN_COOKIE = 'cg_last_login';
export const LAST_LOGIN_TTL = 30 * 24 * 60 * 60;

export function allowsPreferences(consent: string | null | undefined) {
  const [version, preferences] = (consent ?? '').split('.');
  return version === String(CONSENT_VERSION) && preferences === '1';
}

export function loginMethodLabel(method: string | null) {
  if (method === 'google') return 'Google';
  if (method === 'email') return 'E-mail e senha';
  return null;
}
