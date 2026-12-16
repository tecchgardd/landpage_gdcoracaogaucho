'use client';

import type { ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { inputStyle, localDate } from '@/app/_shared/components/local/LocalUi';
import { commChannelLabels, conditionFields, opLabels, recipientOf, noticeSubject, variablesFor } from '@/app/_shared/services/local/messaging';
import type { CommChannel, CommSubject, Condition, ConditionGroup, LocalData, Notice } from '@/app/_shared/services/local/types';
import { chip, small, tones } from '../CourseKit';

// Peças comuns da Gestão de mensagens: condições estruturadas (sem código), variáveis, canais e situação dos envios.
export const label = 'grid gap-1.5 text-sm font-semibold';
export const select = inputStyle;
const needsValue = (op: Condition['op']) => !['filled', 'pending', 'done', 'overdue'].includes(op);

export function ConditionsEditor({ subject, value, onChange, disabled = false }: { subject: CommSubject; value: ConditionGroup; onChange: (value: ConditionGroup) => void; disabled?: boolean }) {
  const fields = Object.entries(conditionFields).filter(([, def]) => def.subject === subject);
  const set = (index: number, patch: Partial<Condition>) => onChange({ ...value, items: value.items.map((item, at) => at === index ? { ...item, ...patch } : item) });
  return <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-3" disabled={disabled}>
    <legend className="px-1 text-sm font-bold">Condições</legend>
    {value.items.length > 1 && <div className="flex flex-wrap items-center gap-2 text-sm">Enviar quando
      {(['E', 'OU'] as const).map(mode => <label key={mode} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3"><input type="radio" checked={value.mode === mode} onChange={() => onChange({ ...value, mode })} />{mode === 'E' ? 'todas valerem (E)' : 'qualquer uma valer (OU)'}</label>)}
    </div>}
    {!value.items.length && <p className="text-sm text-[var(--muted)]">Sem condições: vale para todos do público escolhido.</p>}
    {value.items.map((item, index) => {
      const def = conditionFields[item.field];
      return <div key={index} className="grid gap-2 rounded-lg bg-[var(--soft)] p-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <select aria-label="Campo" className={select} value={item.field} onChange={event => { const next = conditionFields[event.target.value]; set(index, { field: event.target.value, op: next?.ops[0] ?? 'eq', value: next?.options ? Object.keys(next.options)[0] : undefined, to: undefined }); }}>
          {fields.map(([key, field]) => <option key={key} value={key}>{field.label}</option>)}
        </select>
        <select aria-label="Operador" className={select} value={item.op} onChange={event => set(index, { op: event.target.value as Condition['op'] })}>{(def?.ops ?? []).map(op => <option key={op} value={op}>{opLabels[op]}</option>)}</select>
        {needsValue(item.op) ? def?.options ? <select aria-label="Valor" className={select} value={String(item.value ?? '')} onChange={event => set(index, { value: event.target.value })}>{Object.entries(def.options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
          : <div className="flex gap-2"><input aria-label="Valor" type="number" inputMode="numeric" className={select} value={item.value ?? ''} onChange={event => set(index, { value: event.target.value === '' ? undefined : Number(event.target.value) })} />
            {item.op === 'between' && <input aria-label="Até" type="number" inputMode="numeric" className={select} value={item.to ?? ''} onChange={event => set(index, { to: event.target.value === '' ? undefined : Number(event.target.value) })} />}</div>
          : <span className="self-center text-sm text-[var(--muted)]">—</span>}
        <button type="button" className={small} aria-label="Remover condição" onClick={() => onChange({ ...value, items: value.items.filter((_, at) => at !== index) })}><FontAwesomeIcon icon={faTrash} aria-hidden="true" /></button>
      </div>;
    })}
    <button type="button" className={`${small} justify-self-start`} disabled={!fields.length} onClick={() => { const [key, def] = fields[0]; onChange({ ...value, items: [...value.items, { field: key, op: def.ops[0], value: def.options ? Object.keys(def.options)[0] : undefined }] }); }}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Adicionar condição</button>
  </fieldset>;
}

export function VariableChips({ subject, onPick }: { subject: CommSubject; onPick: (name: string) => void }) {
  return <details className="rounded-xl border border-[var(--line)] p-3">
    <summary className="cursor-pointer text-sm font-bold">Variáveis disponíveis (clique para inserir)</summary>
    <div className="mt-2 grid gap-3">{variablesFor(subject).map(group => <div key={group.title} className="grid gap-1.5">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{group.title}</p>
      <div className="flex flex-wrap gap-2">{Object.entries(group.vars).map(([name, text]) => <button key={name} type="button" title={text} onClick={() => onPick(name)} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs hover:border-gaucho-green"><code className="font-bold">{`{${name}}`}</code> <span className="text-[var(--muted)]">{text}</span></button>)}</div>
    </div>)}</div>
  </details>;
}

export function ChannelPicker({ value, onChange, central = true }: { value: CommChannel[]; onChange: (value: CommChannel[]) => void; central?: boolean }) {
  const list: CommChannel[] = central ? ['WHATSAPP', 'EMAIL', 'CENTRAL'] : ['WHATSAPP', 'EMAIL'];
  return <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Canais</legend>
    <div className="flex flex-wrap gap-2">{list.map(channel => <label key={channel} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm"><input type="checkbox" checked={value.includes(channel)} onChange={event => onChange(event.target.checked ? [...value, channel] : value.filter(item => item !== channel))} />{commChannelLabels[channel]}</label>)}</div>
  </fieldset>;
}

export const DocumentPicker = ({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) => <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Documentos individuais (PDF)</legend>
  <div className="flex flex-wrap gap-2">{[['FICHA', 'Ficha de inscrição'], ['COMPROVANTE', 'Comprovante de pagamento']].map(([key, text]) => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm"><input type="checkbox" checked={value.includes(key)} onChange={event => onChange(event.target.checked ? [...value, key] : value.filter(item => item !== key))} />{text}</label>)}</div>
  <p className="text-xs text-[var(--muted)]">Cada pessoa recebe só os documentos da própria inscrição. O comprovante só vai quando o pedido está pago.</p>
</fieldset>;

// Situação de um envio por canal. "Enviada" = aceita pelo provedor; entregue e lida só com a confirmação do aparelho.
export type SendState = 'AGENDADA' | 'PENDENTE' | 'ENVIANDO' | 'ENVIADA' | 'ENTREGUE' | 'LIDA' | 'FALHOU' | 'CANCELADA' | 'DISPENSADA' | 'REGISTRADA';
export const sendLabels: Record<SendState, string> = { AGENDADA: 'Agendada', PENDENTE: 'Na fila', ENVIANDO: 'Enviando', ENVIADA: 'Aceita pelo provedor', ENTREGUE: 'Entregue', LIDA: 'Lida', FALHOU: 'Falhou', CANCELADA: 'Cancelada', DISPENSADA: 'Não enviada', REGISTRADA: 'Na Minha Conta' };
export const sendTone = (state: SendState) => state === 'FALHOU' ? tones.bad : ['ENVIADA', 'ENTREGUE', 'LIDA', 'REGISTRADA'].includes(state) ? tones.ok : ['CANCELADA', 'DISPENSADA'].includes(state) ? tones.off : tones.warn;
export function channelStates(notice: Notice) {
  const list: Array<{ channel: CommChannel; state: SendState }> = [];
  if (notice.whatsapp) list.push({ channel: 'WHATSAPP', state: notice.whatsapp.readAt ? 'LIDA' : notice.whatsapp.deliveredAt ? 'ENTREGUE' : notice.whatsapp.status });
  if (notice.email) list.push({ channel: 'EMAIL', state: notice.email.status });
  if (notice.central !== false && (notice.enrollmentId || notice.orderId) && !notice.key.startsWith('boas-vindas:')) list.push({ channel: 'CENTRAL', state: notice.status === 'CANCELADA' ? 'CANCELADA' : notice.status === 'REGISTRADA' || (!notice.source && Date.parse(notice.at) <= Date.now()) ? 'REGISTRADA' : 'AGENDADA' });
  return list;
}
export const StateChips = ({ notice }: { notice: Notice }) => <span className="flex flex-wrap gap-1">{channelStates(notice).map(item => <span key={item.channel} className={`${chip} ${sendTone(item.state)}`}>{commChannelLabels[item.channel].split(' (')[0]}: {sendLabels[item.state]}</span>)}</span>;
export const personOf = (data: LocalData, notice: Notice) => recipientOf(data, noticeSubject(notice)).name || 'Sem cadastro vinculado';

export function Timeline({ notice }: { notice: Notice }) {
  const items = [...(notice.history ?? [])].sort((a, b) => a.at.localeCompare(b.at));
  if (!items.length) return <p className="text-sm text-[var(--muted)]">Sem eventos registrados.</p>;
  return <ol className="grid gap-2 border-l-2 border-[var(--line)] pl-4">{items.map((item, index) => <li key={index} className="text-sm"><b>{item.status}</b> · {localDate(item.at)}{item.note && <p className="text-[var(--muted)]">{item.note}</p>}</li>)}</ol>;
}

export const Info = ({ title, children }: { title: string; children: ReactNode }) => <div className="grid gap-0.5 rounded-lg bg-[var(--soft)] p-3"><p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{title}</p><div className="text-sm">{children}</div></div>;
