'use client';

import Link from 'next/link';
import { brl } from '@/app/_shared/components/local/LocalUi';
import type { EnrollmentView, TermStatus, WalkState } from '@/app/_shared/services/local/journey';
import { TicketQrCode } from './TicketQrCode';

const tz = { timeZone: 'America/Sao_Paulo' } as const;
const upperFirst = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
export const longDate = (value?: string) => value ? upperFirst(new Date(value).toLocaleDateString('pt-BR', { ...tz, weekday: 'long', day: '2-digit', month: 'long' })) : 'A confirmar';
// Prévia de mensagem sem a saudação inicial.
export const preview = (text: string) => text.split(/\n\s*\n/).slice(1).join(' ').replace(/\s+/g, ' ').trim() || text;
export const shortTime = (value?: string) => value ? new Date(value).toLocaleTimeString('pt-BR', { ...tz, hour: '2-digit', minute: '2-digit' }) : '';
export const card = 'rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5 sm:p-6';
const label = 'font-label text-xs font-bold uppercase tracking-wider';

const walkStyle: Record<WalkState, [string, string, string]> = {
  AGUARDANDO: ['bg-white text-black/45 ring-1 ring-black/15', 'Aguardando', '·'],
  PRESENTE: ['bg-gaucho-green text-white', 'Presente', '✓'],
  AUSENTE: ['bg-gaucho-red text-white', 'Ausente', '✕'],
  JUSTIFICADA: ['bg-gaucho-gold text-black', 'Falta justificada', 'J'],
  CANCELADA: ['bg-black/10 text-black/40 line-through', 'Cancelada', '–']
};

