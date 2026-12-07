// Senha guardada no domínio: { salt, digest }. No navegador (modo local) é PBKDF2; no modo servidor, o
// driver instalado por services/server/db/state.ts usa o hash do BetterAuth (salt "better-auth") e o
// valor vai para a tabela auth_contas, nunca para `dados`.
export type Credential = { salt: string; digest: string };
export type CredentialDriver = { make(password: string): Promise<Credential>; check(credential: Credential, password: string): Promise<boolean> };
let driver: CredentialDriver | undefined;
export const setCredentialDriver = (value: CredentialDriver) => { driver = value; };

const encode = new TextEncoder();
export async function passwordDigest(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', encode.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encode.encode(salt), iterations: 210_000 }, key, 256);
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function makeCredential(password: string): Promise<Credential> {
  if (driver) return driver.make(password);
  const salt = crypto.randomUUID();
  return { salt, digest: await passwordDigest(password, salt) };
}

export async function checkCredential(credential: Credential | undefined, password: string) {
  if (!credential?.digest) return false;
  if (driver) return driver.check(credential, password);
  return await passwordDigest(password, credential.salt) === credential.digest;
}
