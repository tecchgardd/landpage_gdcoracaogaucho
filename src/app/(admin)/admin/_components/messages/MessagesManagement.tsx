'use client';

import { useEffect, useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faCircle, faClockRotateLeft, faGear, faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { commCategories, type CommCategory, type CommSubject, type LocalData } from '@/app/_shared/services/local/types';
import { chip, tones } from '../CourseKit';
import { AutomationsTab } from './AutomationsTab';
import { CampaignsTab, type CampaignPrefill } from './CampaignsTab';
import { HistoryTab } from './HistoryTab';
import { TechnicalSettings } from './TechnicalSettings';

const tabs = { automaticas: 'Mensagens automáticas', disparos: 'Disparos manuais', historico: 'Histórico de envios' } as const;
const tabIcons = { automaticas: faBolt, disparos: faPaperPlane, historico: faClockRotateLeft };
const tabHints = { automaticas: 'Configure as regras e os textos enviados a cada etapa.', disparos: 'Prepare mensagens para um público e acompanhe os disparos.', historico: 'Consulte os envios, as confirmações de entrega e as falhas.' };
type Tab = keyof typeof tabs;
type Connection = { configured: boolean; state: string; text: string } | null;

// Endereço do formulário de disparo a partir de outra tela (RN15): abre esta mesma tela com o contexto preenchido.
export function campaignHref(input: { subject?: CommSubject; category?: CommCategory; groupIds?: number[]; ids?: string[]; lesson?: number; reason?: string }) {
  const params = new URLSearchParams({ aba: 'disparos', novo: '1' });
  if (input.subject) params.set('assunto', input.subject);
  if (input.category) params.set('categoria', input.category);
  if (input.groupIds?.length) params.set('turmas', input.groupIds.join(','));
  if (input.ids?.length) params.set('ids', input.ids.slice(0, 300).join(','));
  if (input.lesson) params.set('aula', String(input.lesson));
  if (input.reason) params.set('motivo', input.reason);
  return `/admin/configuracoes/mensagens?${params}`;
}
function readPrefill(): { tab?: Tab; prefill?: CampaignPrefill } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('aba') as Tab | null;
  if (!params.get('novo')) return { tab: tab && tab in tabs ? tab : undefined };
  const subject = params.get('assunto') as CommSubject | null, category = params.get('categoria') as CommCategory | null;
  return { tab: 'disparos', prefill: {
    subject: subject && ['INSCRICAO', 'CLIENTE', 'PEDIDO'].includes(subject) ? subject : undefined,
    category: category && (commCategories as readonly string[]).includes(category) ? category : undefined,
    groupIds: (params.get('turmas') ?? '').split(',').map(Number).filter(Number.isInteger).filter(Boolean),
    ids: (params.get('ids') ?? '').split(',').filter(item => /^[icp]:[\w-]{1,80}$/.test(item)),
    lesson: Number(params.get('aula')) || undefined, reason: params.get('motivo') ?? undefined
  } };
}