export function Walk({ view }: { view: EnrollmentView }) {
  const { walk } = view;
  return <section className={card} aria-labelledby={`walk-${view.enrollment.id}`}>
    <div className="flex flex-wrap items-end justify-between gap-2"><div><span className={`${label} text-gaucho-red`}>Minha caminhada</span><h3 id={`walk-${view.enrollment.id}`} className="font-display text-xl font-black">{walk.completed ? 'Caminhada concluída!' : `${walk.held} de ${walk.held + walk.remaining} aulas realizadas`}</h3></div>
      <span className="text-sm text-black/55">Progresso do curso: <b className="text-black">{walk.progress}%</b></span></div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="flag-sash h-full" style={{ width: `${walk.progress}%` }} /></div>
    <ol className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10">{walk.steps.map(step => { const [tone, name, mark] = walkStyle[step.state]; const next = walk.next?.number === step.number; return <li key={step.lesson.id} className="flex flex-col items-center gap-1 text-center">
      <span title={`Aula ${step.number} · ${name}`} className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-black ${tone} ${next ? 'outline outline-2 outline-offset-2 outline-gaucho-gold' : ''}`}>{step.state === 'AGUARDANDO' ? step.number : mark}</span>
      <span className="text-[11px] leading-tight text-black/60">Aula {step.number}<span className="sr-only">: {name}</span></span>
    </li>; })}</ol>
    <dl className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-sm sm:grid-cols-4">
      {[[walk.present, 'Presenças'], [walk.absent, 'Faltas'], [walk.frequency === null ? '—' : `${walk.frequency}%`, 'Frequência'], [walk.remaining, 'Aulas restantes']].map(([value, name]) =>
        <div key={name}><dt className="text-black/55">{name}</dt><dd className="font-display text-2xl font-black">{value}</dd></div>)}
    </dl>
    {walk.justified > 0 && <p className="mt-2 text-xs text-black/55">{walk.justified} falta(s) justificada(s).</p>}
  </section>;
}

export function NextLesson({ view }: { view: EnrollmentView }) {
  const next = view.walk.next;
  const first = next?.number === 1;
  if (!next) return <section className={card}><span className={`${label} text-gaucho-green`}>Calendário</span><h3 className="mt-1 font-display text-xl font-black">Todas as aulas foram realizadas</h3><p className="mt-2 text-sm text-black/60">Acompanhe as informações da formatura e do encerramento.</p></section>;
  return <section className={`${card} border-l-4 border-gaucho-gold`}>
    <span className={`${label} text-gaucho-green`}>{next.lesson.status === 'ABERTA' ? 'Aula acontecendo agora' : first ? 'Sua primeira aula' : `Próxima aula · ${next.number}ª`}</span>
    <h3 className="mt-1 font-display text-2xl font-black">{longDate(next.lesson.date)}</h3>
    <dl className="mt-3 grid gap-2 text-sm">
      <div className="flex gap-2"><dt className="w-20 shrink-0 text-black/55">Horário</dt><dd className="font-bold">{view.details.schedule || shortTime(next.lesson.date)}</dd></div>
      <div className="flex gap-2"><dt className="w-20 shrink-0 text-black/55">Local</dt><dd className="font-bold">{view.group.place}, {view.group.city}</dd></div>
      {view.details.address && <div className="flex gap-2"><dt className="w-20 shrink-0 text-black/55">Endereço</dt><dd>{view.details.address}</dd></div>}
      {view.details.professor && <div className="flex gap-2"><dt className="w-20 shrink-0 text-black/55">Professor</dt><dd>{view.details.professor}</dd></div>}
    </dl>
    {first && <p className="mt-3 rounded-lg bg-gaucho-cream px-3 py-2 text-sm">Venha com roupa confortável e apresente seu QR Code na chegada para registrar a presença.</p>}
  </section>;
}

export function QrCard({ view }: { view: EnrollmentView }) {
  const base = `/minha-conta/inscricoes/${view.enrollment.id}`;
  if (view.enrollment.status !== 'ATIVA') return null;
  return <section className={`${card} flex flex-col items-center text-center`}>
    <span className={`${label} text-gaucho-red`}>Seu QR Code de presença</span>
    <TicketQrCode value={view.enrollment.qr} />
    <p className="mt-2 text-sm">Matrícula <b>{view.number}</b></p>
    <p className="text-xs text-black/55">Use o mesmo QR Code em todas as aulas.</p>
    <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
      <Link href={base} className="rounded-xl bg-gaucho-green px-4 py-2.5 text-sm font-black text-white">Ver ficha de inscrição</Link>
      <Link href={`${base}?imprimir=1`} className="rounded-xl border border-black/15 px-4 py-2.5 text-sm font-black">Baixar PDF</Link>
    </div>
  </section>;
}

const termCopy: Record<TermStatus, [string, string, string]> = {
  AGUARDANDO_DISPONIBILIZACAO: ['Aguardando disponibilização', 'O termo de compromisso será liberado após a primeira aula. Ele precisa estar assinado antes da entrega dos ingressos.', 'bg-black/5 text-black/70'],
  AGUARDANDO_ASSINATURA: ['Aguardando sua assinatura', 'Leia o termo com atenção e assine pela plataforma. A assinatura é necessária para receber os ingressos da formatura.', 'bg-gaucho-gold/25 text-black'],
  ASSINADO: ['Assinado', 'Obrigado! Seu termo está assinado e disponível para consulta e download.', 'bg-gaucho-green/10 text-gaucho-green']
};

export function TermCard({ view }: { view: EnrollmentView }) {
  const [title, text, tone] = termCopy[view.term];
  return <section className={card}>
    <span className={`${label} text-gaucho-green`}>Termo de compromisso</span>
    <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-black ${tone}`}>{title}</p>
    <p className="mt-3 text-sm text-black/65">{text}</p>
    {view.term !== 'AGUARDANDO_DISPONIBILIZACAO' && <Link href={`/minha-conta/inscricoes/${view.enrollment.id}/termo`} className={`mt-4 inline-block rounded-xl px-4 py-2.5 text-sm font-black ${view.term === 'ASSINADO' ? 'border border-black/15' : 'bg-gaucho-red text-white'}`}>{view.term === 'ASSINADO' ? 'Consultar termo' : 'Ler e assinar'}</Link>}
  </section>;
}

