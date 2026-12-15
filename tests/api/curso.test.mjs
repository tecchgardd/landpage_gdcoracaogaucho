// Testes de API do módulo Curso no modo servidor (NEXT_PUBLIC_DATA_MODE=server), contra o servidor em API_BASE_URL.
// Rode com um banco novo (npm run test:api:fresh) ou num banco já usado: os dados de cada execução são únicos.
// Cada passo usa as rotas reais (/api/painel/comandos, /api/painel/estado e as rotas do site) e confere o que ficou gravado.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BASE, client } from './client.mjs';

const env = (() => {
  try { return Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8').split(/\r?\n/).filter(line => /^[A-Z_]+=/.test(line)).map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()])); } catch { return {}; }
})();
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? env.ADMIN_PASSWORD;
const NEW_ADMIN_PASSWORD = process.env.TEST_ADMIN_NEW_PASSWORD ?? 'Fandango47';
const run = Date.now().toString(36).slice(-5);

function cpf() {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  if (new Set(base).size === 1) base[0] = (base[0] + 1) % 10;
  const digit = list => { const sum = list.reduce((total, value, index) => total + value * (list.length + 1 - index), 0); const rest = (sum * 10) % 11; return rest === 10 ? 0 : rest; };
  const first = digit(base);
  return [...base, first, digit([...base, first])].join('');
}
const daysFromNow = days => { const date = new Date(Date.now() + days * 86_400_000); return `${date.toISOString().slice(0, 10)}T20:00`; };
const expectError = async (promise, status, pattern) => {
  await assert.rejects(promise, error => { assert.equal(error.status, status, error.message); if (pattern) assert.match(error.body?.message ?? '', pattern); return true; });
};

const SESSION = '__Secure-gd.session_token';
const staffLogin = (who, email, password) => who.post('/api/auth/sign-in/email', { email, password, scope: 'equipe' });
const staff = client();
const anonymous = client();
const ids = {};
const person = (name, extra = {}) => ({ name, cpf: cpf(), phone: '48999' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'), email: `${name.split(' ')[0].toLowerCase()}.${run}@exemplo.com.br`, cep: '88130000', address: 'Rua das Flores', number: '100', neighborhood: 'Centro', city: 'Palhoça', state: 'SC', ...extra });

test('servidor responde e o estado anônimo não expõe dados pessoais', async () => {
  const response = await anonymous.get('/api/painel/estado');
  assert.equal(response.status, 200, JSON.stringify(response.body));
  assert.equal(response.body.staff, null);
  assert.deepEqual(response.body.accounts, []);
  assert.deepEqual(response.body.students, []);
  assert.equal(response.body.staffUsers.length, 0);
});

test('atalhos de demonstração e login por comando ficam desligados com banco de dados', async () => {
  for (const name of ['equipe/entrar', 'conta/entrar', 'conta/entrar-demonstracao', 'equipe/entrar-demonstracao', 'conta/cadastrar', 'conta/sair', 'equipe/sair']) {
    await expectError(anonymous.cmd(name, 'admin', 'admin'), 404);
  }
  assert.equal((await staffLogin(anonymous, 'admin', 'admin')).status, 401);
  assert.equal((await staffLogin(anonymous, 'admin@coracaogaucho.test', 'CoracaoDemo!26')).status, 401);
  assert.equal(anonymous.jar.has(SESSION), false);
});

test('administrador do .env entra, é obrigado a trocar a senha temporária e a política de senha é aplicada', async () => {
  assert.ok(ADMIN_EMAIL && ADMIN_PASSWORD, 'Defina ADMIN_EMAIL e ADMIN_PASSWORD (.env.local)');
  assert.equal((await staffLogin(staff, ADMIN_EMAIL, 'senha-errada')).status, 401);
  let first = (await staffLogin(staff, ADMIN_EMAIL, ADMIN_PASSWORD)).status === 200;
  if (!first) assert.equal((await staffLogin(staff, ADMIN_EMAIL, NEW_ADMIN_PASSWORD)).status, 200);
  assert.ok(staff.jar.has(SESSION), 'cookie de sessão do BetterAuth');
  if (first) {
    assert.equal((await staff.state()).staff.mustChangePassword, true);
    await expectError(staff.cmd('turmas/arquivar', 1, true), 403, /senha temporária/);
    for (const [weak, reason] of [['Ab1', /8 caracteres/], ['abcdefgh', /letra e um número/], ['12345678', /letra e um número/], ['Pampa 321', /espaços/], ['a1'.repeat(33), /64/]]) {
      await expectError(staff.cmd('equipe/trocar-senha', ADMIN_PASSWORD, weak), 400, reason);
    }
    await expectError(staff.cmd('equipe/trocar-senha', 'errada', NEW_ADMIN_PASSWORD), 401);
    assert.equal(await staff.cmd('equipe/trocar-senha', ADMIN_PASSWORD, NEW_ADMIN_PASSWORD), true);
  }
  const state = await staff.state();
  assert.equal(state.staff.mustChangePassword, false);
  assert.ok(state.staffUsers.every(user => !user.password.digest), 'hash de senha nunca sai do servidor');
});

test('cadastro de turma: validações, criação e regra do prazo de inscrição', async () => {
  const base = { title: `Turma API ${run}`, city: 'Palhoça', place: 'CTG Teste', description: 'Turma criada pelos testes de API.', price: 120, capacity: 20, status: 'PUBLICADO', firstDate: daysFromNow(3), lessonCount: 10, rules: { eventId: 100, signupUntilLesson: 3, absenceAlert: 3 }, details: { teacher: 'Prof. Teste', address: 'Rua do CTG, 1', time: '20:00', initialTickets: 10, ticketPrice: 40, courtesyEvery: 10, stage: 'INSCRICOES' } };
  await expectError(staff.cmd('turmas/salvar', { ...base, title: '' }), 400, /título/);
  await expectError(staff.cmd('turmas/salvar', { ...base, rules: { signupUntilLesson: 11 } }), 400, /prazo de inscrição/);
  ids.group = await staff.cmd('turmas/salvar', base);
  ids.lateGroup = await staff.cmd('turmas/salvar', { ...base, title: `Turma em andamento ${run}`, firstDate: daysFromNow(-28) });
  const state = await staff.state();
  const group = state.groups.find(item => item.id === ids.group);
  assert.equal(group.lessons.length, 10);
  assert.equal(group.rules.quotaSize, 7);
  assert.equal(group.details.initialTickets, 10);
  assert.equal(state.groups.find(item => item.id === ids.lateGroup).rules.signupUntilLesson, 3);
  const publicEvents = await anonymous.get('/api/public/events');
  assert.equal(publicEvents.status, 200);
  const listed = JSON.stringify(publicEvents.body);
  assert.ok(listed.includes(`Turma API ${run}`), 'turma no prazo aparece no site');
  assert.ok(!listed.includes(`Turma em andamento ${run}`), 'turma com prazo vencido sai do site');
});

// Cliente (dados pessoais + acesso) primeiro; o aluno é o cliente + par e padrinhos.
const pick = ({ partner, sponsorOne, sponsorTwo, birthDate, ...rest }) => ({ client: { ...rest, birthDate }, extra: { partner, sponsorOne, sponsorTwo } });
async function aluno(name, extra = {}, platform = false, access = null) {
  const { client: data, extra: links } = pick(person(name, extra));
  const client = await staff.cmd('clientes/salvar', data, access);
  const student = await staff.cmd('alunos/salvar', { clientId: client.id, ...links }, platform);
  return { client: client.id, id: student.id, data };
}

test('cadastro de cliente: validações, CPF, e-mail e usuário únicos e acesso com senha temporária segura', async () => {
  await expectError(staff.cmd('clientes/salvar', person('Sem Sobrenome', { name: 'Fulano' })), 400, /nome completo/);
  await expectError(staff.cmd('clientes/salvar', person('Ana Teste', { cpf: '12345678900' })), 400, /CPF/);
  await expectError(staff.cmd('clientes/salvar', person('Ana Teste', { phone: '123' })), 400, /WhatsApp/);
  await expectError(staff.cmd('clientes/salvar', person('Ana Teste', { birthDate: '2999-01-01' })), 400, /nascimento/);
  const bruno = pick(person('Bruno Peão', { partner: 'Ana Prenda', birthDate: '1997-03-02' }));
  for (const [weak, reason] of [['abc', /8 caracteres/], ['semnumero', /letra e um número/], ['Rumo 1234', /espaços/]]) {
    await expectError(staff.cmd('clientes/salvar', bruno.client, { username: `bruno.${run}`, password: weak }), 400, reason);
  }
  await expectError(staff.cmd('clientes/salvar', bruno.client, { username: 'ab', password: 'Tropeiro7q' }), 400, /usuário/);
  ids.username = `bruno-${run}`;
  ids.brunoPassword = 'Tropeiro7q';
  const saved = await staff.cmd('clientes/salvar', bruno.client, { username: ids.username, password: ids.brunoPassword });
  assert.equal(saved.access, 'CRIADO');
  ids.brunoClient = saved.id;
  ids.brunoData = bruno;
  await expectError(staff.cmd('clientes/salvar', { ...person('Outra Pessoa'), cpf: bruno.client.cpf }), 409, /CPF/);
  await expectError(staff.cmd('clientes/salvar', { ...person('Outra Pessoa'), email: bruno.client.email }), 409, /e-mail/);
  await expectError(staff.cmd('clientes/salvar', person('Caio Gaudério'), { username: ids.username, password: 'Galpao9x' }), 409, /usuário/);
  await expectError(staff.cmd('clientes/salvar', { ...person('Outra Pessoa'), email: ADMIN_EMAIL }), 409, /equipe/);
  const state = await staff.state();
  const account = state.accounts.find(item => item.id === saved.id);
  assert.ok(account && account.username === ids.username && account.mustChangePassword && account.hasPassword && !account.password, 'conta criada, senha temporária, hash fora da resposta');
  assert.equal(account.profile.birthDate, '1997-03-02');
  assert.ok(state.audit.some(item => item.action === 'Acesso do cliente criado' && item.target === saved.id));
  // O cadastro sem e-mail não cria acesso. Com e-mail também se entra pelo usuário ou CPF.
  const { email: _e, ...noEmail } = pick(person('Gil Semmail')).client;
  await expectError(staff.cmd('clientes/salvar', { ...noEmail, email: '' }, { username: `gil.${run}`, password: 'Coxilha5k' }), 400, /e-mail/);
  const gil = await staff.cmd('clientes/salvar', { ...noEmail, email: _e }, { username: `gil.${run}`, password: 'Coxilha5k' });
  ids.gil = { id: gil.id, cpf: noEmail.cpf };
  assert.equal((await client().post('/api/auth/sign-in/email', { email: `gil.${run}`, password: 'Coxilha5k' })).status, 200, 'login pelo usuário');
  assert.equal((await client().post('/api/auth/sign-in/email', { email: noEmail.cpf, password: 'Coxilha5k' })).status, 200, 'login pelo CPF');
  await staff.cmd('clientes/redefinir-senha', gil.id, 'Charque3w');
  assert.equal((await client().post('/api/auth/sign-in/email', { email: `gil.${run}`, password: 'Coxilha5k' })).status, 401, 'senha antiga deixa de valer');
  assert.equal((await client().post('/api/auth/sign-in/email', { email: `gil.${run}`, password: 'Charque3w' })).status, 200);
  // Senha digitada pela equipe sem exigir troca: o cliente já usa a conta.
  const hana = await staff.cmd('clientes/salvar', pick(person('Hana Definitiva')).client, { username: `hana.${run}`, password: 'galpao2026', mustChange: false });
  const hanaLogin = await client().post('/api/auth/sign-in/email', { email: `hana.${run}`, password: 'galpao2026' });
  assert.equal(hanaLogin.status, 200);
  assert.equal(hanaLogin.body.user.mustChangePassword, false, 'sem troca obrigatória');
  await staff.cmd('clientes/redefinir-senha', hana.id, 'galpao2027', true);
  assert.equal((await staff.state()).accounts.find(item => item.id === hana.id).mustChangePassword, true, 'redefinição pode exigir a troca');
});

test('cadastro de aluno a partir do cliente: par, padrinhos e liberação da plataforma', async () => {
  await expectError(staff.cmd('alunos/salvar', { clientId: 'nao-existe' }), 400, /cliente/);
  const ana = await aluno('Ana Prenda', { partner: 'Bruno Peão', sponsorOne: 'Carla Madrinha', sponsorTwo: 'Davi Padrinho', birthDate: '1998-05-20' });
  ids.ana = ana.id;
  ids.anaCpf = ana.data.cpf;
  await expectError(staff.cmd('alunos/salvar', { clientId: ana.client }), 409, /já está cadastrado como aluno/);
  await expectError(staff.cmd('alunos/salvar', { clientId: ana.client, id: ana.id }, true), 409, /usuário e senha/);
  const saved = await staff.cmd('alunos/salvar', { clientId: ids.brunoClient, ...ids.brunoData.extra }, true);
  assert.equal(saved.access, 'LIBERADO');
  ids.bruno = saved.id;
  ids.caio = (await aluno('Caio Gaudério', { sponsorOne: 'Eva Madrinha' })).id;
  ids.dora = (await aluno('Dora Chinoca')).id;
  ids.eli = (await aluno('Eli Tardio')).id;
  let state = await staff.state();
  const student = state.students.find(item => item.id === ids.ana);
  assert.equal(student.clientId, ana.client);
  assert.equal(student.partner, 'Bruno Peão');
  assert.equal(student.sponsorTwo, 'Davi Padrinho');
  assert.equal(student.birthDate, '1998-05-20', 'dados pessoais vêm do cliente');
  assert.equal(student.accountId, undefined, 'plataforma não liberada');
  assert.equal(state.students.find(item => item.id === ids.bruno).accountId, ids.brunoClient);
  // Editar o cliente atualiza o aluno; editar o aluno muda só par e padrinhos.
  await staff.cmd('clientes/salvar', { ...ana.data, id: ana.client, city: 'Florianópolis' });
  await staff.cmd('alunos/salvar', { id: ids.ana, clientId: ana.client, partner: 'Bruno Peão', sponsorOne: 'Carla Madrinha', sponsorTwo: 'Davi Padrinho' });
  state = await staff.state();
  assert.equal(state.students.find(item => item.id === ids.ana).city, 'Florianópolis');
});

test('aluno entra pelo usuário, troca a senha obrigatória e só então usa a conta', async () => {
  const student = client();
  ids.studentClient = student;
  const login = await student.post('/api/auth/sign-in/email', { email: ids.username, password: ids.brunoPassword });
  assert.equal(login.status, 200, JSON.stringify(login.body));
  assert.equal(login.body.user.mustChangePassword, true);
  assert.equal((await student.get('/api/me/orders')).status, 403);
  await expectError(student.cmd('conta/trocar-senha', ids.brunoPassword, 'fraca'), 400);
  await expectError(student.cmd('conta/trocar-senha', 'errada', 'Laco2Bota'), 401);
  const changed = await student.cmd('conta/trocar-senha', ids.brunoPassword, 'Laco2Bota');
  assert.equal(changed.user.mustChangePassword, false);
  assert.equal((await student.get('/api/me/orders')).status, 200);
  const relogin = client();
  assert.equal((await relogin.post('/api/auth/sign-in/email', { email: ids.username, password: ids.brunoPassword })).status, 401, 'senha temporária deixa de valer');
  assert.equal((await relogin.post('/api/auth/sign-in/email', { email: ids.username, password: 'Laco2Bota' })).status, 200);
});

test('modelos de mensagem: campos validados, só o que difere do padrão é guardado e os avisos usam o texto novo', async () => {
  await expectError(staff.cmd('configuracoes/mensagens', { 'inscricao-confirmada': { text: 'Olá {nme}, bem-vindo a {turma}.' } }), 400, /\{nme\}/);
  await expectError(staff.cmd('configuracoes/mensagens', { saudacao: { title: 'x'.repeat(121) } }), 400, /120/);
  await expectError(ids.studentClient.cmd('configuracoes/mensagens', {}), 403);
  const custom = { title: `Bem-vindo à turma ${run}`, text: 'Você está na turma {turma}. Até a primeira aula!' };
  assert.equal(await staff.cmd('configuracoes/mensagens', { 'inscricao-confirmada': custom, saudacao: { title: 'Coração Gaúcho', text: 'Olá, {nome}! Aqui é a equipe do Coração Gaúcho.' } }), 1, 'só a mensagem alterada conta');
  const state = await staff.state();
  assert.deepEqual(state.messageTemplates, { 'inscricao-confirmada': custom }, 'texto igual ao padrão não é guardado');
  assert.equal((await ids.studentClient.state()).messageTemplates, undefined, 'modelos ficam só para a equipe');
});

test('inscrição avulsa confirma na hora; com link fica pendente até a baixa no Financeiro', async () => {
  const paid = await staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.ana, 'PIX');
  assert.ok(paid.enrollmentId && paid.orderId);
  ids.anaEnrollment = paid.enrollmentId;
  const notice = (await staff.state()).notices.find(item => item.key === `inscricao:${paid.enrollmentId}`);
  assert.equal(notice?.title, `Bem-vindo à turma ${run}`, 'aviso usa o modelo salvo');
  assert.match(notice.text, /^Você está na turma .+\. Até a primeira aula!$/);
  await expectError(staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.ana, 'PIX'), 409, /já está inscrito/);
  const link = await staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.bruno, 'LINK');
  assert.equal(link.enrollmentId, null);
  let state = await staff.state();
  assert.equal(state.students.find(item => item.id === ids.ana).accountId, undefined, 'inscrever não libera a plataforma sozinho');
  assert.ok(!state.enrollments.find(item => item.id === ids.anaEnrollment).accountId, 'inscrição fica fora da conta até liberar');
  const order = state.orders.find(item => item.id === link.orderId);
  assert.equal(order.status, 'PENDENTE');
  assert.equal(order.accountId, state.students.find(item => item.id === ids.bruno).accountId, 'pedido do link fica na conta do aluno');
  assert.ok(Date.parse(order.expiresAt) - Date.now() > 6 * 86_400_000, 'reserva de 7 dias');
  assert.ok(!state.enrollments.some(item => item.orderId === link.orderId), 'sem matrícula antes da baixa');
  await expectError(staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.bruno, 'PIX'), 409, /aguardando pagamento/);
  const student = ids.studentClient;
  const own = await student.get(`/api/me/orders/${link.orderId}`);
  assert.equal(own.status, 200, 'o aluno vê o pedido do link na conta');
  await expectError(staff.cmd('pagamentos/baixa', link.orderId, 'PAGO', 'Pix 06/12'), 400, /como o pagamento/);
  await expectError(staff.cmd('pagamentos/baixa', link.orderId, 'PAGO', ''), 400, /referência/);
  await staff.cmd('pagamentos/baixa', link.orderId, 'PAGO', 'Pix 06/12 final 4821', 'DINHEIRO');
  state = await staff.state();
  const confirmed = state.enrollments.find(item => item.orderId === link.orderId);
  assert.ok(confirmed, 'matrícula criada na baixa');
  assert.equal(confirmed.studentId, ids.bruno);
  assert.equal(confirmed.accountId, state.students.find(item => item.id === ids.bruno).accountId);
  assert.equal(state.orders.find(item => item.id === link.orderId).payment, 'DINHEIRO');
  ids.brunoEnrollment = confirmed.id;
  ids.caioEnrollment = (await staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.caio, 'DINHEIRO')).enrollmentId;
  ids.doraEnrollment = (await staff.cmd('inscricoes/cadastrar-equipe', ids.group, ids.dora, 'CORTESIA')).enrollmentId;
  assert.equal(state.orders.find(item => item.id === paid.orderId).total, 120);
});

