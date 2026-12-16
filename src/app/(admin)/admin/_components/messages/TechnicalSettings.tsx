'use client';

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsRotate, faFloppyDisk, faLink, faQrcode } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { saveCommSettings } from '@/app/_shared/services/local/automations';
import { canMessage, settingsOf } from '@/app/_shared/services/local/messaging';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import type { LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from '../AdminDialog';
import { chip, small, tones } from '../CourseKit';
import { Info, label } from './CommKit';
import { postComunicacao } from './TestSend';

type Diagnosis = {
  whatsapp: { configured: false } | { configured: true; instance: string; automatic: boolean; disabledByEnv: boolean; version: string; webhookTokenConfigured: boolean;
    status: { state: string; reason: string; text: string; latencyMs: number; checkedAt: string; number?: string; profileName?: string } | null;
    lastKnown: { state: string; checkedAt: string } | null;
    webhook: { enabled: boolean; url: string; events: string[]; tokenOk: boolean; expected: string; matches: boolean; missingEvents: string[] } | null };
  email: { configured: boolean; provider: string; sender: string; automatic: boolean; disabledByEnv: boolean };
  instagram: { configured: boolean };
};
const tabs = { whatsapp: 'WhatsApp', email: 'E-mail', instagram: 'Instagram', geral: 'Geral' } as const;
const stateText: Record<string, string> = { open: 'Conectado', connecting: 'Aguardando QR code', close: 'Desconectado', unknown: 'Sem resposta' };

// Gestão de mensagens › Configurações técnicas (engrenagem): diagnóstico real das integrações e as regras gerais.
export function TechnicalSettings({ data, onClose }: { data: LocalData; onClose: () => void }) {
  const [tab, setTab] = useState<keyof typeof tabs>(canMessage(data, 'integracoes') ? 'whatsapp' : 'geral');
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null), [loadError, setLoadError] = useState('');
  const [qr, setQr] = useState<{ qr?: string; pairingCode?: string; state?: string } | null>(null);
  const action = useLocalAction();
  const load = useCallback(async () => {
    if (!serverDataMode) return;
    setLoadError('');
    try {
      const response = await fetch('/api/painel/comunicacao', { credentials: 'include', cache: 'no-store' });
      const payload = await response.json().catch(() => null) as { data?: Diagnosis; message?: string } | null;
      if (!response.ok) throw new Error(payload?.message ?? 'Não foi possível consultar as integrações.');
      setDiagnosis(payload?.data ?? null);
    } catch (caught) { setLoadError(caught instanceof Error ? caught.message : 'Não foi possível consultar as integrações.'); }
  }, []);
  const integrations = canMessage(data, 'integracoes');
  useEffect(() => { if (integrations) void load(); }, [integrations, load]);
  const whatsapp = diagnosis?.whatsapp;
  const testContacts = data.commSettings?.testContacts ?? [];
  return <AdminDialog wide title="Configurações técnicas" subtitle="Integrações e regras gerais da comunicação. Chaves e tokens ficam só no servidor." onClose={onClose} busy={action.busy}>
    <div role="tablist" aria-label="Configurações técnicas" className="mb-4 flex flex-wrap gap-2">{(Object.keys(tabs) as Array<keyof typeof tabs>).map(key => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-11 rounded-lg border px-4 text-sm font-bold ${tab === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)]'}`}>{tabs[key]}</button>)}</div>
    {tab !== 'geral' && !serverDataMode && <p className="rounded-lg bg-[var(--soft)] p-4 text-sm">Esta demonstração roda só no navegador: não há WhatsApp, e-mail ou Instagram conectados. No modo servidor, esta aba mostra o estado real de cada integração.</p>}
    {tab !== 'geral' && serverDataMode && !canMessage(data, 'integracoes') && <p className="rounded-lg bg-[var(--soft)] p-4 text-sm">Seu perfil não tem a permissão “Gerenciar integrações”.</p>}
    {tab !== 'geral' && serverDataMode && canMessage(data, 'integracoes') && <div className="grid gap-3">
      {loadError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{loadError}</p>}
      {!diagnosis && !loadError && <p className="text-sm text-[var(--muted)]">Consultando…</p>}
      {tab === 'whatsapp' && whatsapp && (!whatsapp.configured ? <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">WhatsApp não configurado no servidor (EVOLUTION_API_URL, EVOLUTION_API_KEY e EVOLUTION_INSTANCE). Os avisos ficam para o envio manual pelo botão do WhatsApp.</p> : <>
        <div className="grid gap-2 sm:grid-cols-2">
          <Info title="Situação">{whatsapp.status ? <><span className={`${chip} ${whatsapp.status.state === 'open' ? tones.ok : tones.bad}`}>{stateText[whatsapp.status.state] ?? whatsapp.status.state}</span> <span className="block mt-1">{whatsapp.status.text}</span></> : 'Sem verificação'}</Info>
          <Info title="Instância e número">{whatsapp.instance}{whatsapp.status?.number ? ` · +${whatsapp.status.number}` : ''}{whatsapp.status?.profileName ? ` · ${whatsapp.status.profileName}` : ''}</Info>
          <Info title="Última verificação">{whatsapp.status ? `${localDate(whatsapp.status.checkedAt)} · ${whatsapp.status.latencyMs} ms` : '—'}{whatsapp.version ? ` · Evolution ${whatsapp.version}` : ''}</Info>
          <Info title="Envio automático">{whatsapp.automatic ? 'Ligado' : whatsapp.disabledByEnv ? 'Desligado no servidor (WHATSAPP_ENVIO=false)' : 'Desligado'}</Info>
          <Info title="Webhook">{whatsapp.webhook ? <>{whatsapp.webhook.enabled ? 'Ativo' : 'Inativo'} · {whatsapp.webhook.matches ? 'URL desta plataforma' : `URL diferente (${whatsapp.webhook.url || 'vazia'})`} · {whatsapp.webhook.tokenOk ? 'token correto' : 'token ausente ou diferente'}
            {whatsapp.webhook.missingEvents.length > 0 && <span className="block text-amber-900">Eventos faltando: {whatsapp.webhook.missingEvents.join(', ')}</span>}</> : 'Não foi possível consultar'}{!whatsapp.webhookTokenConfigured && <span className="block text-amber-900">Defina EVOLUTION_WEBHOOK_TOKEN no servidor.</span>}</Info>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => void action.run(load, 'Estado atualizado.')}><FontAwesomeIcon icon={faArrowsRotate} aria-hidden="true" />Verificar agora</button>
          <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy || !whatsapp.webhookTokenConfigured} onClick={() => { if (window.confirm('Configurar o webhook da instância para esta plataforma (mensagens recebidas, confirmações de entrega e conexão)?')) void action.run(async () => { await postComunicacao({ action: 'configurar-webhook' }); await load(); }, 'Webhook configurado.'); }}><FontAwesomeIcon icon={faLink} aria-hidden="true" />Configurar webhook</button>
          <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy} onClick={() => { if (window.confirm('Gerar um QR code para conectar o celular do grupo? Use só se o WhatsApp estiver desconectado.')) void action.run(async () => setQr(await postComunicacao({ action: 'reconectar' })), ''); }}><FontAwesomeIcon icon={faQrcode} aria-hidden="true" />Reconectar</button>
        </div>
        {qr && (qr.qr ? <div className="grid justify-items-start gap-2 rounded-xl bg-[var(--soft)] p-4"><p className="text-sm">No celular do grupo: WhatsApp › Aparelhos conectados › Conectar aparelho, e leia o código. Depois toque em “Verificar agora”.</p><img src={qr.qr} alt="QR code para conectar o WhatsApp" className="size-64 rounded-lg bg-white p-2" />{qr.pairingCode && <p className="text-sm">Código de pareamento: <b>{qr.pairingCode}</b></p>}</div>
          : <p className="rounded-lg bg-green-50 p-3 text-sm text-gaucho-green">A instância já está {stateText[qr.state ?? ''] ?? qr.state}.</p>)}
        <ChannelTest kind="whatsapp" contacts={testContacts.filter(item => !item.includes('@'))} action={action} />
      </>)}
      {tab === 'email' && diagnosis && <>
        <div className="grid gap-2 sm:grid-cols-2">
          <Info title="Situação">{diagnosis.email.configured ? <span className={`${chip} ${tones.ok}`}>Configurado</span> : <span className={`${chip} ${tones.bad}`}>Não configurado</span>}</Info>
          <Info title="Provedor e remetente">{diagnosis.email.provider || '—'}{diagnosis.email.sender ? ` · ${diagnosis.email.sender}` : ''}</Info>
          <Info title="Envio automático">{diagnosis.email.automatic ? 'Ligado' : diagnosis.email.disabledByEnv ? 'Desligado no servidor (EMAIL_ENVIO=false)' : 'Desligado'}</Info>
          <Info title="Leitura">O e-mail não informa leitura; o histórico mostra só o aceite do servidor SMTP.</Info>
        </div>
        {diagnosis.email.configured && <ChannelTest kind="email" contacts={testContacts.filter(item => item.includes('@'))} action={action} />}
      </>}
      {tab === 'instagram' && diagnosis && <Info title="Instagram">{diagnosis.instagram.configured ? 'Conectado (Direct na central de Mensagens, dentro da janela de 24 h).' : 'Não conectado (INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_APP_SECRET e INSTAGRAM_VERIFY_TOKEN).'} Automações e disparos não usam o Instagram.</Info>}
      <Feedback {...action} />
    </div>}
    {tab === 'geral' && <GeneralSettings data={data} />}
  </AdminDialog>;
}

