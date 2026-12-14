'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { faCloudArrowDown, faRotate, faWifi } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Feedback, inputStyle, localDate, Panel, primary, secondary } from '@/app/_shared/components/local/LocalUi';
import type { LocalData } from '@/app/_shared/services/local/types';
import { applyQueue, canOpenOffline, studentByQr, type OfflineGroup, type OfflineOp } from '@/app/_shared/services/offline/model';
import { discardOp, offlineChanged, offlineGroups, offlineOps, prepareGroup, queueOp, refreshPrepared, removeGroup, retryOp, staffKey, syncNow } from '@/app/_shared/services/offline/store';
import { AdminDialog } from './AdminDialog';
import { QrScanner } from './QrScanner';

const subscribeOnline = (notify: () => void) => { window.addEventListener('online', notify); window.addEventListener('offline', notify); return () => { window.removeEventListener('online', notify); window.removeEventListener('offline', notify); }; };
export const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

export function useOfflineStore() {
  const [groups, setGroups] = useState<OfflineGroup[]>([]);
  const [ops, setOps] = useState<OfflineOp[]>([]);
  const load = useCallback(() => { void Promise.all([offlineGroups(), offlineOps()]).then(([nextGroups, nextOps]) => { setGroups(nextGroups); setOps(nextOps); }).catch(() => undefined); }, []);
  useEffect(() => { load(); window.addEventListener(offlineChanged, load); return () => window.removeEventListener(offlineChanged, load); }, [load]);
  return { groups, ops, pending: ops.filter(op => op.status === 'PENDENTE'), conflicts: ops.filter(op => op.status === 'CONFLITO') };
}

export function useServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
  }, []);
}

const stateLabel: Record<string, string> = { PRESENTE: 'Presente', FALTA: 'Falta', JUSTIFICADA: 'Falta justificada' };
const describe = (op: OfflineOp) => op.kind === 'abrir-aula' ? 'Abertura da aula' : `${op.name ?? 'Aluno'} · ${stateLabel[op.state ?? 'PRESENTE']}`;
const time = (iso?: string) => iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

// Barra de conectividade do painel: aparece sem internet ou com registros a enviar. Volta a enviar sozinha ao reconectar.
export function OfflineBar({ data, onAttendance }: { data?: LocalData | null; onAttendance: () => void }) {
  const online = useOnline();
  const { pending, conflicts } = useOfflineStore();
  const [center, setCenter] = useState(false);
  const [status, setStatus] = useState({ error: '', message: '', busy: false });
  const staff = data ? staffKey(data) : '';
  const sync = useCallback(async (manual = false) => {
    if (!staff || !navigator.onLine) return;
    setStatus(value => ({ ...value, busy: true, error: '' }));
    try {
      const result = await syncNow(staff);
      setStatus({ busy: false, error: result.stopped ? 'Parte dos registros não foi enviada. Tente de novo em instantes.' : '', message: manual || result.sent ? `${result.sent} registro(s) enviado(s)${result.conflicts ? `, ${result.conflicts} em conflito` : ''}.` : '' });
    } catch (caught) { setStatus({ busy: false, message: '', error: caught instanceof Error ? caught.message : 'Não foi possível sincronizar.' }); }
  }, [staff]);
  useEffect(() => { if (!online || !staff) return; const timer = window.setTimeout(() => void sync(), 500); return () => window.clearTimeout(timer); }, [online, staff, sync]);
  useEffect(() => { if (online && data?.staff) void refreshPrepared(data).catch(() => undefined); }, [online, data]);
  if (online && !pending.length && !conflicts.length) return null;
  return <>
    <div role="status" className={`sticky top-0 z-30 flex flex-wrap items-center gap-2 px-4 py-2 text-sm font-semibold ${online ? 'bg-gaucho-gold text-gaucho-ink' : 'bg-gaucho-red text-white'}`}>
      <FontAwesomeIcon icon={faWifi} aria-hidden="true" />
      <span className="mr-auto">{online ? 'Conectado' : 'MODO OFFLINE ATIVO'}{pending.length ? ` · ${pending.length} registro(s) aguardando envio` : ''}{conflicts.length ? ` · ${conflicts.length} em conflito` : ''}{status.message && online ? ` · ${status.message}` : ''}{status.error ? ` · ${status.error}` : ''}</span>
      {!online && <button type="button" className="min-h-11 rounded-lg bg-white px-3 text-gaucho-ink" onClick={onAttendance}>Chamada offline</button>}
      <button type="button" className="min-h-11 rounded-lg bg-white px-3 text-gaucho-ink disabled:opacity-60" disabled={!online || status.busy || !pending.length} onClick={() => void sync(true)}><FontAwesomeIcon icon={faRotate} className="mr-2" aria-hidden="true" />{status.busy ? 'Sincronizando…' : 'SINCRONIZAR AGORA'}</button>
      <button type="button" className="min-h-11 rounded-lg border border-current px-3" onClick={() => setCenter(true)}>Central de sincronização</button>
    </div>
    {center && <SyncCenter onClose={() => setCenter(false)} />}
  </>;
}