test('fora do prazo: bloqueia, libera com a senha da equipe (uso único) e marca a inscrição', async () => {
  await expectError(staff.cmd('inscricoes/cadastrar-equipe', ids.lateGroup, ids.eli, 'PIX'), 409, /encerraram/);
  await expectError(staff.cmd('inscricoes/liberar-fora-do-prazo', ids.lateGroup, 'errada'), 401);
  await expectError(staff.cmd('inscricoes/liberar-fora-do-prazo', ids.group, NEW_ADMIN_PASSWORD), 409, /no prazo/);
  const token = await staff.cmd('inscricoes/liberar-fora-do-prazo', ids.lateGroup, NEW_ADMIN_PASSWORD);
  const late = await staff.cmd('inscricoes/cadastrar-equipe', ids.lateGroup, ids.eli, 'PIX', token);
  ids.eliEnrollment = late.enrollmentId;
  const other = await aluno('Fabi Atrasada');
  await expectError(staff.cmd('inscricoes/cadastrar-equipe', ids.lateGroup, other.id, 'PIX', token), 409, /encerraram/);
  const state = await staff.state();
  assert.equal(state.enrollments.find(item => item.id === late.enrollmentId).lateSignup, true);
  assert.ok(state.audit.some(item => item.action === 'Inscrição fora do prazo liberada'));
});

