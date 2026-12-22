'use client';

import { useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faCalendarPlus, faCopy, faFloppyDisk, faPause, faPlay, faPlus, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addAcademicPresets, automationNotices, builtinAutomations, builtinStatus, duplicateAutomation, nextRun, saveAutomation, setAutomationStatus, setBuiltinStatus, teamTemplateKeys, timingText, type AutomationInput } from '@/app/_shared/services/local/automations';
import { canMessage, categoryLabels, commChannelLabels, commEvents, conditionText, reasonsByCategory, renderFor, settingsOf } from '@/app/_shared/services/local/messaging';
import { messageCatalog, type MessageKey } from '@/app/_shared/services/local/messages';
import { commCategories, type Automation, type CommCategory, type CommSubject, type CommTiming, type LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from '../AdminDialog';
import { chip, Empty, plain, Search, small, tones } from '../CourseKit';
import { MessageTemplatesPanel } from '../MessageTemplatesPanel';
import { SettingsCard } from '../SettingsCard';
import { ChannelPicker, ConditionsEditor, DocumentPicker, label, personOf, select, StateChips, VariableChips } from './CommKit';
import { TestSend } from './TestSend';

type Item = { kind: 'padrao' | 'criada' | 'modelo'; id: string; name: string; category: CommCategory; channels: string[]; status: string; summary: string; last?: string; obsolete?: string };
const statusLabels: Record<string, string> = { ATIVA: 'Ativa', PAUSADA: 'Pausada', RASCUNHO: 'Rascunho', ARQUIVADA: 'Arquivada', MODELO: 'Mensagem pronta' };
const statusTone = (status: string) => status === 'ATIVA' ? tones.ok : status === 'PAUSADA' ? tones.warn : tones.off;
const blank = (): AutomationInput => ({ name: '', category: 'COMUNICADOS', reason: '', description: '', event: 'inscricao.confirmada', conditions: { mode: 'E', items: [] }, channels: ['WHATSAPP'], timing: { mode: 'IMEDIATO' }, title: '', text: '', documents: [], groupIds: [] });
const lastRun = (data: LocalData, id: string) => automationNotices(data, id).filter(item => item.status !== 'AGENDADA').map(item => item.whatsapp?.sentAt ?? item.at).sort().at(-1);
const channelShort = (channel: string) => commChannelLabels[channel as keyof typeof commChannelLabels].split(' (')[0];

// Gestão de mensagens › Mensagens automáticas: tabela de todas as automações (liga/desliga na linha) e editor num painel lateral.
export function AutomationsTab({ data, initialEditor, onClose }: { data: LocalData; initialEditor?: string; onClose?: () => void }) {
  const [query, setQuery] = useState(''), [category, setCategory] = useState(''), [status, setStatus] = useState('');
  const [open, setOpen] = useState<string | null>(initialEditor ?? null);
  const action = useLocalAction();
  const items = useMemo<Item[]>(() => [
    ...builtinAutomations.map(item => ({ kind: 'padrao' as const, id: item.id, name: item.label, category: item.category, channels: item.channels, status: item.obsolete ? 'PAUSADA' : builtinStatus(data, item.id), summary: item.when, last: lastRun(data, item.id), obsolete: item.obsolete })),
    ...(data.automations ?? []).map(item => ({ kind: 'criada' as const, id: item.id, name: item.name, category: item.category, channels: item.channels, status: item.status, summary: item.description || timingText(item.timing ?? { mode: 'IMEDIATO' }, item.event), last: lastRun(data, item.id) })),
    ...teamTemplateKeys.map(key => ({ kind: 'modelo' as const, id: key, name: messageCatalog[key].label, category: 'ATENDIMENTO' as const, channels: ['WHATSAPP', 'EMAIL'], status: 'MODELO', summary: 'Usada pelos botões de WhatsApp e e-mail da equipe' }))
  ], [data]);
  const shown = items.filter(item => (!query || plain(item.name).includes(plain(query))) && (!category || item.category === category) && (!status || item.status === status) && (status === 'ARQUIVADA' || item.status !== 'ARQUIVADA'));
  const create = canMessage(data, 'automacao-criar'), pause = canMessage(data, 'automacao-pausar');
  const active = items.filter(item => item.status === 'ATIVA').length;
  const [kind, id] = (open ?? '').split(/:(.*)/);
  const current = items.find(item => `${item.kind}:${item.id}` === open);
  const toggle = (item: Item) => { const on = item.status === 'ATIVA'; void action.run(() => item.kind === 'padrao' ? setBuiltinStatus(item.id, on ? 'PAUSADA' : 'ATIVA') : setAutomationStatus(item.id, on ? 'PAUSADA' : 'ATIVA'), `${item.name}: ${on ? 'pausada. Os envios agendados ficam esperando (e expiram depois de 48 h).' : 'ativada. Só eventos a partir de agora geram envios.'}`); };
  const compact = `${select} !min-h-11 !py-2 !text-sm`;
  if (open) return <AutomationEditor data={data} kind={kind} id={id} title={kind === 'nova' ? 'Nova automação' : current?.name ?? 'Automação'} onClose={() => setOpen(null)} onSaved={value => setOpen(`criada:${value}`)} />;
  const content = <div className="grid gap-4">
    <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-lg font-black">Automações</h2><p className="text-sm text-[var(--muted)]">{active} ativa(s) de {items.filter(item => item.kind !== 'modelo').length} automações · clique numa linha para ver e editar</p></div>
        {create && <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary + ' min-h-11 gap-2 whitespace-nowrap text-sm'} disabled={action.busy} title="Adiciona os 14 modelos do calendário de 10 aulas como rascunho, para revisar e ativar por turma." onClick={() => void action.run(addAcademicPresets, 'Modelos do calendário acadêmico adicionados como rascunho. Revise cada um antes de ativar.')}><FontAwesomeIcon icon={faCalendarPlus} aria-hidden="true" />Calendário de aulas</button>
          <button type="button" className={primary + ' min-h-11 gap-2 whitespace-nowrap text-sm'} onClick={() => setOpen('nova:')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Nova automação</button>
        </div>}
      </div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <Search value={query} onChange={setQuery} label="Buscar automação" placeholder="Buscar pelo nome" />
        <label className="grid min-w-0 gap-1 text-xs font-semibold text-[var(--muted)]">Categoria<select className={compact} value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas</option>{commCategories.map(item => <option key={item} value={item}>{categoryLabels[item]}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-xs font-semibold text-[var(--muted)]">Situação<select className={compact} value={status} onChange={event => setStatus(event.target.value)}><option value="">Todas</option>{Object.entries(statusLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
      </div>
      <Feedback {...action} />
    </div>
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[var(--line)] bg-[var(--soft)] text-[11px] uppercase tracking-wider text-[var(--muted)]"><tr>
          <th scope="col" className="w-[60%] px-4 py-3 font-bold md:w-[45%]">Automação</th><th scope="col" className="hidden px-3 py-3 font-bold md:table-cell">Canais</th><th scope="col" className="hidden px-3 py-3 font-bold sm:table-cell">Situação</th><th scope="col" className="hidden px-3 py-3 font-bold lg:table-cell">Última execução</th><th scope="col" className="px-4 py-3 text-right font-bold">Ativa</th>
        </tr></thead>
        {commCategories.map(group => { const list = shown.filter(item => item.category === group); return list.length > 0 && <tbody key={group} className="divide-y divide-[var(--line)] border-b border-[var(--line)] last:border-b-0">
          <tr><th scope="rowgroup" colSpan={5} className="bg-[var(--soft)]/60 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{categoryLabels[group]} · {list.length}</th></tr>
          {list.map(item => { const key = `${item.kind}:${item.id}`; const switchable = pause && !item.obsolete && (item.status === 'ATIVA' || item.status === 'PAUSADA'); return <tr key={key} className={`cursor-pointer hover:bg-[var(--soft)] ${key === open ? 'bg-gaucho-green/5' : ''}`} onClick={() => setOpen(key)}>
            <td className="max-w-0 px-4 py-3"><button type="button" className="block max-w-full truncate text-left font-bold hover:underline" onClick={event => { event.stopPropagation(); setOpen(key); }}>{item.name}</button>
              <span className="block truncate text-xs text-[var(--muted)]">{item.obsolete ?? item.summary}</span>
              <span className="mt-1 flex flex-wrap gap-1 sm:hidden"><span className={`${chip} ${statusTone(item.status)}`}>{item.obsolete ? 'Desativada' : statusLabels[item.status]}</span></span></td>
            <td className="hidden px-3 py-3 md:table-cell"><span className="flex flex-wrap gap-1">{item.channels.map(channel => <span key={channel} className={`${chip} ${tones.off}`}>{channelShort(channel)}</span>)}</span></td>
            <td className="hidden whitespace-nowrap px-3 py-3 sm:table-cell"><span className={`${chip} ${statusTone(item.status)}`}>{item.obsolete ? 'Desativada' : statusLabels[item.status]}</span></td>
            <td className="hidden whitespace-nowrap px-3 py-3 tabular-nums text-[var(--muted)] lg:table-cell">{item.kind === 'modelo' ? 'Envio manual' : item.last ? localDate(item.last) : '—'}</td>
            <td className="px-4 py-3 text-right" onClick={event => event.stopPropagation()}>{switchable
              ? <button type="button" role="switch" aria-checked={item.status === 'ATIVA'} aria-label={`${item.status === 'ATIVA' ? 'Pausar' : 'Ativar'} ${item.name}`} disabled={action.busy} onClick={() => toggle(item)} className="inline-flex min-h-11 min-w-11 items-center justify-end rounded-full bg-transparent p-0 disabled:opacity-60"><span aria-hidden="true" className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${item.status === 'ATIVA' ? 'bg-gaucho-green' : 'bg-[var(--line)]'}`}><span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${item.status === 'ATIVA' ? 'translate-x-6' : 'translate-x-1'}`} /></span></button>
              : <span className="text-xs text-[var(--muted)]">{item.status === 'RASCUNHO' ? 'Revise e ative' : '—'}</span>}</td>
          </tr>; })}
        </tbody>; })}
      </table>
      {!shown.length && <div className="p-4"><Empty>Nenhuma automação com estes filtros.</Empty></div>}
    </div>
  </div>;
  return onClose ? <AdminDialog wide title="Gerenciar automações" onClose={onClose} busy={action.busy} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}>{content}</AdminDialog> : content;
}

function AutomationEditor({ data, kind, id, title, onClose, onSaved }: { data: LocalData; kind: string; id: string; title: string; onClose: () => void; onSaved: (id: string) => void }) {
  if (kind !== 'padrao' && kind !== 'modelo') return <CustomEditor key={id || 'nova'} data={data} automation={(data.automations ?? []).find(item => item.id === id)} onSaved={onSaved} onClose={onClose} />;
  return <AdminDialog side title={title} onClose={onClose}>{kind === 'padrao' ? <BuiltinEditor data={data} id={id} /> : <TemplateOnly data={data} id={id as MessageKey} />}</AdminDialog>;
}

export function AutomationSummary({ data, onManage, onEdit }: { data: LocalData; onManage: () => void; onEdit: (key: string) => void }) {
  const action = useLocalAction();
  const items = [...builtinAutomations.map(item => ({ id: item.id, key: `padrao:${item.id}`, name: item.label, channels: item.channels, status: item.obsolete ? 'PAUSADA' : builtinStatus(data, item.id), obsolete: item.obsolete, builtin: true })), ...(data.automations ?? []).filter(item => item.status !== 'ARQUIVADA').map(item => ({ ...item, key: `criada:${item.id}`, obsolete: undefined, builtin: false }))];
  return <details open className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
    <summary className="min-h-11 cursor-pointer font-display text-lg font-bold">Automações <span className="ml-2 font-sans text-sm font-normal text-[var(--muted)]">{items.filter(item => item.status === 'ATIVA').length} ativas de {items.length} regras</span></summary>
    <div className="mt-3 grid gap-3"><ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">{items.slice(0, 2).map(item => <li key={item.key} className="flex flex-wrap items-center gap-3 py-2">
      <button type="button" onClick={() => onEdit(item.key)} className="min-h-11 min-w-0 flex-1 basis-48 text-left text-sm font-bold hover:underline">{item.name}</button>
      <span className="flex flex-wrap gap-1">{item.channels.map(channel => <span key={channel} className={`${chip} ${tones.off}`}>{channelShort(channel)}</span>)}</span>
      <span className={`${chip} ${statusTone(item.status)}`}>{statusLabels[item.status]}</span>
      {canMessage(data, 'automacao-pausar') && !item.obsolete && ['ATIVA', 'PAUSADA'].includes(item.status) && <button type="button" role="switch" aria-checked={item.status === 'ATIVA'} aria-label={`${item.status === 'ATIVA' ? 'Pausar' : 'Ativar'} ${item.name}`} disabled={action.busy} className="inline-flex min-h-11 min-w-11 items-center justify-center" onClick={() => void action.run(() => item.builtin ? setBuiltinStatus(item.id, item.status === 'ATIVA' ? 'PAUSADA' : 'ATIVA') : setAutomationStatus(item.id, item.status === 'ATIVA' ? 'PAUSADA' : 'ATIVA'), 'Automação atualizada.')}><span className={`relative h-7 w-12 rounded-full ${item.status === 'ATIVA' ? 'bg-gaucho-green' : 'bg-[var(--line)]'}`}><span className={`absolute top-1 size-5 rounded-full bg-white ${item.status === 'ATIVA' ? 'right-1' : 'left-1'}`} /></span></button>}
    </li>)}</ul><Feedback {...action} /><button type="button" onClick={onManage} className={`${small} justify-self-start`}>Gerenciar automações</button></div>
  </details>;
}

