'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { Feedback, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { builtinOf } from '@/app/_shared/services/local/automations';
import { excludeQueuedMessages, queuedMessage, removableMessage, visibleMessage } from '@/app/_shared/services/local/messageQueue';
import { canMessage, categoryLabels, commChannelLabels, originLabel } from '@/app/_shared/services/local/messaging';
import { commCategories, type LocalData, type Notice } from '@/app/_shared/services/local/types';
import { AdminDialog } from '../AdminDialog';
import { Empty, plain, Search, small } from '../CourseKit';
import { channelStates, personOf, select, sendLabels, StateChips, type SendState } from './CommKit';
import { SendDetail } from './HistoryTab';

export type MessageView = 'all' | 'queue' | 'sent' | 'failed' | 'cancelled';
const views: Record<MessageView, string> = { all: 'Todas', queue: 'Na fila', sent: 'Enviadas', failed: 'Falhas', cancelled: 'Canceladas' };
const periods = { 0: 'Todo o histórico', 7: 'Últimos 7 dias', 30: 'Últimos 30 dias', 90: 'Últimos 90 dias', 365: 'Último ano' };
const originOf = (notice: Notice) => notice.source === 'CAMPANHA' ? 'CAMPANHA' : notice.source === 'AUTOMACAO' || builtinOf(notice.key) ? 'AUTOMACAO' : 'SISTEMA';
const categoryOf = (notice: Notice) => notice.category ?? builtinOf(notice.key)?.category;
const states: SendState[] = ['AGENDADA', 'PENDENTE', 'ENVIANDO', 'ENVIADA', 'ENTREGUE', 'LIDA', 'FALHOU', 'DISPENSADA', 'CANCELADA'];
const matchesView = (notice: Notice, view: MessageView) => view === 'all' || (view === 'queue' ? queuedMessage(notice) : view === 'cancelled' ? notice.status === 'CANCELADA' : notice.status !== 'CANCELADA' && channelStates(notice).some(item => item.channel !== 'CENTRAL' && (view === 'failed' ? item.state === 'FALHOU' : ['ENVIADA', 'ENTREGUE', 'LIDA'].includes(item.state))));
const danger = `${small} !border-gaucho-red/40 !text-gaucho-red hover:!bg-gaucho-red/5`;

