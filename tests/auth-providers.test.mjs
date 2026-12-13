import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configureSocialProviders } from '../src/app/_shared/services/server/socialProviders.ts';
import { allowsPreferences, loginMethodLabel } from '../src/app/_shared/utils/loginPreference.ts';

test('Better Auth só habilita Google mesmo com provedores antigos no ambiente', () => {
  const env = {
    AUTH_SOCIAL_PROVIDERS: ' Google , Microsoft,google,facebook ',
    GOOGLE_CLIENT_ID: 'fixture-google', GOOGLE_CLIENT_SECRET: 'fixture-only-google',
    MICROSOFT_CLIENT_ID: 'old', MICROSOFT_CLIENT_SECRET: 'old'
  };
  const { enabled, providers } = configureSocialProviders(env);
  assert.deepEqual(enabled, ['google']);
  assert.deepEqual(Object.keys(providers), enabled);
  assert.equal(providers.google.clientId, env.GOOGLE_CLIENT_ID);
  for (const overrides of [{ GOOGLE_CLIENT_ID: '' }, { GOOGLE_CLIENT_SECRET: ' ' }, { AUTH_SOCIAL_PROVIDERS: 'microsoft' }]) {
    assert.deepEqual(configureSocialProviders({ ...env, ...overrides }), { providers: {}, enabled: [] });
  }
});

test('a preferência de acesso só aceita métodos conhecidos e exige consentimento de preferências', () => {
  assert.equal(loginMethodLabel('google'), 'Google');
  assert.equal(loginMethodLabel('email'), 'E-mail e senha');
  for (const value of [null, '', 'microsoft', 'teste@example.invalid']) assert.equal(loginMethodLabel(value), null);
  assert.equal(allowsPreferences('1.1.0.123'), true);
  for (const value of [null, '', '1.0.1.123', '0.1.1.123']) assert.equal(allowsPreferences(value), false);
});
