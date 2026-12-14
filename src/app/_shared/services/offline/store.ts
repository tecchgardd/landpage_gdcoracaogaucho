import { changeLesson, registerAttendance } from '../local/workflow';
import type { LocalData } from '../local/types';
import { buildSnapshot, expired, processQueue, type OfflineGroup, type OfflineOp } from './model';

// Guarda da chamada offline no IndexedDB do navegador (turmas preparadas e fila de registros).
const DB = 'gd-offline';
const GROUPS = 'turmas';
const OPS = 'operacoes';
const KEEP_SENT = 50;
export const offlineChanged = 'cg-offline-changed';

const available = () => typeof indexedDB !== 'undefined';
let opening: Promise<IDBDatabase> | null = null;
function db() {
  return opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(GROUPS, { keyPath: 'groupId' });
      request.result.createObjectStore(OPS, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { opening = null; reject(request.error); };
  });
}
async function run<T>(store: string, mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void) {
  const database = await db();
  return new Promise<T | undefined>((resolve, reject) => {
    const transaction = database.transaction(store, mode);
    const request = work(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request ? request.result : undefined);
    transaction.onerror = () => reject(transaction.error);
  });
}
const notify = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event(offlineChanged)); };

export async function offlineGroups() {
  if (!available()) return [];
  const groups = (await run<OfflineGroup[]>(GROUPS, 'readonly', store => store.getAll())) ?? [];
  const stale = groups.filter(group => expired(group));
  for (const group of stale) await run(GROUPS, 'readwrite', store => { store.delete(group.groupId); });
  return groups.filter(group => !expired(group));
}

export async function offlineOps() {
  if (!available()) return [];
  return ((await run<OfflineOp[]>(OPS, 'readonly', store => store.getAll())) ?? []).sort((a, b) => a.at.localeCompare(b.at));
}

export const staffKey = (data: Pick<LocalData, 'staff'>) => data.staff?.userId ?? data.staff?.role ?? '';
export async function prepareGroup(data: LocalData, groupId: number, quiet = false) {
  const staffUserId = staffKey(data);
  if (!staffUserId) throw new Error('Entre no painel para preparar a turma.');
  const snapshot = buildSnapshot(data, groupId, staffUserId);
  await run(GROUPS, 'readwrite', store => { store.put(snapshot); });
  if (!quiet) notify();
  return snapshot;
}

// Com o painel online, as turmas já preparadas são renovadas a partir do estado mais recente.
export async function refreshPrepared(data: LocalData) {
  if (!available()) return;
  for (const group of await offlineGroups()) if (data.groups.some(item => item.id === group.groupId)) await prepareGroup(data, group.groupId, true);
  notify();
}

export async function removeGroup(groupId: number) { await run(GROUPS, 'readwrite', store => { store.delete(groupId); }); notify(); }

const newId = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).replace(/[^\w-]/g, '');
export async function queueOp(op: Omit<OfflineOp, 'id' | 'status' | 'attempts' | 'at'>) {
  const full: OfflineOp = { ...op, id: newId(), status: 'PENDENTE', attempts: 0, at: new Date().toISOString() };
  await run(OPS, 'readwrite', store => { store.put(full); });
  notify();
  return full;
}

export async function retryOp(id: string) {
  const op = (await offlineOps()).find(item => item.id === id);
  if (op) await run(OPS, 'readwrite', store => { store.put({ ...op, status: 'PENDENTE', message: undefined }); });
  notify();
}
export async function discardOp(id: string) { await run(OPS, 'readwrite', store => { store.delete(id); }); notify(); }

const send = (op: OfflineOp) => op.kind === 'abrir-aula'
  ? changeLesson(op.groupId, op.lessonId, 'abrir')
  : registerAttendance(op.groupId, op.lessonId, op.identifier ?? '', op.state ?? 'PRESENTE', op.reason ?? '', { at: op.at, id: op.id });

let syncing: Promise<{ sent: number; conflicts: number; stopped: boolean }> | null = null;
export function syncNow(staffUserId: string) {
  return syncing ??= (async () => {
    try {
      const ops = await offlineOps();
      const { changed, stopped } = await processQueue(ops, staffUserId, send);
      for (const op of changed) await run(OPS, 'readwrite', store => { store.put(op); });
      const sent = (await offlineOps()).filter(item => item.status === 'ENVIADA').sort((a, b) => (b.sentAt ?? '').localeCompare(a.sentAt ?? ''));
      for (const old of sent.slice(KEEP_SENT)) await run(OPS, 'readwrite', store => { store.delete(old.id); });
      if (typeof localStorage !== 'undefined' && changed.some(item => item.status === 'ENVIADA')) localStorage.setItem('cg_offline_ultimo_envio', new Date().toISOString());
      notify();
      return { sent: changed.filter(item => item.status === 'ENVIADA').length, conflicts: changed.filter(item => item.status === 'CONFLITO').length, stopped };
    } finally { syncing = null; }
  })();
}

// Saída do painel: apaga turmas, fila e a casca guardada pelo service worker.
export async function clearOffline() {
  if (available()) { await run(GROUPS, 'readwrite', store => { store.clear(); }); await run(OPS, 'readwrite', store => { store.clear(); }); }
  navigator.serviceWorker?.controller?.postMessage('limpar');
  notify();
}
