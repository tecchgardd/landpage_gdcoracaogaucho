'use client';

import { useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faCopy, faPause, faPaperPlane, faPlay, faPlus, faXmark } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { archiveCampaign, campaignRecipients, campaignStats, campaignStatusLabels, cancelCampaign, confirmCampaign, duplicateCampaign, pauseCampaign, removeCampaignRecipients, resumeCampaign, saveCampaign, type CampaignInput } from '@/app/_shared/services/local/campaigns';
import { canMessage, categoryLabels, commChannelLabels, conditionText, reasonsByCategory, settingsOf, subjectLabels } from '@/app/_shared/services/local/messaging';
import { messageCatalog, templateOf, type MessageKey } from '@/app/_shared/services/local/messages';
import { commCategories, type Campaign, type CampaignAudience, type CommCategory, type CommSubject, type LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from '../AdminDialog';
import { chip, plain, Search, small, Stat, tones } from '../CourseKit';
import { ChannelPicker, ConditionsEditor, DocumentPicker, label, personOf, select, StateChips, VariableChips } from './CommKit';
import { TestSend } from './TestSend';

export type CampaignPrefill = { subject?: CommSubject; category?: CommCategory; groupIds?: number[]; ids?: string[]; lesson?: number; reason?: string; name?: string };
const steps = ['Público', 'Mensagem', 'Revisão'];
const statusTone = (status: Campaign['status']) => status === 'CONCLUIDA' ? tones.ok : status === 'CONCLUIDA_FALHAS' || status === 'CANCELADA' ? tones.bad : status === 'PAUSADA' ? tones.warn : status === 'ARQUIVADA' || status === 'RASCUNHO' ? tones.off : tones.warn;
const running = (status: Campaign['status']) => ['AGENDADA', 'AGUARDANDO', 'EM_ANDAMENTO'].includes(status);
const brasilia = (value?: string) => value ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)).replace(' ', 'T') : '';