export function MessageList({ data, initialView = 'queue', dialogsEnabled = true, whatsappDisconnected = false }: { data: LocalData; initialView?: MessageView; dialogsEnabled?: boolean; whatsappDisconnected?: boolean }) {
  const [view, setView] = useState<MessageView>(initialView), [query, setQuery] = useState(''), [origin, setOrigin] = useState(''), [channel, setChannel] = useState(''), [days, setDays] = useState(30), [category, setCategory] = useState(''), [state, setState] = useState('');
  const [more, setMore] = useState(false), [page, setPage] = useState(0), [picked, setPicked] = useState<string[]>([]);
  const [openedAt] = useState(Date.now);
  const [dialog, setDialog] = useState<{ type: 'detail'; key: string } | { type: 'exclude'; keys: string[] } | null>(null);
  const action = useLocalAction();
  const reset = () => { setPage(0); setPicked([]); };
  const since = openedAt - days * 86_400_000;
  const list = data.notices.filter(notice => visibleMessage(data, notice) && (notice.whatsapp || notice.email || notice.source) && (!days || queuedMessage(notice) || Date.parse(notice.at) >= since));
  const filtered = list.filter(notice => (!origin || originOf(notice) === origin) && (!channel || channelStates(notice).some(item => item.channel === channel)) && (!category || categoryOf(notice) === category) && (!state || channelStates(notice).some(item => item.state === state && (!channel || item.channel === channel))) && (!query || plain(`${personOf(data, notice)} ${notice.title}`).includes(plain(query))));
  const shown = filtered.filter(notice => matchesView(notice, view)).sort((a, b) => view === 'queue' ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at));
  const current = Math.min(page, Math.max(0, Math.ceil(shown.length / 20) - 1));
  const rows = shown.slice(current * 20, current * 20 + 20);
  const canDelete = canMessage(data, 'campanha-cancelar');
  const selectable = canDelete ? rows.filter(removableMessage).map(item => item.key) : [];
  const selected = canDelete ? picked.filter(key => shown.some(item => item.key === key && removableMessage(item))) : [];
  const notice = dialog?.type === 'detail' ? data.notices.find(item => item.key === dialog.key && visibleMessage(data, item)) : undefined;
  const extraFilters = [category, state].filter(Boolean).length;
  return <section aria-label="Mensagens e histórico" className="grid min-w-0 gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
    <header><h2 className="font-display text-xl font-black">Mensagens</h2><p className="mt-1 text-sm text-[var(--muted)]">Acompanhe os próximos envios e consulte o histórico.</p></header>
    <div aria-label="Filtrar mensagens por situação" className="flex flex-wrap gap-2">{(Object.keys(views) as MessageView[]).map(key => <button type="button" key={key} aria-pressed={view === key} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold ${view === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:border-gaucho-green'}`} onClick={() => { setView(key); reset(); }}>{views[key]}<span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${view === key ? 'bg-white/15' : 'bg-[var(--soft)]'}`}>{filtered.filter(item => matchesView(item, key)).length}</span></button>)}</div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
      <div className="grid min-w-0 gap-1.5"><span className="text-xs font-semibold text-[var(--muted)]">Buscar mensagem</span><Search value={query} label="Buscar mensagem" placeholder="Pessoa ou título" onChange={value => { setQuery(value); reset(); }} /></div>
      <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[var(--muted)]">Origem<select className={select} value={origin} onChange={event => { setOrigin(event.target.value); reset(); }}><option value="">Todas as origens</option><option value="AUTOMACAO">Automações</option><option value="CAMPANHA">Disparos manuais</option><option value="SISTEMA">Avisos do sistema</option></select></label>
      <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[var(--muted)]">Canal<select className={select} value={channel} onChange={event => { setChannel(event.target.value); reset(); }}><option value="">Todos os canais</option>{Object.entries(commChannelLabels).map(([key, text]) => <option key={key} value={key}>{text.split(' (')[0]}</option>)}</select></label>
      <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[var(--muted)]">Período do histórico<select className={select} value={days} onChange={event => { setDays(Number(event.target.value)); reset(); }}>{Object.entries(periods).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-2"><button type="button" className={small} aria-expanded={more} aria-controls="message-extra-filters" onClick={() => setMore(!more)}>{more ? 'Recolher filtros' : 'Mais filtros'}{extraFilters ? ` (${extraFilters})` : ''}</button>{(query || origin || channel || state || category) && <button type="button" className={small} onClick={() => { setQuery(''); setOrigin(''); setChannel(''); setState(''); setCategory(''); reset(); }}>Limpar filtros</button>}</div>
    <div id="message-extra-filters" className={`${more ? 'grid' : 'hidden'} gap-3 sm:grid-cols-2`}>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Categoria<select className={select} value={category} onChange={event => { setCategory(event.target.value); reset(); }}><option value="">Todas as categorias</option>{commCategories.map(key => <option key={key} value={key}>{categoryLabels[key]}</option>)}</select></label>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Situação do canal<select className={select} value={state} onChange={event => { setState(event.target.value); reset(); }}><option value="">Todas as situações</option>{states.map(key => <option key={key} value={key}>{sendLabels[key]}</option>)}</select></label>
    </div>
    <Feedback error={action.error} message={action.message} />
    {selected.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--soft)] p-3"><p role="status" className="flex-1 text-sm font-bold">{selected.length} mensagem(ns) selecionada(s)</p><button type="button" className={small} onClick={() => setPicked([])}>Limpar seleção</button><button type="button" className={danger} onClick={() => setDialog({ type: 'exclude', keys: selected })}><FontAwesomeIcon icon={faTrash} aria-hidden="true" />Excluir selecionadas ({selected.length})</button></div>}
    {rows.length ? <div className="overflow-x-auto rounded-xl border border-[var(--line)]"><table className="cg-mobile-table w-full text-left text-sm">
      <thead className="bg-[var(--soft)] text-[11px] uppercase tracking-wider text-[var(--muted)]"><tr>
        {canDelete && <th scope="col" className="p-3"><label className="inline-flex min-h-11 min-w-11 items-center justify-center"><input type="checkbox" aria-label="Selecionar mensagens desta página" disabled={!selectable.length} checked={Boolean(selectable.length) && selectable.every(key => selected.includes(key))} ref={element => { if (element) element.indeterminate = selectable.some(key => selected.includes(key)) && !selectable.every(key => selected.includes(key)); }} onChange={event => setPicked(event.target.checked ? [...new Set([...selected, ...selectable])].slice(0, 100) : selected.filter(key => !selectable.includes(key)))} /></label></th>}
        {['Destinatário', 'Mensagem', 'Origem', 'Data / previsão', 'Canais e situação', 'Ações'].map(text => <th key={text} scope="col" className="p-3">{text}</th>)}
      </tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(item => <tr key={item.key} className={selected.includes(item.key) ? 'bg-gaucho-green/5' : ''}>
        {canDelete && <td data-label="Selecionar" className="p-3"><label className="inline-flex min-h-11 min-w-11 items-center justify-center"><input type="checkbox" aria-label={`Selecionar ${personOf(data, item)}: ${item.title}`} disabled={!removableMessage(item) || (!selected.includes(item.key) && selected.length >= 100)} checked={selected.includes(item.key)} onChange={event => setPicked(event.target.checked ? [...selected, item.key] : selected.filter(key => key !== item.key))} /></label></td>}
        <td data-label="Destinatário" className="p-3 font-semibold">{personOf(data, item)}</td>
        <td data-label="Mensagem" className="p-3"><b>{item.title}</b>{categoryOf(item) && <p className="mt-1 text-xs text-[var(--muted)]">{categoryLabels[categoryOf(item)!]}</p>}</td>
        <td data-label="Origem" className="p-3"><span className="block">{originOf(item) === 'CAMPANHA' ? 'Disparo manual' : originOf(item) === 'AUTOMACAO' ? 'Automação' : 'Sistema'}</span><span className="text-xs text-[var(--muted)]">{originLabel(data, item)}</span></td>
        <td data-label="Data / previsão" className="p-3 tabular-nums">{localDate(item.whatsapp?.sentAt ?? item.email?.sentAt ?? item.at)}</td>
        <td data-label="Canais e situação" className="p-3"><StateChips notice={item} />{whatsappDisconnected && item.status !== 'CANCELADA' && item.whatsapp?.status === 'PENDENTE' && <p className="mt-1 text-xs text-amber-800">Aguardando conexão</p>}</td>
        <td data-label="Ações" className="p-3"><div className="flex flex-wrap gap-2"><button type="button" className={small} onClick={() => setDialog({ type: 'detail', key: item.key })}>Detalhes</button>{canDelete && removableMessage(item) && <button type="button" className={danger} aria-label={`Excluir ${item.title} de ${personOf(data, item)}`} onClick={() => setDialog({ type: 'exclude', keys: [item.key] })}><FontAwesomeIcon icon={faTrash} aria-hidden="true" />Excluir</button>}</div></td>
      </tr>)}</tbody>
    </table></div> : <Empty>{view === 'queue' ? 'Nenhuma mensagem na fila com estes filtros.' : 'Nenhuma mensagem com estes filtros.'}</Empty>}
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]"><p role="status">{shown.length ? current * 20 + 1 : 0}–{Math.min((current + 1) * 20, shown.length)} de {shown.length} mensagens</p><div className="flex items-center gap-2"><button type="button" className={small} disabled={current === 0} onClick={() => setPage(current - 1)}>Anterior</button><span>Página {current + 1}</span><button type="button" className={small} disabled={(current + 1) * 20 >= shown.length} onClick={() => setPage(current + 1)}>Próxima</button></div></div>
    <p className="border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">Excluir da fila cancela o envio e mantém o registro no histórico. O período filtra o histórico; a fila inclui todos os agendamentos.</p>
    {dialogsEnabled && notice && <SendDetail data={data} notice={notice} onClose={() => setDialog(null)} onExclude={canDelete && removableMessage(notice) ? () => setDialog({ type: 'exclude', keys: [notice.key] }) : undefined} />}
    {dialogsEnabled && dialog?.type === 'exclude' && <AdminDialog title={`Excluir ${dialog.keys.length === 1 ? 'mensagem' : `${dialog.keys.length} mensagens`} da fila?`} onClose={() => setDialog(null)} busy={action.busy} footer={<><button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={() => setDialog(null)}>Voltar</button><button type="button" className={`${primary} !bg-gaucho-red min-h-11 gap-2`} disabled={action.busy} onClick={() => void action.run(async () => { const count = await excludeQueuedMessages(dialog.keys); setDialog(null); setPicked([]); return count; }, 'Mensagens excluídas da fila. O histórico foi preservado.')}><FontAwesomeIcon icon={faTrash} aria-hidden="true" />Excluir mensagens</button></>}>
      <p className="text-sm">As mensagens selecionadas não serão enviadas. O registro será mantido no histórico.</p><Feedback {...action} />
    </AdminDialog>}
  </section>;
}
