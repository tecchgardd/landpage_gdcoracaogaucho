import { configureSocialProviders } from './socialProviders';
import { betterAuth } from 'better-auth';
import { lastLoginMethod } from 'better-auth/plugins';
import { allowsPreferences, CONSENT_COOKIE, LAST_LOGIN_COOKIE, LAST_LOGIN_TTL } from '../../utils/loginPreference';
import { nextCookies } from 'better-auth/next-js';
import { Pool } from 'pg';
import { areaUrls } from '../../utils/hosts';

const clean = (value?: string) => value?.trim().replace(/\/+$/, '') || undefined;
export const siteUrl = clean(process.env.SITE_URL) ?? clean(process.env.BETTER_AUTH_URL) ?? 'http://localhost:3000';
export const trustedOrigins = [...new Set([
  siteUrl, clean(process.env.BETTER_AUTH_URL), areaUrls.site, areaUrls.loja, areaUrls.admin,
  ...(process.env.TRUSTED_ORIGINS ?? '').split(',').map(clean)
].filter((value): value is string => Boolean(value)).map(value => new URL(value).origin))];

const { providers, enabled } = configureSocialProviders(process.env);
export const enabledProviders = enabled;

export const SESSION_COOKIES = ['gd.session_token', '__Secure-gd.session_token'];

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString || !secret || secret.length < 32) throw new Error('Verifique DATABASE_URL e BETTER_AUTH_SECRET.');
  const domain = clean(process.env.AUTH_COOKIE_DOMAIN);
  // Mantém o namespace restaurado e não busca tabelas homônimas em public.
  const database = new Pool({ connectionString, options: '-c search_path=neon_auth', max: 2, connectionTimeoutMillis: 10000 });
  return betterAuth({
    database, secret, baseURL: clean(process.env.BETTER_AUTH_URL) ?? siteUrl, trustedOrigins,
    emailAndPassword: { enabled: true, disableSignUp: true },
    // A coincidência de e-mail não concede acesso a uma conta de cliente ou da equipe.
    account: { accountLinking: { disableImplicitLinking: true } },
    socialProviders: providers,
    advanced: {
      cookiePrefix: 'gd', useSecureCookies: process.env.NODE_ENV === 'production',
      database: { generateId: 'uuid' },
      ...(domain ? { crossSubDomainCookies: { enabled: true, domain } } : {})
    },
    plugins: [
      lastLoginMethod({
        cookieName: LAST_LOGIN_COOKIE, maxAge: LAST_LOGIN_TTL,
        // A senha passa pela validação de perfil em authGateway antes de registrar o acesso.
        beforeStoreCookie: (ctx, method) => method === 'google' && Boolean(ctx.context.newSession) && allowsPreferences(ctx.getCookie(CONSENT_COOKIE))
      }),
      nextCookies()
    ]
  });
}
const holder = globalThis as typeof globalThis & { __cgAuth?: ReturnType<typeof createAuth> };
export function auth() {
  return holder.__cgAuth ??= createAuth();
}
