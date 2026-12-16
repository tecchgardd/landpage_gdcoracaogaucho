'use client';

import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCheckDouble, faDownload, faFileLines, faPaperclip, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { Feedback, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { dealSummary } from '@/app/_shared/services/local/courseRules';
import { accountsByPhone, contactEnrollments, linkContact, transferToAgent } from '@/app/_shared/services/local/inbox';
import { attendanceStats, canMessage } from '@/app/_shared/services/local/messaging';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { restrictionsOf, studentStatusLabels } from '@/app/_shared/services/local/pendencies';
import { localChanged } from '@/app/_shared/services/local/storage';
import { termState, termStateLabels } from '@/app/_shared/services/local/termNotices';
import type { InboxContact, InboxConversation, InboxMessage, LocalData } from '@/app/_shared/services/local/types';

// Complementos da central de atendimento (mesma interface): origem e confirmação de cada mensagem, anexos, documentos
// oficiais da própria inscrição, transferência para atendente, vínculo do contato e o resumo acadêmico.
const origins: Record<NonNullable<InboxMessage['origin']>, string> = { AUTOMACAO: 'Automação', CAMPANHA: 'Disparo', ATENDIMENTO: 'Atendimento', CELULAR: 'Pelo celular' };
export function MessageMeta({ message, conversation }: { message: InboxMessage; conversation: InboxConversation }) {
  const status = message.status;
  return <>
    {message.media && serverDataMode && message.externalId && conversation.channel === 'WHATSAPP' && <a href={`/api/painel/mensagens/midia?conversa=${encodeURIComponent(conversation.id)}&mensagem=${encodeURIComponent(message.id)}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold underline"><FontAwesomeIcon icon={faDownload} aria-hidden="true" />{message.media.fileName || 'Abrir arquivo'}</a>}
    {message.origin && message.origin !== 'ATENDIMENTO' && <span className="mt-1 block text-[10px] font-bold uppercase tracking-wide opacity-70">{origins[message.origin]}</span>}
    {message.from === 'EQUIPE' && status && <span className="sr-only">{status === 'ENVIADA' ? 'aceita pelo WhatsApp' : status === 'ENTREGUE' ? 'entregue' : status === 'LIDA' ? 'lida' : 'falhou'}</span>}
  </>;
}
export const MessageTick = ({ message }: { message: InboxMessage }) => message.status === 'FALHOU' ? <FontAwesomeIcon icon={faTriangleExclamation} className="text-gaucho-red" title="Falhou" />
  : message.status === 'LIDA' ? <FontAwesomeIcon icon={faCheckDouble} className="text-sky-600" title="Lida" /> : message.status === 'ENTREGUE' ? <FontAwesomeIcon icon={faCheckDouble} title="Entregue" /> : <FontAwesomeIcon icon={faCheck} title={message.status === 'ENVIADA' ? 'Aceita pelo WhatsApp (sem confirmação de entrega)' : 'Enviada'} />;

async function postMessage(body: Record<string, unknown>) {
  const response = await fetch('/api/painel/mensagens', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível enviar.', response.status);
  window.dispatchEvent(new Event(localChanged));
  return true;
}
const toBase64 = (file: File) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]+,/, '')); reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.')); reader.readAsDataURL(file); });

// Arquivo (até 5 MB) ou documento oficial pelo WhatsApp conectado. O texto digitado vai como legenda.
export function AttachBar({ data, conversation, caption, onSent }: { data: LocalData; conversation: InboxConversation; caption: string; onSent: () => void }) {
  const action = useLocalAction();
  const input = useRef<HTMLInputElement>(null);
  const [doc, setDoc] = useState('');
  if (!serverDataMode || conversation.channel !== 'WHATSAPP' || conversation.status === 'ENCERRADA' || !canMessage(data, 'responder')) return null;
  const enrollments = contactEnrollments(data, conversation.id);
  const send = (body: Record<string, unknown>) => void action.run(() => postMessage({ conversationId: conversation.id, text: caption, ...body }), 'Enviado.').then(ok => { if (ok) onSent(); });
  return <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
    <input ref={input} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,video/mp4,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt,.csv" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; if (file.size > 5 * 1024 * 1024) return void action.run(() => Promise.reject(new Error('O arquivo passou de 5 MB.'))); void toBase64(file).then(base64 => send({ file: { name: file.name, type: file.type, base64 } })); }} />
    <button type="button" disabled={action.busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"><FontAwesomeIcon icon={faPaperclip} aria-hidden="true" />Anexar arquivo</button>
    {enrollments.length > 0 && <label className="inline-flex items-center gap-1.5 text-[var(--muted)]"><FontAwesomeIcon icon={faFileLines} aria-hidden="true" /><span className="sr-only">Documento oficial</span>
      <select value={doc} disabled={action.busy} onChange={event => { const [kind, enrollmentId] = event.target.value.split('|'); setDoc(''); if (kind && enrollmentId) send({ document: { kind, enrollmentId } }); }} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1">
        <option value="">Enviar documento…</option>{enrollments.flatMap(item => { const group = data.groups.find(entry => entry.id === item.groupId)?.title ?? 'Turma'; return [<option key={`f${item.id}`} value={`FICHA|${item.id}`}>Ficha · {item.participant.name.split(' ')[0]} · {group}</option>, <option key={`c${item.id}`} value={`COMPROVANTE|${item.id}`}>Comprovante · {item.participant.name.split(' ')[0]} · {group}</option>]; })}
      </select></label>}
    {(action.error || action.message) && <div className="basis-full"><Feedback {...action} /></div>}
  </div>;
}

export function AgentTransfer({ data, conversation }: { data: LocalData; conversation: InboxConversation }) {
  const action = useLocalAction();
  if (conversation.status === 'ENCERRADA' || !canMessage(data, 'transferir')) return null;
  const users = (data.staffUsers ?? []).filter(item => item.active && item.name !== conversation.assignee);
  if (!users.length) return null;
  return <label className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]"><span className="sr-only">Transferir para atendente</span>
    <select value="" disabled={action.busy} onChange={event => { if (event.target.value) void action.run(() => transferToAgent(conversation.id, event.target.value)); }} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 text-[var(--ink)]">
      <option value="">Passar para…</option>{users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
    </select>{action.error && <span role="alert" className="text-gaucho-red">{action.error}</span>}</label>;
}

// Telefone compartilhado (família) ou contato desconhecido: a equipe escolhe a pessoa antes de tratar dados acadêmicos.
export function ContactLink({ data, contact }: { data: LocalData; contact: InboxContact }) {
  const action = useLocalAction();
  const options = accountsByPhone(data, contact.phone);
  const linked = data.accounts.find(item => item.id === contact.accountId);
  if (!options.length && !linked) return <p className="text-xs text-[var(--muted)]">Contato sem cadastro de cliente com este WhatsApp.</p>;
  return <div className="grid gap-1.5 text-xs">
    <label className="grid gap-1 font-bold">Cliente vinculado{options.length > 1 && <span className="font-normal text-amber-800">Este WhatsApp está em {options.length} cadastros: escolha quem está falando.</span>}
      <select value={contact.accountId ?? ''} disabled={action.busy || !canMessage(data, 'responder')} onChange={event => void action.run(() => linkContact(contact.id, event.target.value || null))} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 font-normal">
        <option value="">Não vinculado</option>{[...new Map([...options, ...(linked ? [linked] : [])].map(item => [item.id, item])).values()].map(item => <option key={item.id} value={item.id}>{item.profile.name}</option>)}
      </select></label>
    {action.error && <Feedback error={action.error} />}
  </div>;
}

export function AcademicSummary({ data, conversation }: { data: LocalData; conversation: InboxConversation }) {
  if (!canMessage(data, 'academico')) return null;
  const enrollments = contactEnrollments(data, conversation.id).filter(item => item.status === 'ATIVA').slice(0, 4);
  if (!enrollments.length) return null;
  return <ul className="mt-2 grid gap-2">{enrollments.map(enrollment => {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    const stats = attendanceStats(group, enrollment), deal = dealSummary(data, enrollment), situation = restrictionsOf(data, enrollment);
    return <li key={enrollment.id} className="rounded-xl bg-[var(--soft)] p-3 text-xs">
      <b className="block text-sm">{enrollment.participant.name.split(' ')[0]} · {group?.title ?? 'Turma'}</b>
      <span className="block">Situação: {studentStatusLabels[situation.status]}{situation.blocked ? ' · bloqueada' : ''}</span>
      <span className="block">Presenças {stats.presencas} · faltas {stats.faltas}{stats.justificadas ? ` (${stats.justificadas} justificadas)` : ''}</span>
      <span className="block">Termo: {termStateLabels[termState(data, enrollment)]}</span>
      <span className="block">Ingressos: {deal.received} recebidos · {deal.settled} de {deal.commitment} acertados{deal.pendingCommitment ? ` · faltam ${deal.pendingCommitment}` : ''}</span>
    </li>;
  })}</ul>;
}
