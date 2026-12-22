import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Calendário das aulas (dia, horário, aulas novas e retiradas, aviso aos alunos) e convite de acesso na 1ª aula.
const require = createRequire(import.meta.url);
const original = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);
process.env.NEXT_PUBLIC_DATA_MODE = 'local';
const { enterDemo } = require('../src/app/_shared/services/local/accounts.ts');
const { enrollByStaff } = require('../src/app/_shared/services/local/commerce.ts');
const { groupAvailability, orderStatus } = require('../src/app/_shared/services/local/catalog.ts');
const { readLocal, updateLocal } = require('../src/app/_shared/services/local/storage.ts');
const { signInStaff, staffDemoEmails, staffDemoPassword } = require('../src/app/_shared/services/local/staffSession.ts');
const { settleQuotaManually } = require('../src/app/_shared/services/local/workflow.ts');
const { restrictionsOf } = require('../src/app/_shared/services/local/pendencies.ts');
const { deliverTickets } = require('../src/app/_shared/services/local/courseRules.ts');
const { cancelEnrollment } = require('../src/app/_shared/services/local/enrollmentCancel.ts');
const { saveClient, newInviteToken, inviteDigest } = require('../src/app/_shared/services/local/clients.ts');
const { saveLessonCalendar, planCalendar } = require('../src/app/_shared/services/local/lessonCalendar.ts');
const { claimWhatsapp } = require('../src/app/_shared/services/local/whatsappQueue.ts');
const { registerAttendance, changeLesson } = require('../src/app/_shared/services/local/workflow.ts');
if (original) require.extensions['.ts'] = original; else delete require.extensions['.ts'];

const values = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let lock = Promise.resolve();
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks: { request(_name, commit) { const next = lock.then(commit); lock = next.catch(() => {}); return next; } } } });
const setStaff = role => signInStaff(staffDemoEmails[role], staffDemoPassword);
const enrollmentOf = id => readLocal().enrollments.find(item => item.id === id);
const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 1)]).toString('base64');
function cpf(seed) {
  const base = String(100000000 + seed * 7919).slice(0, 9).split('').map(Number);
  const digit = list => { const sum = list.reduce((total, value, index) => total + value * (list.length + 1 - index), 0) % 11; return sum < 2 ? 0 : 11 - sum; };
  const first = digit(base); return [...base, first, digit([...base, first])].join('');
}
const person = seed => ({ name: `Pessoa Calendario ${seed}`, cpf: cpf(seed), phone: `5199${String(1000000 + seed).slice(-7)}`, email: `c${seed}@example.test` });
async function fresh() { values.clear(); await enterDemo(); await setStaff('admin'); }
const sign = id => updateLocal(data => { data.enrollments.find(item => item.id === id).terms.push({ version: data.terms.at(-1).version, at: new Date().toISOString(), text: '' }); });
const group = () => readLocal().groups.find(item => item.id === 201);

const toInput = ms => new Date(ms - 3 * 3_600_000).toISOString().slice(0, 16);
// Dia (a partir de hoje) e hora de Brasília no formato do campo do painel.
const at = (days, hour) => { const base = toInput(Date.now() + days * 86_400_000).slice(0, 10); return `${base}T${String(hour).padStart(2, '0')}:00`; };
const lessonsOf = () => group().lessons;
async function setCalendar(days, hour = 19) { return saveLessonCalendar(201, lessonsOf().map((lesson, index) => ({ id: lesson.id, date: at(days + index * 7, hour) })), false); }