export function SyncCenter({ onClose }: { onClose: () => void }) {
  const { groups, ops } = useOfflineStore();
  const sections: Array<[string, OfflineOp[]]> = [['Em conflito', ops.filter(op => op.status === 'CONFLITO')], ['Aguardando envio', ops.filter(op => op.status === 'PENDENTE')], ['Enviados', ops.filter(op => op.status === 'ENVIADA').reverse()]];
  return <AdminDialog wide title="Central de sincronização" subtitle="Registros feitos sem internet e turmas guardadas neste aparelho." onClose={onClose}>
    <div className="grid gap-5">
      {sections.map(([title, list]) => <section key={title} className="grid gap-2"><h3 className="font-display font-bold">{title} ({list.length})</h3>
        {list.length ? <ul className="grid gap-2">{list.map(op => <li key={op.id} className="grid gap-1 rounded-lg border border-[var(--line)] p-3 text-sm">
          <span className="font-semibold">{describe(op)}</span>
          <span className="text-xs text-[var(--muted)]">{groups.find(group => group.groupId === op.groupId)?.title ?? `Turma ${op.groupId}`} · registrado {time(op.at)}{op.sentAt ? ` · enviado ${time(op.sentAt)}` : ''}{op.attempts ? ` · ${op.attempts} tentativa(s)` : ''}</span>
          {op.message && <span className="text-xs text-gaucho-red">{op.message}</span>}
          {op.status !== 'ENVIADA' && <span className="flex flex-wrap gap-2">
            {op.status === 'CONFLITO' && <button type="button" className={secondary} onClick={() => void retryOp(op.id)}>Tentar de novo</button>}
            <button type="button" className={secondary} onClick={() => { if (window.confirm('Descartar este registro? Ele não será enviado ao servidor.')) void discardOp(op.id); }}>Descartar</button></span>}
        </li>)}</ul> : <p className="text-sm text-[var(--muted)]">Nada aqui.</p>}
      </section>)}
      <section className="grid gap-2"><h3 className="font-display font-bold">Turmas preparadas ({groups.length})</h3>
        {groups.length ? <ul className="grid gap-2">{groups.map(group => <li key={group.groupId} className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--line)] p-3 text-sm">
          <span className="mr-auto"><b>{group.title}</b> · {group.students.length} aluno(s) · preparada {time(group.preparedAt)} · vale até {time(group.expiresAt)}</span>
          <button type="button" className={secondary} onClick={() => void removeGroup(group.groupId)}>Remover do aparelho</button></li>)}</ul>
          : <p className="text-sm text-[var(--muted)]">Nenhuma turma guardada. Use “Preparar turma para uso offline” em Frequência.</p>}
      </section>
    </div>
  </AdminDialog>;
}

export function PrepareOfflineButton({ data, groupId }: { data: LocalData; groupId: number }) {
  const { groups } = useOfflineStore();
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  const prepared = groups.find(group => group.groupId === groupId);
  return <div className="grid gap-1 text-sm">
    <button type="button" className={secondary} disabled={state.busy} onClick={() => {
      setState({ busy: true, message: '', error: '' });
      prepareGroup(data, groupId).then(group => setState({ busy: false, error: '', message: `Turma pronta para uso offline neste aparelho até ${time(group.expiresAt)} (${group.students.length} aluno(s)).` }))
        .catch((caught: Error) => setState({ busy: false, message: '', error: caught.message || 'Não foi possível guardar a turma neste aparelho.' }));
    }}><FontAwesomeIcon icon={faCloudArrowDown} className="mr-2" aria-hidden="true" />{prepared ? 'Atualizar turma offline' : 'PREPARAR TURMA PARA USO OFFLINE'}</button>
    {!state.message && !state.error && prepared && <span className="text-xs text-[var(--muted)]">Guardada neste aparelho em {time(prepared.preparedAt)}.</span>}
    <Feedback error={state.error} message={state.message} />
  </div>;
}

