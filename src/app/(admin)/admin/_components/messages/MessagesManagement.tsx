'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle, faClockRotateLeft, faGear, faPlus } from '@fortawesome/free-solid-svg-icons';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { commCategories, type CommCategory, type CommSubject, type LocalData } from '@/app/_shared/services/local/types';
import { chip, tones } from '../CourseKit';
import { AutomationsTab, AutomationSummary } from './AutomationsTab';
import { CampaignsTab, type CampaignPrefill } from './CampaignsTab';
import { MessageList, type MessageView } from './MessageList';
import { primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { canMessage } from '@/app/_shared/services/local/messaging';
import { queuedMessage, visibleMessage } from '@/app/_shared/services/local/messageQueue';
import { TechnicalSettings } from './TechnicalSettings';
import { AdminDialog } from '../AdminDialog';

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
  const [dialog, setDialog] = useState<'automations' | 'campaigns' | 'technical' | 'history' | null>(initial.tab === 'disparos' ? 'campaigns' : initial.tab === 'historico' ? 'history' : null);
  const [automationEditor, setAutomationEditor] = useState<string>();
  const [newCampaign, setNewCampaign] = useState(Boolean(initial.prefill));
  const [listView, setListView] = useState<MessageView>(initial.tab === 'historico' ? 'all' : 'queue');
  const [prefill, setPrefill] = useState<CampaignPrefill | null>(initial.prefill ?? null);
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
  const pending = data.notices.filter(item => visibleMessage(data, item) && queuedMessage(item)).length;
  const paused = [data.commSettings?.pauseAutomations && 'automações', data.commSettings?.pauseCampaigns && 'disparos'].filter(Boolean);
  const status = !serverDataMode ? { tone: tones.off, text: 'Demonstração: sem WhatsApp conectado' } : !connection ? { tone: tones.off, text: 'Verificando WhatsApp…' }
    : !connection.configured ? { tone: tones.off, text: 'WhatsApp não configurado' } : connection.state === 'open' ? { tone: tones.ok, text: 'WhatsApp conectado' } : { tone: tones.bad, text: connection.text || 'WhatsApp desconectado' };
  const close = () => { setDialog(null); setPrefill(null); };
  const automations = (editor?: string) => { setAutomationEditor(editor); setDialog('automations'); };
  return <div className="grid min-w-0 gap-4">
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" className={secondary + ' min-h-11 gap-2'} onClick={() => { setNewCampaign(false); setDialog('campaigns'); }}>Gerenciar disparos</button>
      {canMessage(data, 'automacao-criar') && <button type="button" className={secondary + ' min-h-11 gap-2'} onClick={() => automations('nova:')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Nova automação</button>}
      {canMessage(data, 'campanha-criar') && <button type="button" className={primary + ' min-h-11 gap-2'} onClick={() => { setNewCampaign(true); setDialog('campaigns'); }}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Novo disparo</button>}
    </div>
    <section aria-label="Situação da comunicação" className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="min-w-0 flex-1 basis-64"><p className="mb-2 text-xs font-semibold text-[var(--muted)]">Conexão do WhatsApp</p><span role="status" className={chip + ' ' + status.tone + ' !whitespace-normal py-1'} title={connection?.text}><FontAwesomeIcon icon={faCircle} className="size-2 shrink-0" aria-hidden="true" />{status.text}</span>
        {connection?.configured && connection.state !== 'open' && <p className="mt-2 text-xs text-[var(--muted)]">Os envios de WhatsApp aguardam a reconexão.</p>}</div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className={secondary + ' min-h-11 text-xs'} onClick={() => { setListView('queue'); setDialog('history'); }}>{pending} na fila</button>
        <button type="button" className={secondary + ' min-h-11 gap-2 text-xs'} onClick={() => { setListView('all'); setDialog('history'); }}><FontAwesomeIcon icon={faClockRotateLeft} aria-hidden="true" />Histórico de envios</button>
        {paused.length > 0 && <span className={chip + ' ' + tones.warn}>Pausado: {paused.join(' e ')}</span>}
        <button type="button" onClick={() => setDialog('technical')} className={secondary + ' min-h-11 gap-2 text-xs'}><FontAwesomeIcon icon={faGear} aria-hidden="true" />Configurações técnicas</button>
      </div>
    </section>
    <AutomationSummary data={data} onManage={() => automations()} onEdit={automations} />
    {dialog === 'automations' && <AutomationsTab data={data} initialEditor={automationEditor} onClose={close} />}
    {dialog === 'campaigns' && <CampaignsTab data={data} prefill={prefill} initialNew={newCampaign} onPrefillUsed={() => setPrefill(null)} onClose={close} />}
    {dialog === 'history' && <AdminDialog wide title="Histórico de envios" subtitle="Fila, mensagens enviadas, falhas e canceladas." onClose={close}><MessageList key={listView} data={data} initialView={listView} whatsappDisconnected={Boolean(connection?.configured && connection.state !== 'open')} /></AdminDialog>}
    {dialog === 'technical' && <TechnicalSettings data={data} onClose={close} />}
  </div>;
}
