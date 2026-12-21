'use client';

import { useState } from 'react';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faListCheck, faSignature, faTicket } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, localDate } from '@/app/_shared/components/local/LocalUi';
import { auditActionLabel } from '@/app/_shared/services/local/audit';
import { dealSummary, deliveryLabels, settlementLabels, type DealSummary, type DeliveryState, type SettlementState } from '@/app/_shared/services/local/courseRules';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import type { Enrollment, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, small, Stat, tones } from './CourseKit';
import { QuotaTicketsDialog } from './QuotaTicketsDialog';
import { TicketDeliveryDialog } from './TicketDeliveryDialog';
import { CourtesyChip } from './CourtesyDialog';

// Visualização única do combinado de ingressos (TASK 02.01), usada em Inscrições, Alunos, ficha do aluno e Ingressos.
// Tudo vem de dealSummary; as ações chamam os mesmos comandos do módulo de ingressos.
const muted = 'text-xs text-[var(--muted)]';
export const deliveryTone: Record<DeliveryState, keyof typeof tones> = { SEM_COTA: 'off', AGUARDANDO_AULA: 'off', LIBERADA: 'warn', BLOQUEADA: 'bad', NAO_RECEBIDOS: 'bad', SEM_RECIBO: 'warn', ENTREGUE: 'ok' };
export const settlementTone: Record<SettlementState, keyof typeof tones> = { SEM_COMPROMISSO: 'off', NAO_INICIADO: 'off', PENDENTE: 'warn', PARCIAL: 'warn', VENCIDO: 'bad', CONCLUIDO: 'ok' };
const financeLabels: Record<Ticket['finance'], string> = { ABERTO: 'Sem baixa', RESERVADO: 'Baixa em análise', PAGO: 'Acertado', CANCELADO: 'Cancelado' };
const financeTone: Record<Ticket['finance'], keyof typeof tones> = { ABERTO: 'warn', RESERVADO: 'warn', PAGO: 'ok', CANCELADO: 'off' };
const accessLabels: Record<Ticket['access'], string> = { DISPONIVEL: 'Não utilizado', UTILIZADO: 'Utilizado', INVALIDO: 'Inválido' };

export function DeliveryChip({ summary, onOpen }: { summary: DealSummary; onOpen?: () => void }) {
  const label = deliveryLabels[summary.delivery];
  const className = `${chip} ${tones[deliveryTone[summary.delivery]]}`;
  return onOpen ? <button type="button" className={`${className} min-h-8 cursor-pointer hover:underline`} title="Ver o combinado de ingressos" onClick={onOpen}>{label}</button> : <span className={className}>{label}</span>;
}
export const SettlementChip = ({ summary }: { summary: DealSummary }) => <span className={`${chip} ${tones[settlementTone[summary.settlement]]}`}>{settlementLabels[summary.settlement]}</span>;

// Resumo compacto para listagens: situação da entrega (clicável), recebidos, acertados e compromisso.
export function DealCell({ summary, onOpen }: { summary: DealSummary; onOpen?: () => void }) {
  if (summary.delivery === 'SEM_COTA') return <span className={muted}>—</span>;
  return <span className="grid justify-items-start gap-1"><DeliveryChip summary={summary} onOpen={onOpen} />
    <span className={`${muted} tabular-nums`}>{summary.received} recebido(s) · {summary.settled}/{summary.commitment} acertado(s)</span></span>;
}

