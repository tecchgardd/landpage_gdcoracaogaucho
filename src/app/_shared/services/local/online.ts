import { nowIso, requireAccount, uid } from './accounts';
import { LocalError } from './mode';
import { trialCourse } from './seed';
import { readLocal, updateLocal } from './storage';
import type { LocalData, OnlineAccess } from './types';

const deviceKey = 'cg-aula-local-aparelho';
function deviceId() {
  let id = sessionStorage.getItem(deviceKey);
  if (!id) { id = uid(); sessionStorage.setItem(deviceKey, id); }
  return id;
}

const activeDevices = (data: LocalData, accountId: string) =>
  data.devices.filter(item => item.accountId === accountId && !item.revoked && Date.now() - Date.parse(item.at) < 120_000);
const formatDevice = (item: LocalData['devices'][number]) => ({ id: item.id, name: item.name, lastSeenAt: item.at, current: item.deviceId === deviceId(), watching: trialCourse.title });
const mapAccess = (access: OnlineAccess) => ({ ...access, course: trialCourse, status: 'ATIVO',
  progressPercent: Math.round(access.completed.length / trialCourse.modules[0].lessons.length * 100) });
const validLesson = (id: string) => trialCourse.modules.some(module => module.lessons.some(item => item.id === id));

export async function onlineRequest(path: string, method: string, body: Record<string, unknown>, params: URLSearchParams) {
  const data = readLocal();
  const account = requireAccount(data);
  const owned = data.onlineAccess.filter(item => item.accountId === account.id);
  if (path === '/api/me/courses' && method === 'GET') return owned.map(mapAccess);
  if (path === '/api/me/courses/redeem' && method === 'POST') return updateLocal(state => {
    const owner = requireAccount(state);
    const invited = state.onlineAccess.find(item => item.code === body.code);
    if (!invited || (invited.accountId && invited.accountId !== owner.id)) throw new LocalError('Código de acesso indisponível.', 404);
    const access = state.onlineAccess.find(item => item.accountId === owner.id && item.courseId === invited.courseId) ?? invited;
    access.accountId = owner.id;
    return mapAccess(access);
  });
  if (path === '/api/me/devices' && method === 'GET') {
    if (!owned.length) throw new LocalError('Gerenciamento de aparelhos disponível apenas para cursos online adquiridos.', 403);
    return activeDevices(data, account.id).map(formatDevice);
  }
  const lesson = path.match(/^\/api\/me\/lessons\/([^/]+)\/(playback|progress)$/);
  if (lesson) {
    const id = decodeURIComponent(lesson[1]);
    if (!validLesson(id) || !owned.length) throw new LocalError('Aula indisponível para esta conta.', 404);
    if (lesson[2] === 'playback' && method === 'GET') {
      if (!activeDevices(data, account.id).some(item => item.id === params.get('sessionId') && item.deviceId === deviceId())) {
        throw new LocalError('Sessão encerrada.', 409, 'SESSION_REVOKED');
      }
      return { url: id === 'primeiros-passos' ? '/videos/v1.mp4' : '/videos/v2.mp4', kind: 'mp4' };
    }
    if (lesson[2] === 'progress' && method === 'POST') return updateLocal(state => {
      const owner = requireAccount(state);
      const access = state.onlineAccess.find(item => item.accountId === owner.id);
      if (!access || !activeDevices(state, owner.id).some(item => item.deviceId === deviceId())) throw new LocalError('Sessão encerrada.', 409, 'SESSION_REVOKED');
      access.lastLessonId = id;
      if (body.completed === true && !access.completed.includes(id)) access.completed.push(id);
      return { success: true };
    });
  }
  const course = path.match(/^\/api\/me\/courses\/([^/]+)(\/sessions)?$/);
  if (course) {
    const reference = decodeURIComponent(course[1]);
    const access = owned.find(item => item.courseId === reference || (reference === trialCourse.slug && item.courseId === trialCourse.id));
    if (!access) throw new LocalError('Curso indisponível para esta conta.', 404);
    if (!course[2] && method === 'GET') return { access: mapAccess(access), modules: trialCourse.modules.map(module => ({
      ...module, lessons: module.lessons.map(item => ({ ...item, completed: access.completed.includes(item.id) }))
    })) };
    if (course[2] && method === 'POST') return updateLocal(state => {
      const owner = requireAccount(state);
      if (!state.onlineAccess.some(item => item.accountId === owner.id && item.courseId === access.courseId)) throw new LocalError('Curso indisponível.', 404);
      const devices = activeDevices(state, owner.id);
      const here = devices.find(item => item.deviceId === deviceId());
      if (here) { here.at = nowIso(); return { sessionId: here.id, heartbeatSeconds: 60 }; }
      if (devices.length >= trialCourse.maxDevices) throw new LocalError('Limite de aparelhos atingido.', 409, 'DEVICE_LIMIT', { devices: devices.map(formatDevice) });
      const id = uid();
      state.devices.push({ id, accountId: owner.id, courseId: access.courseId, deviceId: deviceId(), name: String(body.deviceName ?? 'Navegador'), at: nowIso(), revoked: false });
      return { sessionId: id, heartbeatSeconds: 60 };
    });
  }
  const session = path.match(/^\/api\/me\/(course-sessions|devices)\/([^/]+)(\/heartbeat)?$/);
  if (session && (method === 'DELETE' || (method === 'POST' && session[3]))) return updateLocal(state => {
    const owner = requireAccount(state);
    const device = activeDevices(state, owner.id).find(item => item.id === decodeURIComponent(session[2]) && (session[1] === 'devices' || item.deviceId === deviceId()));
    if (!device || !owned.some(access => access.courseId === device.courseId)) throw new LocalError('Aparelho não pertence a um curso disponível nesta conta.', 403);
    if (method === 'DELETE') device.revoked = true;
    else device.at = nowIso();
    return { success: true };
  });
  throw new LocalError('Operação indisponível na demonstração.', 404);
}