// Gestão de mensagens › Disparos manuais: lista com andamento e o formulário contextual em etapas.
export function CampaignsTab({ data, prefill, onPrefillUsed, initialNew = false, onClose }: { data: LocalData; prefill?: CampaignPrefill | null; onPrefillUsed?: () => void; initialNew?: boolean; onClose?: () => void }) {
  const [query, setQuery] = useState(''), [status, setStatus] = useState('');
  const [editing, setEditing] = useState<{ campaign?: Campaign; prefill?: CampaignPrefill } | null>(prefill ? { prefill } : initialNew ? {} : null);
  const [detail, setDetail] = useState<string | null>(null);
  const list = (data.campaigns ?? []).filter(item => (!query || plain(item.name).includes(plain(query))) && (status ? item.status === status : item.status !== 'ARQUIVADA')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const create = canMessage(data, 'campanha-criar');
  const close = () => { setEditing(null); onPrefillUsed?.(); };
  if (editing) return <CampaignForm data={data} campaign={editing.campaign} prefill={editing.prefill} onClose={close} />;
  if (detail) return <CampaignDetail data={data} id={detail} onClose={() => setDetail(null)} />;
  const content = <div className="grid gap-4">
    <div className="grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:flex sm:flex-wrap sm:items-end">
      <div className="grid min-w-0 gap-1.5 sm:flex-1 sm:basis-64"><span className="text-xs font-semibold text-[var(--muted)]">Buscar disparo</span><Search value={query} onChange={setQuery} label="Buscar disparo" placeholder="Nome do disparo" /></div>
      <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[var(--muted)]">Situação
      <select aria-label="Situação" className={`${select} !w-auto`} value={status} onChange={event => setStatus(event.target.value)}><option value="">Em uso (sem arquivados)</option>{Object.entries(campaignStatusLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
      </label>
      {create && <button type="button" className={primary + ' min-h-11 gap-2'} onClick={() => setEditing({})}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Novo disparo</button>}
    </div>
    {list.length ? <ul className="grid gap-3">{list.map(campaign => { const stats = campaignStats(data, campaign.id); return <li key={campaign.id} className="grid gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0"><p className="font-bold">{campaign.name}</p><p className="text-sm text-[var(--muted)]">{categoryLabels[campaign.category]} · {campaign.reason} · {subjectLabels[campaign.audience.subject]} · {campaign.channels.map(item => commChannelLabels[item].split(' (')[0]).join(', ')}</p>
          <p className="text-xs text-[var(--muted)]">Criado por {campaign.createdBy} em {localDate(campaign.createdAt)}{campaign.scheduleAt ? ` · agendado para ${localDate(campaign.scheduleAt)}` : ''}</p></div>
        <span className={`${chip} ${statusTone(campaign.status)}`}>{campaignStatusLabels[campaign.status]}</span>
      </div>
      {stats.total > 0 && <div className="grid gap-1"><div className="h-2 overflow-hidden rounded-full bg-[var(--soft)]" role="progressbar" aria-valuenow={stats.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Andamento"><div className="h-full bg-gaucho-green" style={{ width: `${stats.percent}%` }} /></div>
        <p className="text-xs text-[var(--muted)]">{stats.processed} de {stats.total} processados · {stats.enviada} enviados · {stats.entregue} entregues · {stats.lida} lidos · {stats.falha} falhas · {stats.cancelada + stats.inelegivel} não enviados</p></div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={small} onClick={() => setDetail(campaign.id)}>Detalhes</button>
        {['RASCUNHO', 'PAUSADA', 'AGENDADA'].includes(campaign.status) && create && <button type="button" className={small} onClick={() => setEditing({ campaign })}>{campaign.status === 'RASCUNHO' ? 'Continuar' : 'Editar'}</button>}
        <CampaignActions data={data} campaign={campaign} onDuplicated={() => undefined} />
      </div>
    </li>; })}</ul> : <section className="grid justify-items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-5 py-14 text-center"><span className="grid size-14 place-items-center rounded-full bg-[var(--soft)] text-xl text-[var(--accent)]"><FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" /></span><div className="max-w-md"><h2 className="font-display text-xl font-bold">{query || status ? 'Nenhum disparo encontrado' : 'Prepare seu primeiro disparo'}</h2><p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{query || status ? 'Ajuste a busca ou a situação para encontrar outros disparos.' : 'Escolha quem vai receber, escreva a mensagem e revise tudo antes de confirmar o envio.'}</p></div>{create && !query && !status && <button type="button" className={`${primary} min-h-11 gap-2`} onClick={() => setEditing({})}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Novo disparo</button>}</section>}
  </div>;
  return onClose ? <AdminDialog wide title="Disparos manuais" subtitle="Rascunhos, agendamentos e andamento dos disparos." onClose={onClose} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}>{content}</AdminDialog> : content;
}

function CampaignActions({ data, campaign }: { data: LocalData; campaign: Campaign; onDuplicated: () => void }) {
  const action = useLocalAction();
  const approve = canMessage(data, 'campanha-aprovar'), cancel = canMessage(data, 'campanha-cancelar'), create = canMessage(data, 'campanha-criar');
  return <>
    {running(campaign.status) && approve && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => pauseCampaign(campaign.id), 'Disparo pausado. Nada mais sai até retomar.')}><FontAwesomeIcon icon={faPause} aria-hidden="true" />Pausar</button>}
    {campaign.status === 'PAUSADA' && approve && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => resumeCampaign(campaign.id), 'Disparo retomado. Cada envio é revalidado antes de sair.')}><FontAwesomeIcon icon={faPlay} aria-hidden="true" />Retomar</button>}
    {!['CANCELADA', 'CONCLUIDA', 'CONCLUIDA_FALHAS', 'ARQUIVADA', 'RASCUNHO'].includes(campaign.status) && cancel && <button type="button" className={small} disabled={action.busy} onClick={() => { const reason = window.prompt('Motivo do cancelamento (o que ainda não saiu não será enviado):'); if (reason?.trim()) void action.run(() => cancelCampaign(campaign.id, reason), 'Disparo cancelado.'); }}><FontAwesomeIcon icon={faXmark} aria-hidden="true" />Cancelar</button>}
    {create && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => duplicateCampaign(campaign.id), 'Cópia criada como rascunho.')}><FontAwesomeIcon icon={faCopy} aria-hidden="true" />Duplicar</button>}
    {['RASCUNHO', 'CANCELADA', 'CONCLUIDA', 'CONCLUIDA_FALHAS'].includes(campaign.status) && cancel && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => archiveCampaign(campaign.id), 'Disparo arquivado.')}><FontAwesomeIcon icon={faBoxArchive} aria-hidden="true" />Arquivar</button>}
    {(action.error || action.message) && <div className="basis-full"><Feedback {...action} /></div>}
  </>;
}

