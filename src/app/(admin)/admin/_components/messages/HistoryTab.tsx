'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { Feedback, localDate, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { builtinOf } from '@/app/_shared/services/local/automations';
import { resendEmail, resendWhatsapp } from '@/app/_shared/services/local/inbox';
import { canMessage, categoryLabels, commChannelLabels, originLabel } from '@/app/_shared/services/local/messaging';
import { commCategories, type CommCategory, type LocalData, type Notice } from '@/app/_shared/services/local/types';
import { AdminDialog } from '../AdminDialog';
import { Empty, plain, Search, small, Stat } from '../CourseKit';
import { channelStates, Info, personOf, select, sendLabels, StateChips, Timeline, type SendState } from './CommKit';

const periods = { 7: 'Últimos 7 dias', 30: 'Últimos 30 dias', 90: 'Últimos 90 dias', 365: 'Último ano' } as const;
const origins = { AUTOMACAO: 'Automações', CAMPANHA: 'Disparos manuais', SISTEMA: 'Avisos do sistema' } as const;
const originOf = (notice: Notice) => notice.source === 'CAMPANHA' ? 'CAMPANHA' : notice.source === 'AUTOMACAO' || builtinOf(notice.key) ? 'AUTOMACAO' : 'SISTEMA';
const categoryOf = (notice: Notice): CommCategory | undefined => notice.category ?? builtinOf(notice.key)?.category;
const states: SendState[] = ['AGENDADA', 'PENDENTE', 'ENVIADA', 'ENTREGUE', 'LIDA', 'FALHOU', 'DISPENSADA', 'CANCELADA'];

// Gestão de mensagens › Histórico de envios: a mesma base de avisos (automações, disparos e sistema), com filtros,
// detalhes e reprocessamento só do que falhou (nada que já foi aceito pelo provedor é reenviado).
export function HistoryTab({ data }: { data: LocalData }) {
  const [days, setDays] = useState<keyof typeof periods>(30), [origin, setOrigin] = useState(''), [channel, setChannel] = useState(''), [state, setState] = useState(''), [category, setCategory] = useState(''), [query, setQuery] = useState('');
  const [limit, setLimit] = useState(100), [open, setOpen] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const since = Date.now() - days * 86_400_000;
  const list = useMemo(() => data.notices.filter(notice => Date.parse(notice.at) >= since && (notice.whatsapp || notice.email || notice.source)).sort((a, b) => b.at.localeCompare(a.at)), [data.notices, since]);
  const shown = list.filter(notice => (!origin || originOf(notice) === origin) && (!category || categoryOf(notice) === category)
    && (!channel || channelStates(notice).some(item => item.channel === channel)) && (!state || channelStates(notice).some(item => item.state === state && (!channel || item.channel === channel)))
    && (!query || plain(`${personOf(data, notice)} ${notice.title}`).includes(plain(query))));
  const count = (pick: (value: SendState) => boolean) => list.filter(notice => channelStates(notice).some(item => item.channel !== 'CENTRAL' && pick(item.state))).length;
  const notice = open ? data.notices.find(item => item.key === open) : undefined;
  const activeFilters = [origin, category, channel, state].filter(Boolean).length;
  return <div className="grid gap-4">
    <div className="cg-comm-metrics grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-6">
      <Stat label="Registros" value={list.length} /><Stat label="Aceitos pelo provedor" value={count(value => ['ENVIADA', 'ENTREGUE', 'LIDA'].includes(value))} tone="ok" /><Stat label="Entregues" value={count(value => value === 'ENTREGUE' || value === 'LIDA')} tone="ok" />
      <Stat label="Lidos" value={count(value => value === 'LIDA')} /><Stat label="Na fila / agendados" value={count(value => ['PENDENTE', 'AGENDADA', 'ENVIANDO'].includes(value))} tone="warn" /><Stat label="Falhas" value={count(value => value === 'FALHOU')} tone="bad" />
    </div>
    <section aria-label="Filtros do histórico" className="grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:grid-cols-2 xl:grid-cols-3">
      <div className="grid gap-1.5 sm:col-span-2 xl:col-span-3"><span className="text-xs font-semibold text-[var(--muted)]">Buscar envio</span><Search value={query} onChange={setQuery} label="Buscar" placeholder="Pessoa ou título" /></div>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Período
      <select aria-label="Período" className={select} value={days} onChange={event => setDays(Number(event.target.value) as keyof typeof periods)}>{Object.entries(periods).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
      </label><button type="button" aria-expanded={filtersOpen} aria-controls="history-extra-filters" className={`${small} min-h-12 sm:hidden`} onClick={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Recolher filtros' : 'Mais filtros'}{activeFilters > 0 ? ` (${activeFilters})` : ''}</button>
      <div id="history-extra-filters" className={`${filtersOpen ? 'grid' : 'hidden'} gap-3 sm:col-span-2 sm:grid sm:grid-cols-2 xl:col-span-3 xl:grid-cols-4`}>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Origem<select aria-label="Origem" className={select} value={origin} onChange={event => setOrigin(event.target.value)}><option value="">Todas as origens</option>{Object.entries(origins).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Categoria<select aria-label="Categoria" className={select} value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas as categorias</option>{commCategories.map(item => <option key={item} value={item}>{categoryLabels[item]}</option>)}</select></label>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Canal<select aria-label="Canal" className={select} value={channel} onChange={event => setChannel(event.target.value)}><option value="">Todos os canais</option>{Object.entries(commChannelLabels).map(([key, text]) => <option key={key} value={key}>{text.split(' (')[0]}</option>)}</select></label>
      <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted)]">Situação<select aria-label="Situação" className={select} value={state} onChange={event => setState(event.target.value)}><option value="">Todas as situações</option>{states.map(item => <option key={item} value={item}>{sendLabels[item]}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 sm:col-span-2 xl:col-span-3"><p role="status" className="text-xs text-[var(--muted)]">{shown.length} de {list.length} registros no período</p>{(origin || category || channel || state || query) && <button type="button" className={small} onClick={() => { setOrigin(''); setCategory(''); setChannel(''); setState(''); setQuery(''); }}>Limpar filtros</button>}</div>
    </section>
    {shown.length ? <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--surface)]"><table className="cg-mobile-table w-full text-left text-sm">
      <thead className="bg-[var(--soft)] text-xs uppercase tracking-wider text-[var(--muted)]"><tr><th className="p-3">Data</th><th className="p-3">Pessoa</th><th className="p-3">Mensagem</th><th className="p-3">Origem</th><th className="p-3">Canais</th><th className="p-3"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{shown.slice(0, limit).map(item => <tr key={item.key}>
        <td data-label="Data" className="p-3 whitespace-nowrap">{localDate(item.whatsapp?.sentAt ?? item.at)}</td>
        <td data-label="Pessoa" className="p-3">{personOf(data, item)}</td>
        <td data-label="Mensagem" className="p-3"><b>{item.title}</b>{categoryOf(item) && <p className="text-xs text-[var(--muted)]">{categoryLabels[categoryOf(item)!]}{item.reason ? ` · ${item.reason}` : ''}</p>}</td>
        <td data-label="Origem" className="p-3">{originLabel(data, item)}</td>
        <td data-label="Canais" className="p-3"><StateChips notice={item} /></td>
        <td data-label="Ações" className="p-3"><button type="button" className={`${small} min-h-12 max-sm:w-full`} onClick={() => setOpen(item.key)}>Detalhes</button></td>
      </tr>)}</tbody>
    </table></div> : <Empty>Nenhum envio com estes filtros.</Empty>}
    {shown.length > limit && <button type="button" className={`${small} justify-self-center`} onClick={() => setLimit(limit + 100)}>Mostrar mais ({shown.length - limit} restantes)</button>}
    {notice && <SendDetail data={data} notice={notice} onClose={() => setOpen(null)} />}
  </div>;
}