function ChannelTest({ kind, contacts, action }: { kind: 'whatsapp' | 'email'; contacts: string[]; action: ReturnType<typeof useLocalAction> }) {
  const [to, setTo] = useState(contacts[0] ?? '');
  if (!contacts.length) return <p className="text-xs text-[var(--muted)]">Para testar, cadastre um contato de teste ({kind === 'email' ? 'e-mail' : 'WhatsApp'}) na aba Geral.</p>;
  return <div className="flex flex-wrap items-center gap-2"><select aria-label="Contato de teste" className={`${inputStyle} !w-auto`} value={to} onChange={event => setTo(event.target.value)}>{contacts.map(item => <option key={item} value={item}>{item}</option>)}</select>
    <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => postComunicacao({ action: kind === 'email' ? 'testar-email' : 'testar-whatsapp', to }), 'Teste enviado.')}>Enviar teste</button></div>;
}

function GeneralSettings({ data }: { data: LocalData }) {
  const settings = settingsOf(data);
  const [form, setForm] = useState({ start: settings.hours.start, end: settings.hours.end, dailyLimit: settings.dailyLimit, reminderGapHours: settings.reminderGapHours, maxAttempts: settings.maxAttempts, retentionDays: settings.retentionDays,
    testContacts: (data.commSettings?.testContacts ?? []).join('\n'), optOut: (data.commSettings?.optOut ?? []).join('\n') });
  const action = useLocalAction();
  const integrations = canMessage(data, 'integracoes');
  const lines = (value: string) => value.split(/[\n,;]+/).map(item => item.trim()).filter(Boolean);
  const number = (key: keyof typeof form, text: string, min: number, max: number) => <label className={label}>{text}<input type="number" inputMode="numeric" min={min} max={max} className={inputStyle} value={form[key]} onChange={event => setForm(value => ({ ...value, [key]: Number(event.target.value) }))} /></label>;
  return <div className="grid gap-4">
    <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-3"><legend className="px-1 text-sm font-bold">Pausas globais</legend>
      <p className="text-xs text-[var(--muted)]">Pausam só o que é automático. O atendimento humano na central continua normalmente. O que estiver na fila espera (e expira depois de 48 h).</p>
      <Toggle data={data} field="pauseAutomations" text="Pausar todas as automações" permission="automacao-pausar" />
      <Toggle data={data} field="pauseCampaigns" text="Pausar todos os disparos manuais" permission="campanha-cancelar" />
    </fieldset>
    <form className="grid gap-3" onSubmit={event => { event.preventDefault(); void action.run(() => saveCommSettings({ hours: { start: form.start, end: form.end }, dailyLimit: form.dailyLimit, reminderGapHours: form.reminderGapHours, maxAttempts: form.maxAttempts, retentionDays: form.retentionDays, testContacts: lines(form.testContacts), optOut: lines(form.optOut) }), 'Configurações salvas.'); }}>
      <fieldset className="grid gap-3 sm:grid-cols-2" disabled={!integrations}>
        <label className={label}>Horário permitido: início<input type="time" className={inputStyle} value={form.start} onChange={event => setForm(value => ({ ...value, start: event.target.value }))} /></label>
        <label className={label}>Horário permitido: fim<input type="time" className={inputStyle} value={form.end} onChange={event => setForm(value => ({ ...value, end: event.target.value }))} /></label>
        <Info title="Fuso horário">America/Sao_Paulo (Brasília)</Info>
        {number('dailyLimit', 'Limite diário de WhatsApp em disparos', 1, 5000)}
        {number('reminderGapHours', 'Intervalo mínimo entre lembretes (horas)', 1, 168)}
        {number('maxAttempts', 'Tentativas por envio', 1, 5)}
        {number('retentionDays', 'Retenção do histórico (dias)', 30, 3650)}
        <label className={`${label} sm:col-span-2`}>Contatos de teste autorizados (um por linha: WhatsApp com DDD ou e-mail)<textarea className={inputStyle} rows={3} value={form.testContacts} onChange={event => setForm(value => ({ ...value, testContacts: event.target.value }))} /></label>
        <label className={`${label} sm:col-span-2`}>Não enviar para estes WhatsApps (pediram para não receber)<textarea className={inputStyle} rows={3} value={form.optOut} onChange={event => setForm(value => ({ ...value, optOut: event.target.value }))} /></label>
      </fieldset>
      {integrations ? <button className={primary + ' min-h-11 gap-2 justify-self-start'} disabled={action.busy}><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" />Salvar configurações</button> : <p className="text-sm text-[var(--muted)]">Só quem tem “Gerenciar integrações” altera estas regras.</p>}
      <Feedback {...action} />
    </form>
  </div>;
}

function Toggle({ data, field, text, permission }: { data: LocalData; field: 'pauseAutomations' | 'pauseCampaigns'; text: string; permission: 'automacao-pausar' | 'campanha-cancelar' }) {
  const action = useLocalAction();
  const on = Boolean(data.commSettings?.[field]);
  return <div className="grid gap-1"><label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={on} disabled={action.busy || !canMessage(data, permission)} onChange={event => void action.run(() => saveCommSettings({ [field]: event.target.checked }), event.target.checked ? 'Pausado.' : 'Retomado.')} />{text}{on && <span className={`${chip} ${tones.warn}`}>Pausado</span>}</label><Feedback {...action} /></div>;
}