test('termos: assinatura em papel registrada uma vez e alerta de inscrito fora do prazo', async () => {
  const state = await staff.state();
  assert.ok(state.terms.length, 'há termo publicado');
  assert.equal(await staff.cmd('termos/assinatura-papel', ids.anaEnrollment), true);
  assert.equal(await staff.cmd('termos/assinatura-papel', ids.anaEnrollment), false);
  assert.equal(await staff.cmd('termos/assinatura-papel', ids.brunoEnrollment), true);
  assert.equal(await staff.cmd('termos/assinatura-papel', ids.caioEnrollment), true);
  const after = await staff.state();
  const ana = after.enrollments.find(item => item.id === ids.anaEnrollment);
  assert.equal(ana.terms.length, 1);
  assert.equal(ana.terms[0].channel, 'PAPEL');
  const eli = after.enrollments.find(item => item.id === ids.eliEnrollment);
  assert.ok(eli.lateSignup && !eli.terms.length, 'inscrito fora do prazo sem termo entra no alerta');
});

test('cotas por turma: 10 ingressos para o compromisso de 7, extras, baixa e benefício a cada 10 pagos', async () => {
  const result = await staff.cmd('cotas/gerar-turma', ids.group);
  assert.equal(result.issued, 3, 'Ana, Bruno e Caio assinaram o termo');
  assert.deepEqual(result.skipped, ['Dora Chinoca']);
  let state = await staff.state();
  const anaTickets = state.tickets.filter(item => item.enrollmentId === ids.anaEnrollment);
  assert.equal(anaTickets.length, 10);
  const eventPrice = state.events.find(item => item.id === 100).price;
  assert.ok(anaTickets.every(item => item.kind === 'COTA' && item.finance === 'ABERTO' && item.price === eventPrice), 'preço do ingresso vem do evento');
  assert.equal((await staff.cmd('cotas/gerar-turma', ids.group)).issued, 0, 'não duplica cota');
  await expectError(staff.cmd('cotas/adicionar', ids.anaEnrollment, 0, ''), 400);
  assert.equal(await staff.cmd('cotas/adicionar', ids.anaEnrollment, 2, 'Pediu na aula'), 2);
  state = await staff.state();
  const open = state.tickets.filter(item => item.enrollmentId === ids.anaEnrollment && item.finance === 'ABERTO');
  assert.equal(open.length, 12);
  await expectError(staff.cmd('cotas/baixa-manual', ids.anaEnrollment, open.slice(0, 2).map(item => item.code), ''), 400);
  assert.equal(await staff.cmd('cotas/baixa-manual', ids.anaEnrollment, open.slice(0, 9).map(item => item.code), 'Pix lote 1'), 9);
  assert.equal((await staff.state()).benefits.filter(item => item.enrollmentId === ids.anaEnrollment).length, 0, 'sem benefício com 9');
  await staff.cmd('cotas/baixa-manual', ids.anaEnrollment, [open[9].code], 'Pix lote 2');
  state = await staff.state();
  const benefit = state.benefits.find(item => item.enrollmentId === ids.anaEnrollment);
  assert.ok(benefit && benefit.status === 'PENDENTE' && benefit.milestone === 10, 'benefício pendente ao chegar em 10 pagos');
  await expectError(staff.cmd('cotas/beneficio', benefit.id, 'RECUSADO', ''), 400, /motivo/);
  const code = await staff.cmd('cotas/beneficio', benefit.id, 'CORTESIA', 'Meta da turma');
  await expectError(staff.cmd('cotas/beneficio', benefit.id, 'MESA', ''), 409);
  state = await staff.state();
  const courtesy = state.tickets.find(item => item.code === code);
  assert.ok(courtesy && courtesy.kind === 'CORTESIA' && courtesy.finance === 'PAGO' && courtesy.price === 0);
  assert.ok(state.tickets.filter(item => item.enrollmentId === ids.anaEnrollment && item.finance === 'PAGO' && item.paidAt).length >= 10, 'data da baixa registrada');
});

