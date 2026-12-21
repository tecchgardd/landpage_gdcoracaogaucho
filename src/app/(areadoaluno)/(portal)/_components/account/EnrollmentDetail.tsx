'use client';

import { serverDataMode } from '@/app/_shared/services/local/mode';
import Link from 'next/link';
import { useState } from 'react';
import { brl, Feedback, Field, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { attendanceCount, mayGraduate, requestExpiry, requestQuota, saveGraduation } from '@/app/_shared/services/local/workflow';
import { deliveryLesson, termGate, usesTickets } from '@/app/_shared/services/local/courseRules';
import type { Enrollment, Graduation, Group, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { TicketQrCode } from './TicketQrCode';
import { TermSigning } from './TermSigning';
import { EnrollmentDocuments } from './EnrollmentDocuments';
import { dueLabel, noticeVisible } from '@/app/_shared/services/local/deadlines';
import { quotaSummary, studentTicketsEnabled } from '@/app/_shared/services/local/studentTickets';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import { restrictionsOf } from '@/app/_shared/services/local/pendencies';
import { BlockedEnrollment, PendingNotice, qrAllowed } from './StudentSituation';

const attendanceLabel = { PRESENTE: 'Presente', FALTA: 'Falta', JUSTIFICADA: 'Justificada' };
export const quotaStatus = { NOVA: 'Em fila', EM_ANALISE: 'Em análise', LINK_ENVIADO: 'Aguardando confirmação', PAGA: 'Paga', REJEITADA: 'Devolvida', EXPIRADA: 'Expirada' };

export function EnrollmentDetail({ id, section }: { id: string; section: string }) {
  const { data, error } = useLocalData();
  if (error) return <Feedback error={error} />;
  if (!data) return <p>Carregando matrícula…</p>;
  const enrollment = data.enrollments.find(item => item.id === id && item.accountId === data.session && data.session);
  const group = data.groups.find(item => item.id === enrollment?.groupId);
  if (!enrollment || !group) return <Feedback error="Matrícula não encontrada nesta conta." />;
  const base = `/minha-conta/inscricoes/${id}`;
  const quotaVisible = enrollment.status === 'ATIVA' && studentTicketsEnabled(group);
  if (restrictionsOf(data, enrollment).suspended) return <div className="grid gap-5"><BlockedEnrollment data={data} enrollment={enrollment} /></div>;
  return <div className="grid gap-5">
    <Link href="/minha-conta/inscricoes" className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green">Voltar às inscrições</Link>
    <nav aria-label="Etapas da matrícula" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 print:hidden sm:mx-0 sm:flex-wrap sm:px-0">
      {[['ficha', 'Ficha e frequência'], ['termo', 'Termo'], ['documentos', 'Documentos'], ...(quotaVisible ? [['cota', 'Ingressos']] : []), ['formatura', 'Formatura']].map(([key, label]) =>
        <Link key={key} aria-current={section === key ? 'page' : undefined} href={key === 'ficha' ? base : `${base}/${key}`} className={`${section === key ? primary : secondary} shrink-0 whitespace-nowrap`}>{label}</Link>)}
    </nav>
    <PendingNotice data={data} enrollment={enrollment} base={base} compact={section !== 'ficha'} />
    {section === 'ficha' && <Ficha {...{ group, enrollment, data }} />}
    {section === 'termo' && <TermSigning {...{ group, enrollment, data }} returnTo={`${base}/termo`} />}
    {section === 'documentos' && <EnrollmentDocuments {...{ enrollment, data, base }} />}
    {section === 'cota' && (quotaVisible ? <QuotaView key={enrollment.id} {...{ group, enrollment, data }} /> : <Panel title="Ingressos indisponíveis"><p>Esta opção não está habilitada para a sua inscrição. Consulte a equipe da turma.</p></Panel>)}
    {section === 'formatura' && <GraduationView key={enrollment.id} {...{ group, enrollment, base }} />}
    {section === 'certificado' && <Certificate enrollment={enrollment} base={base} />}
  </div>;
}

function PrintButton({ label }: { label: string }) {
  return <button type="button" className={`${secondary} print:hidden`} onClick={() => window.print()}>{label}</button>;
}

function Ficha({ group, enrollment, data }: { group: Group; enrollment: Enrollment; data: LocalData }) {
  const next = group.lessons.find(item => item.status !== 'ENCERRADA');
  const notices = data.notices.filter(item => item.enrollmentId === enrollment.id && noticeVisible(data, item)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return <>
    <Panel title="Ficha e carteirinha">
      <div className="local-printable grid items-center gap-4 rounded-xl border border-gaucho-ink/15 p-5 sm:grid-cols-[1fr_auto]">
        <div className="space-y-2"><h3 className="font-display text-2xl font-black">{enrollment.participant.name}</h3>
          <p>{group.title} · {group.place}, {group.city}</p><p>Inscrição {enrollment.status === 'ATIVA' ? 'confirmada' : 'cancelada'}</p>
          <p className="text-sm">Matrícula em {localDate(enrollment.joinedAt)}</p>
          <p className="text-sm">Próxima aula: {next ? localDate(next.date) : 'Aulas encerradas'}</p></div>
        {enrollment.status === 'ATIVA' && (qrAllowed(data, enrollment) ? <div className="max-w-52 text-center"><TicketQrCode value={enrollment.qr} /><p className="mt-2 break-all text-xs">{enrollment.qr}</p></div> : <p className="max-w-52 rounded-xl bg-amber-50 p-3 text-center text-xs text-amber-900">QR da matrícula liberado quando as pendências forem resolvidas.</p>)}
      </div>
      <PrintButton label="Imprimir ficha" />
    </Panel>
    <Panel title="Frequência">
      <p className="text-sm">{group.lessons[0]?.status === 'ENCERRADA'
        ? `${attendanceCount(enrollment, 'PRESENTE')} presença(s) e ${attendanceCount(enrollment, 'FALTA')} falta(s) registradas.`
        : 'O histórico começa após o encerramento da primeira aula.'}</p>
      <ul className="divide-y divide-gaucho-ink/10">{group.lessons.map((lesson, index) => { const state = enrollment.attendance[lesson.id]?.state; return <li key={lesson.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
        <span>Aula {index + 1} · {new Date(lesson.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>
        {lesson.status !== 'ENCERRADA' ? <span className="text-gaucho-ink/55">{lesson.status === 'ABERTA' ? 'Em andamento' : 'Agendada'}</span>
          : <b className={state === 'PRESENTE' ? 'text-gaucho-green' : state === 'FALTA' ? 'text-gaucho-red' : ''}>{state ? attendanceLabel[state] : 'Sem registro'}</b>}
      </li>; })}</ul>
    </Panel>
    {!!notices.length && <Panel title="Avisos da turma"><ul className="space-y-3">{notices.map(item => <li key={item.key}><b>{item.title}</b><p className="text-sm">{item.text}</p></li>)}</ul></Panel>}
  </>;
}

function QuotaView({ group, enrollment, data }: { group: Group; enrollment: Enrollment; data: LocalData }) {
  const action = useLocalAction();
  const [selected, setSelected] = useState<string[]>([]);
  const [qr, setQr] = useState('');
  const requests = data.quotaRequests.filter(item => item.enrollmentId === enrollment.id);
  const expired = new Set(requests.filter(requestExpiry).flatMap(item => item.codes));
  const open = (ticket: Ticket) => ticket.finance === 'ABERTO' || (ticket.finance === 'RESERVADO' && expired.has(ticket.code));
  const { tickets, paid, pending, commitment, remaining, balance, exempt, links } = quotaSummary(data, enrollment, group);
  const tables = (data.eventTables ?? []).filter(table => table.eventId === group.rules.eventId && table.reservation?.enrollmentId === enrollment.id);
  const eligible = tickets.filter(ticket => open(ticket) && selected.includes(ticket.code));
  if (!enrollment.quotaIssued) return <Panel title="Ingressos aguardando a entrega">
    <p>{usesTickets(data, group) ? `A equipe entrega os ingressos na aula ${enrollment.conditions?.deliveryLesson ?? deliveryLesson(group)}, com a assinatura do recibo de recebimento.` : 'Esta turma ainda não tem ingressos configurados.'}</p>
    {termGate(data, group, enrollment, 'delivery') === null && <div className="space-y-3 rounded-lg bg-gaucho-gold/20 p-3"><p className="font-semibold">A entrega dos ingressos depende do Termo de Compromisso, que ainda não foi assinado.</p>
      <Link className={primary} href={`/minha-conta/inscricoes/${enrollment.id}/termo`}>Assinar Termo de Compromisso</Link></div>}
  </Panel>;
  return <>
    <Panel title="Ingressos atribuídos">
      <p className="text-sm"><b>{group.title}</b> · {data.events.find(event => event.id === group.rules.eventId)?.title ?? 'Evento a definir'} · {tickets.filter(ticket => ticket.finance !== 'CANCELADO').length} ingresso(s)</p>
      {enrollment.quotaPlan && pending.length > 0 && <p className={`rounded-lg p-3 text-sm font-semibold ${Date.parse(enrollment.quotaPlan.dueAt) < Date.now() ? 'bg-red-50 text-red-800' : 'bg-gaucho-gold/20'}`}>Prazo para o pagamento dos ingressos: {dueLabel(enrollment.quotaPlan)}{Date.parse(enrollment.quotaPlan.dueAt) < Date.now() ? ' · prazo encerrado, fale com a equipe' : ''}</p>}
      {exempt ? <p className="text-sm font-bold text-gaucho-green">Ingressos isentos (cortesia): sem compromisso de venda.</p>
        : <p className="text-sm">Compromisso de venda: <b>{commitment} ingresso(s)</b> · {remaining ? <>Faltam <b>{remaining}</b> pagamento(s) para cumprir.</> : 'Compromisso cumprido.'} Contam os ingressos entregues; adicionais e cortesias ficam de fora.</p>}
      {links.map(link => <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gaucho-gold/20 p-3 text-sm"><span>Link de pagamento de <b>{link.count} ingresso(s)</b> · {brl(link.total)} · válido até {localDate(link.expiresAt)}</span><a href={link.url} target="_blank" rel="noopener noreferrer" className={primary}>Pagar agora</a></div>)}
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-gaucho-paper/60 p-4 text-sm sm:grid-cols-4">
        {[[paid.length, 'Pagos'], [pending.filter(ticket => ticket.finance === 'RESERVADO' && !expired.has(ticket.code)).length, 'Em análise'], [pending.filter(open).length, 'Em aberto'], [brl(balance), 'A pagar']].map(([value, label]) =>
          <div key={label}><dt>{label}</dt><dd className="text-lg font-bold">{value}</dd></div>)}
      </dl>
      <div className="divide-y divide-gaucho-ink/10">{tickets.map(ticket => <div key={ticket.code} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
        <div className="min-w-0"><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0 accent-gaucho-green" aria-label={`Selecionar ${ticketLabel(ticket)}`}
          disabled={!open(ticket) || enrollment.status !== 'ATIVA'} checked={open(ticket) && selected.includes(ticket.code)} onChange={event => setSelected(current => event.target.checked ? [...current, ticket.code] : current.filter(code => code !== ticket.code))} />
          <b className="break-all">{ticketLabel(ticket)}{ticket.number && <span className="ml-2 font-mono text-xs font-normal text-gaucho-ink/60">{ticket.code}</span>}</b></label><p className="ml-8">{open(ticket) ? 'Em aberto' : ticket.finance === 'PAGO' ? 'Pago' : ticket.finance === 'CANCELADO' ? 'Cancelado' : 'Em análise'} · {brl(ticket.price)}{ticket.kind === 'CORTESIA' ? ' · Cortesia' : ticket.kind === 'EXTRA' ? ' · Adicional' : ''}{ticket.paidAt ? ` · Baixa em ${localDate(ticket.paidAt)}` : ''}</p></div>
        {ticket.finance === 'PAGO' && ticket.access === 'DISPONIVEL' && <button className={secondary} onClick={() => setQr(qr === ticket.code ? '' : ticket.code)}>{qr === ticket.code ? 'Ocultar QR' : 'Mostrar QR'}</button>}
        {ticket.access === 'UTILIZADO' && <span>Utilizado na entrada</span>}
        {qr === ticket.code && ticket.finance === 'PAGO' && ticket.access === 'DISPONIVEL' && <div className="w-full"><TicketQrCode value={ticket.code} /></div>}
      </div>)}</div>
      {/* No celular, a ação acompanha a rolagem acima da barra inferior enquanto houver ingressos marcados. */}
      <div style={eligible.length ? { bottom: 'calc(4rem + env(safe-area-inset-bottom))' } : undefined} className={`${eligible.length ? 'sticky z-10 -mx-2 rounded-xl border border-gaucho-ink/10 bg-white p-2 shadow-lg sm:static sm:mx-0 sm:border-0 sm:p-0 sm:shadow-none' : ''} flex flex-wrap items-center gap-3`}>
        {eligible.length > 0 && <p className="text-sm font-bold">{eligible.length} selecionado(s) · {brl(eligible.reduce((sum, item) => sum + item.price, 0))}</p>}
        <button className={primary} disabled={!eligible.length || action.busy || enrollment.status !== 'ATIVA'} onClick={() => void action.run(async () => {
          await requestQuota(enrollment.id, eligible.map(item => item.code));
          setSelected([]);
        }, 'Solicitação enviada ao financeiro.')}>Solicitar baixa dos selecionados</button>
      </div>
      <Feedback {...action} />
      <p className="text-sm text-gaucho-ink/70">A solicitação reserva os ingressos para análise. A baixa e o QR Code são liberados após a confirmação do financeiro.</p>
    </Panel>
    {tables.length > 0 && <Panel title="Suas mesas no baile"><ul className="grid gap-2 text-sm">{tables.map(table => <li key={table.id}>Mesa <b>{table.number}</b> · {table.reservation?.guests} pessoa(s) · {table.reservation?.status === 'PAGA' ? 'Paga' : 'Reservada, aguardando pagamento'}
      {table.reservation?.status !== 'PAGA' && table.reservation?.gateway?.invoiceUrl && <a href={table.reservation.gateway.invoiceUrl} target="_blank" rel="noopener noreferrer" className="ml-2 font-bold text-gaucho-green underline">Pagar a mesa</a>}</li>)}</ul></Panel>}
    {requests.length > 0 && <Panel title="Solicitações de baixa"><ul className="grid gap-3">{requests.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b pb-2 text-sm">
      <span>{localDate(item.createdAt)} · {item.codes.length} ingresso(s)</span><b>{requestExpiry(item) ? 'Expirada' : quotaStatus[item.status]} · {brl(item.total)}</b>
    </li>)}</ul></Panel>}
  </>;
}

function GraduationView({ group, enrollment, base }: { group: Group; enrollment: Enrollment; base: string }) {
  const action = useLocalAction();
  const defaults: Graduation = enrollment.graduation ?? { certificateName: enrollment.participant.name, partner: enrollment.participant.partner,
    sponsorOne: enrollment.participant.sponsorOne, sponsorTwo: enrollment.participant.sponsorTwo };
  return <Panel title="Dados da cerimônia">
    {!mayGraduate(group, enrollment) ? <p>A formatura é liberada após o encerramento da aula {group.rules.graduationLesson}.</p> : <>
      <p>{group.rules.ceremony || 'A cerimônia ainda não foi anunciada.'}</p>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(() => saveGraduation(enrollment.id, Object.fromEntries(fields) as Graduation), 'Dados da formatura salvos.');
      }}>
        {([['certificateName', 'Nome no certificado'], ['partner', 'Nome do par'], ['sponsorOne', 'Primeiro padrinho ou madrinha'], ['sponsorTwo', 'Segundo padrinho ou madrinha']] as const)
          .map(([field, label]) => <Field key={field} label={label} name={field} defaultValue={defaults[field]} disabled={Boolean(enrollment.certificate)} required={field === 'certificateName'} />)}
        {!enrollment.certificate && <button className={`${primary} w-fit`} disabled={action.busy}>Salvar dados da formatura</button>}
      </form>
      <Feedback {...action} />
      {(enrollment.graduation || enrollment.certificate) && <Link href={`${base}/certificado`} className={secondary}>{enrollment.certificate ? 'Abrir certificado' : 'Ver prévia do certificado'}</Link>}
    </>}
  </Panel>;
}

function Certificate({ enrollment, base }: { enrollment: Enrollment; base: string }) {
  const value = enrollment.certificate ?? enrollment.graduation;
  return <Panel title={enrollment.certificate ? 'Certificado emitido' : 'Prévia do certificado'}>
    {!value ? <p>Preencha os dados da formatura para abrir a prévia.</p> : <article className="local-printable rounded-lg border-2 border-gaucho-green/35 bg-gaucho-snow p-8 text-center">
      <p className="font-script text-3xl text-gaucho-green">Coração Gaúcho</p>
      <h3 className="my-5 font-display text-4xl font-black">{value.certificateName}</h3>
      {enrollment.certificate ? <div className="space-y-2"><p>{enrollment.certificate.course}</p>
        <p>Emissão em {localDate(enrollment.certificate.issuedAt)}</p><p className="break-all text-sm">{enrollment.certificate.code}</p></div>
        : <p>Prévia para conferência. A versão definitiva depende da autorização da equipe.</p>}
      {!serverDataMode && <p className="mt-3 text-sm">Ambiente de demonstração</p>}
    </article>}
    {enrollment.certificate && <PrintButton label="Imprimir certificado / salvar PDF" />}
    <Link href={`${base}/formatura`} className={secondary}>Voltar à formatura</Link>
  </Panel>;
}
