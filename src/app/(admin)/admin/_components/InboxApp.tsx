'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { whatsappNumber } from '@/app/_shared/services/local/welcome';
import { faInstagram, faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faAddressBook, faArrowLeft, faArrowRightArrowLeft, faBolt, faCheck, faCircleCheck, faComments, faGlobe, faMagnifyingGlass, faMoon, faNoteSticky, faPaperPlane, faPlus, faRobot, faRotateLeft, faRotateRight, faSun, faUser, faUserCheck, faXmark, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { Feedback, localDate, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { assumeConversation, channelLabels, closeConversation, instagramWindowOpen, markRead, openInbox, queueLabels, reopenConversation, resendEmail, resendWhatsapp, saveContact, sendMessage, simulateIncoming, startConversation, transferConversation } from '@/app/_shared/services/local/inbox';
import { situationLabels, situationOf } from '@/app/_shared/services/local/adminPeople';
import { profileOf, processNotices } from '@/app/_shared/services/local/workflow';
import { canAccessAdminSection } from '@/app/_shared/services/local/adminSections';
import type { InboxChannel, InboxContact, InboxConversation, InboxQueue, LocalData } from '@/app/_shared/services/local/types';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { localChanged } from '@/app/_shared/services/local/storage';
import { AdminLogin } from './AdminLogin';
import { AcademicSummary, AgentTransfer, AttachBar, ContactLink, MessageMeta, MessageTick } from './messages/InboxExtras';

type View = 'conversas' | 'contatos' | 'automaticas';
type Tab = 'fila' | 'meus' | 'todos' | 'encerrados';
const themeKey = 'cg-admin-tema';
const channels: Record<InboxChannel, { icon: IconDefinition; color: string; label: string }> = {
  WHATSAPP: { icon: faWhatsapp, color: '#1fae55', label: channelLabels.WHATSAPP },
  INSTAGRAM: { icon: faInstagram, color: '#d62976', label: channelLabels.INSTAGRAM },
  SITE: { icon: faGlobe, color: '#005b25', label: channelLabels.SITE }
};
const queues = Object.keys(queueLabels) as InboxQueue[];
const activeChannels = (Object.keys(channels) as InboxChannel[]).filter(key => !serverDataMode || key !== 'SITE');
type Connections = { whatsapp: boolean; whatsappConfigured?: boolean; instagram: boolean; whatsappStatus?: { state: string; text: string } | null } | null;
async function replyByChannel(conversationId: string, text: string) {
  const response = await fetch('/api/painel/mensagens', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ conversationId, text }) });
  const payload = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw new LocalError(payload.message || 'Não foi possível enviar a mensagem.', response.status);
  window.dispatchEvent(new Event(localChanged));
  return true;
}
function useConnections() {
  const [state, setState] = useState<Connections>(null);
  useEffect(() => {
    if (!serverDataMode) return;
    // Estado real da instância, conferido de novo a cada minuto (nunca presumido).
    const check = () => fetch('/api/painel/mensagens', { credentials: 'same-origin', cache: 'no-store' }).then(response => response.ok ? response.json() : null).then((payload: { data?: Connections } | null) => setState(payload?.data ?? { whatsapp: false, instagram: false })).catch(() => setState({ whatsapp: false, instagram: false }));
    void check();
    // Mensagens novas chegam pelos webhooks: a central recarrega os dados a cada 8 segundos.
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') window.dispatchEvent(new CustomEvent(localChanged, { detail: 'leitura' })); }, 8_000);
    const status = window.setInterval(() => { if (document.visibilityState === 'visible') void check(); }, 60_000);
    return () => { window.clearInterval(timer); window.clearInterval(status); };
  }, []);
  return state;
}
const initials = (name: string) => name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
const digits = (value?: string) => (value ?? '').replace(/\D/g, '');
const clock = (value: string) => new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dayName = (value: string) => { const date = new Date(value); const today = new Date(); const diff = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 864e5); return diff === 0 ? 'Hoje' : diff === 1 ? 'Ontem' : date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }); };
const ago = (value: string) => { const minutes = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 60_000)); return minutes < 1 ? 'agora' : minutes < 60 ? `${minutes} min` : minutes < 1440 ? `${Math.floor(minutes / 60)} h` : `${Math.floor(minutes / 1440)} d`; };
const lastOf = (conversation: InboxConversation) => conversation.messages.filter(item => item.from !== 'NOTA').at(-1) ?? conversation.messages.at(-1);
const waitingSince = (conversation: InboxConversation) => conversation.messages.filter(item => item.from === 'CONTATO').at(-1)?.at ?? conversation.startedAt;