test('prazos: termo enviado e cotas entregues com valor, data limite, lembretes e alertas', async () => {
  const day = n => new Date(Date.now() + n * 86_400_000 - 3 * 3_600_000).toISOString().slice(0, 10);
  const plan = (n, extra = {}) => ({ dueDate: day(n), reminders: [3, 1, 0], alertStudent: true, alertTeam: true, ...extra });
  await expectError(staff.cmd('termos/enviar', ids.group, [ids.doraEnrollment], plan(-2)), 400, /passado/);
  await expectError(staff.cmd('termos/enviar', ids.group, [ids.doraEnrollment], plan(5, { reminders: [5] })), 400, /Lembretes/);
  await expectError(staff.cmd('termos/enviar', ids.group, [], plan(5)), 400, /pelo menos um aluno/);
  await expectError(ids.studentClient.cmd('termos/enviar', ids.group, [ids.doraEnrollment], plan(5)), 403);
  let state = await staff.state();
  const anaName = state.enrollments.find(item => item.id === ids.anaEnrollment).participant.name;
  const sent = await staff.cmd('termos/enviar', ids.group, [ids.doraEnrollment, ids.anaEnrollment], plan(5));
  assert.deepEqual(sent, { sent: 1, skipped: [anaName] }, 'quem já assinou fica de fora');
  state = await staff.state();
  const dora = state.enrollments.find(item => item.id === ids.doraEnrollment);
  assert.equal(dora.termPlan.version, state.terms.at(-1).version);
  const keys = state.notices.filter(item => item.enrollmentId === ids.doraEnrollment).map(item => item.key);
  for (const suffix of ['3', '1', '0', 'vencido']) assert.ok(keys.includes(`termo-prazo:${ids.doraEnrollment}:${day(5)}:${suffix}`), `aviso ${suffix}`);
  assert.ok(keys.some(item => item.startsWith(`termo:${ids.doraEnrollment}:`)), 'aviso de termo enviado');
  await staff.cmd('termos/enviar', ids.group, [ids.doraEnrollment], plan(6));
  state = await staff.state();
  const old = state.notices.filter(item => item.key.startsWith(`termo-prazo:${ids.doraEnrollment}:${day(5)}:`));
  assert.ok(old.length && old.every(item => item.status === 'CANCELADA'), 'novo prazo cancela os lembretes do anterior');
  assert.equal(state.notices.filter(item => item.key.startsWith(`termo-prazo:${ids.doraEnrollment}:${day(6)}:`) && item.status === 'AGENDADA').length, 4);

  assert.equal(await staff.cmd('termos/assinatura-papel', ids.doraEnrollment), true);
  state = await staff.state();
  assert.equal(state.enrollments.find(item => item.id === ids.doraEnrollment).quotaIssued, false, 'cota só sai pela entrega');
  await expectError(staff.cmd('cotas/entregar', ids.group, [ids.doraEnrollment], { ...plan(10), quantity: 0, price: 35 }), 400, /ingressos por aluno/);
  await expectError(staff.cmd('cotas/entregar', ids.group, [ids.doraEnrollment], { ...plan(10), quantity: 4, price: -1 }), 400, /valor/);
  await expectError(ids.studentClient.cmd('cotas/entregar', ids.group, [ids.doraEnrollment], { ...plan(10), quantity: 4, price: 35 }), 403);
  const delivered = await staff.cmd('cotas/entregar', ids.group, [ids.doraEnrollment, ids.brunoEnrollment], { ...plan(10, { reminders: [7], alertStudent: false }), quantity: 4, price: 35 });
  assert.deepEqual(delivered, { delivered: 1, updated: 1, skipped: [] });
  state = await staff.state();
  const doraTickets = state.tickets.filter(item => item.enrollmentId === ids.doraEnrollment);
  assert.equal(doraTickets.length, 4);
  assert.ok(doraTickets.every(item => item.kind === 'COTA' && item.finance === 'ABERTO' && item.price === 35), 'quantidade e valor da entrega');
  const doraQuota = state.enrollments.find(item => item.id === ids.doraEnrollment).quotaPlan;
  assert.equal(doraQuota.quantity, 4);
  assert.equal(doraQuota.alertTeam, true);
  const bruno = state.enrollments.find(item => item.id === ids.brunoEnrollment);
  assert.equal(bruno.quotaPlan.quantity, 10, 'quem já tinha cota só recebe o prazo');
  assert.equal(state.tickets.filter(item => item.enrollmentId === ids.brunoEnrollment && item.kind === 'COTA').length, 10, 'não entrega ingressos de novo');
  const doraNotices = state.notices.filter(item => item.enrollmentId === ids.doraEnrollment).map(item => item.key);
  assert.ok(doraNotices.includes(`cota-prazo:${ids.doraEnrollment}:${day(10)}:7`));
  assert.ok(!doraNotices.includes(`cota-prazo:${ids.doraEnrollment}:${day(10)}:vencido`), 'sem alerta ao aluno quando desmarcado');
  assert.match(state.notices.find(item => item.key === `cota:${ids.doraEnrollment}`).text, /4 ingressos.*R\$\s?35,00/);
});

