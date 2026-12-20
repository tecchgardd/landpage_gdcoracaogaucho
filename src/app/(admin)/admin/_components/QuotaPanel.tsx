'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward, faChair, faCheck, faCircleCheck, faEllipsis, faGift, faListCheck, faPlus, faSignature, faSliders, faTicket, faTicketSimple, faTriangleExclamation, faUser, faXmark } from '@fortawesome/free-solid-svg-icons';
import { brl, danger, Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { eventAvailability } from '@/app/_shared/services/local/catalog';
import { addExtraTickets, decideBenefit } from '@/app/_shared/services/local/course';
import { dueLabel, quotaOverdue } from '@/app/_shared/services/local/deadlines';
import { enrollmentLabel } from '@/app/_shared/services/local/documents';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { numberRanges, ticketLabel } from '@/app/_shared/services/local/tickets';
import { canAccessAdminSection } from '@/app/_shared/services/local/adminSections';
import { benefitEligible, canReceiveQuota, currentAcceptance, profileOf, settleQuotaManually, updateQuotaRequest } from '@/app/_shared/services/local/workflow';
import type { Benefit, Enrollment, Group, LocalData, QuotaRequest, Ticket } from '@/app/_shared/services/local/types';
import { appHref } from '@/app/_shared/utils/hosts';
import { AdminDialog } from './AdminDialog';
import { ActionsRow, card, chip, Empty, firstName, Search, SendButtons, small, Stat, tones } from './CourseKit';
import { DueChip, QuotaDeliveryDialog } from './DeliveryDialogs';
import { PaperTicketsDialog } from './PaperTicketsDialog';
import { QuotaTicketsDialog } from './QuotaTicketsDialog';
import { TicketDealDialog } from './TicketDealPanel';
import { filterQuotaRows, waitingFor, waitingLong, openRequestStatuses, quotaFilters, quotaGlossary, quotaRequestLabel, quotaRequestStep, quotaRows, type QuotaFilter } from './quotaRows';
import { useNow } from './useNow';

type InboxTab = 'solicitacoes' | 'beneficios' | 'prazos';
type Toast = { id: number; text: string; row?: string };

// A turma, o aluno e a aba da caixa de entrada ficam na URL (?turma=&aluno=&aba=): links da ficha e da Visão geral
// abrem a linha certa, e recarregar a página mantém a turma escolhida.
function writeQuery(values: Record<string, string | number | undefined>) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === '') params.delete(key); else params.set(key, String(value));
  }
  const query = params.toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

// Ocorrência aberta pela solicitação de baixa e pedido de mais ingressos em aberto (Curso › Ocorrências).
const incidentOf = (data: LocalData, requestId: string) => data.incidents.find(item => item.kind === 'SOLICITACAO_BAIXA' && item.quotaRequestId === requestId);
const openTicketAsk = (data: LocalData, enrollmentId: string) => data.incidents.find(item => item.kind === 'PEDIDO_INGRESSOS' && item.enrollmentId === enrollmentId && !item.decision && !item.answeredAt);

// Faixa dos números dos ingressos (Nº 001–007), para achar o aluno pelo ingresso em mãos.
function numberRange(tickets: Ticket[]) {
  const numbers = tickets.map(item => item.number).filter((value): value is number => Boolean(value)).sort((a, b) => a - b);
  return numbers.length ? `Nº ${numberRanges(numbers)}` : '';
}

// Ingressos: caixa de entrada (solicitações, benefícios e prazos vencidos de todas as turmas) e a lista da turma.
export function QuotaPanel({ data }: { data: LocalData }) {
  const params = useSearchParams();
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const focus = params?.get('aluno') ?? '';
  const focused = focus ? data.enrollments.find(item => item.id === focus) : undefined;
  const wanted = Number(params?.get('turma')) || focused?.groupId;
  const [picked, setPicked] = useState<number | null>(null);
  const group = groups.find(item => item.id === (picked ?? wanted)) ?? groups.find(item => data.enrollments.some(entry => entry.groupId === item.id && entry.status === 'ATIVA')) ?? groups[0];
  const [toast, setToast] = useState<Toast | null>(null);
  const [request, setRequest] = useState('');
  const notify = (text: string, row?: string) => setToast({ id: Date.now(), text, row });
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const pick = (id: number, enrollmentId = '') => { setPicked(id); writeQuery({ turma: id, aluno: enrollmentId }); };
  const openRequest = data.quotaRequests.find(item => item.id === request && openRequestStatuses.includes(item.status));
  const tab = params?.get('aba');
  return <div className="grid min-w-0 gap-4">
    <QuotaInbox key={tab ?? ''} data={data} initialTab={tab === 'beneficios' || tab === 'prazos' || tab === 'solicitacoes' ? tab : undefined} onRequest={setRequest} onShow={(groupId, enrollmentId) => pick(groupId, enrollmentId)} onNotify={notify} />
    {group ? <QuotaGroup key={`${group.id}:${focus}`} data={data} group={group} groups={groups} focus={focused?.groupId === group.id ? focus : ''} highlight={toast?.row} onPick={pick} onRequest={setRequest} onNotify={notify} /> : <Empty>Nenhuma turma em andamento.</Empty>}
    {openRequest && <RequestDialog key={openRequest.id} data={data} request={openRequest} onClose={() => setRequest('')} onDone={(text, closed) => { notify(text, openRequest.enrollmentId); if (closed) setRequest(''); }} />}
    {toast && <p key={toast.id} role="status" aria-live="polite" className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-lg items-start gap-3 rounded-xl border border-gaucho-green/30 bg-green-50 px-4 py-3 text-sm font-semibold text-gaucho-green shadow-lg max-[719px]:bottom-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5" aria-hidden="true" /><span className="flex-1">{toast.text}</span>
      <button type="button" aria-label="Fechar aviso" className="-my-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full" onClick={() => setToast(null)}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button>
    </p>}
  </div>;
}