export function FinanceCard({ view, actions = true }: { view: EnrollmentView; actions?: boolean }) {
  const { finance } = view;
  const base = `/minha-conta/inscricoes/${view.enrollment.id}/cota`;
  return <section className={card}>
    <span className={`${label} text-gaucho-red`}>Ingressos da formatura</span>
    <h3 className="mt-1 font-display text-xl font-black">{finance.balance > 0 ? `Saldo pendente: ${brl(finance.balance)}` : 'Saldo quitado 💚'}</h3>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-gaucho-green" style={{ width: `${finance.percent}%` }} /></div>
    <p className="mt-1 text-xs text-black/55">{finance.percent}% regularizado{finance.deadline && ` · prazo final ${new Date(finance.deadline).toLocaleDateString('pt-BR', tz)}`}</p>
    <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">{[[finance.received, 'Recebidos'], [finance.settled, 'Liquidados'], [finance.pending, 'Pendentes']].map(([value, name]) =>
      <div key={name}><dt className="text-black/55">{name}</dt><dd className="font-display text-xl font-black">{value}</dd></div>)}</dl>
    <p className="mt-2 text-sm text-black/60">Total atribuído {brl(finance.total)} · pago {brl(finance.paidValue)}</p>
    {finance.activeRequest && <p className="mt-3 rounded-lg bg-gaucho-gold/20 px-3 py-2 text-sm font-bold">Solicitação de quitação {finance.activeRequest.status === 'LINK_ENVIADO' ? 'aprovada: o link de pagamento está disponível' : 'em análise pelo professor'}.</p>}
    {actions && <div className="mt-4 flex flex-col gap-2 sm:flex-row">
      <Link href={base} className="rounded-xl border border-black/15 px-4 py-2.5 text-center text-sm font-black">Consultar ingressos</Link>
      {view.features.settlement && !finance.activeRequest && <Link href={`${base}?quitar=1`} className="rounded-xl bg-gaucho-green px-4 py-2.5 text-center text-sm font-black text-white">Solicitar quitação do saldo</Link>}
    </div>}
  </section>;
}

export function ClosingCard({ view }: { view: EnrollmentView }) {
  const last = view.group.lessons.at(-1);
  const when = view.closing.date ?? last?.date;
  return <section className="rounded-2xl bg-gaucho-green p-5 text-white shadow-lg sm:p-6">
    <span className={`${label} text-gaucho-gold`}>Coquetel de encerramento</span>
    <h3 className="mt-1 font-display text-2xl font-black">Vamos celebrar a nossa caminhada!</h3>
    <p className="mt-2 text-sm text-white/80">{view.closing.description || 'Na décima aula celebramos juntos tudo o que construímos, com um coquetel para toda a turma.'}</p>
    <p className="mt-3 text-sm"><b>{longDate(when)}</b>{when && ` · ${shortTime(when)}`} · {view.closing.place}{view.closing.address && ` — ${view.closing.address}`}</p>
    {view.closing.guidance && <p className="mt-2 text-sm text-white/75">{view.closing.guidance}</p>}
  </section>;
}

export function GraduationCard({ view }: { view: EnrollmentView }) {
  const base = `/minha-conta/inscricoes/${view.enrollment.id}`;
  return <section className={card}>
    <span className={`${label} text-gaucho-green`}>Formatura</span>
    <h3 className="mt-1 font-display text-xl font-black">{view.event?.title ?? 'Baile de formatura'}</h3>
    {view.event && <p className="mt-1 text-sm text-black/65">{longDate(view.event.date)} · {shortTime(view.event.date)} · {view.event.place}, {view.event.city}</p>}
    <p className="mt-2 text-sm text-black/60">{view.enrollment.graduation ? 'Seus dados para o certificado foram registrados. Revise quando quiser.' : 'Confira o nome que irá no certificado, seu par e seus padrinhos.'}</p>
    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
      <Link href={`${base}/formatura`} className="rounded-xl bg-gaucho-green px-4 py-2.5 text-center text-sm font-black text-white">{view.enrollment.graduation ? 'Revisar dados' : 'Preencher dados'}</Link>
      {view.features.certificate && <Link href={`${base}/certificado`} className="rounded-xl border border-black/15 px-4 py-2.5 text-center text-sm font-black">Abrir certificado</Link>}
    </div>
  </section>;
}