test('combinado habilita o painel do aluno por turma e bloqueia novas solicitações quando desabilitado', async () => {
  const state = await staff.state();
  const group = state.groups.find(item => item.id === ids.group);
  const deal = { eventId: group.rules.eventId, quotaSize: group.rules.quotaSize, initialTickets: group.details.initialTickets, courtesyEvery: group.details.courtesyEvery, tableLimit: group.details.tableLimit, quotaLesson: group.rules.quotaLesson, minimumAttendances: group.rules.minimumAttendances, requireTerm: group.rules.requireTerm, studentTicketsEnabled: true };
  const student = ids.studentClient;
  await expectError(student.cmd('turmas/combinado-ingressos', ids.group, deal), 403);
  await staff.cmd('turmas/combinado-ingressos', ids.group, deal);
  let own = await student.state();
  assert.equal(own.groups.find(item => item.id === ids.group).rules.studentTicketsEnabled, true);
  assert.equal(own.groups.find(item => item.id === ids.lateGroup).rules.studentTicketsEnabled, false);
  const ticket = own.tickets.find(item => item.enrollmentId === ids.brunoEnrollment && item.finance === 'ABERTO');
  assert.ok(ticket, 'ingresso da própria cota');
  await staff.cmd('turmas/combinado-ingressos', ids.group, { ...deal, studentTicketsEnabled: false });
  await expectError(student.cmd('cotas/solicitar-baixa', ids.brunoEnrollment, [ticket.code]), 403, /não estão habilitados/);
  own = await student.state();
  assert.equal(own.groups.find(item => item.id === ids.group).rules.studentTicketsEnabled, false);
  assert.ok(own.tickets.some(item => item.code === ticket.code && item.finance === 'ABERTO'), 'histórico preservado');
  await staff.cmd('turmas/combinado-ingressos', ids.group, deal);
  await student.cmd('cotas/solicitar-baixa', ids.brunoEnrollment, [ticket.code]);
  own = await student.state();
  const request = own.quotaRequests.find(item => item.codes.includes(ticket.code));
  assert.equal(request.status, 'NOVA');
  await staff.cmd('cotas/atualizar-solicitacao', request.id, 'LINK_ENVIADO');
  await staff.cmd('cotas/atualizar-solicitacao', request.id, 'PAGA', 'Pix fictício do piloto');
  own = await student.state();
  const paid = own.tickets.find(item => item.code === ticket.code);
  assert.equal(paid.finance, 'PAGO');
  assert.ok(paid.paidAt);
  assert.equal(own.quotaRequests.find(item => item.id === request.id).status, 'PAGA');
});

