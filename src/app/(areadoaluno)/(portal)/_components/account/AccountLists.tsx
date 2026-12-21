'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { meService, type CustomerOrder, type QuotaView } from '@/app/_shared/services/account/meService';
import { TicketQrCode } from './TicketQrCode';
import { TicketPdfButton } from './TicketPdfButton';
import { ticketValues } from '@/app/_shared/services/local/documents';
import type { TicketValues } from '@/app/_shared/services/documents/templates';
import { Feedback, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { browserDataMode } from '@/app/_shared/services/local/mode';
import { studentQuotaEnrollments } from '@/app/_shared/services/local/studentTickets';
import { ticketNumberLabel } from '@/app/_shared/services/local/tickets';
import { StudentQuotaSummary } from './StudentQuotaSummary';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

type Loadable<T> = { data: T | null; error: string };

export function OrdersList() {
  const [state, setState] = useState<Loadable<CustomerOrder[]>>({ data: null, error: '' });

  useEffect(() => {
    meService.orders()
      .then((response) => setState({ data: response.data, error: '' }))
      .catch((error) => setState({ data: [], error: error instanceof Error ? error.message : 'Não foi possível carregar seus pedidos.' }));
  }, []);

  if (!state.data) return <Loading />;
  if (state.error) return <ErrorState title="Não foi possível carregar seus pedidos" message={state.error} />;
  if (!state.data.length) return <Empty title="Você ainda não realizou nenhuma compra" text="Quando você finalizar uma compra, o pedido e o pagamento aparecerão aqui." />;

  return (
    <div className="space-y-4">
      {state.data.map((order) => (
        <Link key={order.id} href={`/minha-conta/pedidos/${order.id}`} className="block rounded-xl border border-black/5 bg-white p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-gaucho-red">Pedido</span>
              <h2 className="mt-1 text-xl font-black">{order.code}</h2>
              <p className="mt-1 text-sm text-black/55">Realizado em {new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-gaucho-gold/20 px-3 py-1 text-xs font-black text-gaucho-green">{order.statusLabel}</span>
              <strong className="mt-2 block text-xl">{money.format(Number(order.total))}</strong>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t pt-4 text-sm">
            <span className="text-black/55">{order.items?.length ?? 0} {(order.items?.length ?? 0) === 1 ? 'item' : 'itens'}</span>
            <b className="text-gaucho-green">Ver detalhes →</b>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function TicketsList() {
  return browserDataMode ? <StudentTicketsList /> : <PurchasedTicketsList />;
}

function StudentTicketsList() {
  const { data, error } = useLocalData();
  if (error) return <Feedback error={error} />;
  if (!data) return <Loading />;
  const enrollments = studentQuotaEnrollments(data);
  const tickets = data.tickets.filter(ticket => Boolean(data.session) && !ticket.enrollmentId && ticket.accountId === data.session && ticket.finance === 'PAGO');
  if (!enrollments.length && !tickets.length) return <Empty title="Nenhum ingresso disponível" text="Seus ingressos comprados aparecem após a confirmação do pagamento. Os ingressos da turma aparecem quando habilitados pela equipe para a sua turma." />;
  return <div className="grid gap-5">{enrollments.map(enrollment => <StudentQuotaSummary key={enrollment.id} data={data} enrollment={enrollment} group={data.groups.find(group => group.id === enrollment.groupId)!} />)}
    {tickets.length > 0 && <section className="grid gap-4"><h2 className="font-display text-xl font-bold">Ingressos comprados</h2><Cards kind="ticket" data={tickets.map(ticket => { const event = data.events.find(item => item.id === ticket.eventId); return { id: ticket.code, numero: ticketNumberLabel(ticket.number), qrcode: ticket.code, holder: ticket.holder, status: ticket.access, statusLabel: ticket.access === 'UTILIZADO' ? 'Utilizado' : ticket.access === 'INVALIDO' ? 'Inválido' : 'Disponível', evento: { nome: event?.title, local: event?.place, cidade: event?.city }, documento: ticket.access === 'INVALIDO' ? undefined : ticketValues(data, ticket) ?? undefined }; })} /></section>}
  </div>;
}

// Ingressos comprados e cotas da turma, montados no servidor (GET /api/me/tickets) com os dados de quem está logado.
function PurchasedTicketsList() {
  const [state, setState] = useState<Loadable<{ tickets: Array<Record<string, unknown>>; quotas: QuotaView[] }>>({ data: null, error: '' });

  useEffect(() => {
    meService.tickets()
      .then((response) => setState({ data: { tickets: response.data ?? [], quotas: response.quotas ?? [] }, error: '' }))
      .catch((error) => setState({ data: { tickets: [], quotas: [] }, error: error instanceof Error ? error.message : 'Não foi possível carregar seus ingressos.' }));
  }, []);

  if (!state.data) return <Loading />;
  if (state.error) return <ErrorState title="Não foi possível carregar seus ingressos" message={state.error} />;
  const { tickets, quotas } = state.data;
  if (!tickets.length && !quotas.length) return <Empty title="Você ainda não possui ingressos" text="Ingressos pagos e válidos aparecem aqui com o QR Code para acesso ao evento. Os ingressos da turma aparecem quando a equipe libera." />;
  return <div className="grid gap-8">
    {quotas.map(quota => <QuotaSection key={quota.enrollmentId} quota={quota} />)}
    {tickets.length > 0 && <section className="grid gap-4" aria-labelledby="ingressos-comprados"><h2 id="ingressos-comprados" className="font-display text-xl font-bold">Ingressos comprados</h2><Cards data={tickets} kind="ticket" /></section>}
  </div>;
}

const dateLabel = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : '';
const kindLabel: Record<string, string> = { COTA: 'Da turma', EXTRA: 'Adicional', CORTESIA: 'Cortesia', VENDA: 'Ingresso' };

function QuotaSection({ quota }: { quota: QuotaView }) {
  const valid = quota.tickets.filter(ticket => ticket.qrcode);
  const waiting = quota.tickets.filter(ticket => !ticket.qrcode && ticket.finance !== 'CANCELADO');
  const titleId = `cota-${quota.enrollmentId}`;
  return <section className="grid gap-4 rounded-2xl border border-black/5 bg-white p-5 shadow-lg" aria-labelledby={titleId}>
    <div><span className="text-xs font-black uppercase tracking-wider text-gaucho-red">Ingressos da turma</span><h2 id={titleId} className="mt-1 text-xl font-black">{quota.turma}</h2>
      <p className="text-sm text-black/60">{[quota.evento.nome, dateLabel(quota.evento.data), quota.evento.local, quota.evento.cidade].filter(Boolean).join(' • ')}{quota.aluno ? ` · ${quota.aluno}` : ''}</p></div>
    {quota.issued ? <>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{([['Entregues', quota.delivered], ['Pagos', quota.paid], ['Aguardando baixa', quota.pending], ['Saldo em aberto', money.format(quota.balance)]] as const).map(([label, value]) => <div key={label} className="rounded-xl bg-gaucho-paper/60 px-3 py-2"><dt className="text-black/60">{label}</dt><dd className="text-lg font-black tabular-nums">{value}</dd></div>)}</dl>
      {quota.exempt ? <p className="text-sm font-bold text-gaucho-green">Ingressos isentos (cortesia): sem compromisso de venda.</p> : <p className="text-sm">Compromisso: <b>{quota.commitment} ingresso(s)</b>{quota.remaining > 0 ? <> · faltam <b>{quota.remaining}</b> pagamento(s)</> : ' · cumprido'}.</p>}
      {quota.links?.map(link => <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gaucho-gold/20 p-3 text-sm"><span>Link de pagamento de <b>{link.count} ingresso(s)</b> · {money.format(link.total)} · válido até {dateLabel(link.expiresAt)}</span><a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg bg-gaucho-green px-4 font-bold text-white hover:bg-gaucho-ink">Pagar agora</a></div>)}
      {valid.length > 0 && <div className="grid gap-4 sm:grid-cols-2">{valid.map(ticket => <article key={ticket.id} className="rounded-xl border border-black/10 p-4">
        <span className="text-xs font-black text-gaucho-red">{(kindLabel[ticket.kind] ?? 'Ingresso').toUpperCase()}{ticket.numero ? ` Nº ${ticket.numero}` : ''}</span>
        <p className="mt-1 text-sm font-bold text-gaucho-green">{ticket.statusLabel}</p>
        {ticket.holder && <p className="text-sm text-black/65">Portador: {ticket.holder}</p>}
        <div className="mt-3 rounded-xl border border-dashed border-black/15 p-3 text-center"><TicketQrCode value={ticket.qrcode!} /><p className="mt-2 break-all text-xs text-black/55">Código: {ticket.qrcode}</p>{ticket.documento && <TicketPdfButton values={ticket.documento} />}</div>
      </article>)}</div>}
      {waiting.length > 0 && <div><h3 className="text-sm font-black">Aguardando baixa ({waiting.length})</h3><p className="text-xs text-black/60">O QR Code aparece quando a equipe confirmar o pagamento do ingresso.</p>
        <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">{waiting.map(ticket => <li key={ticket.id} className="flex items-center justify-between gap-2 rounded-lg bg-gaucho-paper/60 px-3 py-2"><span className="min-w-0 truncate font-mono text-xs" title={ticket.id}>{ticket.numero ? `Nº ${ticket.numero}` : ticket.id}</span><span className="shrink-0 text-xs font-bold">{ticket.statusLabel} · {money.format(ticket.price)}</span></li>)}</ul></div>}
      <Link href={`/minha-conta/inscricoes/${quota.enrollmentId}/cota`} className="inline-flex w-fit items-center rounded-lg bg-gaucho-green px-4 py-2.5 text-sm font-bold text-white hover:bg-gaucho-ink">Pedir baixa dos ingressos vendidos</Link>
    </> : <p className="text-sm">Seus ingressos da turma ainda não foram entregues. A equipe entrega os ingressos na aula, com a assinatura do recibo.</p>}
  </section>;
}

export function EnrollmentsList() {
  const [state, setState] = useState<Loadable<Array<Record<string, unknown>>>>({ data: null, error: '' });

  useEffect(() => {
    meService.enrollments()
      .then((response) => setState({ data: response.data, error: '' }))
      .catch((error) => setState({ data: [], error: error instanceof Error ? error.message : 'Não foi possível carregar suas inscrições.' }));
  }, []);

  if (!state.data) return <Loading />;
  if (state.error) return <ErrorState title="Não foi possível carregar suas inscrições" message={state.error} />;
  if (!state.data.length) return <Empty title="Você ainda não possui inscrições" text="Suas inscrições confirmadas em cursos aparecerão aqui." />;
  return <Cards data={state.data} kind="enrollment" />;
}

function Cards({ data, kind }: { data: Array<Record<string, unknown>>; kind: 'ticket' | 'enrollment' }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {data.map((item) => {
        const event = item.evento as Record<string, unknown> | undefined;
        return (
          <article key={String(item.id)} className="rounded-xl border border-black/5 bg-white p-5 shadow-lg">
            <span className="text-xs font-black text-gaucho-red">{kind === 'ticket' ? `INGRESSO${typeof item.numero === 'string' && item.numero ? ` Nº ${item.numero}` : ''}` : 'INSCRIÇÃO'}</span>
            <h2 className="mt-2 text-xl font-black">{String(event?.nome ?? 'Coração Gaúcho')}</h2>
            <p className="mt-2 text-sm text-black/55">{[event?.local, event?.cidade].filter(Boolean).map(String).join(' • ')}</p>
            {typeof item.holder === 'string' && item.holder && <p className="mt-2 text-sm text-black/65">Portador: {item.holder}</p>}
            <span className="mt-4 inline-block rounded-full bg-gaucho-gold/20 px-3 py-1 text-xs font-black text-gaucho-green">{String(item.statusLabel ?? item.status)}</span>
            {kind === 'ticket' && item.status !== 'INVALIDO' && (
              <div className="mt-4 rounded-xl border border-dashed border-black/15 p-3 text-center">
                <TicketQrCode value={String(item.qrcode ?? item.id)} />
                <p className="mt-2 break-all text-xs text-black/55">Código: {String(item.qrcode ?? item.id)}</p>
                {item.documento ? <TicketPdfButton values={item.documento as TicketValues} /> : null}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Loading() {
  return <div className="h-48 animate-pulse rounded-xl bg-black/10" />;
}

function Empty({ title, text }: { title: string; text: string }) {
  return <div className="rounded-xl border border-dashed border-black/15 bg-white p-8 text-center shadow-lg"><h2 className="text-xl font-black">{title}</h2><p className="mx-auto mt-2 max-w-lg text-black/60">{text}</p></div>;
}

function ErrorState({ title, message }: { title: string; message: string }) {
  return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800"><h2 className="font-black">{title}</h2><p className="mt-1 text-sm">{message}</p><button onClick={() => location.reload()} className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-bold">Tentar novamente</button></div>;
}
