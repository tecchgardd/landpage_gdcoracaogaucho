'use client';

import { serverDataMode } from '@/app/_shared/services/local/mode';
import Link from 'next/link';
import { useState } from 'react';
import { brl, Feedback, Field, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { attendanceCount, currentAcceptance, mayGraduate, requestQuota, saveGraduation } from '@/app/_shared/services/local/workflow';
import { requestMoreTickets } from '@/app/_shared/services/local/course';
import { useNow } from '@/app/(admin)/admin/_components/useNow';
import { quotaGlossary, quotaRequestStudentLabel, quotaStatusLabel } from '@/app/(admin)/admin/_components/quotaRows';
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
    <nav aria-label="Etapas da matrícula" className="flex flex-wrap gap-2 print:hidden">
      {[['ficha', 'Ficha e frequência'], ['termo', 'Termo'], ['documentos', 'Documentos'], ...(quotaVisible ? [['cota', 'Ingressos']] : []), ['formatura', 'Formatura']].map(([key, label]) =>
        <Link key={key} aria-current={section === key ? 'page' : undefined} href={key === 'ficha' ? base : `${base}/${key}`} className={section === key ? primary : secondary}>{label}</Link>)}
    </nav>
    <PendingNotice data={data} enrollment={enrollment} base={base} />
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
      <ul className="divide-y divide-gaucho-ink/10">{group.lessons.map((lesson, index) => <li key={lesson.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 text-sm">
        <span>Aula {index + 1} · {localDate(lesson.date)}</span>
        <b>{lesson.status !== 'ENCERRADA' ? 'Aguardando encerramento'
          : enrollment.attendance[lesson.id] ? attendanceLabel[enrollment.attendance[lesson.id].state] : 'Sem registro'}</b>
      </li>)}</ul>
    </Panel>
    {!!notices.length && <Panel title="Avisos da turma"><ul className="space-y-3">{notices.map(item => <li key={item.key}><b>{item.title}</b><p className="text-sm">{item.text}</p></li>)}</ul></Panel>}
  </>;
}

function QuotaView({ group, enrollment, data }: { group: Group; enrollment: Enrollment; data: LocalData }) {
  const action = useLocalAction();
  const [selected, setSelected] = useState<string[]>([]);
  const [qr, setQr] = useState('');
  const now = useNow();
  const requests = data.quotaRequests.filter(item => item.enrollmentId === enrollment.id);
  const open = (ticket: Ticket) => ticket.finance === 'ABERTO' && ticket.access === 'DISPONIVEL' && ticket.kind !== 'CORTESIA';
  const { tickets, paid, pending, commitment, remaining, balance } = quotaSummary(data, enrollment, group);
  const sales = tickets.filter(ticket => ticket.kind !== 'CORTESIA' && ticket.finance !== 'CANCELADO');
  const courtesies = tickets.filter(ticket => ticket.kind === 'CORTESIA' && ticket.finance !== 'CANCELADO').length;
  const suspended = restrictionsOf(data, enrollment).suspended;
  const blockedWhy = enrollment.status !== 'ATIVA' ? 'A inscrição não está ativa.' : suspended ? 'Sua inscrição está bloqueada: a solicitação de baixa fica indisponível até a equipe reativar o cadastro.' : '';
  const tables = (data.eventTables ?? []).filter(table => table.eventId === group.rules.eventId && table.reservation?.enrollmentId === enrollment.id);
  const eligible = tickets.filter(ticket => open(ticket) && selected.includes(ticket.code));
  if (!enrollment.quotaIssued) return <Panel title="Ingressos aguardando liberação">
    <p>{group.rules.quotaSize ? `A partir da aula ${group.rules.quotaLesson} (quando ela for aberta), conforme as regras desta turma e a disponibilidade de ingressos.` : 'Esta turma ainda não tem ingressos configurados.'}</p>
    {group.rules.requireTerm && !currentAcceptance(data, enrollment) && <div className="space-y-3 rounded-lg bg-gaucho-gold/20 p-3"><p className="font-semibold">O seu Termo de Compromisso ainda não foi assinado.</p>
      <Link className={primary} href={`/minha-conta/inscricoes/${enrollment.id}/termo`}>Assinar Termo de Compromisso</Link></div>}
  </Panel>;
  return <>
    <Panel title="Ingressos atribuídos">
      <p className="text-sm"><b>{group.title}</b> · {data.events.find(event => event.id === group.rules.eventId)?.title ?? 'Evento a definir'}</p>
      {enrollment.quotaPlan && pending.length > 0 && <p className={`rounded-lg p-3 text-sm font-semibold ${Date.parse(enrollment.quotaPlan.dueAt) < now ? 'bg-red-50 text-red-800' : 'bg-gaucho-gold/20'}`}>Prazo para o pagamento dos ingressos: {dueLabel(enrollment.quotaPlan)}{Date.parse(enrollment.quotaPlan.dueAt) < now ? ' · prazo encerrado, fale com a equipe' : ''}</p>}
      <p className="text-sm">Compromisso de venda: <b>{commitment} ingresso(s)</b> · Faltam <b>{remaining}</b> pagamento(s) para cumprir. Cortesias não contam como venda.</p>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-gaucho-paper/60 p-4 text-sm sm:grid-cols-5">
        {[[sales.length, `${quotaGlossary.ENTREGUE}s`], [paid.length, `${quotaGlossary.PAGO}s`], [pending.filter(ticket => ticket.finance === 'ABERTO').length, quotaGlossary.ABERTO], [pending.filter(ticket => ticket.finance === 'RESERVADO').length, quotaGlossary.RESERVADO], [brl(balance), 'Valor a pagar']].map(([value, label]) =>
          <div key={label}><dt>{label}</dt><dd className="text-lg font-bold">{value}</dd></div>)}
      </dl>
      <div className="divide-y divide-gaucho-ink/10">{tickets.map(ticket => <div key={ticket.code} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
        <div className="min-w-0"><label className="flex items-center gap-2"><input type="checkbox" aria-label={`Selecionar ${ticketLabel(ticket)}`}
          disabled={!open(ticket) || Boolean(blockedWhy)} checked={open(ticket) && selected.includes(ticket.code)} onChange={event => setSelected(current => event.target.checked ? [...current, ticket.code] : current.filter(code => code !== ticket.code))} />
          <b className="break-all">{ticket.number ? ticketLabel(ticket) : 'Ingresso sem número'}{ticket.number && ticket.finance === 'PAGO' && ticket.access === 'DISPONIVEL' && <span className="ml-2 font-mono text-xs font-normal text-gaucho-ink/60">{ticket.code}</span>}</b></label><p className="ml-6 mt-1">{quotaStatusLabel(ticket)} · {brl(ticket.price)}{ticket.kind === 'CORTESIA' ? ' · Cortesia' : ticket.kind === 'EXTRA' ? ' · Adicional' : ''}{ticket.paidAt ? ` · Baixa em ${localDate(ticket.paidAt)}` : ''}</p></div>
        {ticket.finance === 'PAGO' && ticket.access === 'DISPONIVEL' && <button className={secondary} onClick={() => setQr(qr === ticket.code ? '' : ticket.code)}>{qr === ticket.code ? 'Ocultar QR' : 'Mostrar QR'}</button>}
        {ticket.access === 'UTILIZADO' && <span>Utilizado na entrada</span>}
        {qr === ticket.code && ticket.finance === 'PAGO' && ticket.access === 'DISPONIVEL' && <div className="w-full"><TicketQrCode value={ticket.code} /></div>}
      </div>)}</div>
      {eligible.length > 0 && <p className="text-sm font-bold">{eligible.length} selecionado(s) · {brl(eligible.reduce((sum, item) => sum + item.price, 0))}</p>}
      {blockedWhy && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{blockedWhy}</p>}
      <button className={primary} disabled={!eligible.length || action.busy || Boolean(blockedWhy)} onClick={() => void action.run(async () => {
        await requestQuota(enrollment.id, eligible.map(item => item.code));
        setSelected([]);
      }, 'Solicitação enviada ao financeiro.')}>Solicitar baixa dos selecionados</button>
      <Feedback {...action} />
      <p className="text-sm text-gaucho-ink/70">A solicitação deixa os ingressos aguardando a resposta da equipe. O QR Code aparece quando o pagamento é confirmado.{courtesies ? ` Cortesias (${courtesies}) não contam como venda.` : ''}</p>
    </Panel>
    <MoreTickets data={data} enrollment={enrollment} blockedWhy={blockedWhy} />
    <Panel title="Mesas da turma"><p className="text-sm">Limite: {group.details?.tableLimit ?? 2} mesa(s) por aluno. Reservas são confirmadas pela equipe.</p>{tables.length ? <ul className="grid gap-2 text-sm">{tables.map(table => <li key={table.id}>Mesa <b>{table.number}</b> · {table.reservation?.guests} pessoa(s) · Reserva confirmada</li>)}</ul> : <p className="text-sm text-gaucho-ink/70">Nenhuma mesa reservada para esta inscrição.</p>}</Panel>
    {requests.length > 0 && <Panel title="Solicitações de baixa"><ul className="grid gap-3">{requests.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b pb-2 text-sm">
      <span>{localDate(item.createdAt)} · {item.codes.length} ingresso(s)</span><b>{quotaRequestStudentLabel(item.status)} · {brl(item.total)}</b>
    </li>)}</ul></Panel>}
  </>;
}