test('frequência e ocorrências: 3 faltas geram alerta; contato e mensagem ficam registrados', async () => {
  let state = await staff.state();
  const group = state.groups.find(item => item.id === ids.group);
  for (const lesson of group.lessons.slice(0, 3)) {
    await staff.cmd('aulas/alterar', ids.group, lesson.id, 'abrir');
    const ana = state.enrollments.find(item => item.id === ids.anaEnrollment);
    await staff.cmd('aulas/presenca', ids.group, lesson.id, ana.qr, 'PRESENTE');
    await staff.cmd('aulas/alterar', ids.group, lesson.id, 'encerrar');
  }
  state = await staff.state();
  const count = (id, mark) => Object.values(state.enrollments.find(item => item.id === id).attendance).filter(item => item.state === mark).length;
  assert.equal(count(ids.anaEnrollment, 'PRESENTE'), 3);
  assert.equal(count(ids.doraEnrollment, 'FALTA'), 3);
  assert.ok(state.notices.some(item => item.key === `faltas:${ids.doraEnrollment}:3`), 'aviso de faltas na fila');
  await expectError(staff.cmd('inscricoes/contato', ids.doraEnrollment, 'WHATSAPP', ''), 400);
  await staff.cmd('inscricoes/contato', ids.doraEnrollment, 'WHATSAPP', 'Faltas: 3', 'Ficou doente, volta semana que vem');
  await staff.cmd('mensagens/registrar-envio', { enrollmentId: ids.doraEnrollment }, 'WHATSAPP', 'Sentimos sua falta', 'Olá, Dora! Sentimos sua falta.');
  await staff.cmd('mensagens/registrar-envio', { orderId: state.enrollments.find(item => item.id === ids.anaEnrollment).orderId }, 'EMAIL', 'Recibo', 'Pagamento confirmado.');
  state = await staff.state();
  const dora = state.enrollments.find(item => item.id === ids.doraEnrollment);
  assert.equal(dora.contacts.length, 2);
  assert.equal(dora.contacts[1].note, 'Ficou doente, volta semana que vem');
  assert.ok(state.notices.some(item => item.title === 'Recibo' && item.status === 'REGISTRADA'));
});

