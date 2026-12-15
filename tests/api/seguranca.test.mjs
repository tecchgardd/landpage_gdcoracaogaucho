// Segurança do modo servidor: rotas fechadas, middleware, BetterAuth (login, sessão, revogação), CSRF, limite de
// tentativas, validação de entrada e escopo dos dados. Roda depois de curso.test.mjs (npm run test:api).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BASE, client } from './client.mjs';

const env = (() => {
  try { return Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8').split(/\r?\n/).filter(line => /^[A-Z_]+=/.test(line)).map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()])); } catch { return {}; }
})();
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? env.ADMIN_EMAIL;
const ADMIN_PASSWORDS = [process.env.TEST_ADMIN_NEW_PASSWORD ?? 'Fandango47', process.env.ADMIN_PASSWORD ?? env.ADMIN_PASSWORD];
const SESSION = '__Secure-gd.session_token';
const run = Date.now().toString(36).slice(-5);
function cpf() {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  if (new Set(base).size === 1) base[0] = (base[0] + 1) % 10;
  const digit = list => { const sum = list.reduce((total, value, index) => total + value * (list.length + 1 - index), 0); const rest = (sum * 10) % 11; return rest === 10 ? 0 : rest; };
  const first = digit(base);
  return [...base, first, digit([...base, first])].join('');
}
const customer = { name: `Cliente Seguro ${run}`, cpf: cpf(), phone: '48999123456', email: `cliente.${run}@exemplo.com.br`, cep: '88130000', address: 'Rua das Flores', number: '10', neighborhood: 'Centro', city: 'Palhoça', state: 'SC', password: 'Chimarrao#2026' };
const raw = (path, init = {}) => fetch(BASE + path, { redirect: 'manual', ...init });

test('visitante: sem sessão, rotas da conta respondem 401 e o estado não traz dados pessoais', async () => {
  const anonymous = client();
  assert.equal((await anonymous.get('/api/auth/get-session')).body, null);
  for (const path of ['/api/me/profile', '/api/me/tickets', '/api/me/orders', '/api/me/enrollments']) assert.equal((await anonymous.get(path)).status, 401, path);
  const state = await anonymous.state();
  for (const key of ['accounts', 'students', 'staffUsers', 'audit', 'ledger', 'benefits', 'incidents']) assert.equal((state[key] ?? []).length, 0, key);
  assert.ok(state.groups.length > 0, 'catálogo público continua disponível');
});

test('rotas fechadas: só as rotas usadas pelo site existem', async () => {
  const anonymous = client();
  for (const [method, path] of [['POST', '/api/auth/sign-up/email'], ['POST', '/api/auth/change-password'], ['GET', '/api/auth/list-sessions'], ['POST', '/api/auth/update-user'],
    ['POST', '/api/auth/request-password-reset'], ['GET', '/api/admin/users'], ['GET', '/api/me/qualquer'], ['POST', '/api/auth/sign-in/username']]) {
    const response = method === 'GET' ? await anonymous.get(path) : await anonymous.post(path, {});
    assert.equal(response.status, 404, `${method} ${path}`);
  }
  assert.equal((await anonymous.get('/api/auth/sign-in/email')).status, 405);
  assert.equal((await anonymous.post('/api/auth/sign-in/social', { provider: 'github', callbackURL: '/minha-conta' })).status, 400, 'provedor social fora de AUTH_SOCIAL_PROVIDERS');
  assert.equal((await anonymous.post('/api/auth/sign-in/social', { provider: 'google', callbackURL: '//evil.example' })).status, 400, 'retorno para outro site');
});

test('middleware: páginas logadas exigem a sessão e voltam para onde a pessoa estava', async () => {
  for (const [path, login] of [['/minha-conta/ingressos', '/login'], ['/aulas/curso-teste', '/login'], ['/checkout', '/login'], ['/admin/alunos', '/admin']]) {
    const response = await raw(path);
    assert.equal(response.status, 307, path);
    const location = new URL(response.headers.get('location'), BASE);
    assert.equal(location.pathname, login, path);
    assert.equal(location.searchParams.get('returnTo'), path);
  }
  assert.equal((await raw('/admin')).status, 200, '/admin mostra o login');
});

test('cadastro e login do cliente pelo BetterAuth, com validação e CSRF', async () => {
  const visitor = client();
  const cross = await raw('/api/customer-auth/sign-up', { method: 'POST', headers: { origin: 'https://site-malicioso.example', 'content-type': 'application/json' }, body: JSON.stringify(customer) });
  assert.equal(cross.status, 403, 'cadastro de outra origem');
  assert.equal((await visitor.post('/api/customer-auth/sign-up', { ...customer, password: 'curta' })).status, 400);
  assert.equal((await visitor.post('/api/customer-auth/sign-up', { ...customer, cpf: '11111111111' })).status, 400);
  const signUp = await visitor.post('/api/customer-auth/sign-up', customer);
  assert.equal(signUp.status, 200, JSON.stringify(signUp.body));
  assert.ok(visitor.jar.has(SESSION), 'cadastro abre a sessão');
  assert.equal((await visitor.get('/api/auth/get-session')).body.user.email, customer.email);
  assert.equal((await visitor.post('/api/customer-auth/sign-up', customer)).status, 409, 'CPF/e-mail repetido');
  const tickets = await visitor.get('/api/me/tickets');
  assert.equal(tickets.status, 200);
  assert.deepEqual(tickets.body, { data: [], quotas: [] });

  const other = client();
  assert.equal((await other.post('/api/auth/sign-in/email', { email: customer.email })).status, 400, 'senha obrigatória');
  assert.equal((await other.post('/api/auth/sign-in/email', { email: 'x'.repeat(9000), password: 'y' })).status, 413, 'corpo grande demais');
  const crossLogin = await raw('/api/auth/sign-in/email', { method: 'POST', headers: { origin: 'https://site-malicioso.example', 'content-type': 'application/json' }, body: JSON.stringify({ email: customer.email, password: customer.password }) });
  assert.equal(crossLogin.status, 403, 'login de outra origem');
  const byCpf = await other.post('/api/auth/sign-in/email', { email: customer.cpf, password: customer.password });
  assert.equal(byCpf.status, 200, 'login pelo CPF');
  assert.equal(byCpf.body.user.email, customer.email);
});

test('cliente não entra no painel e não executa operação da equipe', async () => {
  const intruder = client();
  const panel = await intruder.post('/api/auth/sign-in/email', { email: customer.email, password: customer.password, scope: 'equipe' });
  assert.equal(panel.status, 401);
  assert.equal(intruder.jar.has(SESSION), false, 'nenhuma sessão fica aberta');
  await intruder.post('/api/auth/sign-in/email', { email: customer.email, password: customer.password });
  assert.equal((await intruder.raw('turmas/salvar', {})).status, 403);
  assert.equal((await intruder.raw('pagamentos/baixa', 1, 'PAGO', 'x', 'PIX')).status, 403);
  assert.equal((await intruder.state()).staff, null);
});

test('limite de tentativas: 5 senhas erradas bloqueiam o login por 15 minutos', async () => {
  const attacker = client();
  const target = `tentativas.${run}@exemplo.com.br`;
  for (let index = 0; index < 5; index += 1) assert.equal((await attacker.post('/api/auth/sign-in/email', { email: target, password: `errada${index}` })).status, 401);
  assert.equal((await attacker.post('/api/auth/sign-in/email', { email: target, password: 'qualquer' })).status, 429);
});

test('troca de senha derruba as outras sessões na hora e a saída encerra a sessão', async () => {
  const phone = client();
  const laptop = client();
  assert.equal((await phone.post('/api/auth/sign-in/email', { email: customer.email, password: customer.password })).status, 200);
  assert.equal((await laptop.post('/api/auth/sign-in/email', { email: customer.email, password: customer.password })).status, 200);
  { const changed = await phone.raw('conta/trocar-senha', customer.password, 'Prenda7x'); assert.equal(changed.status, 200, JSON.stringify(changed.body)); }
  assert.equal((await laptop.get('/api/auth/get-session')).body, null, 'a outra sessão caiu');
  assert.equal((await laptop.get('/api/me/profile')).status, 401);
  assert.equal((await phone.get('/api/auth/get-session')).body.user.email, customer.email, 'a sessão de quem trocou continua');
  assert.equal((await client().post('/api/auth/sign-in/email', { email: customer.email, password: customer.password })).status, 401, 'senha antiga deixa de valer');
  assert.equal((await phone.post('/api/auth/sign-out', {})).status, 200);
  assert.equal((await phone.get('/api/auth/get-session')).body, null);
  assert.equal((await phone.get('/api/me/profile')).status, 401);
});

test('equipe: sessão do painel, hash de senha nunca sai do servidor', async () => {
  const staff = client();
  let ok = false;
  for (const password of ADMIN_PASSWORDS.filter(Boolean)) if ((await staff.post('/api/auth/sign-in/email', { email: ADMIN_EMAIL, password, scope: 'equipe' })).status === 200) { ok = true; break; }
  assert.ok(ok, 'administrador entra no painel');
  assert.equal((await raw('/admin/alunos', { headers: { cookie: [...staff.jar].map(([key, value]) => `${key}=${value}`).join('; ') } })).status, 200);
  const response = await staff.get('/api/painel/estado');
  const text = JSON.stringify(response.body);
  assert.ok(response.body.staff, 'estado da equipe');
  assert.ok(!/senha_hash|"digest":"[^"]+"|[0-9a-f]{32}:[0-9a-f]{64,}/i.test(text), 'nenhum hash no estado');
  assert.equal((await staff.get('/api/auth/get-session')).body, null, 'quem é só da equipe não aparece como cliente no site');
});

test('servidor sem integração automática de WhatsApp preserva as rotas privadas', async () => {
  const anonymous = client();
  assert.equal((await anonymous.post('/api/webhooks/whatsapp', {})).status, 404);
  assert.equal((await anonymous.get('/api/painel/whatsapp')).status, 404);
  assert.equal((await anonymous.post('/api/painel/whatsapp', {})).status, 404);
  assert.equal((await anonymous.get('/api/painel/mensagens')).status, 401);
});