// Chamada sem internet: abre a aula e registra presenças na fila. O servidor confere tudo de novo no envio.
export function OfflineAttendance({ staffUserId }: { staffUserId?: string }) {
  const { groups, ops } = useOfflineStore();
  const [groupId, setGroupId] = useState<number>();
  const [lessonId, setLessonId] = useState('');
  const [feedback, setFeedback] = useState({ error: '', message: '' });
  const group = groups.find(item => item.groupId === groupId) ?? groups[0];
  if (!group) return <Panel title="Chamada offline"><p className="text-sm text-[var(--muted)]">Nenhuma turma preparada neste aparelho. Com internet, abra Frequência e use “Preparar turma para uso offline”.</p></Panel>;
  const view = applyQueue(group, ops);
  const lesson = view.lessons.find(item => item.id === lessonId) ?? view.lessons.find(item => item.status === 'ABERTA') ?? view.lessons.find(item => item.status === 'AGENDADA') ?? view.lessons.at(-1)!;
  const owner = staffUserId ?? group.staffUserId;
  const mark = async (student: OfflineGroup['students'][number], identifier: string, reason = '') => {
    if (view.attendance[student.enrollmentId]?.[lesson.id] === 'PRESENTE') { setFeedback({ error: `${student.name} já está presente nesta aula.`, message: '' }); return; }
    await queueOp({ kind: 'presenca', groupId: group.groupId, lessonId: lesson.id, identifier, enrollmentId: student.enrollmentId, name: student.name, state: 'PRESENTE', reason, staffUserId: owner });
    setFeedback({ error: '', message: `${student.name}: presença guardada no aparelho. Será enviada ao reconectar.` });
  };
  const scan = (code: string) => {
    const student = studentByQr(group, code);
    if (!student) { setFeedback({ error: 'QR não reconhecido nesta turma, ou aluno com pendência. Confira a lista abaixo.', message: '' }); return; }
    void mark(student, code.trim().toUpperCase());
  };
  const manual = (student: OfflineGroup['students'][number]) => {
    const reason = window.prompt(`Motivo da presença manual de ${student.name}:`, student.blocked ? 'Presença registrada manualmente (QR bloqueado)' : 'Sem o QR em mãos')?.trim();
    if (reason) void mark(student, student.enrollmentId, reason);
  };
  const open = lesson.status === 'ABERTA';
  return <div className="grid gap-4">
    <Panel title="Chamada offline">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.groupId} onChange={event => { setGroupId(Number(event.target.value)); setLessonId(''); }}>{groups.map(item => <option key={item.groupId} value={item.groupId}>{item.title} · {item.city}</option>)}</select></label>
        <label className="grid gap-1.5 text-sm font-semibold">Aula<select className={inputStyle} value={lesson.id} onChange={event => setLessonId(event.target.value)}>{view.lessons.map(item => <option key={item.id} value={item.id}>Aula {item.number} · {localDate(item.date)} · {item.status === 'ABERTA' ? 'Aberta' : item.status === 'ENCERRADA' ? 'Encerrada' : 'Agendada'}</option>)}</select></label>
      </div>
      <p className="text-xs text-[var(--muted)]">Dados guardados em {time(group.preparedAt)}. Encerrar a aula, regularizar ou reativar alunos, crachás e pagamentos só com internet.</p>
      {lesson.status === 'AGENDADA' && (canOpenOffline(view.lessons, lesson.id)
        ? <button type="button" className={primary} onClick={() => void queueOp({ kind: 'abrir-aula', groupId: group.groupId, lessonId: lesson.id, staffUserId: owner }).then(() => setFeedback({ error: '', message: 'Aula aberta neste aparelho. A abertura será enviada ao reconectar.' }))}>Abrir aula (offline)</button>
        : <p className="text-sm text-[var(--muted)]">Para abrir esta aula, as anteriores precisam estar encerradas.</p>)}
      {lesson.status === 'ENCERRADA' && <p className="text-sm text-[var(--muted)]">Aula encerrada: correções só com internet, em Frequência.</p>}
      <Feedback error={feedback.error} message={feedback.message} />
    </Panel>
    {open && <QrScanner onScan={scan} prompt="Aponte a câmera para o QR do aluno. A presença fica guardada no aparelho." />}
    {open && <Panel title={`Alunos (${group.students.length})`}>
      <ul className="grid gap-2">{group.students.map(student => { const state = view.attendance[student.enrollmentId]?.[lesson.id]; return <li key={student.enrollmentId} className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--line)] p-2 text-sm">
        <span className="mr-auto"><b>{student.name}</b>{student.blocked && <span className="block text-xs text-gaucho-red">QR bloqueado: {student.blocked}. Presença só manual.</span>}</span>
        {state ? <span className="font-semibold text-gaucho-green">{stateLabel[state] ?? state}</span> : <button type="button" className={`${secondary} min-h-11`} onClick={() => manual(student)}>Presença manual</button>}
      </li>; })}</ul>
    </Panel>}
  </div>;
}
