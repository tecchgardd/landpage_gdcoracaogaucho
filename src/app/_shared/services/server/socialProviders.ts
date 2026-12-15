export function configureSocialProviders(env: Record<string, string | undefined>) {
  const requested = env.AUTH_SOCIAL_PROVIDERS?.split(',').some(name => name.trim().toLowerCase() === 'google');
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  if (!requested || !clientId || !clientSecret) return { providers: {}, enabled: [] };
  return { providers: { google: { clientId, clientSecret } }, enabled: ['google'] };
}