test('formatura: certificados da turma inteira, um por aluno e um por casal de padrinhos, com modelo configurável', async () => {
  await expectError(staff.cmd('configuracoes/certificado', { title: 'Certificado', studentText: 'Sem o campo do nome', signerName: 'Coordenação' }), 400, /\{nome\}/);
  assert.equal(await staff.cmd('configuracoes/certificado', { title: 'Certificado de formatura', studentText: 'Certificamos que {nome} concluiu {curso}.', sponsorText: '{nomes} apadrinharam {aluno}.', signerName: 'Coordenação', signerRole: 'Coração Gaúcho', accent: '#005b25' }), true);
  const result = await staff.cmd('formatura/emitir-turma', ids.group);
  assert.equal(result.students, 4, 'Ana, Bruno, Caio e Dora');
  assert.equal(result.sponsors, 2, 'padrinhos da Ana (casal) e do Caio');
  const again = await staff.cmd('formatura/emitir-turma', ids.group);
  assert.equal(again.students + again.sponsors, 0, 'não duplica');
  const state = await staff.state();
  const mine = state.certificates.filter(item => item.groupId === ids.group);
  assert.equal(mine.length, 6);
  assert.deepEqual(mine.find(item => item.enrollmentId === ids.anaEnrollment && item.kind === 'PADRINHOS').names, ['Carla Madrinha', 'Davi Padrinho']);
  assert.equal(new Set(mine.map(item => item.code)).size, 6, 'códigos únicos');
  assert.equal(state.certificateTemplate.title, 'Certificado de formatura');
});