export function InboxApp() {
  const { data, error } = useLocalData();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => { if (localStorage.getItem(themeKey) === 'dark') setTheme('dark'); }, []);
  const toggleTheme = () => setTheme(value => { const next = value === 'dark' ? 'light' : 'dark'; localStorage.setItem(themeKey, next); return next; });
  const allowed = Boolean(data && !data.staff?.mustChangePassword && canAccessAdminSection(profileOf(data), 'automacoes'));
  useEffect(() => { if (data?.staff && allowed && !data.inbox) void openInbox(); }, [data?.staff, allowed, data?.inbox]);
  const waiting = data?.inbox?.conversations.filter(item => item.status === 'FILA').length ?? 0;
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ''}Atendimento | Coração Gaúcho`; }, [waiting]);

  if (error) return <div className="mx-auto max-w-xl p-8"><Feedback error={error} /></div>;
  if (!data) return <p className="p-8">Carregando atendimento…</p>;
  if (!data.staff) return <AdminLogin />;
  return <div className="cg-adm cg-inbox flex h-dvh overflow-hidden bg-[var(--adm-bg)] text-[var(--ink)]" data-theme={theme}>
    {allowed ? data.inbox ? <Inbox data={data} theme={theme} onTheme={toggleTheme} /> : <p className="m-auto text-sm text-[var(--muted)]">Preparando as conversas…</p>
      : <div className="m-auto max-w-md p-6 text-center"><Feedback error="Seu perfil não tem acesso ao atendimento." /><Link href={appHref('/admin')} className="mt-4 inline-block font-bold text-[var(--accent)]">Voltar ao painel</Link></div>}
  </div>;
}

function Inbox({ data, theme, onTheme }: { data: LocalData; theme: string; onTheme: () => void }) {
  const inbox = data.inbox!;
  const connections = useConnections();
  const me = data.staff?.name ?? 'Equipe CG';
  const [view, setView] = useState<View>('conversas');
  const [tab, setTab] = useState<Tab>('fila');
  const [channel, setChannel] = useState<InboxChannel | ''>('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string>('');
  const [details, setDetails] = useState(false);
  useEffect(() => setDetails(window.matchMedia('(min-width: 1280px)').matches), []);
  const contactOf = (conversation: InboxConversation) => inbox.contacts.find(item => item.id === conversation.contactId);
  const groups: Record<Tab, InboxConversation[]> = {
    fila: inbox.conversations.filter(item => item.status === 'FILA'),
    meus: inbox.conversations.filter(item => item.status === 'ATENDIMENTO' && item.assignee === me),
    todos: inbox.conversations.filter(item => item.status !== 'ENCERRADA'),
    encerrados: inbox.conversations.filter(item => item.status === 'ENCERRADA')
  };
  const term = query.trim().toLowerCase();
  const list = groups[tab].filter(item => (!channel || item.channel === channel) && (!term || [contactOf(item)?.name, contactOf(item)?.phone, contactOf(item)?.instagram, item.protocol, lastOf(item)?.text].join(' ').toLowerCase().includes(term)))
    .sort((a, b) => tab === 'fila' ? Date.parse(waitingSince(a)) - Date.parse(waitingSince(b)) : Date.parse(lastOf(b)?.at ?? b.startedAt) - Date.parse(lastOf(a)?.at ?? a.startedAt));
  const current = inbox.conversations.find(item => item.id === selected);
  const open = (id: string) => { setSelected(id); setView('conversas'); const target = inbox.conversations.find(item => item.id === id); if (target?.unread) void markRead(id); };
  const tabs: Array<[Tab, string]> = [['fila', 'Fila'], ['meus', 'Meus'], ['todos', 'Abertos'], ['encerrados', 'Encerrados']];
  const rail: Array<[View, IconDefinition, string, number]> = [['conversas', faComments, 'Conversas', groups.fila.length], ['contatos', faAddressBook, 'Contatos', 0], ['automaticas', faRobot, 'Mensagens automáticas', data.notices.filter(item => item.status === 'AGENDADA').length]];

  return <>
    <nav aria-label="Atendimento" className="cg-inbox-nav flex w-16 shrink-0 flex-col items-center gap-2 bg-gaucho-night py-4 text-white">
      <Link href={appHref('/admin')} title="Voltar ao painel" aria-label="Voltar ao painel" className="mb-3 flex size-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"><FontAwesomeIcon icon={faArrowLeft} /></Link>
      {rail.map(([key, icon, label, badge]) => <button key={key} type="button" onClick={() => setView(key)} title={label} aria-label={label} aria-current={view === key ? 'page' : undefined} className={`relative flex size-11 items-center justify-center rounded-xl transition ${view === key ? 'bg-[image:var(--grad)] shadow-lg' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}><FontAwesomeIcon icon={icon} className="text-lg" /><span className="sr-only">{label}</span><span aria-hidden="true" className="cg-inbox-nav-label hidden">{key === 'automaticas' ? 'Avisos' : label}</span>{badge > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-gaucho-red px-1 text-center text-[10px] font-black leading-5">{badge}</span>}</button>)}
      <div className="cg-inbox-nav-account mt-auto grid gap-2">
        <button type="button" onClick={onTheme} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'} aria-label="Trocar tema" className="flex size-10 items-center justify-center rounded-xl text-white/70 hover:bg-white/10"><FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} /></button>
        <span title={me} className="flex size-10 items-center justify-center rounded-full bg-gaucho-gold font-display text-sm font-black text-gaucho-ink">{initials(me)}</span>
      </div>
    </nav>

    {view === 'contatos' ? <Contacts data={data} onOpen={open} /> : view === 'automaticas' ? <Automations data={data} automatic={Boolean(connections?.whatsappConfigured)} /> : <>
      <aside className={`${current ? "hidden md:flex" : "flex"} cg-inbox-list min-h-0 min-w-0 w-full shrink flex-col border-r border-[var(--line)] bg-[var(--surface)] md:w-[22rem] md:shrink-0`}>
        <div className="border-b border-[var(--line)] p-4">
          <div className="flex items-center justify-between"><h1 className="font-display text-xl font-black">Atendimentos</h1>{serverDataMode ? <span className="flex items-center gap-2">{(['whatsapp', 'instagram'] as const).map(key => { const on = connections?.[key]; const channel = channels[key === 'whatsapp' ? 'WHATSAPP' : 'INSTAGRAM']; return <span key={key} title={`${channel.label} ${connections === null ? 'verificando…' : on ? 'conectado' : 'desconectado'}`} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${on ? 'text-gaucho-green ring-gaucho-green/30' : 'text-[var(--muted)] ring-[var(--line)]'}`}><FontAwesomeIcon icon={channel.icon} style={on ? { color: channel.color } : undefined} /><i className={`size-1.5 rounded-full ${on ? 'bg-[#1fae55]' : 'bg-[var(--muted)]'}`} /><span className="sr-only">{on ? 'conectado' : 'desconectado'}</span></span>; })}</span>
            : <span className="flex items-center gap-1.5 text-xs font-bold text-gaucho-green"><i className="size-2 rounded-full bg-[#1fae55]" />Online</span>}</div>
          {serverDataMode && connections && (!connections.instagram || !connections.whatsapp) && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{[!connections.whatsapp && (connections.whatsappConfigured ? `WhatsApp desconectado: ${connections.whatsappStatus?.text || 'leia o QR code na Evolution.'}` : 'WhatsApp não conectado à plataforma.'), !connections.instagram && 'Instagram desconectado.'].filter(Boolean).join(' ')}</p>}
          <div role="tablist" aria-label="Situação" className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-[var(--soft)] p-1">{tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`rounded-lg px-1 py-1.5 text-xs font-bold transition ${tab === key ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}>{label}{key !== 'encerrados' && <span className={`ml-1 tabular-nums ${key === 'fila' && groups.fila.length ? 'text-gaucho-red' : ''}`}>{groups[key].length}</span>}</button>)}</div>
          <label className="relative mt-3 block"><span className="sr-only">Buscar conversa</span><FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)]" /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Nome, telefone ou protocolo" className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2 pl-8 pr-3 text-sm outline-none focus:border-gaucho-green" /></label>
          <div className="mt-2 flex gap-1.5">{([['', 'Todos'], ...activeChannels.map(key => [key, channels[key].label])] as Array<[InboxChannel | '', string]>).map(([key, label]) => <button key={key} type="button" aria-pressed={channel === key} onClick={() => setChannel(key)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${channel === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>{key && <FontAwesomeIcon icon={channels[key].icon} />}{label}</button>)}</div>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">{list.length ? list.map(conversation => { const contact = contactOf(conversation); const last = lastOf(conversation); const late = conversation.status === 'FILA' && Date.now() - Date.parse(waitingSince(conversation)) > 15 * 60_000; return <li key={conversation.id}><button type="button" onClick={() => open(conversation.id)} aria-current={selected === conversation.id} className={`flex w-full gap-3 border-b border-[var(--line)] px-4 py-3 text-left transition ${selected === conversation.id ? 'bg-gaucho-green/10' : 'hover:bg-[var(--soft)]'}`}>
          <Avatar name={contact?.name ?? '?'} channel={conversation.channel} />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2"><b className="truncate text-sm">{contact?.name ?? 'Contato'}</b><span className={`shrink-0 text-[11px] tabular-nums ${late ? 'font-bold text-gaucho-red' : 'text-[var(--muted)]'}`}>{conversation.status === 'FILA' ? `espera ${ago(waitingSince(conversation))}` : ago(last?.at ?? conversation.startedAt)}</span></span>
            <span className="mt-0.5 flex items-center gap-2"><span className={`min-w-0 flex-1 truncate text-xs ${conversation.unread ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}`}>{last?.from === 'EQUIPE' ? 'Você: ' : ''}{last?.text ?? 'Sem mensagens'}</span>{conversation.unread > 0 && <span className="min-w-5 rounded-full bg-[#1fae55] px-1.5 text-center text-[10px] font-black leading-5 text-white">{conversation.unread}</span>}</span>
            <span className="mt-1.5 flex flex-wrap gap-1"><Chip>{queueLabels[conversation.queue]}</Chip>{conversation.assignee && conversation.status !== 'FILA' && <Chip><FontAwesomeIcon icon={faUser} className="mr-1 text-[9px]" />{conversation.assignee}</Chip>}</span>
          </span>
        </button></li>; }) : <li className="p-8 text-center text-sm text-[var(--muted)]">{tab === 'fila' ? <><FontAwesomeIcon icon={faCircleCheck} className="mb-2 block w-full text-2xl text-gaucho-green" />Ninguém esperando na fila.</> : 'Nenhuma conversa aqui.'}</li>}</ul>
      </aside>
      {current ? <Chat key={current.id} data={data} whatsappApi={Boolean(connections?.whatsappConfigured)} conversation={current} contact={contactOf(current)} details={details} onDetails={() => setDetails(value => !value)} onBack={() => setSelected('')} />
        : <section className="hidden flex-1 flex-col items-center justify-center gap-3 text-center text-[var(--muted)] md:flex"><span className="flex size-20 items-center justify-center rounded-3xl bg-[image:var(--grad)] text-3xl text-white shadow-[var(--shadow)]"><FontAwesomeIcon icon={faComments} /></span><b className="font-display text-xl text-[var(--ink)]">Escolha uma conversa</b><p className="max-w-xs text-sm">{serverDataMode ? 'As mensagens do WhatsApp e do Instagram do grupo chegam aqui, separadas por fila.' : 'WhatsApp, Instagram e chat do site chegam aqui, separados por fila.'} Comece pela aba Fila: quem espera há mais tempo aparece primeiro.</p></section>}
    </>}
  </>;
}