function CampaignDetail({ data, id, onClose }: { data: LocalData; id: string; onClose: () => void }) {
  const campaign = data.campaigns?.find(item => item.id === id);
  const [picked, setPicked] = useState<string[]>([]);
  const action = useLocalAction();
  if (!campaign) return null;
  const stats = campaignStats(data, id);
  const notices = data.notices.filter(item => item.campaignId === id).sort((a, b) => a.at.localeCompare(b.at));
  const pending = notices.filter(item => item.status === 'AGENDADA');
  return <AdminDialog wide title={campaign.name} subtitle={`${campaignStatusLabels[campaign.status]} · ${campaign.reason}`} onClose={onClose} busy={action.busy}
    footer={campaign.status === 'PAUSADA' && canMessage(data, 'campanha-aprovar') ? <><Feedback {...action} /><button type="button" className={secondary + ' min-h-11'} disabled={!picked.length || action.busy} onClick={() => void action.run(() => removeCampaignRecipients(id, picked), 'Pessoas retiradas do disparo.').then(() => setPicked([]))}>Retirar {picked.length || ''} selecionado(s)</button></> : undefined}>
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Total" value={stats.total} /><Stat label="Enviados" value={stats.enviada} tone="ok" /><Stat label="Entregues" value={stats.entregue} tone="ok" /><Stat label="Falhas" value={stats.falha} tone={stats.falha ? 'bad' : undefined} /></div>
      <p className="text-xs text-[var(--muted)]">“Enviado” é a aceitação pelo provedor. Entregue e lido dependem da confirmação do aparelho (o e-mail e a Minha Conta não informam leitura).</p>
      {campaign.audience.conditions.items.length > 0 && <p className="text-sm">Condições: {campaign.audience.conditions.items.map(conditionText).join(campaign.audience.conditions.mode === 'E' ? ' e ' : ' ou ')}</p>}
      {campaign.status === 'PAUSADA' && pending.length > 0 && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Pausado: marque quem não deve mais receber e retire do disparo. Ninguém novo é incluído sem uma nova aprovação.</p>}
      <ul className="divide-y divide-[var(--line)]">{notices.map(notice => { const recipient = notice.key.split(':').slice(2).join(':'); return <li key={notice.key} className="flex flex-wrap items-start gap-3 py-2 text-sm">
        {campaign.status === 'PAUSADA' && notice.status === 'AGENDADA' && <input type="checkbox" aria-label={`Retirar ${personOf(data, notice)}`} className="mt-1" checked={picked.includes(recipient)} onChange={event => setPicked(value => event.target.checked ? [...value, recipient] : value.filter(item => item !== recipient))} />}
        <div className="min-w-0 flex-1"><b>{personOf(data, notice)}</b><StateChips notice={notice} />{notice.whatsapp?.error && <p className="text-xs text-red-800">{notice.whatsapp.error}</p>}</div>
      </li>; })}</ul>
      {campaign.log?.length ? <details><summary className="cursor-pointer text-sm font-bold">Registro do disparo</summary><ul className="mt-2 grid gap-1 text-sm">{campaign.log.map((item, index) => <li key={index}>{localDate(item.at)} · {item.by} · {item.action}{item.note ? ` · ${item.note}` : ''}</li>)}</ul></details> : null}
    </div>
  </AdminDialog>;
}

const emptyAudience = (prefill?: CampaignPrefill): CampaignAudience => ({ subject: prefill?.subject ?? 'INSCRICAO', groupIds: prefill?.ids?.length ? [] : prefill?.groupIds?.length ? prefill.groupIds : 'TODAS', lessonNumber: prefill?.lesson, conditions: { mode: 'E', items: prefill?.subject === 'INSCRICAO' || !prefill?.subject ? [{ field: 'situacao', op: 'eq', value: 'ATIVA' }] : [] }, include: prefill?.ids ?? [], exclude: [] });