test('permissões e segurança: sem sessão, aluno no painel, outra origem e operação desconhecida', async () => {
  await expectError(anonymous.cmd('turmas/salvar', {}), 401);
  await expectError(anonymous.cmd('alunos/salvar', { clientId: 'x' }), 401);
  await expectError(anonymous.cmd('clientes/salvar', person('Invasor Teste')), 401);
  await expectError(anonymous.cmd('pedidos/criar', [], 'x'), 401);
  await expectError(ids.studentClient.cmd('alunos/salvar', { clientId: 'x' }), 403);
  await expectError(ids.studentClient.cmd('clientes/salvar', person('Invasor Teste')), 403);
  await expectError(ids.studentClient.cmd('clientes/redefinir-senha', ids.gil.id, 'Charque4w'), 403);
  await expectError(ids.studentClient.cmd('pagamentos/baixa', 1, 'PAGO', 'x', 'PIX'), 403);
  await expectError(anonymous.cmd('nao/existe'), 404);
  const cross = await fetch(`${BASE}/api/painel/comandos/turmas/salvar`, { method: 'POST', headers: { origin: 'https://site-malicioso.example', 'content-type': 'application/json', cookie: [...staff.jar].map(([key, value]) => `${key}=${value}`).join('; ') }, body: '{"args":[{}]}' });
  assert.equal(cross.status, 403);
  const scoped = await ids.studentClient.state();
  assert.equal(scoped.staff, null);
  assert.equal(scoped.accounts.length, 1, 'o aluno só vê a própria conta');
  assert.deepEqual(scoped.students, []);
  assert.ok(scoped.enrollments.filter(item => item.participant.name).every(item => item.accountId === scoped.accounts[0].id), 'inscrições dos outros anonimizadas');
  assert.ok(!JSON.stringify(scoped).includes(ids.anaCpf), 'CPF de outro aluno não vaza');
});

test('auditoria registra quem fez cada operação', async () => {
  const state = await staff.state();
  const actions = new Set(state.audit.map(item => item.action));
  for (const action of ['Turma salva', 'Cliente salvo', 'Acesso do cliente criado', 'Aluno salvo', 'Acesso do aluno liberado', 'Aluno cadastrado pela equipe', 'Inscrição reservada pela equipe', 'Pedido atualizado', 'Termo em papel registrado', 'Termo enviado com prazo', 'Ingressos da turma entregues', 'Ingressos entregues com prazo', 'Baixa manual', 'Benefício decidido', 'Contato registrado', 'Mensagem enviada', 'Certificados da turma emitidos', 'Modelo de certificado salvo', 'Modelos de mensagem salvos', 'Senha alterada']) {
    assert.ok(actions.has(action), `auditoria: ${action}`);
  }
  assert.ok(state.audit.filter(item => item.action === 'Aluno salvo').every(item => item.by), 'nome de quem fez');
});