test('calendário: muda dia e horário, acrescenta e retira aulas, protege as abertas e avisa os alunos', async () => {
  await fresh();
  await setCalendar(-1);
  const { enrollmentId } = await enrollByStaff(201, person(1), 'PIX');
  const first = lessonsOf()[0];
  await changeLesson(201, first.id, 'abrir');
  await registerAttendance(201, first.id, enrollmentOf(enrollmentId).qr, 'PRESENTE');
  const list = lessonsOf().map(lesson => ({ id: lesson.id, date: toInput(Date.parse(lesson.date)) }));
  await assert.rejects(saveLessonCalendar(201, list.map((item, index) => index === 0 ? { ...item, date: at(0, 19) } : item), true), /já foi aberta/);
  await assert.rejects(saveLessonCalendar(201, list.slice(1), true), /já foi aberta/);
  await assert.rejects(saveLessonCalendar(201, list.map((item, index) => index === 4 ? { ...item, date: at(-3, 19) } : item), true), /antes de uma aula que já foi aberta/);
  await assert.rejects(saveLessonCalendar(201, list, true), /Nenhuma aula mudou/);
  const third = list[2].id;
  const edited = list.map((item, index) => index === 2 ? { ...item, date: item.date.replace('T19:00', 'T20:30') } : item).slice(0, -1);
  const result = await saveLessonCalendar(201, [...edited, { date: at(80, 19) }], true);
  assert.equal(result.changes, 3, 'alterada, nova e retirada');
  assert.equal(result.notified, 1);
  const lessons = lessonsOf();
  assert.equal(lessons.length, 10);
  assert.equal(lessons[0].id, first.id, 'a aula aberta fica no lugar');
  assert.equal(lessons[2].id, third);
  assert.ok(lessons[2].date.endsWith('23:30:00.000Z'), 'novo horário (20:30 de Brasília)');
  assert.ok(enrollmentOf(enrollmentId).attendance[first.id], 'a presença acompanha a aula');
  const notice = readLocal().notices.find(item => item.key.startsWith('calendario:201:') && item.enrollmentId === enrollmentId);
  assert.equal(notice.whatsapp.status, 'PENDENTE');
  assert.match(notice.text, /3ª aula: .* às 20:30 \(antes: .* às 19:00\)/);
  assert.match(notice.text, /Nova aula \(10ª\)/);
  assert.match(notice.text, /Aula cancelada/);
  const dated = { ...group(), lessons: lessons.map(item => ({ ...item })) };
  assert.throws(() => planCalendar(readLocal(), dated, [...lessons.map(item => ({ id: item.id, date: toInput(Date.parse(item.date)) })), { date: toInput(Date.parse(lessons[3].date)) }]), /mesmo dia e horário/);
  assert.ok(readLocal().audit.some(item => item.action === 'Calendário das aulas alterado'));
});

test('convite de acesso na 1ª aula: agenda no horário da aula, acompanha o calendário e cria o link só no envio', async () => {
  await fresh();
  await setCalendar(1);
  const client = await saveClient(person(2), { student: true });
  const plain = await saveClient(person(3), { student: true });
  const { enrollmentId } = await enrollByStaff(201, client.studentId, 'PIX', undefined, undefined, true);
  await enrollByStaff(201, plain.studentId, 'PIX');
  const live = () => readLocal().notices.filter(item => item.key.startsWith(`acesso:${enrollmentId}:`) && item.status !== 'CANCELADA');
  assert.equal(live().length, 1);
  assert.equal(live()[0].at, lessonsOf()[0].date, 'no horário da 1ª aula');
  assert.ok(!readLocal().notices.some(item => item.key.startsWith('acesso:') && item.enrollmentId !== enrollmentId), 'sem a opção, não agenda');
  await saveLessonCalendar(201, lessonsOf().map((lesson, index) => ({ id: lesson.id, date: toInput(Date.parse(lesson.date) + (index ? 0 : 3_600_000)) })), false);
  assert.equal(live().length, 1, 'remarcar a 1ª aula refaz o agendamento, sem duplicar');
  assert.equal(live()[0].at, lessonsOf()[0].date);
  const token = await newInviteToken();
  const jobs = await updateLocal(data => claimWhatsapp(data, 10, Date.parse(lessonsOf()[0].date) + 60_000, { whatsapp: true, inviteTokens: [token] }));
  const job = jobs.find(item => item.key === live()[0].key);
  assert.ok(job, 'sai na hora da aula');
  assert.ok(job.text.includes(`/acesso/convite/${token.token}`), 'o link vai só no texto enviado');
  assert.ok(!job.record.includes(token.token), 'o histórico guarda o marcador');
  const account = readLocal().accounts.find(item => item.id === client.id);
  assert.equal(account.access.invite.hash, await inviteDigest(token.token));
  assert.equal(account.access.invite.hash, token.hash);
});

test('convite de acesso: quem já criou a senha não recebe', async () => {
  await fresh();
  await setCalendar(1);
  const client = await saveClient(person(4), { student: true });
  const { enrollmentId } = await enrollByStaff(201, client.studentId, 'PIX', undefined, undefined, true);
  await updateLocal(data => { data.accounts.find(item => item.id === client.id).password = { salt: 'x', digest: 'y' }; });
  const token = await newInviteToken();
  const jobs = await updateLocal(data => claimWhatsapp(data, 10, Date.parse(lessonsOf()[0].date) + 60_000, { whatsapp: true, inviteTokens: [token] }));
  assert.ok(!jobs.some(item => item.key.startsWith('acesso:')));
  const notice = readLocal().notices.find(item => item.key.startsWith(`acesso:${enrollmentId}:`));
  assert.equal(notice.whatsapp.status, 'DISPENSADA');
});