export function SendDetail({ data, notice, onClose, onExclude }: { data: LocalData; notice: Notice; onClose: () => void; onExclude?: () => void }) {
  const action = useLocalAction();
  const reprocess = notice.status !== 'CANCELADA' && canMessage(data, 'historico');
  const whatsappRetry = notice.whatsapp && (notice.whatsapp.status === 'FALHOU' || (notice.whatsapp.status === 'DISPENSADA' && !notice.source));
  return <AdminDialog wide title={notice.title} subtitle={`${personOf(data, notice)} · ${originLabel(data, notice)}`} onClose={onClose} busy={action.busy}
    footer={<>
      <button type="button" className={small} disabled={action.busy} onClick={onClose}>Fechar</button>
      {onExclude && <button type="button" className={`${small} !border-gaucho-red/40 !text-gaucho-red`} disabled={action.busy} onClick={onExclude}>Excluir da fila</button>}
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback {...action} /></div>
      {reprocess && whatsappRetry && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => resendWhatsapp(notice.key), 'WhatsApp de volta à fila. Ele é revalidado antes de sair.')}><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />Reprocessar WhatsApp</button>}
      {reprocess && notice.email?.status === 'FALHOU' && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => resendEmail(notice.key), 'E-mail de volta à fila.')}><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />Reprocessar e-mail</button>}
    </>}>
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <Info title="Agendado para">{localDate(notice.at)}</Info>
        <Info title="Categoria e motivo">{categoryOf(notice) ? categoryLabels[categoryOf(notice)!] : '—'}{notice.reason ? ` · ${notice.reason}` : ''}</Info>
        {notice.whatsapp && <Info title="WhatsApp">{sendLabels[notice.whatsapp.status]}{notice.whatsapp.phone ? ` · ${notice.whatsapp.phone.replace(/^(\d{4})\d+(\d{4})$/, '$1•••••$2')}` : ''} · {notice.whatsapp.attempts} tentativa(s)
          <br />Entrega: {notice.whatsapp.deliveredAt ? localDate(notice.whatsapp.deliveredAt) : 'sem confirmação do aparelho'} · Leitura: {notice.whatsapp.readAt ? localDate(notice.whatsapp.readAt) : 'não confirmada'}
          {notice.whatsapp.error && <span className="block text-red-800">{notice.whatsapp.error}</span>}</Info>}
        {notice.email && <Info title="E-mail">{sendLabels[notice.email.status]} · {notice.email.to || '—'} · {notice.email.attempts} tentativa(s)<br />Leitura: indisponível neste canal{notice.email.error && <span className="block text-red-800">{notice.email.error}</span>}</Info>}
        {notice.version && <Info title="Versão do texto">{notice.version}</Info>}
      </div>
      <div className="rounded-xl bg-[var(--soft)] p-4"><p className="font-bold">{notice.title}</p><p className="mt-1 whitespace-pre-line text-sm">{notice.text}</p></div>
      <div className="grid gap-2"><p className="text-sm font-bold">Linha do tempo</p><Timeline notice={notice} /></div>
    </div>
  </AdminDialog>;
}
