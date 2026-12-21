'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faCheck, faClipboardList, faGift, faSignature, faTicket, faUser } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, localDate, secondary } from '@/app/_shared/components/local/LocalUi';
import { dealSummary, type DealSummary } from '@/app/_shared/services/local/courseRules';
import { currentAcceptance, grantsOf } from '@/app/_shared/services/local/workflow';
import { numberRanges } from '@/app/_shared/services/local/tickets';
import type { Enrollment, Group, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { AdminDialog, EmbeddedDialogs } from './AdminDialog';
import { chip, formatPhone, maskCpf, small, tones } from './CourseKit';
import { TicketDeliveryDialog } from './TicketDeliveryDialog';
import { PaperTicketsDialog } from './PaperTicketsDialog';
import { QuotaTicketsDialog } from './QuotaTicketsDialog';
import { ExtraDialog, QuotaSettleDialog } from './TicketQuotaForms';
import { TicketCourtesyForm } from './TicketCourtesyForm';
import { DealDetails } from './TicketDealView';
import { InPersonTermDialog } from './InPersonTermDialog';
import { ClientDialog } from './ClientForm';
import { CourtesyChip, CourtesyDialog } from './CourtesyDialog';

export function ticketSituation(summary: DealSummary, tickets: Ticket[]): [string, keyof typeof tones] {
  const live = tickets.filter(item => item.finance !== 'CANCELADO' && item.kind !== 'CORTESIA');
  if (!live.length) return [summary.delivery === 'NAO_RECEBIDOS' ? 'Não recebidos' : 'Aguardando entrega', 'off'];
  if (live.every(item => item.finance === 'PAGO')) return ['Acertado', 'ok'];
  if (summary.enrollment.courtesy?.tickets) return ['Isento (cortesia)', 'ok'];
  if (summary.overdue) return ['Prazo vencido', 'bad'];
  if (live.some(item => item.finance === 'RESERVADO')) return ['Acerto em análise', 'warn'];
  if (live.some(item => item.finance === 'PAGO')) return ['Acerto parcial', 'warn'];
  return ['Aguardando acerto', 'warn'];
}

// Baixas já registradas e as que aguardam análise (pedido do aluno), para a equipe conferir o que foi acertado.
function SettledList({ summary }: { summary: DealSummary }) {
  const paid = summary.tickets.filter(item => item.finance === 'PAGO'), review = summary.tickets.filter(item => item.finance === 'RESERVADO');
  return <section className="mt-5 grid gap-2 border-t border-[var(--line)] pt-4 text-sm"><h3 className="font-display font-bold">Baixas registradas ({paid.length})</h3>
    {review.length > 0 && <p className="rounded-lg bg-amber-50 p-3 text-amber-900">{review.length} ingresso(s) em análise ({review.map(item => item.label).join(', ')}). Pedido do aluno ou link de pagamento: acompanhe em “Pedidos de baixa e links de pagamento”, abaixo da lista de Ingressos.</p>}
    {paid.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{paid.map(item => <li key={item.code} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-2"><b className="tabular-nums">{item.label}</b><span className="tabular-nums">{brl(item.price)}</span><span className="ml-auto text-xs text-[var(--muted)]">{item.paidAt ? localDate(item.paidAt) : 'Sem data'}{item.paidRef ? ` · ${item.paidRef}` : ''}</span></li>)}</ul> : <p className="text-[var(--muted)]">Nenhuma baixa registrada ainda.</p>}
  </section>;
}

const sections = [
  ['entrega', 'Entrega de ingressos', faTicket], ['acerto', 'Acerto e baixas', faCheck], ['cortesia', 'Cortesia', faGift], ['assinatura', 'Assinatura', faSignature],
  ['inscricao', 'Inscrição', faClipboardList], ['aluno', 'Dados do aluno', faUser], ['cancelar', 'Cancelar ingressos', faBan],
] as const;
export type TicketSection = typeof sections[number][0];
type Section = TicketSection;

export function TicketEditorDialog({ data, enrollment, group, initial = 'entrega', onClose }: { data: LocalData; enrollment: Enrollment; group: Group; initial?: Section; onClose: () => void }) {
  const [section, setSection] = useState<Section>(initial);
  const [method, setMethod] = useState<'manual' | 'site'>('manual');
  const [signature, setSignature] = useState<'recibo' | 'termo'>('recibo');
  const [viewTickets, setViewTickets] = useState(false);
  const [editClient, setEditClient] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const summary = dealSummary(data, enrollment);
  const event = summary.event;
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const live = tickets.filter(item => item.finance !== 'CANCELADO' && item.kind !== 'CORTESIA');
  const paid = live.filter(item => item.finance === 'PAGO').length;
  const numbers = live.flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b);
  const [status, tone] = ticketSituation(summary, tickets);
  const signed = Boolean(currentAcceptance(data, enrollment));
  const person = enrollment.participant;
  // O cadastro é o do beneficiário da inscrição, nunca o da conta que comprou para outra pessoa.
  const student = data.students?.find(item => item.id === enrollment.studentId);
  const client = data.accounts.find(item => item.id === student?.clientId && item.profile.cpf === person.cpf) ?? data.accounts.find(item => item.profile.cpf && item.profile.cpf === person.cpf);
  const canSignTerm = grantsOf(data).some(item => item === 'termos' || item === 'frequencia');
  const done = (message: string) => { setNotice(message); setViewTickets(false); };
  return <AdminDialog wide title="Editar ingressos do aluno" subtitle={`${person.name} · ${group.title}`} busy={busy} onClose={onClose}>
    <div className="mb-5 flex flex-wrap items-center gap-3 border-b border-[var(--line)] pb-4 text-sm">
      <span className={`${chip} ${tones[signed ? 'ok' : 'warn']}`}>{signed ? 'Termo assinado' : 'Termo não assinado'}</span>
      <span className="tabular-nums">{numbers.length ? `Nº ${numberRanges(numbers)} · ` : ''}{live.length} ingresso(s) atribuído(s)</span><span className={`${chip} ${tones[tone]}`}>{status}</span><b className="tabular-nums">{paid}/{live.length || summary.expected} acertados</b><CourtesyChip courtesy={enrollment.courtesy} />
    </div>
    <div className="grid min-w-0 gap-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label="Edição dos ingressos" className="flex gap-1 overflow-x-auto pb-2 sm:!sticky sm:-top-5 sm:z-10 sm:flex-col sm:self-start sm:overflow-visible sm:border-r sm:border-[var(--line)] sm:bg-[var(--surface)] sm:pr-4 sm:pt-1">
        {sections.map(([key, label, icon]) => <button key={key} type="button" aria-current={section === key ? 'page' : undefined} disabled={busy} onClick={() => { setSection(key); setViewTickets(false); setEditClient(false); }} className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:opacity-50 ${section === key ? 'bg-gaucho-green/10 text-gaucho-green ring-1 ring-inset ring-gaucho-green/30' : key === 'cancelar' ? 'text-red-800 sm:mt-4' : 'hover:bg-[var(--soft)]'}`}><FontAwesomeIcon icon={icon} className="w-4" aria-hidden="true" />{label}</button>)}
        <div className="mt-auto hidden pt-8 text-xs text-[var(--muted)] sm:block"><b className="block">{event?.title ?? 'Baile não definido'}</b>{summary.dueAt && <span>Acerto até {localDate(summary.dueAt)}</span>}</div>
      </nav>
      <div className="min-w-0"><Feedback message={notice} />
        <EmbeddedDialogs onBusyChange={setBusy}>
          {section === 'entrega' && <div className="grid gap-4">
            <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2"><legend className="mb-3 text-sm text-[var(--muted)]">Escolha como os ingressos serão entregues ao aluno.</legend>{([['manual', 'Entrega manual', 'Registrar os números do bloco em papel.'], ['site', 'Gerar no site e entregar', 'Gerar ingressos com a numeração da plataforma.']] as const).map(([key, label, hint]) => <label key={key} className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm ${method === key ? 'border-gaucho-green bg-gaucho-green/5' : 'border-[var(--line)]'}`}><input type="radio" name="metodo-entrega" className="mt-1 size-4 shrink-0 accent-gaucho-green" checked={method === key} onChange={() => { setMethod(key); setViewTickets(false); }} /><span><b className="block">{label}</b><span className="mt-1 block text-xs text-[var(--muted)]">{hint}</span></span></label>)}</fieldset>
            {enrollment.quotaIssued ? <>
              <div className="flex flex-wrap items-center gap-3 text-sm"><span>{summary.received} de {summary.linked} ingressos da entrega com recibo.</span><button type="button" className={small} disabled={busy} onClick={() => setViewTickets(value => !value)}>{viewTickets ? 'Voltar à entrega' : 'Ver ingressos'}</button><button type="button" className={small} disabled={busy} onClick={() => setSection('assinatura')}>Coletar assinatura do recibo</button></div>
              {viewTickets ? <QuotaTicketsDialog data={data} enrollment={enrollment} mode="view" onClose={onClose} onDone={done} /> : method === 'manual' ? event ? <PaperTicketsDialog data={data} event={event} target={{ kind: 'cota', enrollment }} onClose={() => setSection('assinatura')} onDone={done} /> : <p>Defina o baile em Regras da turma.</p> : <ExtraDialog enrollment={enrollment} onClose={() => setSection('assinatura')} />}
            </> : <TicketDeliveryDialog key={method} data={data} enrollment={enrollment} group={group} method={method} onClose={onClose} onDone={message => { done(message); setSection('inscricao'); }} />}
            <p className="rounded-lg bg-[var(--soft)] p-3 text-xs text-[var(--muted)]">Gerar ou vincular ingressos não confirma o recebimento. A primeira entrega exige a assinatura do recibo.</p>
          </div>}
          {section === 'acerto' && <><p className="mb-4 text-sm text-[var(--muted)]">Compromisso de venda: {summary.commitment}. Acertados: {paid} de {live.length} atribuídos. O compromisso mínimo e o total entregue são acompanhados separadamente.</p><QuotaSettleDialog data={data} enrollment={enrollment} onClose={onClose} /><SettledList summary={summary} /></>}
          {section === 'assinatura' && <div className="grid gap-4">
            <div className="flex flex-wrap gap-2">{([['recibo', 'Recibo de entrega'], ['termo', 'Termo de compromisso']] as const).map(([key, label]) => <button key={key} type="button" disabled={busy} aria-pressed={signature === key} className={signature === key ? `${small} border-gaucho-green text-gaucho-green` : small} onClick={() => setSignature(key)}>{label}</button>)}</div>
            {signature === 'recibo' ? enrollment.quotaIssued ? <QuotaTicketsDialog key="recibo" data={data} enrollment={enrollment} receipt mode="receipt" onClose={onClose} onDone={done} /> : <p className="text-sm">A assinatura do recibo será coletada na primeira entrega, em Entrega de ingressos.</p> : signed ? <p className="rounded-lg bg-gaucho-green/10 p-4 text-sm">O termo de compromisso já está assinado.</p> : canSignTerm ? <InPersonTermDialog data={data} enrollment={enrollment} onClose={onClose} /> : <p className="text-sm">Seu perfil precisa da permissão Termos ou Frequência para coletar a assinatura do termo.</p>}
          </div>}
          {section === 'inscricao' && <div className="grid gap-4"><h3 className="font-display text-xl font-black">Informações da inscrição</h3><dl className="grid gap-2 text-sm"><div><dt className="text-[var(--muted)]">Inscrição</dt><dd className="font-semibold">{enrollment.qr} · {enrollment.status === 'ATIVA' ? 'Ativa' : 'Cancelada'}</dd></div><div><dt className="text-[var(--muted)]">Inscrito em</dt><dd>{localDate(enrollment.joinedAt)}</dd></div></dl><DealDetails data={data} enrollment={enrollment} hideActions /></div>}
          {section === 'aluno' && (editClient && client ? <ClientDialog data={data} client={client} onClose={() => setEditClient(false)} onSaved={message => { setEditClient(false); done(message); }} /> : <section className="grid gap-4"><h3 className="font-display text-xl font-black">Dados do aluno</h3><dl className="grid gap-4 text-sm sm:grid-cols-2">{([['Nome', person.name], ['CPF', maskCpf(person.cpf)], ['WhatsApp', formatPhone(person.phone)], ['E-mail', person.email || 'Não informado'], ['Endereço', [person.address, person.number, person.neighborhood].filter(Boolean).join(', ') || 'Não informado'], ['Cidade', [person.city, person.state].filter(Boolean).join('/') || 'Não informada']] as const).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-[var(--muted)]">{label}</dt><dd className="break-words font-semibold">{value}</dd></div>)}</dl>{client && grantsOf(data).includes('clientes') && <button type="button" className={`${secondary} w-fit`} onClick={() => setEditClient(true)}>Editar dados do aluno</button>}</section>)}
          {section === 'cortesia' && <div className="grid gap-6"><TicketCourtesyForm data={data} enrollment={enrollment} onDone={done} /><CourtesyDialog embedded data={data} enrollment={enrollment} onClose={() => setSection('entrega')} onDone={done} /></div>}
          {section === 'cancelar' && <QuotaTicketsDialog key="cancelar" data={data} enrollment={enrollment} mode="cancel" onClose={onClose} onDone={done} />}
        </EmbeddedDialogs>
        <p className="mt-5 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">As alterações são salvas em cada seção e registradas no histórico.</p>
      </div>
    </div>
  </AdminDialog>;
}