function CampaignForm({ data, campaign, prefill, onClose }: { data: LocalData; campaign?: Campaign; prefill?: CampaignPrefill; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [savedId, setSavedId] = useState(campaign?.id);
  const [form, setForm] = useState<CampaignInput>(() => campaign ? structuredClone(campaign) : { name: prefill?.name ?? '', category: prefill?.category ?? 'COMUNICADOS', reason: prefill?.reason ?? '', description: '', audience: emptyAudience(prefill), channels: ['WHATSAPP'], title: '', text: '', documents: [], revalidate: true });
  const [later, setLater] = useState(Boolean(campaign?.scheduleAt));
  const [agree, setAgree] = useState(false), [open, setOpen] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const action = useLocalAction();
  const set = (patch: Partial<CampaignInput>) => { setForm(value => ({ ...value, ...patch })); setAgree(false); };
  const audience = form.audience!;
  const setAudience = (patch: Partial<CampaignAudience>) => set({ audience: { ...audience, ...patch } });
  const started = Boolean(campaign && campaign.status !== 'RASCUNHO');
  const recipients = useMemo(() => campaignRecipients(data, { audience, channels: form.channels ?? [], title: form.title ?? '', text: form.text ?? '' }), [data, audience, form.channels, form.title, form.text]);
  const eligible = recipients.filter(item => item.eligible);
  const counts = { removidos: recipients.filter(item => item.reason === 'Removido pela equipe').length, invalidos: recipients.filter(item => !item.eligible && !item.duplicate && item.reason !== 'Removido pela equipe').length, duplicados: recipients.filter(item => item.duplicate).length };
  const insert = (name: string) => {
    const area = textRef.current, token = `{${name}}`, current = form.text ?? '';
    if (!area) return set({ text: current + token });
    const start = area.selectionStart, end = area.selectionEnd;
    set({ text: current.slice(0, start) + token + current.slice(end) });
  };
  const settings = settingsOf(data);
  const scheduleAt = later && form.scheduleAt ? form.scheduleAt : undefined;
  const persist = async () => { const id = String(await saveCampaign({ ...form, id: savedId, scheduleAt })); setSavedId(id); return id; };
  const confirm = () => action.run(async () => { const id = await persist(); await confirmCampaign(id, { expected: eligible.length, scheduleAt }); onClose(); }, '');
  const toggleExclude = (id: string, remove: boolean) => setAudience({ exclude: remove ? [...(audience.exclude ?? []), id] : (audience.exclude ?? []).filter(item => item !== id) });
  const ready = [Boolean(form.name?.trim() && form.reason?.trim()) && recipients.length > 0, Boolean(form.title?.trim() && form.text?.trim() && form.channels?.length) && (!later || Boolean(form.scheduleAt)), true];
  return <AdminDialog wide title={campaign ? `Disparo: ${campaign.name}` : 'Novo disparo'} subtitle={steps[step]} onClose={onClose} busy={action.busy}
    footer={<>
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback {...action} /></div>
      {step > 0 && <button type="button" className={secondary + ' min-h-11'} onClick={() => setStep(step - 1)}>Voltar</button>}
      {!started && <button type="button" className={secondary + ' min-h-11'} disabled={action.busy || !form.name?.trim()} onClick={() => void action.run(persist, 'Rascunho salvo.')}>Salvar rascunho</button>}
      {started && <button type="button" className={primary + ' min-h-11'} disabled={action.busy} onClick={() => void action.run(persist, 'Disparo atualizado. Os envios pendentes usam o novo texto quando retomar.')}>Salvar alterações</button>}
      {step < steps.length - 1 ? <button type="button" className={primary + ' min-h-11'} disabled={!ready[step] || action.busy} onClick={() => setStep(step + 1)}>{step === 1 ? 'Revisar envio' : 'Continuar'}</button>
        : !started && canMessage(data, 'campanha-aprovar') && <button type="button" className={primary + ' min-h-11 gap-2'} disabled={!agree || !eligible.length || action.busy} onClick={() => void confirm()}><FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />{later ? 'Agendar' : 'Enviar'} para {eligible.length}</button>}
    </>}>
    <ol className="mb-4 flex flex-wrap gap-2" aria-label="Etapas">{steps.map((title, index) => <li key={title}><button type="button" aria-current={index === step ? 'step' : undefined} disabled={index > step && !ready.slice(0, index).every(Boolean)} onClick={() => setStep(index)} className={`min-h-11 rounded-full border px-3 text-xs font-bold ${index === step ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)]'}`}>{index + 1}. {title}</button></li>)}</ol>
    {started && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Disparo já confirmado: o público não muda (ninguém novo entra sem nova aprovação). Ajuste o texto e retome; cada envio é revalidado antes de sair.</p>}
    {step === 0 && <div className="grid gap-3 sm:grid-cols-2">
      <label className={label}>Categoria (assunto)<select className={select} value={form.category} onChange={event => set({ category: event.target.value as CommCategory, reason: '' })}>{commCategories.map(item => <option key={item} value={item}>{categoryLabels[item]}</option>)}</select></label>
      <label className={label}>Motivo<input className={inputStyle} list="motivos-disparo" maxLength={120} value={form.reason ?? ''} onChange={event => set({ reason: event.target.value })} /><datalist id="motivos-disparo">{reasonsByCategory[form.category as CommCategory]?.map(item => <option key={item} value={item} />)}</datalist></label>
      <label className={label}>Nome do disparo<input className={inputStyle} maxLength={80} value={form.name ?? ''} onChange={event => set({ name: event.target.value })} /></label>
      <label className={label}>Descrição (opcional)<input className={inputStyle} maxLength={300} value={form.description ?? ''} onChange={event => set({ description: event.target.value })} /></label>
    </div>}
    {step === 0 && <fieldset className="mt-4 grid gap-3" disabled={started}>
      <label className={label}>Quem recebe<select className={select} value={audience.subject} onChange={event => { const subject = event.target.value as CommSubject; setAudience({ subject, groupIds: 'TODAS', conditions: { mode: 'E', items: [] }, include: [], exclude: [] }); if (subject !== 'INSCRICAO') set({ audience: { ...audience, subject, groupIds: 'TODAS', conditions: { mode: 'E', items: [] }, include: [], exclude: [] }, documents: [], channels: (form.channels ?? []).filter(item => item !== 'CENTRAL') }); }}>{Object.entries(subjectLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
      {(audience.include?.length ?? 0) > 0 && <p className="rounded-lg bg-[var(--soft)] p-3 text-sm">{audience.include!.length} pessoa(s) selecionada(s) na tela de origem. <button type="button" className="font-bold underline" onClick={() => setAudience({ include: [], groupIds: 'TODAS' })}>Usar filtros em vez da seleção</button></p>}
      {audience.subject === 'INSCRICAO' && !(audience.include?.length) && <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Turmas</legend>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={audience.groupIds === 'TODAS'} onChange={event => setAudience({ groupIds: event.target.checked ? 'TODAS' : [] })} />Todas as turmas que eu acompanho</label>
        {audience.groupIds !== 'TODAS' && <div className="flex flex-wrap gap-2">{data.groups.map(group => <label key={group.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm"><input type="checkbox" checked={(audience.groupIds as number[]).includes(group.id)} onChange={event => setAudience({ groupIds: event.target.checked ? [...(audience.groupIds as number[]), group.id] : (audience.groupIds as number[]).filter(item => item !== group.id) })} />{group.title}</label>)}</div>}
      </fieldset>}
      {audience.subject === 'INSCRICAO' && <label className={label}>Aula de referência (para presença e variáveis da aula)<select className={select} value={audience.lessonNumber ?? ''} onChange={event => setAudience({ lessonNumber: event.target.value ? Number(event.target.value) : undefined })}><option value="">Nenhuma</option>{Array.from({ length: 12 }, (_, index) => <option key={index} value={index + 1}>{index + 1}ª aula</option>)}</select></label>}
      <ConditionsEditor subject={audience.subject} value={audience.conditions} onChange={conditions => setAudience({ conditions })} />
      <p className="text-sm"><b>{recipients.length}</b> pessoa(s) no público agora.</p>
    </fieldset>}
    {step === 1 && <div className="grid gap-3">
      {!started && <label className={label}>Partir de um modelo (opcional)<select className={select} value={form.templateKey ?? ''} onChange={event => { const key = event.target.value as MessageKey; if (!key) return set({ templateKey: undefined }); const template = templateOf(data, key); set({ templateKey: key, title: template.title, text: template.text }); }}><option value="">Texto livre</option>{(Object.keys(messageCatalog) as MessageKey[]).filter(key => key !== 'cota-disponivel').map(key => <option key={key} value={key}>{messageCatalog[key].label}</option>)}</select></label>}
      <label className={label}>Título<input className={inputStyle} maxLength={120} value={form.title ?? ''} onChange={event => set({ title: event.target.value })} /></label>
      <label className={label}>Mensagem<textarea ref={textRef} className={inputStyle} rows={8} maxLength={4000} value={form.text ?? ''} onChange={event => set({ text: event.target.value })} /></label>
      <VariableChips subject={audience.subject} onPick={insert} />
      {audience.subject === 'INSCRICAO' && <DocumentPicker value={form.documents ?? []} onChange={documents => set({ documents })} />}
    </div>}
    {step === 1 && <div className="mt-4 grid gap-3">
      <ChannelPicker value={form.channels ?? []} onChange={channels => set({ channels })} central={audience.subject === 'INSCRICAO'} />
      <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Quando</legend>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="radio" checked={!later} onChange={() => setLater(false)} />Assim que confirmar (respeitando o horário permitido: {settings.hours.start} às {settings.hours.end})</label>
        <label className="flex min-h-11 flex-wrap items-center gap-2 text-sm"><input type="radio" checked={later} onChange={() => setLater(true)} />Agendar para
          <input aria-label="Data e hora (Brasília)" type="datetime-local" className={`${select} !w-auto`} value={brasilia(form.scheduleAt)} onChange={event => set({ scheduleAt: event.target.value ? new Date(`${event.target.value}:00-03:00`).toISOString() : undefined })} /></label>
      </fieldset>
      <label className="flex min-h-11 items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={form.revalidate !== false} disabled /><span>Revalidar cada pessoa na hora do envio (sempre ligado: quem deixou de cumprir as condições não recebe).</span></label>
      <p className="text-xs text-[var(--muted)]">Limite diário de disparos: {settings.dailyLimit} mensagens de WhatsApp. O que passar fica para o dia seguinte.</p>
    </div>}
    {step === 2 && <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Vão receber" value={eligible.length} tone="ok" /><Stat label="Removidos" value={counts.removidos} /><Stat label="Sem contato ou dado" value={counts.invalidos} tone={counts.invalidos ? 'warn' : undefined} /><Stat label="Duplicados" value={counts.duplicados} /></div>
      <ul className="max-h-[45vh] divide-y divide-[var(--line)] overflow-y-auto rounded-xl border border-[var(--line)]">{recipients.map(item => <li key={item.id} className="grid gap-1 p-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          {!started && <input type="checkbox" aria-label={`Incluir ${item.name}`} checked={item.reason !== 'Removido pela equipe'} onChange={event => toggleExclude(item.id, !event.target.checked)} />}
          <b className="min-w-0 flex-1">{item.name || 'Sem nome'}</b>{item.group && <span className="text-xs text-[var(--muted)]">{item.group}</span>}
          {item.eligible ? <span className={`${chip} ${tones.ok}`}>{item.channels.map(channel => commChannelLabels[channel].split(' (')[0]).join(', ')}</span> : <span className={`${chip} ${tones.warn}`}>{item.reason}</span>}
          {item.eligible && <button type="button" className="text-xs font-bold underline" onClick={() => setOpen(open === item.id ? null : item.id)}>{open === item.id ? 'Ocultar' : 'Ver mensagem'}</button>}
        </div>
        {open === item.id && <div className="rounded-lg bg-[var(--soft)] p-3"><p className="font-bold">{item.title}</p><p className="whitespace-pre-line">{item.text}</p></div>}
      </li>)}</ul>
      {eligible[0] && <TestSend data={data} title={eligible[0].title} text={eligible[0].text} />}
      {!started && <label className="flex min-h-11 items-start gap-2 rounded-lg bg-[var(--soft)] p-3 text-sm font-semibold"><input type="checkbox" className="mt-1" checked={agree} onChange={event => setAgree(event.target.checked)} />Revisei a prévia e confirmo o {later ? 'agendamento' : 'envio'} para {eligible.length} pessoa(s).</label>}
      {!canMessage(data, 'campanha-aprovar') && !started && <p className="text-sm text-amber-900">Seu perfil cria disparos, mas a confirmação é de quem tem a permissão “Aprovar disparos”. Salve o rascunho.</p>}
    </div>}
  </AdminDialog>;
}
