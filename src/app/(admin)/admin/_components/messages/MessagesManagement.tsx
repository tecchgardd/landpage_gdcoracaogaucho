'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle, faGear } from '@fortawesome/free-solid-svg-icons';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { commCategories, type CommCategory, type CommSubject, type LocalData } from '@/app/_shared/services/local/types';
import { chip, tones } from '../CourseKit';
import { AutomationsTab } from './AutomationsTab';
import { CampaignsTab, type CampaignPrefill } from './CampaignsTab';
import { HistoryTab } from './HistoryTab';
import { TechnicalSettings } from './TechnicalSettings';

const tabs = { automaticas: 'Mensagens automáticas', disparos: 'Disparos manuais', historico: 'Histórico de envios' } as const;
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
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><h1 className="font-display text-2xl font-black">Gestão de mensagens</h1><p className="text-sm text-[var(--muted)]">Mensagens automáticas, disparos manuais e o histórico de tudo o que foi enviado. As conversas ficam em Mensagens.</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`${chip} ${status.tone}`} title={connection?.text}><FontAwesomeIcon icon={faCircle} className="size-2" aria-hidden="true" />{status.text}</span>
        <span className={`${chip} ${pending ? tones.warn : tones.off}`}>{pending} na fila</span>
        <button type="button" className={`${chip} ${failed ? tones.bad : tones.off}`} onClick={() => setTab('historico')}>{failed} falha(s) em 7 dias</button>
        {paused.length > 0 && <span className={`${chip} ${tones.warn}`}>Pausado: {paused.join(' e ')}</span>}
        <button type="button" aria-label="Configurações técnicas" title="Configurações técnicas" onClick={() => setGear(true)} className="flex size-11 items-center justify-center rounded-full border border-[var(--line)] hover:border-gaucho-green"><FontAwesomeIcon icon={faGear} aria-hidden="true" /></button>
      </div>
    </header>
    <div role="tablist" aria-label="Gestão de mensagens" className="flex flex-wrap gap-2 border-b border-[var(--line)] pb-2">{(Object.keys(tabs) as Tab[]).map(key => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-11 rounded-lg px-4 text-sm font-bold ${tab === key ? 'bg-gaucho-green text-white' : 'hover:bg-[var(--soft)]'}`}>{tabs[key]}</button>)}</div>
    <div role="tabpanel">
      {tab === 'automaticas' && <AutomationsTab data={data} />}
      {tab === 'disparos' && <CampaignsTab data={data} prefill={prefill} onPrefillUsed={() => setPrefill(null)} />}
      {tab === 'historico' && <HistoryTab data={data} />}
    </div>
    {gear && <TechnicalSettings data={data} onClose={() => setGear(false)} />}
  </div>;
}
