import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { username } from 'better-auth/plugins/username';
import { prisma } from './db/prisma';

// Autenticação do modo servidor (BetterAuth). Uma sessão por navegador vale para o site e para o painel: quem é da
// equipe é decidido pelo cadastro em usuarios_equipe, quem é aluno/cliente pelo cadastro em contas.
// O navegador nunca chama o BetterAuth direto: src/app/_shared/services/server/authGateway.ts libera só as rotas
// usadas pelo site, valida a entrada e aplica a política de senha e o limite de tentativas.

const clean = (value?: string) => value?.trim().replace(/\/+$/, '') || undefined;
export const siteUrl = clean(process.env.BETTER_AUTH_URL) ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

// Endereços que podem chamar a API (CSRF, callbacks e redirecionamentos do login social).
export const trustedOrigins = [...new Set([
  siteUrl,
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? '').split(',').map(clean),
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined
].filter((value): value is string => Boolean(value)).map(value => new URL(value).origin))];

type Provider = 'google' | 'facebook' | 'microsoft' | 'apple';
const providerEnv: Record<Provider, string> = { google: 'GOOGLE', facebook: 'FACEBOOK', microsoft: 'MICROSOFT', apple: 'APPLE' };
const socialProviders = Object.fromEntries((Object.keys(providerEnv) as Provider[]).flatMap(provider => {
  const prefix = providerEnv[provider];
  const clientId = process.env[`${prefix}_CLIENT_ID`]?.trim();
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`]?.trim();
  return clientId && clientSecret ? [[provider, { clientId, clientSecret }]] : [];
}));
export const enabledProviders = Object.keys(socialProviders) as Provider[];

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET ausente ou curto (mínimo de 32 caracteres): veja o .env.example.');
  return betterAuth({
    appName: 'Coração Gaúcho',
    baseURL: siteUrl,
    basePath: '/api/auth',
    secret,
    trustedOrigins,
    database: prismaAdapter(prisma(), { provider: 'postgresql' }),
    user: { modelName: 'authUser' },
    // Sem cache da sessão em cookie: cada requisição confere a sessão no banco (revogação vale na hora).
    session: { modelName: 'authSession', expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24, cookieCache: { enabled: false } },
    account: { modelName: 'authAccount', accountLinking: { enabled: true, trustedProviders: enabledProviders } },
    verification: { modelName: 'authVerification' },
    // O cadastro passa por /api/customer-auth/sign-up (pede CPF, telefone e endereço) e as trocas de senha pelas
    // regras do domínio; o BetterAuth guarda o hash e as sessões.
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8, maxPasswordLength: 64, autoSignIn: false },
    disabledPaths: ['/sign-up/email', '/change-password', '/set-password', '/reset-password', '/request-password-reset', '/forget-password', '/update-user', '/delete-user', '/change-email', '/link-social', '/unlink-account'],
    socialProviders,
    plugins: [username({ minUsernameLength: 3, maxUsernameLength: 30, usernameValidator: value => /^[a-z0-9._-]+$/i.test(value) })],
    advanced: {
      cookiePrefix: 'cg-admin',
      useSecureCookies: siteUrl.startsWith('https://'),
      defaultCookieAttributes: { sameSite: 'lax', httpOnly: true },
      ipAddress: { ipAddressHeaders: ['x-forwarded-for', 'x-real-ip'] }
    },
    rateLimit: { enabled: true, window: 60, max: 60, customRules: { '/sign-in/*': { window: 60, max: 10 }, '/callback/*': { window: 60, max: 20 } } },
    databaseHooks: {
      user: {
        create: {
          // Primeiro login social: cria a conta do cliente (CPF, telefone e endereço são pedidos em Minha conta).
          after: async user => {
            const db = prisma();
            if (await db.conta.findUnique({ where: { id: user.id }, select: { id: true } })) return;
            if (await db.usuarioEquipe.findUnique({ where: { id: user.id }, select: { id: true } })) return;
            const email = user.email.trim().toLowerCase();
            const profile = { userId: user.id, name: user.name, email, cpf: '', phone: '', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '', birthDate: '', gender: '', complete: false };
            await db.conta.create({ data: { id: user.id, email, dados: { id: user.id, profile } } });
          }
        }
      }
    }
  });
}

const holder = globalThis as typeof globalThis & { __cgAuth?: ReturnType<typeof createAuth> };
export function auth() {
  holder.__cgAuth ??= createAuth();
  return holder.__cgAuth;
}