// Configurações › Gestão de mensagens: automações, disparos e histórico numa só tela (o atendimento segue em Mensagens).
export function MessagesManagement({ data }: { data: LocalData }) {
  const tabId = useId();
  const [initial] = useState(readPrefill);
  const [tab, setTab] = useState<Tab>(initial.tab ?? 'automaticas');
  const [prefill, setPrefill] = useState<CampaignPrefill | null>(initial.prefill ?? null);
  const [gear, setGear] = useState(false);
  const [connection, setConnection] = useState<Connection>(null);
  useEffect(() => { if (initial.prefill) window.history.replaceState(null, '', window.location.pathname + '?aba=disparos'); }, [initial.prefill]);
  useEffect(() => {
    if (!serverDataMode) return;
    let alive = true;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const response = await fetch('/api/painel/mensagens', { credentials: 'include', cache: 'no-store' });
        const payload = await response.json().catch(() => null) as { data?: { whatsappConfigured: boolean; whatsappStatus: { state: string; text: string } | null } } | null;
        if (alive && payload?.data) setConnection({ configured: payload.data.whatsappConfigured, state: payload.data.whatsappStatus?.state ?? 'unknown', text: payload.data.whatsappStatus?.text ?? '' });
      } catch { if (alive) setConnection({ configured: true, state: 'unknown', text: 'Não foi possível consultar o WhatsApp.' }); }
    };
    void check();
    const timer = window.setInterval(() => void check(), 60_000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);
  const now = Date.now(), week = now - 7 * 86_400_000;
  const pending = data.notices.filter(item => item.status !== 'CANCELADA' && Date.parse(item.at) <= now && now - Date.parse(item.at) < 48 * 3_600_000
    && (item.whatsapp?.status === 'PENDENTE' || item.whatsapp?.status === 'ENVIANDO' || item.email?.status === 'PENDENTE' || item.email?.status === 'AGENDADA' || (item.source && item.status === 'AGENDADA'))).length;
  const failed = data.notices.filter(item => Date.parse(item.at) >= week && (item.whatsapp?.status === 'FALHOU' || item.email?.status === 'FALHOU')).length;
  const paused = [data.commSettings?.pauseAutomations && 'automações', data.commSettings?.pauseCampaigns && 'disparos'].filter(Boolean);
  const status = !serverDataMode ? { tone: tones.off, text: 'Demonstração: sem WhatsApp conectado' } : !connection ? { tone: tones.off, text: 'Verificando WhatsApp…' }
    : !connection.configured ? { tone: tones.off, text: 'WhatsApp não configurado' } : connection.state === 'open' ? { tone: tones.ok, text: 'WhatsApp conectado' } : { tone: tones.bad, text: connection.text || 'WhatsApp desconectado' };
  return <div className="grid gap-4">
    <section aria-label="Situação da comunicação" className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="min-w-0 flex-1 basis-64"><p className="mb-2 text-xs font-semibold text-[var(--muted)]">Conexão do WhatsApp</p><span role="status" className={`${chip} ${status.tone} !whitespace-normal py-1`} title={connection?.text}><FontAwesomeIcon icon={faCircle} className="size-2 shrink-0" aria-hidden="true" />{status.text}</span></div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className={`${chip} ${pending ? tones.warn : tones.off}`}>{pending} na fila</span>
        <button type="button" className={`min-h-11 rounded-lg border px-3 text-xs font-bold ${failed ? tones.bad : tones.off}`} onClick={() => setTab('historico')}>{failed} falha(s) em 7 dias</button>
        {paused.length > 0 && <span className={`${chip} ${tones.warn}`}>Pausado: {paused.join(' e ')}</span>}
        <button type="button" onClick={() => setGear(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--line)] px-3 text-xs font-bold hover:border-gaucho-green"><FontAwesomeIcon icon={faGear} aria-hidden="true" />Configurações técnicas</button>
      </div>
    </section>
    <div role="tablist" aria-label="Gestão de mensagens" className="grid grid-cols-3 gap-1 border-b border-[var(--line)] sm:flex" onKeyDown={event => {
      const keys = Object.keys(tabs) as Tab[], current = keys.indexOf(tab);
      const next = event.key === 'ArrowRight' ? keys[(current + 1) % keys.length] : event.key === 'ArrowLeft' ? keys[(current + keys.length - 1) % keys.length] : event.key === 'Home' ? keys[0] : event.key === 'End' ? keys.at(-1) : undefined;
      if (next) { event.preventDefault(); setTab(next); document.getElementById(`${tabId}-${next}`)?.focus(); }
    }}>{(Object.keys(tabs) as Tab[]).map(key => <button key={key} id={`${tabId}-${key}`} aria-controls={`${tabId}-panel`} tabIndex={tab === key ? 0 : -1} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`inline-flex min-h-16 flex-col items-center justify-center gap-1 border-b-2 px-2 py-3 text-xs font-bold sm:min-h-12 sm:flex-row sm:gap-2 sm:px-4 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green ${tab === key ? 'border-gaucho-green text-[var(--accent)]' : 'border-transparent text-[var(--muted)] hover:bg-[var(--soft)]'}`}><FontAwesomeIcon icon={tabIcons[key]} aria-hidden="true" />{tabs[key]}</button>)}</div>
    <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${tab}`} className="grid min-w-0 gap-4">
      <p className="text-sm text-[var(--muted)]">{tabHints[tab]}</p>
      {tab === 'automaticas' && <AutomationsTab data={data} />}
      {tab === 'disparos' && <CampaignsTab data={data} prefill={prefill} onPrefillUsed={() => setPrefill(null)} />}
      {tab === 'historico' && <HistoryTab data={data} />}
    </div>
    {gear && <TechnicalSettings data={data} onClose={() => setGear(false)} />}
  </div>;
}