export function DealDetails({ data, enrollment, onNotice, hideActions = false }: { data: LocalData; enrollment: Enrollment; onNotice?: (text: string) => void; hideActions?: boolean }) {
  const summary = dealSummary(data, enrollment);
  const grants = grantsOf(data);
  const money = grants.includes('financeiro') || grants.includes('alunos');
  const canDeliver = ['alunos', 'frequencia', 'financeiro'].some(item => grants.includes(item as never)) && enrollment.status === 'ATIVA' && summary.group && (summary.delivery === 'LIBERADA' || summary.delivery === 'NAO_RECEBIDOS');
  const [dialog, setDialog] = useState<'' | 'entregar' | 'ingressos' | 'recibo'>('');
  const [notice, setNotice] = useState('');
  const done = (text: string) => { setDialog(''); setNotice(text); onNotice?.(text); };
  const { group, event, conditions } = summary;
  if (!group || summary.delivery === 'SEM_COTA') return <p className={muted}>Esta turma não tem combinado de ingressos (sem compromisso ou sem baile definido).</p>;
  const facts: [string, string][] = [
    ['Turma', `${group.title}${group.city ? ` · ${group.city}` : ''}`], ['Inscrição', enrollment.qr], ['Evento', event?.title ?? 'Não definido'],
    ['Combinado aceito em', conditions?.at ? localDate(conditions.at) : 'Antes do registro das condições (vale o combinado atual da turma)'],
    ['Entrega', summary.deliveredAt ? `${localDate(summary.deliveredAt)}${summary.lesson ? ` · ${summary.lesson}ª aula` : ''}` : `Prevista na ${conditions?.deliveryLesson ?? group.rules.quotaLesson}ª aula`],
    ['Responsável pela entrega', summary.deliveredBy ?? '—'], ['Recebido por', summary.signer ?? '—'],
    ['Prazo de acerto', summary.dueAt ? `${localDate(summary.dueAt)}${summary.overdue ? ' · vencido' : ''}` : 'Sem data (baile sem data)']
  ];
  return <div className="grid gap-4 text-sm">
    <div className="flex flex-wrap gap-2"><DeliveryChip summary={summary} /><SettlementChip summary={summary} /><CourtesyChip courtesy={enrollment.courtesy} />{summary.used > 0 && <span className={`${chip} ${tones.off}`}>{summary.used} utilizado(s)</span>}</div>
    <Feedback message={notice} />
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat label="Previstos" value={summary.expected} /><Stat label="Recebidos" value={summary.received} tone={summary.delivery === 'ENTREGUE' ? 'ok' : undefined} />
      <Stat label="Compromisso" value={summary.commitment} /><Stat label="Acertados" value={summary.settled} tone={summary.settlement === 'CONCLUIDO' ? 'ok' : undefined} />
      <Stat label="Faltam no compromisso" value={summary.pendingCommitment} tone={summary.pendingCommitment && summary.linked ? 'warn' : undefined} /><Stat label="Sem baixa" value={summary.open} />
      <Stat label="Em análise" value={summary.reserved} /><Stat label="Conclusão" value={`${summary.percent}%`} tone={summary.percent >= 100 ? 'ok' : undefined} />
    </dl>
    <div className="h-2 overflow-hidden rounded-full bg-[var(--soft)]" role="progressbar" aria-label="Conclusão do compromisso" aria-valuenow={summary.percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-gaucho-green" style={{ width: `${summary.percent}%` }} /></div>
    {money && <dl className="grid gap-x-4 gap-y-1 rounded-xl bg-[var(--soft)] p-3 sm:grid-cols-2">
      {([['Valor unitário', brl(summary.unitPrice)], ['Valor do compromisso', brl(summary.commitmentValue)], ['Valor acertado', brl(summary.settledValue)], ['Saldo mínimo pendente', brl(summary.balance)], ['Ingressos sem baixa', `${summary.open} · ${brl(summary.openValue)}`]] as const).map(([label, value]) => <div key={label}><dt className="inline text-[var(--muted)]">{label}: </dt><dd className="inline font-semibold tabular-nums">{value}</dd></div>)}
      <p className={`${muted} sm:col-span-2`}>O saldo mínimo é o que falta para cumprir o compromisso; ingressos sem baixa podem passar dele.</p>
    </dl>}
    <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">{facts.map(([label, value]) => <div key={label}><dt className="inline text-[var(--muted)]">{label}: </dt><dd className="inline font-semibold">{value}</dd></div>)}</dl>
    {summary.signature && <figure className="grid gap-1"><figcaption className={muted}>Assinatura do recebimento</figcaption><Image src={summary.signature} alt={`Assinatura de ${summary.signer}`} width={240} height={80} unoptimized className="h-20 w-auto max-w-full rounded-lg border border-[var(--line)] bg-white object-contain p-1" /></figure>}
    {!hideActions && (canDeliver || (summary.linked > 0 && grants.includes('financeiro'))) && <div className="flex flex-wrap gap-2">
      {canDeliver && <button type="button" className={`${small} border-gaucho-green text-gaucho-green`} onClick={() => { setNotice(''); setDialog('entregar'); }}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Entregar com assinatura</button>}
      {summary.linked > 0 && grants.includes('financeiro') && <button type="button" className={small} onClick={() => { setNotice(''); setDialog('ingressos'); }}><FontAwesomeIcon icon={faListCheck} aria-hidden="true" />Gerenciar ingressos</button>}
      {summary.delivery === 'SEM_RECIBO' && grants.includes('financeiro') && <button type="button" className={small} onClick={() => { setNotice(''); setDialog('recibo'); }}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Assinar recebimento</button>}
    </div>}
    <section className="grid gap-2"><h3 className="font-display font-bold">Ingressos ({summary.tickets.length})</h3>
      {summary.tickets.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{summary.tickets.map(item => <li key={item.code} className="flex flex-wrap items-center gap-2 px-3 py-2">
        <b className="mr-auto tabular-nums">{item.label}{item.paper && <span className={`${muted} ml-1 font-normal`}>papel</span>}</b>
        <span className={`${chip} ${item.received ? tones.ok : tones.warn}`}>{item.received ? 'Recebido' : 'Sem recibo'}</span>
        <span className={`${chip} ${tones[financeTone[item.finance]]}`} title={item.closed}>{financeLabels[item.finance]}</span>
        <span className={`${chip} ${tones.off}`}>{accessLabels[item.access]}</span>
        {money && <span className="tabular-nums">{brl(item.price)}</span>}
        {item.finance === 'PAGO' && item.paidAt && <span className={`${muted} basis-full`}>Baixa em {localDate(item.paidAt)}{money && item.paidRef ? ` · ${item.paidRef}` : ''}</span>}
      </li>)}</ul> : <p className={muted}>Nenhum ingresso vinculado. O compromisso existe desde a confirmação; os ingressos só aparecem depois da entrega com assinatura.</p>}
    </section>
    <section className="grid gap-2"><h3 className="font-display font-bold">Movimentações</h3>
      {summary.history.length ? <ul className="grid gap-1.5">{summary.history.map(item => <li key={item.id}><b>{auditActionLabel(item.action)}</b><span className={`block ${muted}`}>{localDate(item.at)} · {item.by ?? item.actor}{item.after ? ` · ${item.after}` : ''}{item.reason ? ` · ${item.reason}` : ''}</span></li>)}</ul> : <p className={muted}>Nenhuma movimentação registrada.</p>}
    </section>
    {dialog === 'entregar' && <TicketDeliveryDialog data={data} enrollment={enrollment} group={group} onClose={() => setDialog('')} onDone={done} />}
    {(dialog === 'ingressos' || dialog === 'recibo') && <QuotaTicketsDialog data={data} enrollment={enrollment} receipt={dialog === 'recibo'} onClose={() => setDialog('')} onDone={done} />}
  </div>;
}

export function DealDialog({ data, enrollment, onClose }: { data: LocalData; enrollment: Enrollment; onClose: () => void }) {
  return <AdminDialog wide title="Combinado de ingressos" subtitle={enrollment.participant.name} onClose={onClose}>
    <DealDetails data={data} enrollment={data.enrollments.find(item => item.id === enrollment.id) ?? enrollment} />
  </AdminDialog>;
}
