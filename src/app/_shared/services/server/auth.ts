import { createNeonAuth } from '@neon/auth/next/server';
import { areaUrls } from '../../utils/hosts';

// Autenticação do modo servidor: Neon Auth (Better Auth gerenciado pelo Neon). Usuários, senhas (hash scrypt) e
// sessões ficam no schema neon_auth do mesmo Postgres. Uma sessão por navegador vale para o site e para o painel:
// quem é da equipe é decidido pelo cadastro em usuarios_equipe, quem é aluno/cliente pelo cadastro em contas.
// O navegador nunca chama o Neon Auth direto: src/app/_shared/services/server/authGateway.ts libera só as rotas
// usadas pelo site, resolve CPF/usuário para e-mail e aplica o limite de tentativas.

const clean = (value?: string) => value?.trim().replace(/\/+$/, '') || undefined;
export const siteUrl = clean(process.env.SITE_URL) ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

// Endereços que podem chamar a API (CSRF). As origens do login social ficam nos domínios confiáveis do Neon Auth
// (`neon neon-auth domain add <origem>`).
export const trustedOrigins = [...new Set([
  siteUrl,
  // Domínios separados (TASK 07): site, loja e painel chamam a mesma API.
  areaUrls.site, areaUrls.loja, areaUrls.admin,
  ...(process.env.TRUSTED_ORIGINS ?? '').split(',').map(clean),
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined
].filter((value): value is string => Boolean(value)).map(value => new URL(value).origin))];

// Provedores sociais ligados no Neon Auth (Console ou `neon neon-auth oauth-provider add`), listados aqui para o site.
type Provider = 'google' | 'facebook' | 'microsoft' | 'apple';
const known: Provider[] = ['google', 'facebook', 'microsoft', 'apple'];
export const enabledProviders = (process.env.AUTH_SOCIAL_PROVIDERS ?? '').split(',').map(value => value.trim().toLowerCase()).filter((value): value is Provider => known.includes(value as Provider));

export const SESSION_COOKIES = ['neon-auth.session_token', '__Secure-neon-auth.session_token'];

function createAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
  const secret = process.env.NEON_AUTH_COOKIE_SECRET?.trim();
  if (!baseUrl) throw new Error('NEON_AUTH_BASE_URL ausente: rode `neon deploy` ou veja o .env.example.');
  if (!secret || secret.length < 32) throw new Error('NEON_AUTH_COOKIE_SECRET ausente ou curto (mínimo de 32 caracteres): veja o .env.example.');
  // A sessão fica em cache num cookie assinado por 60 s: troca de senha e saída de outros aparelhos valem em até 1 minuto.
  return createNeonAuth({ baseUrl, cookies: { secret, sessionDataTtl: 60, sameSite: 'lax' } });
}

const holder = globalThis as typeof globalThis & { __cgAuth?: ReturnType<typeof createAuth> };
export function auth() {
  holder.__cgAuth ??= createAuth();
  return holder.__cgAuth;
}