function Executions({ data, id }: { data: LocalData; id: string }) {
  const list = automationNotices(data, id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 15);
  return <details className="rounded-xl border border-[var(--line)] px-3"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold">Últimas execuções ({automationNotices(data, id).length})</summary>
    {list.length ? <ul className="mb-2 divide-y divide-[var(--line)]">{list.map(notice => <li key={notice.key} className="grid gap-1 py-2 text-sm"><span><b>{personOf(data, notice)}</b> · {localDate(notice.at)}</span><StateChips notice={notice} /></li>)}</ul> : <p className="mb-3 text-sm text-[var(--muted)]">Ainda não houve envios.</p>}
  </details>;
}

function BuiltinEditor({ data, id }: { data: LocalData; id: string }) {
  const builtin = builtinAutomations.find(item => item.id === id)!;
  const action = useLocalAction();
  const state = builtinStatus(data, id);
  const last = lastRun(data, id);
  const next = nextRun(data, id);
  const pause = canMessage(data, 'automacao-pausar') && !builtin.obsolete;
  return <div className="grid gap-4">
    <SettingsCard title="Como funciona" subtitle="O evento e as regras ficam no sistema; o texto abaixo é editável." bodyClassName="grid gap-3"
      actions={<div className="flex flex-wrap items-center gap-2"><span className={`${chip} ${statusTone(builtin.obsolete ? 'PAUSADA' : state)}`}>{builtin.obsolete ? 'Desativada' : statusLabels[state]}</span>
        {pause && <button type="button" className={`${small} min-h-11 ${state === 'ATIVA' ? '' : 'border-gaucho-green text-gaucho-green'}`} disabled={action.busy} onClick={() => void action.run(() => setBuiltinStatus(id, state === 'ATIVA' ? 'PAUSADA' : 'ATIVA'), state === 'ATIVA' ? 'Automação pausada. Os envios agendados ficam esperando (e expiram depois de 48 h).' : 'Automação ativada.')}>
          <FontAwesomeIcon icon={state === 'ATIVA' ? faPause : faPlay} aria-hidden="true" />{state === 'ATIVA' ? 'Pausar' : 'Reativar'}</button>}</div>}>
      <Feedback {...action} />
      {builtin.obsolete && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">{builtin.obsolete}</p>}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-[var(--soft)] p-4 text-sm lg:grid-cols-4">
        {([['Evento', builtin.event], ['Momento', builtin.when], ['Canais', builtin.channels.map(channel => commChannelLabels[channel].split(' (')[0]).join(', ')], ['Execuções', `Última: ${last ? localDate(last) : '—'} · Próxima: ${next ? localDate(next) : '—'}`]] as const).map(([title, value]) => <div key={title} className="min-w-0"><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{title}</dt><dd className="mt-0.5 break-words">{value}</dd></div>)}
        <div className="col-span-full min-w-0 border-t border-[var(--line)] pt-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Condições</dt><dd className="mt-0.5">{builtin.conditions}</dd></div>
      </dl>
      <Executions data={data} id={id} />
    </SettingsCard>
    <MessageTemplatesPanel data={data} keys={builtin.keys} readOnly={!canMessage(data, 'modelos')} />
  </div>;
}

function TemplateOnly({ data, id }: { data: LocalData; id: MessageKey }) {
  return <div className="grid gap-3">
    <p className="rounded-xl bg-[var(--soft)] p-3 text-sm">Mensagem pronta usada pelos botões de WhatsApp e e-mail da equipe (não sai sozinha). Para enviar a um grupo, use <b>Disparos manuais</b>.</p>
    <MessageTemplatesPanel data={data} keys={[id]} readOnly={!canMessage(data, 'modelos')} />
  </div>;
}

const units = { MINUTOS: 'minutos', HORAS: 'horas', DIAS: 'dias' } as const;
function sampleSubject(data: LocalData, subject: CommSubject, groupIds?: number[]) {
  if (subject === 'INSCRICAO') { const enrollment = data.enrollments.find(item => item.status === 'ATIVA' && (!groupIds?.length || groupIds.includes(item.groupId))) ?? data.enrollments[0]; return enrollment ? { enrollmentId: enrollment.id } : null; }
  if (subject === 'PEDIDO') { const order = data.orders.at(-1); return order ? { orderId: order.id } : null; }
  const account = data.accounts.find(item => !item.archived); return account ? { accountId: account.id } : null;
}

function CustomEditor({ data, automation, onSaved, onClose }: { data: LocalData; automation?: Automation; onSaved: (id: string) => void; onClose: () => void }) {
  const [form, setForm] = useState<AutomationInput>(() => automation ? structuredClone({ ...automation }) : blank());
  const [applyPending, setApplyPending] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const action = useLocalAction();
  const set = (patch: Partial<AutomationInput>) => setForm(value => ({ ...value, ...patch }));
  const event = commEvents[form.event ?? ''];
  const subject: CommSubject = event?.subject ?? 'INSCRICAO';
  const archived = automation?.status === 'ARQUIVADA';
  const create = canMessage(data, 'automacao-criar'), pause = canMessage(data, 'automacao-pausar');
  const pending = automation ? automationNotices(data, automation.id).filter(item => item.status === 'AGENDADA').length : 0;
  const changedText = Boolean(automation && (automation.title !== form.title || automation.text !== form.text));
  const sample = sampleSubject(data, subject, form.groupIds);
  const group = data.groups.find(item => item.id === (sample?.enrollmentId ? data.enrollments.find(enrollment => enrollment.id === sample.enrollmentId)?.groupId : -1));
  const lessonNumber = typeof form.lesson === 'number' ? form.lesson : 1;
  const preview = sample ? renderFor(data, { title: form.title ?? '', text: form.text ?? '' }, sample, event?.lesson || event?.anchor === 'AULA' ? { lessonId: group?.lessons[lessonNumber - 1]?.id, lessonNumber } : {}) : null;
  const insert = (name: string) => {
    const area = textRef.current, token = `{${name}}`, current = form.text ?? '';
    if (!area) return set({ text: current + token });
    const start = area.selectionStart, end = area.selectionEnd;
    set({ text: current.slice(0, start) + token + current.slice(end) });
    requestAnimationFrame(() => { area.focus(); area.setSelectionRange(start + token.length, start + token.length); });
  };
  const timing = form.timing ?? { mode: 'IMEDIATO' };
  const setTiming = (patch: Partial<CommTiming>) => set({ timing: { ...timing, ...patch } });
  const save = () => action.run(async () => { const id = await saveAutomation({ ...form, id: automation?.id }, { applyPending }); if (typeof id === 'string') onSaved(id); return id; },
    automation ? (applyPending ? 'Automação salva. Os envios agendados usam o novo texto.' : 'Automação salva. O novo texto vale para os próximos envios.') : 'Automação criada como rascunho. Revise e ative quando estiver pronta.');
  const settings = settingsOf(data);
  return <AdminDialog side title={automation ? `Editar automação: ${automation.name}` : 'Nova automação'} subtitle={automation ? `Versão ${automation.version} · ${statusLabels[automation.status]}` : 'Começa como rascunho: nada é enviado até você ativar.'} onClose={onClose} busy={action.busy}
    footer={<>
      <button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={onClose}>Voltar</button>
      {create && !archived && <button type="button" className={primary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => void save()}><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" />Salvar</button>}
      {automation && pause && !archived && automation.status !== 'ATIVA' && <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => void action.run(() => setAutomationStatus(automation.id, 'ATIVA'), 'Automação ativada. Só eventos a partir de agora geram envios (nada retroativo).')}><FontAwesomeIcon icon={faPlay} aria-hidden="true" />{automation.status === 'PAUSADA' ? 'Reativar' : 'Ativar'}</button>}
      {automation?.status === 'ATIVA' && pause && <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => void action.run(() => setAutomationStatus(automation.id, 'PAUSADA'), 'Automação pausada.')}><FontAwesomeIcon icon={faPause} aria-hidden="true" />Pausar</button>}
      {automation && create && <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => void action.run(async () => { const id = await duplicateAutomation(automation.id); if (typeof id === 'string') onSaved(id); }, 'Cópia criada como rascunho.')}><FontAwesomeIcon icon={faCopy} aria-hidden="true" />Duplicar</button>}
      {automation && create && !archived && <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => { const reason = window.prompt('Motivo do arquivamento (os envios agendados serão cancelados):'); if (reason?.trim()) void action.run(() => setAutomationStatus(automation.id, 'ARQUIVADA', reason), 'Automação arquivada.'); }}><FontAwesomeIcon icon={faBoxArchive} aria-hidden="true" />Arquivar</button>}
      {automation?.preset && create && !archived && <button type="button" className={secondary + ' min-h-11 gap-2'} title="Volta ao texto original do modelo do calendário" onClick={() => { const first = automation.versions?.[0]; if (first) set({ title: first.title, text: first.text }); }}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Restaurar padrão</button>}
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback {...action} /></div>
    </>}><div className="grid gap-4">
    <fieldset className="grid gap-4" disabled={!create || archived}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Nome<input className={inputStyle} maxLength={80} value={form.name ?? ''} onChange={event => set({ name: event.target.value })} /></label>
        <label className={label}>Categoria<select className={select} value={form.category} onChange={event => set({ category: event.target.value as CommCategory, reason: '' })}>{commCategories.map(item => <option key={item} value={item}>{categoryLabels[item]}</option>)}</select></label>
        <label className={label}>Motivo<input className={inputStyle} list="motivos-automacao" maxLength={120} value={form.reason ?? ''} onChange={event => set({ reason: event.target.value })} /><datalist id="motivos-automacao">{reasonsByCategory[form.category as CommCategory]?.map(item => <option key={item} value={item} />)}</datalist></label>
        <label className={label}>Descrição<input className={inputStyle} maxLength={300} value={form.description ?? ''} onChange={event => set({ description: event.target.value })} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Evento<select className={select} value={form.event} onChange={event => { const next = commEvents[event.target.value]; set({ event: event.target.value, conditions: { mode: 'E', items: [] }, timing: { mode: next?.timings[0] ?? 'IMEDIATO', amount: next?.timings[0] === 'IMEDIATO' ? undefined : 1, unit: 'DIAS' }, lesson: next?.lesson || next?.anchor === 'AULA' ? 'QUALQUER' : undefined, documents: next?.subject === 'INSCRICAO' ? form.documents : [] }); }}>
          {commCategories.map(item => { const list = Object.entries(commEvents).filter(([, def]) => def.category === item); return list.length > 0 && <optgroup key={item} label={categoryLabels[item]}>{list.map(([key, def]) => <option key={key} value={key}>{def.label}</option>)}</optgroup>; })}
        </select><span className="text-xs font-normal text-[var(--muted)]">{event?.description}</span></label>
        {(event?.lesson || event?.anchor === 'AULA') && <label className={label}>Aula de referência<select className={select} value={String(form.lesson ?? 'QUALQUER')} onChange={event => set({ lesson: event.target.value === 'QUALQUER' || event.target.value === 'ENTREGA' ? event.target.value : Number(event.target.value) })}>
          <option value="QUALQUER">Qualquer aula</option><option value="ENTREGA">Aula da entrega dos ingressos (da turma)</option>{Array.from({ length: 12 }, (_, index) => <option key={index} value={index + 1}>{index + 1}ª aula</option>)}</select></label>}
      </div>
      {subject === 'INSCRICAO' && <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Turmas (nenhuma marcada = todas)</legend>
        <div className="flex flex-wrap gap-2">{data.groups.filter(item => item.status !== 'ENCERRADO' || form.groupIds?.includes(item.id)).map(item => <label key={item.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm"><input type="checkbox" checked={Boolean(form.groupIds?.includes(item.id))} onChange={event => set({ groupIds: event.target.checked ? [...(form.groupIds ?? []), item.id] : (form.groupIds ?? []).filter(group => group !== item.id) })} />{item.title}</label>)}</div>
      </fieldset>}
      <ConditionsEditor subject={subject} value={form.conditions ?? { mode: 'E', items: [] }} onChange={conditions => set({ conditions })} />
      <ChannelPicker value={form.channels ?? []} onChange={channels => set({ channels })} central={subject !== 'CLIENTE'} />
      <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-3"><legend className="px-1 text-sm font-bold">Momento do envio (horário de Brasília)</legend>
        <div className="grid gap-2 sm:grid-cols-4">
          <select aria-label="Quando" className={select} value={timing.mode} onChange={event => setTiming({ mode: event.target.value as CommTiming['mode'], amount: event.target.value === 'IMEDIATO' ? undefined : timing.amount ?? 1, unit: timing.unit ?? 'DIAS' })}>{(event?.timings ?? ['IMEDIATO']).map(mode => <option key={mode} value={mode}>{mode === 'IMEDIATO' ? (event?.kind === 'AGENDA' ? 'Na data' : 'Imediatamente') : mode === 'DEPOIS' ? 'Depois' : 'Antes'}</option>)}</select>
          {timing.mode !== 'IMEDIATO' && <><input aria-label="Quantidade" type="number" min={0} max={365} inputMode="numeric" className={select} value={timing.amount ?? 0} onChange={event => setTiming({ amount: Number(event.target.value) })} />
            <select aria-label="Unidade" className={select} value={timing.unit ?? 'DIAS'} onChange={event => setTiming({ unit: event.target.value as CommTiming['unit'] })}>{Object.entries(units).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
            {timing.unit === 'DIAS' && <input aria-label="Hora fixa" type="time" className={select} value={timing.hour ?? ''} onChange={event => setTiming({ hour: event.target.value || undefined })} />}</>}
        </div>
        <p className="text-xs text-[var(--muted)]">{timingText(timing, form.event)}. Fora do horário permitido ({settings.hours.start} às {settings.hours.end}) o envio espera a próxima janela.</p>
        {event?.repeat && <label className="flex min-h-11 flex-wrap items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.repeat)} onChange={event => set({ repeat: event.target.checked ? { everyHours: Math.max(24, settings.reminderGapHours), max: 3 } : undefined })} />Repetir enquanto estiver pendente
          {form.repeat && <>a cada <input aria-label="Intervalo em horas" type="number" min={settings.reminderGapHours} max={720} className={`${select} !w-24`} value={form.repeat.everyHours} onChange={event => set({ repeat: { ...form.repeat!, everyHours: Number(event.target.value) } })} /> horas, no máximo <input aria-label="Limite de repetições" type="number" min={1} max={10} className={`${select} !w-20`} value={form.repeat.max} onChange={event => set({ repeat: { ...form.repeat!, max: Number(event.target.value) } })} /> vezes</>}</label>}
      </fieldset>
      <label className={label}>Título<input className={inputStyle} maxLength={120} value={form.title ?? ''} onChange={event => set({ title: event.target.value })} /></label>
      <label className={label}>Mensagem<textarea ref={textRef} className={inputStyle} rows={7} maxLength={4000} value={form.text ?? ''} onChange={event => set({ text: event.target.value })} /></label>
      <VariableChips subject={subject} onPick={insert} />
      {subject === 'INSCRICAO' && <DocumentPicker value={form.documents ?? []} onChange={documents => set({ documents })} />}
      {changedText && pending > 0 && <label className="flex min-h-11 items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><input type="checkbox" className="mt-1" checked={applyPending} onChange={event => setApplyPending(event.target.checked)} />Aplicar o novo texto também aos {pending} envio(s) já agendado(s). Sem marcar, eles saem com a versão anterior e o novo texto vale só para os próximos.</label>}
    </fieldset>
    <div className="grid gap-2 rounded-xl bg-[var(--soft)] p-4" aria-label="Prévia">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Prévia com {sample ? 'uma pessoa real do público' : 'dados de exemplo'}</p>
      {preview ? <div className="max-w-xl rounded-2xl rounded-tl-sm bg-[var(--surface)] p-4 shadow-sm"><p className="font-bold">{preview.title}</p><p className="mt-1 whitespace-pre-line text-sm">{preview.text}</p></div> : <p className="text-sm">Sem pessoas para montar a prévia.</p>}
      {preview && preview.unknown.length > 0 && <p role="alert" className="text-sm font-semibold text-red-800">Variável desconhecida: {preview.unknown.map(name => `{${name}}`).join(', ')}.</p>}
      {preview && preview.missing.length > 0 && <p className="text-sm text-amber-900">Sem valor para esta pessoa: {preview.missing.map(name => `{${name}}`).join(', ')}. Quem não tiver o dado não recebe (o envio fica registrado como não enviado).</p>}
      {(form.conditions?.items.length ?? 0) > 0 && <p className="text-xs text-[var(--muted)]">Condições: {form.conditions!.items.map(conditionText).join(form.conditions!.mode === 'E' ? ' e ' : ' ou ')}.</p>}
      {preview && <TestSend data={data} title={preview.title} text={preview.text} />}
    </div>
    {automation && <Executions data={data} id={automation.id} />}
    {automation?.versions && automation.versions.length > 1 && <details className="rounded-xl border border-[var(--line)] p-3"><summary className="cursor-pointer text-sm font-bold">Versões do texto ({automation.versions.length})</summary>
      <ul className="mt-2 grid gap-2">{[...automation.versions].reverse().map(item => <li key={item.version} className="rounded-lg bg-[var(--soft)] p-3 text-sm"><b>Versão {item.version}</b> · {localDate(item.at)} · {item.by}<p className="mt-1 whitespace-pre-line text-[var(--muted)]">{item.title}{'\n'}{item.text}</p>{create && !archived && <button type="button" className={`${small} mt-2`} onClick={() => set({ title: item.title, text: item.text })}>Usar este texto</button>}</li>)}</ul>
    </details>}
  </div></AdminDialog>;
}
