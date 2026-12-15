import { configureSocialProviders } from '../src/app/_shared/services/server/socialProviders.ts';

const { enabled } = configureSocialProviders(process.env);
const secret = (process.env.BETTER_AUTH_SECRET?.trim().length ?? 0) >= 32;
console.log('Configuração local do Better Auth. Este diagnóstico não testa a conexão.');
console.log('BETTER_AUTH_SECRET', secret ? 'configurado' : 'ausente ou curto');
const missing = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'].filter(key => !process.env[key]?.trim());
console.log('Google', enabled.includes('google') ? 'configurado' : missing.length
  ? 'preencha ' + missing.join(' e ') : 'confira AUTH_SOCIAL_PROVIDERS');
console.log('Retorno local', 'http://localhost:3000/api/auth/callback/google');