// Pedido de mais ingressos: vira uma ocorrência para a equipe e fica pendente até a resposta (um pedido aberto por vez).
function MoreTickets({ data, enrollment, blockedWhy }: { data: LocalData; enrollment: Enrollment; blockedWhy: string }) {
  const action = useLocalAction();
  const [quantity, setQuantity] = useState('5');
  const [message, setMessage] = useState('');
  const asks = (data.incidents ?? []).filter(item => item.kind === 'PEDIDO_INGRESSOS' && item.enrollmentId === enrollment.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const waiting = asks.find(item => !item.answeredAt && !item.decision);
  const amount = Number(quantity);
  const valid = quantity !== '' && Number.isInteger(amount) && amount >= 1 && amount <= 30;
  const why = blockedWhy || (waiting ? 'Você já tem um pedido aguardando a resposta da equipe.' : '');
  return <Panel title="Pedir mais ingressos">
    {why ? <p role="status" className="rounded-lg bg-gaucho-gold/20 p-3 text-sm font-semibold">{why}</p>
      : <form className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start" onSubmit={submit => {
        submit.preventDefault();
        if (!valid) return;
        void action.run(async () => { await requestMoreTickets(enrollment.id, amount, message.trim() || undefined); setMessage(''); return true; }, 'Pedido enviado. A equipe responde por aqui e pelo WhatsApp.');
      }}>
        <Field label="Quantidade" type="number" inputMode="numeric" min={1} max={30} required value={quantity} disabled={action.busy} onChange={change => setQuantity(change.target.value)} />
        <label className="grid gap-1.5 text-sm font-semibold">Mensagem para a equipe (opcional)<textarea className="min-h-11 rounded-lg border border-gaucho-ink/20 px-3 py-2 font-normal" rows={2} maxLength={300} value={message} disabled={action.busy} onChange={change => setMessage(change.target.value)} placeholder="Ex.: vendi todos e tenho mais interessados" /></label>
        {!valid && <p role="alert" className="text-sm font-semibold text-red-800 sm:col-span-2">Informe de 1 a 30 ingressos.</p>}
        <button className={`${primary} w-fit sm:col-span-2`} disabled={action.busy || !valid}>{action.busy ? 'Enviando…' : `Pedir ${valid ? amount : ''} ingresso(s)`}</button>
      </form>}
    <Feedback error={action.error} message={action.message} />
    {asks.length > 0 && <ul className="grid gap-2 text-sm">{asks.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b pb-2">
      <span>{localDate(item.createdAt)} · {item.quantity ?? '—'} ingresso(s){item.message ? ` · “${item.message}”` : ''}</span>
      <b>{item.decision === 'ENCAMINHADA' ? `Entregue${item.resolution ? `: ${item.resolution}` : ''}` : item.decision === 'ARQUIVADA' ? `Recusado${item.resolution ? `: ${item.resolution}` : ''}` : 'Aguardando resposta da equipe'}</b>
    </li>)}</ul>}
  </Panel>;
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