// Caixa de entrada sempre visível: o que precisa de decisão da equipe, de todas as turmas.
function QuotaInbox({ data, initialTab, onRequest, onShow, onNotify }: { data: LocalData; initialTab?: InboxTab; onRequest: (id: string) => void; onShow: (groupId: number, enrollmentId: string) => void; onNotify: (text: string, row?: string) => void }) {
  const now = useNow();
  const requests = data.quotaRequests.filter(item => openRequestStatuses.includes(item.status)).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const benefits = (data.benefits ?? []).filter(item => item.status === 'PENDENTE' && benefitEligible(data, item));
  const late = data.enrollments.filter(item => item.quotaPlan?.alertTeam && quotaOverdue(data, item));
  const counts: Record<InboxTab, number> = { solicitacoes: requests.length, beneficios: benefits.length, prazos: late.length };
  const [tab, setTab] = useState<InboxTab>(() => initialTab ?? (['solicitacoes', 'beneficios', 'prazos'] as const).find(key => counts[key] > 0) ?? 'solicitacoes');
  const [benefitId, setBenefitId] = useState('');
  const benefit = benefits.find(item => item.id === benefitId);
  const total = requests.length + benefits.length + late.length;
  const groupOf = (enrollment?: Enrollment) => data.groups.find(item => item.id === enrollment?.groupId);
  const owner = (id: string) => data.enrollments.find(item => item.id === id);
  const show = (enrollment?: Enrollment) => enrollment && <button type="button" className={small} onClick={() => onShow(enrollment.groupId, enrollment.id)}>Ver na lista</button>;
  const labels: Record<InboxTab, string> = { solicitacoes: 'Solicitações', beneficios: 'Benefícios', prazos: 'Prazos vencidos' };
  if (!total) return null;
  return <section aria-labelledby="caixa-ingressos" className={`${card} grid gap-3 p-3 sm:p-5`}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="caixa-ingressos" className="font-display text-base font-bold">Caixa de entrada · todas as turmas</h2>
      {total === 0 && <span className={`${chip} ${tones.ok}`}><FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" />Tudo em dia</span>}</div>
    <div role="tablist" aria-label="Caixa de entrada" className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold">
      {(Object.keys(labels) as InboxTab[]).map(key => <button key={key} type="button" role="tab" id={`aba-${key}`} tabIndex={tab === key ? 0 : -1} onKeyDown={event => {
          const keys = Object.keys(labels) as InboxTab[];
          const index = keys.indexOf(key);
          const next = event.key === 'ArrowRight' ? keys[(index + 1) % keys.length] : event.key === 'ArrowLeft' ? keys[(index + keys.length - 1) % keys.length] : event.key === 'Home' ? keys[0] : event.key === 'End' ? keys[keys.length - 1] : undefined;
          if (next) { event.preventDefault(); setTab(next); document.getElementById(`aba-${next}`)?.focus(); }
        }} aria-selected={tab === key} aria-controls={`painel-${key}`} onClick={() => setTab(key)}
        className={`flex min-h-11 flex-wrap items-center justify-center gap-x-2 rounded-md px-2 text-center ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>
        <span>{labels[key]}</span><span className={`${chip} ${counts[key] ? key === 'prazos' ? tones.bad : tones.warn : tones.off} tabular-nums`}>{counts[key]}</span></button>)}
    </div>
    <div role="tabpanel" id={`painel-${tab}`} aria-labelledby={`aba-${tab}`}>
      {tab === 'solicitacoes' && (requests.length ? <ul className="grid gap-2">{requests.map(item => {
        const enrollment = owner(item.enrollmentId);
        const range = numberRange(data.tickets.filter(ticket => ticket.enrollmentId === item.enrollmentId && item.codes.includes(ticket.code)));
        const long = waitingLong(item.createdAt, now);
        const incident = incidentOf(data, item.id);
        return <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
          <span className="min-w-0"><b>{enrollment?.participant.name ?? 'Matrícula'}</b> · {groupOf(enrollment)?.title}
            <span className="block text-xs text-[var(--muted)]">{item.codes.length} ingresso(s){range && ` · ${range}`} · {brl(item.total)} · {quotaRequestLabel(item.status)}, {quotaRequestStep(item.status)} · <span className={long ? 'font-bold text-amber-900' : ''}>aguardando {waitingFor(item.createdAt, now)}</span></span></span>
          <span className="flex flex-wrap gap-2">{show(enrollment)}{incident && <Link href={appHref(`/admin/ocorrencias?ocorrencia=${incident.id}`)} className={small}>Ocorrência</Link>}<button type="button" className={`${primary} min-h-11`} aria-haspopup="dialog" onClick={() => onRequest(item.id)}>Conferir</button></span>
        </li>;
      })}</ul> : <p className="py-2 text-sm text-[var(--muted)]">Nenhuma solicitação de baixa aguardando a equipe.</p>)}
      {tab === 'beneficios' && (benefits.length ? <ul className="grid gap-2">{benefits.map(item => {
        const enrollment = owner(item.enrollmentId);
        return <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
          <span className="min-w-0"><b>{enrollment?.participant.name ?? 'Matrícula'}</b> · {data.groups.find(entry => entry.id === item.groupId)?.title}<span className="block text-xs text-[var(--muted)]">{item.milestone} ingressos pagos{enrollment && ` · ${enrollmentLabel(enrollment.qr)}`}</span></span>
          <span className="flex flex-wrap gap-2">{show(enrollment)}<button type="button" className={`${primary} min-h-11`} aria-haspopup="dialog" onClick={() => setBenefitId(item.id)}><FontAwesomeIcon icon={faAward} className="mr-2" aria-hidden="true" />Decidir benefício</button></span>
        </li>;
      })}</ul> : <p className="py-2 text-sm text-[var(--muted)]">Nenhum benefício por vendas aguardando decisão.</p>)}
      {tab === 'prazos' && (late.length ? <ul className="grid gap-2">{late.map(item => {
        const open = data.tickets.filter(ticket => ticket.enrollmentId === item.id && ticket.finance === 'ABERTO' && ticket.kind !== 'CORTESIA');
        const value = brl(open.reduce((sum, ticket) => sum + ticket.price, 0));
        return <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
          <span className="min-w-0"><b>{item.participant.name}</b><span className="block text-xs text-[var(--muted)]">{groupOf(item)?.title} · venceu {dueLabel(item.quotaPlan!)} · {open.length} {quotaGlossary.ABERTO.toLowerCase()} ({value})</span></span>
          <span className="flex flex-wrap items-center gap-2">{show(item)}<SendButtons compact phone={item.participant.phone} email={item.participant.email} {...renderMessage(data, 'ingressos-sem-baixa', { nome: firstName(item.participant.name), quantidade: open.length, valor: value })} target={{ enrollmentId: item.id }} /></span>
        </li>;
      })}</ul> : <p className="py-2 text-sm text-[var(--muted)]">Nenhum prazo de pagamento vencido.</p>)}
    </div>
    {benefit && <BenefitDialog key={benefit.id} data={data} benefit={benefit} onClose={() => setBenefitId('')} onDone={text => { onNotify(text, benefit.enrollmentId); setBenefitId(''); }} />}
  </section>;
}

type QuotaAction = 'settle' | 'extra' | 'paper' | 'manage' | 'receipt' | 'deliver' | 'deal' | 'deliver-new' | 'deliver-open';
type QuotaGroupProps = {
  data: LocalData; group: Group; groups: Group[]; focus: string; highlight?: string;
  onPick: (id: number) => void; onRequest: (id: string) => void; onNotify: (text: string, row?: string) => void;
};

function QuotaGroup({ data, group, groups, focus, highlight, onPick, onRequest, onNotify }: QuotaGroupProps) {
  const [dialog, setDialog] = useState<{ action: QuotaAction; id?: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(focus || null);
  const [query, setQuery] = useState('');
  const [situation, setSituation] = useState<QuotaFilter>('');
  const focusRow = useRef<HTMLTableRowElement>(null);
  useEffect(() => { focusRow.current?.scrollIntoView({ block: 'center' }); }, []);
  const all = quotaRows(data, group);
  const rows = filterQuotaRows(data, all, query, situation);
  const event = data.events.find(item => item.id === group.rules.eventId);
  const available = event ? eventAvailability(data, event) : 0;
  const canViewStudent = canAccessAdminSection(profileOf(data), 'alunos');
  const missing = all.filter(row => !row.enrollment.quotaIssued && canReceiveQuota(row.enrollment)).length;
  const withOpen = all.filter(row => row.open > 0).length;
  const totals = all.reduce((sum, row) => ({ delivered: sum.delivered + row.delivered, paid: sum.paid + row.paid, open: sum.open + row.open, reserved: sum.reserved + row.reserved }), { delivered: 0, paid: 0, open: 0, reserved: 0 });
  const initial = group.details?.initialTickets ?? 10;
  const every = group.details?.courtesyEvery ?? 10;
  const target = all.find(row => row.enrollment.id === dialog?.id)?.enrollment;
  const show = (action: QuotaAction, id?: string) => setDialog({ action, id });
  const close = () => setDialog(null);
  const done = (row?: string) => (text: string) => { onNotify(text, row); close(); };
  const deliverWhy = !event ? 'Defina o baile em “Combinado da turma”.' : !missing ? 'Todos os alunos ativos já receberam ingressos.' : !available ? 'O baile não tem ingressos livres.' : '';
  const updateWhy = !event ? 'Defina o baile em “Combinado da turma”.' : !withOpen ? 'Nenhum aluno com ingressos a pagar.' : '';
  const auto = event?.status !== 'PUBLICADO' ? 'Entrega automática: o baile precisa estar publicado' : group.rules.quotaSize && initial ? `Entrega automática a partir da ${group.rules.quotaLesson}ª aula (aberta ou encerrada)${group.rules.minimumAttendances ? ` (mín. ${group.rules.minimumAttendances} ${group.rules.minimumAttendances === 1 ? 'presença' : 'presenças'})` : ''}` : 'Entrega automática desativada';
  return <section aria-label={`Ingressos da turma ${group.title}`} className={`${card} grid min-w-0 gap-4 p-4 sm:p-6`}>
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.id} onChange={change => onPick(Number(change.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>
      <button type="button" className={`${secondary} min-h-11 gap-2 max-sm:w-full`} aria-haspopup="dialog" onClick={() => show('deal')}><FontAwesomeIcon icon={faSliders} aria-hidden="true" />Combinado da turma</button>
    </div>
    <details className="text-sm">
      <summary className="min-h-11 cursor-pointer content-center font-semibold text-[var(--muted)]">{event ? `${event.title} · ${available} vagas livres` : 'Defina o baile no combinado da turma'} · Ver regras</summary>
    <ul aria-label="Regras da turma" className="flex flex-wrap gap-2">
      {event ? <><li className={`${chip} ${tones.off} !whitespace-normal`}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />{event.title}</li>
        <li className={`${chip} ${available ? tones.off : tones.bad}`}>{available} {available === 1 ? 'vaga livre' : 'vagas livres'}</li></>
        : <li className={`${chip} ${tones.warn} !whitespace-normal`}>Sem baile: defina em “Combinado da turma”</li>}
      <li className={`${chip} ${tones.off}`}>Entrega inicial de {initial}</li>
      <li className={`${chip} ${tones.off}`}>Meta: compromisso de {group.rules.quotaSize} vendas</li>
      <li className={`${chip} ${tones.off}`}>{every ? `Benefício a cada ${every} pagos` : 'Benefícios desativados'}</li>
      <li className={`${chip} ${tones.off} !whitespace-normal`}>{auto}</li>
      <li className={`${chip} ${group.rules.studentTicketsEnabled ? tones.ok : tones.off}`}>{group.rules.studentTicketsEnabled ? 'Visível ao aluno' : 'Oculto para o aluno'}</li>
    </ul>
    </details>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1"><button type="button" className={`${primary} min-h-11`} aria-haspopup="dialog" aria-describedby={deliverWhy ? 'motivo-entregar' : undefined} disabled={Boolean(deliverWhy)} onClick={() => show('deliver-new')}><FontAwesomeIcon icon={faTicket} className="mr-2" aria-hidden="true" />Entregar ingressos{missing ? ` (${missing})` : ''}</button>
        {deliverWhy && <p id="motivo-entregar" className="text-xs text-[var(--muted)]">{deliverWhy}</p>}</div>
      <div className="grid gap-1"><button type="button" className={`${secondary} min-h-11`} aria-haspopup="dialog" aria-describedby={updateWhy ? 'motivo-prazos' : undefined} disabled={Boolean(updateWhy)} onClick={() => show('deliver-open')}>Atualizar prazos{withOpen ? ` (${withOpen})` : ''}</button>
        {updateWhy && <p id="motivo-prazos" className="text-xs text-[var(--muted)]">{updateWhy}</p>}</div>
    </div>
    <dl aria-label="Ingressos da turma, sem cortesias" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat label={`${quotaGlossary.ENTREGUE}s`} value={totals.delivered} /><Stat label={quotaGlossary.PAGO + 's'} value={totals.paid} tone="ok" />
      <Stat label={quotaGlossary.ABERTO} value={totals.open} tone={totals.open ? 'warn' : undefined} /><Stat label={quotaGlossary.RESERVADO} value={totals.reserved} tone={totals.reserved ? 'warn' : undefined} />
    </dl>
    <div className="flex flex-wrap items-center gap-3">
      <Search value={query} onChange={setQuery} label="Buscar ingressos" placeholder="Aluno, matrícula ou ingresso (#015)" />
      <label className="min-w-0 basis-56 max-sm:flex-1"><span className="sr-only">Situação dos ingressos</span><select className={inputStyle} value={situation} onChange={change => setSituation(change.target.value as QuotaFilter)}><option value="">Todas as situações</option>{Object.entries(quotaFilters).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <span role="status" className="text-sm tabular-nums text-[var(--muted)]">{rows.length} de {all.length} {all.length === 1 ? 'aluno' : 'alunos'}</span>
      {(query || situation) && <button className={`${small} min-h-11`} type="button" onClick={() => { setQuery(''); setSituation(''); }}>Limpar filtros</button>}
    </div>
    {rows.length ? <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-0"><table aria-label="Ingressos por aluno" className="cg-mobile-table w-full text-sm [&_a]:min-h-11 [&_button]:min-h-11">
      <thead className="text-left text-xs font-bold text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-2">Termo</th><th className="px-2 text-center">{quotaGlossary.ENTREGUE}s</th><th className="px-2 text-center">Pagos / meta</th><th className="px-2 text-center">{quotaGlossary.ABERTO}</th><th className="px-2 text-center">{quotaGlossary.RESERVADO}</th><th className="px-2">Prazo</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(row => {
        const { enrollment, unsigned } = row;
        const { id, participant, quotaIssued, quotaPlan } = enrollment;
        const name = participant.name;
        const range = numberRange(row.tickets);
        const signed = Boolean(currentAcceptance(data, enrollment));
        const eligible = canReceiveQuota(enrollment);
        const open = expanded === id;
        const actionsId = `acoes-ingressos-${id}`;
        const request = row.requests[0];
        const canDeliver = !quotaIssued && eligible && Boolean(event) && available > 0;
        const primaryAction = request ? 'request' : row.open ? 'settle' : canDeliver ? 'deliver' : '';
        const note = !eligible ? 'A matrícula está como desistente ou transferida: novas entregas estão indisponíveis.'
          : !event ? 'Defina o baile em “Combinado da turma” para entregar ingressos.'
          : !available ? 'O baile não tem ingressos livres para novas entregas.' : undefined;
        const lit = highlight === id || focus === id;
        const asked = openTicketAsk(data, id);
        return <Fragment key={id}><tr ref={focus === id ? focusRow : undefined} className={`align-middle transition-colors ${lit ? 'bg-green-50 outline outline-2 -outline-offset-2 outline-gaucho-green/50' : open ? 'bg-[var(--soft)]' : ''}`}>
        <td data-label="Aluno" className="py-3 pl-5 [overflow-wrap:anywhere]">
          <b>{name}</b><span className="block text-xs tabular-nums text-[var(--muted)]">{enrollmentLabel(enrollment.qr)}{range && ` · ${range}`}</span>
          <span className="mt-1 flex flex-wrap gap-1">
            {!quotaIssued && <span className={`${chip} ${tones.off} w-fit`}>{!eligible ? 'Sem nova entrega' : enrollment.quotaCanceled ? 'Entrega desfeita' : 'A entregar'}</span>}
            {request && <span className={`${chip} ${tones.warn} w-fit`}>Solicitação recebida</span>}
            {asked && <Link href={appHref(`/admin/ocorrencias?ocorrencia=${asked.id}`)} className={`${chip} ${tones.warn} w-fit underline-offset-2 hover:underline`}>Pediu {asked.quantity ?? ''} ingresso(s) a mais</Link>}
            {row.courtesies > 0 && <span className={`${chip} ${tones.ok} w-fit`}><FontAwesomeIcon icon={faGift} aria-hidden="true" />{row.courtesies} cortesia(s)</span>}
          </span>
        </td>
        <td data-label="Termo" className="px-2">{signed ? <span className={`${chip} ${tones.ok}`}>Assinado</span> : group.rules.requireTerm ? <span className={`${chip} ${tones.warn}`}>Pendente</span> : <span className={`${chip} ${tones.off}`}>Opcional</span>}</td>
        <td data-label={`${quotaGlossary.ENTREGUE}s`} className="px-2 tabular-nums max-[719px]:!hidden sm:text-center">{quotaIssued ? row.delivered : '—'}</td>
        <td data-label="Pagos / meta" className="px-2 tabular-nums sm:text-center"><span className={row.matches.CUMPRIDA ? 'font-bold text-[var(--accent)]' : ''}>{row.paid} / {row.commitment || '—'}{row.matches.CUMPRIDA && <><FontAwesomeIcon icon={faCheck} className="ml-1" aria-hidden="true" /><span className="sr-only">Compromisso cumprido</span></>}</span></td>
        <td data-label={quotaGlossary.ABERTO} className="px-2 tabular-nums sm:text-center">{row.open}</td>
        <td data-label={quotaGlossary.RESERVADO} className={`px-2 tabular-nums sm:text-center ${row.reserved ? '' : 'max-[719px]:!hidden'}`}>{row.reserved}</td>
        <td data-label="Prazo" className="px-2 [&>span]:whitespace-normal">{row.open ? quotaPlan ? <DueChip plan={quotaPlan} /> : 'A definir' : row.reserved ? quotaGlossary.RESERVADO : row.paid ? <span className={`${chip} ${tones.ok}`}>Quitado</span> : '—'}</td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap items-center justify-end gap-2">
          {primaryAction === 'request' && <button type="button" className={`${primary} gap-2`} aria-haspopup="dialog" onClick={() => onRequest(request.id)}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Conferir solicitação</button>}
          {primaryAction === 'settle' && <button type="button" className={`${primary} gap-2`} aria-haspopup="dialog" onClick={() => show('settle', id)}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Dar baixa ({row.open})</button>}
          {primaryAction === 'deliver' && <button type="button" className={`${primary} gap-2`} aria-haspopup="dialog" onClick={() => show('deliver', id)}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Entregar ingressos</button>}
          <button type="button" className={`${small} min-w-11 ${open ? 'border-gaucho-green text-[var(--accent)]' : ''}`} aria-label={`Mais ações de ${name}`} aria-expanded={open} aria-controls={open ? actionsId : undefined} onClick={() => setExpanded(open ? null : id)}><FontAwesomeIcon icon={faEllipsis} aria-hidden="true" /></button>
        </div></td>
      </tr>
      {open && <ActionsRow id={actionsId} colSpan={8} note={note}>
        {primaryAction !== 'settle' && row.open > 0 && <button type="button" className={small} aria-haspopup="dialog" onClick={() => show('settle', id)}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Dar baixa ({row.open})</button>}
        {quotaIssued && row.open > 0 && <button type="button" className={small} aria-haspopup="dialog" disabled={!event} onClick={() => show('deliver', id)}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Atualizar prazo</button>}
        {quotaIssued && eligible && <button type="button" className={small} aria-haspopup="dialog" disabled={!available} onClick={() => show('extra', id)}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Mais ingressos</button>}
        {eligible && event && <button type="button" className={small} aria-haspopup="dialog" disabled={!available} onClick={() => show('paper', id)}><FontAwesomeIcon icon={faTicketSimple} aria-hidden="true" />Registrar bloco em papel</button>}
        {!!row.history.length && <button type="button" className={small} aria-haspopup="dialog" onClick={() => show('manage', id)}><FontAwesomeIcon icon={faListCheck} aria-hidden="true" />Gerenciar ingressos</button>}
        {!!unsigned && <button type="button" className={small} aria-haspopup="dialog" onClick={() => show('receipt', id)}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Assinar recebimento ({unsigned})</button>}
        {canViewStudent && <Link href={appHref(`/admin/alunos/${id}`)} className={small}><FontAwesomeIcon icon={faUser} aria-hidden="true" />Ficha do aluno</Link>}
        {quotaIssued && <SendButtons row phone={participant.phone} email={participant.email} {...renderMessage(data, 'cota-resumo', { nome: firstName(name), entregues: row.delivered, pagos: row.paid, abertos: row.open + row.reserved, compromisso: row.commitment, prazo: quotaPlan ? dueLabel(quotaPlan) : 'a combinar' })} target={{ enrollmentId: id }} />}
      </ActionsRow>}
      </Fragment>; })}</tbody>
    </table></div> : <Empty>{all.length ? 'Nenhum aluno com essa busca ou situação.' : 'Nenhum aluno inscrito nesta turma.'}</Empty>}
    {dialog?.action === 'deal' && <TicketDealDialog data={data} group={group} onClose={close} onSaved={done()} />}
    {(dialog?.action === 'deliver' || dialog?.action === 'deliver-new' || dialog?.action === 'deliver-open') && <QuotaDeliveryDialog data={data} groups={groups} groupId={group.id} initialEnrollmentId={dialog.id} preselect={dialog.action === 'deliver-new' ? 'new' : dialog.action === 'deliver-open' ? 'open' : undefined} onClose={close} onDone={(text, id) => { if (id !== group.id) onPick(id); onNotify(text, dialog.id); }} />}
    {target && dialog?.action === 'settle' && <QuotaSettleDialog data={data} enrollment={target} onClose={close} onDone={done(target.id)} />}
    {target && (dialog?.action === 'manage' || dialog?.action === 'receipt') && <QuotaTicketsDialog data={data} enrollment={target} receipt={dialog.action === 'receipt'} onClose={close} onDone={text => onNotify(text, target.id)} />}
    {target && event && dialog?.action === 'paper' && <PaperTicketsDialog data={data} event={event} target={{ kind: 'cota', enrollment: target }} onClose={close} onDone={text => onNotify(text, target.id)} />}
    {target && event && dialog?.action === 'extra' && <ExtraDialog enrollment={target} count={data.tickets.filter(ticket => ticket.enrollmentId === target.id).length} available={available} price={target.quotaPlan?.price ?? event.price} onClose={close} onDone={done(target.id)} />}
  </section>;
}

type QuotaDialogProps = { enrollment: Enrollment; onClose: () => void; onDone: (message: string) => void };

function QuotaSettleDialog({ data, enrollment, onClose, onDone }: QuotaDialogProps & { data: LocalData }) {
  const action = useLocalAction();
  const open = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO' && item.kind !== 'CORTESIA')
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
  const [codes, setCodes] = useState<string[]>([]);
  const [evidence, setEvidence] = useState('');
  const selected = open.filter(item => codes.includes(item.code));
  const total = selected.reduce((sum, item) => sum + item.price, 0);
  const stale = selected.length !== codes.length;
  const ready = !stale && selected.length > 0 && Boolean(evidence.trim());
  const formId = 'baixa-ingressos';
  const toggle = (code: string) => setCodes(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
  return <AdminDialog title="Dar baixa nos ingressos" subtitle={`${enrollment.participant.name} · ${enrollmentLabel(enrollment.qr)}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !ready}>{action.busy ? 'Registrando…' : `Dar baixa (${selected.length}) · ${brl(total)}`}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={submit => {
      submit.preventDefault();
      if (ready) void action.run(() => settleQuotaManually(enrollment.id, codes, evidence.trim())).then(count => {
        if (count) onDone(`Baixa de ${brl(total)} registrada para ${enrollment.participant.name} em ${count} ingresso(s).`);
      });
    }}>
      {stale && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900"><span>Algum ingresso marcado não está mais a pagar.</span><button type="button" className={`${secondary} min-h-11`} onClick={() => setCodes(selected.map(item => item.code))}>Atualizar seleção</button></div>}
      <div className="flex flex-wrap items-center justify-between gap-3"><b className="text-sm">{open.length ? `${open.length} ingresso(s) a pagar` : 'Nenhum ingresso a pagar.'}</b>
        {open.length > 0 && <button type="button" className={`${small} min-h-11`} disabled={action.busy} onClick={() => setCodes(selected.length === open.length ? [] : open.map(item => item.code))}>{selected.length === open.length ? 'Limpar seleção' : 'Marcar todos'}</button>}
      </div>
      <ul className="grid gap-1.5 sm:max-h-64 sm:grid-cols-2 sm:overflow-y-auto">{open.map(item => <li key={item.code}><label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="checkbox" className="size-5 shrink-0 accent-gaucho-green" disabled={action.busy} checked={codes.includes(item.code)} onChange={() => toggle(item.code)} /><span className="min-w-0 break-all text-xs"><b className="tabular-nums">{item.number ? ticketLabel(item) : 'Sem número'}</b><span className="block text-[var(--muted)]">{item.origin === 'PAPEL' ? 'Papel' : 'Plataforma'}</span></span><span className="ml-auto tabular-nums">{brl(item.price)}</span></label></li>)}</ul>
      <Field label="Forma de pagamento e referência do comprovante" required disabled={action.busy || !open.length} value={evidence} onChange={change => setEvidence(change.target.value)} placeholder="Ex.: Pix · comprovante de 06/12" />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function ExtraDialog({ enrollment, count, available, price, onClose, onDone }: QuotaDialogProps & { count: number; available: number; price: number }) {
  const action = useLocalAction();
  const [expectedCount] = useState(count);
  const [quantity, setQuantity] = useState(String(Math.min(5, available)));
  const [reason, setReason] = useState('');
  const formId = 'ingressos-extras';
  const max = Math.min(30, available);
  const amount = Number(quantity);
  const stale = expectedCount !== count || !enrollment.quotaIssued || !canReceiveQuota(enrollment);
  const ready = !stale && quantity !== '' && Number.isInteger(amount) && amount > 0 && amount <= max;
  return <AdminDialog title="Entregar mais ingressos" subtitle={`${enrollment.participant.name} · ${enrollmentLabel(enrollment.qr)}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !ready}>{action.busy ? 'Entregando…' : ready ? `Entregar ${amount} · ${brl(amount * price)}` : 'Entregar ingressos'}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={submit => {
      submit.preventDefault();
      if (ready) void action.run(() => addExtraTickets(enrollment.id, amount, reason, expectedCount)).then(added => {
        if (added) onDone(`${added} ingresso(s) adicionais entregues a ${enrollment.participant.name}.`);
      });
    }}>
      <p className="text-sm text-[var(--muted)]">Cada ingresso entra a pagar por {brl(price)}. Há {available} disponíveis no baile.</p>
      <Field label="Quantidade" type="number" min={1} max={max} inputMode="numeric" disabled={action.busy} required value={quantity} onChange={change => setQuantity(change.target.value)} />
      <Field label="Como foi pedido (opcional)" disabled={action.busy} value={reason} onChange={change => setReason(change.target.value)} placeholder="Ex.: pediu na aula de 06/12" />
      <Feedback error={action.error || (stale ? 'Os ingressos do aluno mudaram enquanto a janela estava aberta. Feche e abra de novo para conferir.' : !ready ? max ? `Informe de 1 a ${max} ingressos.` : 'Baile esgotado.' : '')} />
    </form>
  </AdminDialog>;
}

// Benefício por vendas: a equipe escolhe cortesia, mesa ou recusa e confirma. Recusar exige o motivo.
function BenefitDialog({ data, benefit, onClose, onDone }: { data: LocalData; benefit: Benefit; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [decision, setDecision] = useState<'CORTESIA' | 'MESA' | 'RECUSADO' | ''>('');
  const [note, setNote] = useState('');
  const enrollment = data.enrollments.find(item => item.id === benefit.enrollmentId);
  const group = data.groups.find(item => item.id === benefit.groupId);
  const event = data.events.find(item => item.id === group?.rules.eventId);
  const entitled = Boolean(enrollment && canReceiveQuota(enrollment));
  const available = entitled && Boolean(event && eventAvailability(data, event) > 0);
  const name = enrollment?.participant.name ?? 'Aluno';
  const refuse = decision === 'RECUSADO';
  const ready = decision !== '' && (!refuse || note.trim().length >= 3) && (decision !== 'CORTESIA' || available);
  const labels = { CORTESIA: `Liberar 1 ingresso cortesia para ${firstName(name)}`, MESA: `Liberar a mesa para ${firstName(name)}`, RECUSADO: 'Recusar o benefício' };
  const formId = 'beneficio-vendas';
  return <AdminDialog title={`Benefício de ${name}`} subtitle={[enrollment && enrollmentLabel(enrollment.qr), group?.title].filter(Boolean).join(' · ')} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Voltar</button><button form={formId} className={refuse ? danger : primary} disabled={action.busy || !ready}>{action.busy ? 'Salvando…' : decision ? `Confirmar: ${labels[decision].toLowerCase()}` : 'Escolha uma opção'}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={submit => {
      submit.preventDefault();
      if (!ready || !decision) return;
      void action.run(async () => { await decideBenefit(benefit.id, decision, note.trim()); return true; })
        .then(saved => { if (saved) onDone(decision === 'CORTESIA' ? `Cortesia liberada para ${name}.` : decision === 'MESA' ? `Mesa liberada para ${name}.` : `Benefício de ${name} recusado.`); });
    }}>
      <div className="flex items-center gap-4 rounded-2xl bg-gaucho-gold/20 p-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-2xl text-gaucho-ink"><FontAwesomeIcon icon={faAward} aria-hidden="true" /></span><p><b className="block font-display text-xl">{name}</b><span className="text-sm">vendeu <b>{benefit.milestone} ingressos</b> com baixa{group ? ` em ${group.title}` : ''}. Escolha o benefício combinado e confirme.</span></p></div>
      <fieldset className="grid gap-2" disabled={action.busy}><legend className="mb-1 text-sm font-semibold">Decisão</legend>
        {([['CORTESIA', faGift, 'Cortesia', available ? 'Gera 1 ingresso pago, sem custo, para o aluno.' : !entitled ? 'Indisponível: aluno desistente ou desligado não tem direito a cortesia.' : 'Indisponível: o baile não tem vagas livres.'], ['MESA', faChair, 'Mesa', 'Libera a reserva de mesa para o aluno.'], ['RECUSADO', faXmark, 'Recusar', 'Registra a recusa com o motivo.']] as const).map(([value, icon, title, hint]) =>
          <label key={value} className={`flex min-h-11 items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 ${value === 'CORTESIA' && !available ? 'opacity-60' : 'cursor-pointer'}`}>
            <input type="radio" name="beneficio" className="mt-0.5 size-5 accent-[#005b25]" disabled={value === 'CORTESIA' && !available} checked={decision === value} onChange={() => setDecision(value)} />
            <span><b className="flex items-center gap-2"><FontAwesomeIcon icon={icon} aria-hidden="true" />{title}</b><span className="text-xs text-[var(--muted)]">{hint}</span></span></label>)}
      </fieldset>
      <Field label={refuse ? 'Motivo da recusa (obrigatório)' : 'Observação (opcional)'} required={refuse} minLength={refuse ? 3 : undefined} disabled={action.busy} value={note} onChange={change => setNote(change.target.value)} />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

// Conferência de uma solicitação de baixa do aluno: aprovar (aguardar o pagamento), confirmar o pagamento ou devolver.
// Usada também em Curso › Ocorrências (cada solicitação abre uma ocorrência).
export function RequestDialog({ data, request, onClose, onDone }: { data: LocalData; request: QuotaRequest; onClose: () => void; onDone: (message: string, closed: boolean) => void }) {
  const action = useLocalAction();
  const now = useNow();
  const owner = data.enrollments.find(item => item.id === request.enrollmentId);
  const group = data.groups.find(item => item.id === owner?.groupId);
  const tickets = data.tickets.filter(item => item.enrollmentId === request.enrollmentId && request.codes.includes(item.code));
  const options = request.status === 'LINK_ENVIADO' ? (['PAGA', 'REJEITADA'] as const) : (['LINK_ENVIADO', 'REJEITADA'] as const);
  const [choice, setChoice] = useState<'LINK_ENVIADO' | 'PAGA' | 'REJEITADA' | ''>('');
  // Depois de aprovar, a lista de opções muda (confirmar ou devolver) e a escolha volta para a primeira.
  const operation: 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA' = choice && (options as readonly string[]).includes(choice) ? choice : options[0];
  const [evidence, setEvidence] = useState('');
  const active = owner?.status === 'ATIVA';
  const ready = active && (operation !== 'PAGA' || evidence.trim().length > 0);
  const labels = { LINK_ENVIADO: 'Aprovar e aguardar o pagamento', PAGA: 'Confirmar pagamento (baixa)', REJEITADA: 'Devolver ao aluno' };
  const hints = { LINK_ENVIADO: 'Os ingressos continuam aguardando confirmação. Depois de aprovar, a confirmação do pagamento fica disponível aqui mesmo.', PAGA: 'Confira o comprovante: os ingressos passam a pagos e o QR é liberado ao aluno.', REJEITADA: 'Os ingressos voltam para a pagar e o aluno pode pedir de novo.' };
  const formId = 'conferir-solicitacao';
  return <AdminDialog title="Solicitação de baixa" subtitle={`${owner?.participant.name ?? 'Matrícula'}${group ? ` · ${group.title}` : ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Fechar</button><button form={formId} className={operation === 'REJEITADA' ? danger : primary} disabled={action.busy || !ready}>{action.busy ? 'Salvando…' : labels[operation]}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={submit => {
      submit.preventDefault();
      if (!ready) return;
      void action.run(async () => { await updateQuotaRequest(request.id, operation, evidence.trim()); return true; }).then(saved => {
        if (!saved) return;
        const name = owner?.participant.name ?? 'o aluno';
        if (operation === 'LINK_ENVIADO') { setEvidence(''); onDone(`Solicitação de ${name} aprovada. Falta confirmar o pagamento.`, false); }
        else onDone(operation === 'PAGA' ? `Baixa de ${brl(request.total)} confirmada para ${name}.` : `Solicitação de ${name} devolvida: os ingressos voltaram para a pagar.`, true);
      });
    }}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-[var(--soft)] px-4 py-3 text-sm">
        <dt className="text-[var(--muted)]">Ingressos</dt><dd className="text-right font-semibold tabular-nums">{request.codes.length}{numberRange(tickets) && ` · ${numberRange(tickets)}`}</dd>
        <dt className="text-[var(--muted)]">Total</dt><dd className="text-right font-bold tabular-nums">{brl(request.total)}</dd>
        <dt className="text-[var(--muted)]">Situação</dt><dd className="text-right">{quotaRequestLabel(request.status)}, {quotaRequestStep(request.status)}</dd>
        <dt className="text-[var(--muted)]">Pedido em</dt><dd className="text-right">{localDate(request.createdAt)} · aguardando {waitingFor(request.createdAt, now)}</dd>
      </dl>
      <fieldset className="grid gap-2" disabled={action.busy || !active}><legend className="mb-1 text-sm font-semibold">O que fazer</legend>
        {options.map(value => <label key={value} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50">
          <input type="radio" name="operacao" className="mt-0.5 size-5 accent-[#005b25]" checked={operation === value} onChange={() => setChoice(value)} />
          <span><b>{labels[value]}</b><span className="block text-xs text-[var(--muted)]">{hints[value]}</span></span></label>)}
      </fieldset>
      <Field label={operation === 'PAGA' ? 'Referência do comprovante' : operation === 'REJEITADA' ? 'Motivo da devolução (opcional)' : 'Observação (opcional)'} required={operation === 'PAGA'} disabled={action.busy || !active} value={evidence} onChange={change => setEvidence(change.target.value)} placeholder={operation === 'PAGA' ? 'Ex.: Pix 06/12 · final 4821' : ''} />
      {!active && <Feedback error="A matrícula não está ativa: a baixa está indisponível." />}
      {operation === 'PAGA' || request.status === 'LINK_ENVIADO' ? null : <p className="flex items-start gap-2 text-xs text-[var(--muted)]"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5" aria-hidden="true" />A baixa é feita em duas etapas: aprovar e, com o comprovante, confirmar o pagamento.</p>}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}