function Avatar({ name, channel, size = 'size-11' }: { name: string; channel?: InboxChannel; size?: string }) {
  return <span className={`relative flex ${size} shrink-0 items-center justify-center rounded-full bg-[image:var(--grad)] font-display text-sm font-black text-white`}>{initials(name)}{channel && <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full text-[10px] text-white ring-2 ring-[var(--surface)]" style={{ background: channels[channel].color }} title={channels[channel].label}><FontAwesomeIcon icon={channels[channel].icon} /></span>}</span>;
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-md bg-[var(--soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-2)] ring-1 ring-[var(--line)]">{children}</span>;
}

function Chat({ data, whatsappApi, conversation, contact, details, onDetails, onBack }: { data: LocalData; whatsappApi: boolean; conversation: InboxConversation; contact?: InboxContact; details: boolean; onDetails: () => void; onBack: () => void }) {
  const action = useLocalAction();
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState(false);
  const [replies, setReplies] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const company = mergeCompany(data.company);
  const first = contact?.name.split(/\s+/)[0] ?? '';
  const templates = useMemo(() => [
    ['Saudação', `Olá, ${first}! Aqui é da equipe do ${company.name}. Como posso te ajudar? 💚❤️💛`],
    ['Próximas turmas', 'As próximas turmas e a inscrição ficam em coracaogaucho.com.br/loja, na categoria Turmas presenciais. Não precisa ter par!'],
    ['Ingressos', 'O ingresso fica em Minha Conta › Ingressos, com o QR code para a portaria. É só mostrar no celular na entrada.'],
    ['Chave Pix', company.pixKey ? `Nossa chave Pix é ${company.pixKey}. Depois me manda o comprovante por aqui, por favor.` : 'Já te envio a chave Pix. Depois me manda o comprovante por aqui, por favor.'],
    ['Encerramento', 'Obrigado pelo contato! Qualquer dúvida, é só chamar. Até o baile! 🤠']
  ], [first, company.name, company.pixKey]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [conversation.messages.length]);
  const closed = conversation.status === 'ENCERRADA';
  const expired = conversation.channel === 'INSTAGRAM' && !closed && !instagramWindowOpen(conversation);
  const manual = serverDataMode && conversation.channel === 'WHATSAPP' && !whatsappApi;
  const phone = whatsappNumber(contact?.phone);
  const blocked = (closed || expired || manual) && !note;
  const send = async () => { const value = draft; if (!value.trim() || blocked) return; setDraft(''); const ok = await action.run(() => serverDataMode && !note ? replyByChannel(conversation.id, value) : sendMessage(conversation.id, value, note).then(() => true)); if (!ok) setDraft(value); };
  let lastDay = '';
  return <div className="cg-inbox-chat flex min-h-0 min-w-0 flex-1">
    <section className="flex min-w-0 flex-1 flex-col bg-[var(--adm-bg)]">
      <header className="flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Voltar para a lista" className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)] md:hidden"><FontAwesomeIcon icon={faArrowLeft} /></button>
        <Avatar name={contact?.name ?? '?'} channel={conversation.channel} size="size-10" />
        <button type="button" onClick={onDetails} className="min-w-0 flex-1 text-left"><b className="block truncate">{contact?.name ?? 'Contato'}</b><span className="block truncate text-xs text-[var(--muted)]">{channels[conversation.channel].label} · protocolo {conversation.protocol} · {closed ? 'encerrado' : conversation.status === 'FILA' ? 'na fila' : `com ${conversation.assignee}`}</span></button>
        <label className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]"><FontAwesomeIcon icon={faArrowRightArrowLeft} /><span className="sr-only">Fila</span><select value={conversation.queue} disabled={action.busy} onChange={event => void action.run(() => transferConversation(conversation.id, event.target.value as InboxQueue))} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 text-xs font-bold text-[var(--ink)]">{queues.map(item => <option key={item} value={item}>{queueLabels[item]}</option>)}</select></label>
        <AgentTransfer data={data} conversation={conversation} />
        {conversation.status === 'FILA' && <button type="button" disabled={action.busy} onClick={() => void action.run(() => assumeConversation(conversation.id))} className="inline-flex items-center gap-2 rounded-lg bg-gaucho-green px-3 py-2 text-sm font-bold text-white hover:bg-gaucho-green/90"><FontAwesomeIcon icon={faUserCheck} />Assumir</button>}
        {closed ? <button type="button" disabled={action.busy} onClick={() => void action.run(() => reopenConversation(conversation.id))} className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-bold hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faRotateLeft} />Reabrir</button>
          : <button type="button" disabled={action.busy} onClick={() => void action.run(() => closeConversation(conversation.id))} className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-bold hover:border-gaucho-red/40 hover:text-gaucho-red"><FontAwesomeIcon icon={faCheck} />Encerrar</button>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8" style={{ backgroundImage: 'radial-gradient(var(--line) 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
        <ol className="mx-auto grid max-w-3xl gap-2">{conversation.messages.map(message => { const day = dayName(message.at); const showDay = day !== lastDay; lastDay = day; return <li key={message.id} className="grid gap-2">
          {showDay && <span className="mx-auto my-2 rounded-full bg-[var(--surface)] px-3 py-1 text-[11px] font-bold text-[var(--muted)] shadow-[var(--shadow-sm)]">{day}</span>}
          {message.from === 'SISTEMA' ? <p className="mx-auto max-w-md rounded-lg bg-[var(--soft)] px-3 py-1.5 text-center text-xs text-[var(--muted)] ring-1 ring-[var(--line)]">{message.text} · {clock(message.at)}</p>
            : message.from === 'NOTA' ? <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm border border-dashed border-gaucho-gold bg-gaucho-gold/15 px-4 py-2.5 text-sm"><span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-2)]"><FontAwesomeIcon icon={faNoteSticky} />Nota interna · {message.author}</span><p className="whitespace-pre-wrap">{message.text}</p><span className="mt-1 block text-right text-[10px] text-[var(--muted)]">{clock(message.at)}</span></div>
            : <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-[var(--shadow-sm)] ${message.from === 'EQUIPE' ? 'ml-auto rounded-tr-sm bg-[#d9f4dd] text-gaucho-ink' : 'mr-auto rounded-tl-sm bg-[var(--surface)]'}`}>{message.from === 'EQUIPE' && <span className="mb-0.5 block text-[11px] font-bold text-gaucho-green">{message.author}</span>}<p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</p><MessageMeta message={message} conversation={conversation} /><span className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-60">{clock(message.at)}{message.from === 'EQUIPE' && <MessageTick message={message} />}</span></div>}
        </li>; })}</ol>
        <div ref={end} />
      </div>
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] p-3">
        <div className="mx-auto max-w-3xl">
          {!manual && !note && <AttachBar data={data} conversation={conversation} caption={draft} onSent={() => setDraft('')} />}
          {replies && <ul className="mb-2 grid gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow)]">{templates.map(([label, value]) => <li key={label}><button type="button" onClick={() => { setDraft(value); setReplies(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--soft)]"><b className="block text-xs">{label}</b><span className="line-clamp-1 text-xs text-[var(--muted)]">{value}</span></button></li>)}</ul>}
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
            <div role="group" aria-label="Tipo de mensagem" className="flex rounded-lg bg-[var(--soft)] p-0.5">{[[false, 'Responder'], [true, 'Nota interna']].map(([value, label]) => <button key={String(value)} type="button" aria-pressed={note === value} onClick={() => setNote(value as boolean)} className={`rounded-md px-3 py-1 ${note === value ? (value ? 'bg-gaucho-gold text-gaucho-ink' : 'bg-[var(--surface)] shadow-[var(--shadow-sm)]') : 'text-[var(--muted)]'}`}>{label as string}</button>)}</div>
            <button type="button" aria-expanded={replies} onClick={() => setReplies(value => !value)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"><FontAwesomeIcon icon={faBolt} />Respostas rápidas</button>
            {!serverDataMode && <button type="button" disabled={action.busy} onClick={() => void action.run(() => simulateIncoming(conversation.id, 'Ok! Muito obrigado 🙏'))} className="ml-auto rounded-lg px-2 py-1 text-[var(--muted)] hover:bg-[var(--soft)]" title="Só na demonstração">Simular resposta do contato</button>}
          </div>
          {expired && !note && <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Passaram 24 horas desde a última mensagem desta pessoa: o Instagram só libera a resposta quando ela escrever de novo. Você ainda pode registrar uma nota interna.</p>}
          {manual && !note && <p className="mb-2 text-sm">{phone ? <a className="font-bold underline" href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer">Responder no WhatsApp</a> : 'Sem WhatsApp válido no cadastro.'}</p>}
          <form className="flex items-end gap-2" onSubmit={event => { event.preventDefault(); void send(); }}>
            <label className="flex-1"><span className="sr-only">{note ? 'Nota interna' : 'Mensagem'}</span><textarea rows={2} value={draft} disabled={blocked} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder={blocked ? (closed ? 'Conversa encerrada. Reabra para responder.' : 'Fora do prazo de 24 horas do Instagram.') : note ? 'Só a equipe vê esta nota…' : `Mensagem para ${first || 'o contato'} pelo ${channels[conversation.channel].label} (Enter envia, Shift+Enter quebra a linha)`} className={`max-h-40 w-full resize-none rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-gaucho-green ${note ? 'border-gaucho-gold bg-gaucho-gold/10' : 'border-[var(--line)] bg-[var(--surface)]'}`} /></label>
            <button disabled={action.busy || !draft.trim() || blocked} aria-label="Enviar" className="flex size-11 items-center justify-center rounded-xl bg-[image:var(--grad)] text-white shadow-[var(--shadow-sm)] disabled:opacity-40"><FontAwesomeIcon icon={note ? faNoteSticky : faPaperPlane} /></button>
          </form>
          {action.error && <div className="mt-2"><Feedback error={action.error} /></div>}
        </div>
      </footer>
    </section>
    {details && contact && <ContactPanel data={data} contact={contact} current={conversation.id} onClose={onDetails} />}
  </div>;
}

function ContactPanel({ data, contact, current, onClose }: { data: LocalData; contact: InboxContact; current: string; onClose: () => void }) {
  const action = useLocalAction();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = dialog.current; if (!panel) return;
    const wide = window.matchMedia('(min-width: 1280px)');
    const sync = () => { panel.close(); if (wide.matches) panel.show(); else panel.showModal(); };
    sync(); wide.addEventListener('change', sync);
    return () => { wide.removeEventListener('change', sync); panel.close(); };
  }, []);
  const [notes, setNotes] = useState(contact.notes);
  const [tag, setTag] = useState('');
  const enrollment = data.enrollments.find(item => (digits(contact.phone) && digits(item.participant.phone) === digits(contact.phone)) || (contact.email && item.participant.email === contact.email));
  const group = enrollment && data.groups.find(item => item.id === enrollment.groupId);
  const account = data.accounts.find(item => (contact.email && item.profile.email === contact.email) || (digits(contact.phone) && digits(item.profile.phone) === digits(contact.phone)));
  const orders = account ? data.orders.filter(order => order.accountId === account.id) : [];
  const history = data.inbox!.conversations.filter(item => item.contactId === contact.id).sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  const save = (patch: Partial<InboxContact>) => action.run(() => saveContact({ ...contact, ...patch }));
  return <dialog ref={dialog} aria-label={`Ficha de ${contact.name}`} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose(); } }} className="cg-contact-panel w-80 shrink-0 flex-col overflow-y-auto border border-[var(--line)] bg-[var(--surface)] p-0 text-[var(--ink)] backdrop:bg-black/50 xl:flex">
    <div className="flex justify-end p-2"><button type="button" onClick={onClose} aria-label="Fechar ficha do contato" className="flex size-8 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faXmark} /></button></div>
    <div className="px-5 pb-5 text-center"><span className="mx-auto flex size-20 items-center justify-center rounded-full bg-[image:var(--grad)] font-display text-2xl font-black text-white">{initials(contact.name)}</span><b className="mt-3 block font-display text-lg">{contact.name}</b><span className="text-xs text-[var(--muted)]">contato desde {new Date(contact.createdAt).toLocaleDateString('pt-BR')}</span></div>
    <dl className="grid gap-2 border-t border-[var(--line)] px-5 py-4 text-sm">
      {contact.phone && <Info icon={faWhatsapp} label="WhatsApp" value={contact.phone} />}
      {contact.instagram && <Info icon={faInstagram} label="Instagram" value={contact.instagram} />}
      {contact.email && <Info icon={faGlobe} label="E-mail" value={contact.email} />}
    </dl>
    <section className="border-t border-[var(--line)] px-5 py-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Etiquetas</h3>
      <div className="flex flex-wrap gap-1.5">{contact.tags.map(item => <button key={item} type="button" onClick={() => void save({ tags: contact.tags.filter(entry => entry !== item) })} title="Remover etiqueta" className="inline-flex items-center gap-1 rounded-full bg-gaucho-green/10 px-2.5 py-0.5 text-xs font-bold text-gaucho-green hover:bg-gaucho-red/10 hover:text-gaucho-red">{item}<FontAwesomeIcon icon={faXmark} className="text-[9px]" /></button>)}
        <form onSubmit={event => { event.preventDefault(); if (tag.trim()) void save({ tags: [...contact.tags, tag.trim()] }).then(() => setTag('')); }}><input value={tag} onChange={event => setTag(event.target.value)} placeholder="+ etiqueta" aria-label="Nova etiqueta" className="w-24 rounded-full border border-dashed border-[var(--line)] bg-transparent px-2.5 py-0.5 text-xs outline-none focus:border-gaucho-green" /></form>
      </div>
    </section>
    <section className="border-t border-[var(--line)] px-5 py-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">No Coração Gaúcho</h3>
      {enrollment ? <Link href={appHref(`/admin/alunos/${enrollment.id}`)} target="_blank" className="block rounded-xl bg-[var(--soft)] p-3 text-sm hover:ring-1 hover:ring-gaucho-green"><b className="block">Aluno · {situationLabels[situationOf(enrollment, data.groups.find(group => group.id === enrollment.groupId))]}</b><span className="text-xs text-[var(--muted)]">{group?.title ?? 'Turma'} · abrir ficha →</span></Link> : <p className="text-xs text-[var(--muted)]">Não encontramos matrícula com este telefone ou e-mail.</p>}
      <div className="mt-2"><ContactLink data={data} contact={contact} /></div>
      {data.inbox!.conversations.some(item => item.id === current) && <AcademicSummary data={data} conversation={data.inbox!.conversations.find(item => item.id === current)!} />}
      {account && <p className="mt-2 text-xs text-[var(--muted)]">Conta no site · {orders.length} pedido{orders.length === 1 ? '' : 's'} · {orders.filter(order => order.status === 'PAGO').length} pago{orders.filter(order => order.status === 'PAGO').length === 1 ? '' : 's'}</p>}
    </section>
    <section className="border-t border-[var(--line)] px-5 py-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Anotações</h3>
      <textarea rows={3} value={notes} onChange={event => setNotes(event.target.value)} onBlur={() => { if (notes !== contact.notes) void save({ notes }); }} placeholder="Ex.: prefere contato à noite" className="w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-gaucho-green" />
      {action.error && <Feedback error={action.error} />}
    </section>
    <section className="border-t border-[var(--line)] px-5 py-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Atendimentos ({history.length})</h3>
      <ul className="grid gap-1.5">{history.map(item => <li key={item.id} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${item.id === current ? 'bg-gaucho-green/10' : ''}`}><FontAwesomeIcon icon={channels[item.channel].icon} style={{ color: channels[item.channel].color }} /><span className="flex-1">{queueLabels[item.queue]}<span className="block text-[var(--muted)]">{localDate(item.startedAt)}</span></span><Chip>{item.status === 'ENCERRADA' ? 'Encerrado' : item.status === 'FILA' ? 'Fila' : 'Aberto'}</Chip></li>)}</ul>
    </section>
  </dialog>;
}

function Info({ icon, label, value }: { icon: IconDefinition; label: string; value: string }) {
  return <div className="flex items-center gap-3"><FontAwesomeIcon icon={icon} className="w-4 text-[var(--muted)]" /><div className="min-w-0"><dt className="text-[11px] text-[var(--muted)]">{label}</dt><dd className="truncate font-semibold">{value}</dd></div></div>;
}

function Contacts({ data, onOpen }: { data: LocalData; onOpen: (id: string) => void }) {
  const action = useLocalAction();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', instagram: '' });
  const [start, setStart] = useState<{ contactId: string; channel: InboxChannel; queue: InboxQueue } | null>(null);
  const contacts = data.inbox!.contacts.filter(item => [item.name, item.phone, item.email, item.instagram, ...item.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const input = 'w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-gaucho-green';
  return <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-4 sm:p-8">
    <div className="mx-auto grid w-full max-w-5xl items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-xl font-black">Contatos <span className="text-[var(--muted)]">({data.inbox!.contacts.length})</span></h1><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar contato ou etiqueta" aria-label="Buscar contato" className={`${input} max-w-60`} /></div>
        <ul className="divide-y divide-[var(--line)]">{contacts.map(contact => <li key={contact.id} className="py-3">
          <div className="flex flex-wrap items-center gap-3"><Avatar name={contact.name} /><span className="min-w-0 flex-1"><b className="block truncate">{contact.name}</b><span className="flex flex-wrap gap-x-3 text-xs text-[var(--muted)]">{contact.phone && <span><FontAwesomeIcon icon={faWhatsapp} className="mr-1" />{contact.phone}</span>}{contact.instagram && <span><FontAwesomeIcon icon={faInstagram} className="mr-1" />{contact.instagram}</span>}{contact.email && <span>{contact.email}</span>}</span></span>
            <span className="flex flex-wrap gap-1">{contact.tags.map(item => <Chip key={item}>{item}</Chip>)}</span>
            <button type="button" onClick={() => setStart(start?.contactId === contact.id ? null : { contactId: contact.id, channel: contact.phone || serverDataMode ? 'WHATSAPP' : contact.instagram ? 'INSTAGRAM' : 'SITE', queue: 'GERAL' })} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faComments} />Conversar</button>
          </div>
          {start?.contactId === contact.id && <form className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-[var(--soft)] p-3" onSubmit={event => { event.preventDefault(); void action.run(() => startConversation(start.contactId, start.channel, start.queue)).then(id => { if (id) onOpen(id); }); }}>
            <label className="grid gap-1 text-xs font-bold">Canal<select value={start.channel} onChange={event => setStart({ ...start, channel: event.target.value as InboxChannel })} className={input}>{(serverDataMode ? ['WHATSAPP'] as InboxChannel[] : activeChannels).map(item => <option key={item} value={item}>{channels[item].label}</option>)}</select></label>
            <label className="grid gap-1 text-xs font-bold">Fila<select value={start.queue} onChange={event => setStart({ ...start, queue: event.target.value as InboxQueue })} className={input}>{queues.map(item => <option key={item} value={item}>{queueLabels[item]}</option>)}</select></label>
            <button className="rounded-xl bg-gaucho-green px-4 py-2 text-sm font-bold text-white" disabled={action.busy}>Abrir conversa</button>
          </form>}
        </li>)}</ul>
        {action.error && <Feedback error={action.error} />}
      </section>
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <h2 className="font-display text-lg font-black">Novo contato</h2>
        <form className="mt-3 grid gap-2.5" onSubmit={event => { event.preventDefault(); void action.run(() => saveContact(form), 'Contato salvo.').then(id => { if (id) setForm({ name: '', phone: '', email: '', instagram: '' }); }); }}>
          {([['name', 'Nome'], ['phone', 'WhatsApp com DDD'], ['instagram', 'Instagram (@)'], ['email', 'E-mail']] as const).map(([key, label]) => <label key={key} className="grid gap-1 text-xs font-bold">{label}<input value={form[key]} onChange={event => setForm(value => ({ ...value, [key]: event.target.value }))} required={key === 'name'} className={input} /></label>)}
          <button className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[image:var(--grad)] px-4 py-2.5 text-sm font-bold text-white" disabled={action.busy}><FontAwesomeIcon icon={faPlus} />Salvar contato</button>
          {action.message && <Feedback message={action.message} />}
        </form>
      </section>
    </div>
  </div>;
}

const whatsappLabels = { AGENDADA: 'agendado', PENDENTE: 'aguardando envio', ENVIANDO: 'enviando', ENVIADA: 'enviado', FALHOU: 'não enviado', DISPENSADA: 'dispensado', CANCELADA: 'cancelado' } as const;
function Automations({ data, automatic }: { data: LocalData; automatic: boolean }) {
  const action = useLocalAction();
  const list = data.notices.slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const tones = { AGENDADA: 'bg-gaucho-gold/25 text-gaucho-ink', REGISTRADA: 'bg-gaucho-green/10 text-gaucho-green', CANCELADA: 'bg-[var(--soft)] text-[var(--muted)]' } as const;
  return <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-4 sm:p-8">
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="font-display text-xl font-black">Mensagens automáticas</h1><p className="text-sm text-[var(--muted)]">Avisos que o sistema manda sozinho: inscrição confirmada, pagamento, lembretes de aula.</p></div><button type="button" disabled={action.busy} onClick={() => void action.run(processNotices, 'Mensagens prontas enviadas.')} className="inline-flex items-center gap-2 rounded-xl bg-[image:var(--grad)] px-4 py-2.5 text-sm font-bold text-white"><FontAwesomeIcon icon={faPaperPlane} />Enviar as prontas</button></div>
      <div className="mt-3"><Feedback {...action} /></div>
      {list.length ? <ul className="mt-3 divide-y divide-[var(--line)]">{list.map(item => <li key={item.key} className="flex items-start gap-3 py-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--soft)] text-[var(--muted)]"><FontAwesomeIcon icon={faRobot} /></span><div className="min-w-0 flex-1"><b className="block text-sm">{item.title}</b><p className={`text-sm text-[var(--ink-2)] ${item.email ? 'line-clamp-4 whitespace-pre-line' : ''}`}>{item.text}</p><span className="text-xs text-[var(--muted)]">{localDate(item.at)}{item.whatsapp && <> · <b className={item.whatsapp.status === 'FALHOU' ? 'text-red-700' : item.whatsapp.status === 'ENVIADA' ? 'text-gaucho-green' : ''}>WhatsApp {item.whatsapp.status === 'PENDENTE' && !automatic ? 'manual' : whatsappLabels[item.whatsapp.status]}</b>{['FALHOU', 'DISPENSADA'].includes(item.whatsapp.status) && item.whatsapp.error ? ` (${item.whatsapp.error})` : ''}</>}{item.email && <> · <b className={item.email.status === 'FALHOU' ? 'text-red-700' : item.email.status === 'ENVIADA' ? 'text-gaucho-green' : ''}>E-mail para {item.email.to} {whatsappLabels[item.email.status]}</b>{item.email.files.length ? ` · anexos: ${item.email.files.join(', ')}` : ''}{item.email.status === 'FALHOU' && item.email.error ? ` (${item.email.error})` : ''}</>}</span>{item.whatsapp && (item.whatsapp.status === 'FALHOU' || (item.whatsapp.status === 'PENDENTE' && !automatic)) && whatsappNumber(item.whatsapp.phone) && <a className="mt-1.5 block text-xs font-bold underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${whatsappNumber(item.whatsapp.phone)}?text=${encodeURIComponent(item.text)}`}>Abrir no WhatsApp</a>}{item.whatsapp && ['FALHOU', 'DISPENSADA'].includes(item.whatsapp.status) && <button type="button" className="mt-1.5 flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 text-xs font-bold hover:bg-[var(--soft)] disabled:opacity-50" disabled={action.busy} onClick={() => void action.run(() => resendWhatsapp(item.key), 'WhatsApp de volta na fila de envio.')}><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />Reenviar o WhatsApp</button>}{item.email?.status === 'FALHOU' && <button type="button" className="mt-1.5 flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 text-xs font-bold hover:bg-[var(--soft)] disabled:opacity-50" disabled={action.busy} onClick={() => void action.run(() => resendEmail(item.key), 'E-mail de volta na fila de envio.')}><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />Reenviar o e-mail</button>}</div><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[item.status]}`}>{item.status === 'AGENDADA' ? 'Agendada' : item.status === 'REGISTRADA' ? 'Registrada' : 'Cancelada'}</span></li>)}</ul>
        : <p className="mt-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-6 text-center text-sm text-[var(--muted)]">Nenhuma mensagem automática ainda.</p>}
    </section>
  </div>;
}
