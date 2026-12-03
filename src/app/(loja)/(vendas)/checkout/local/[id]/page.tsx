'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { brl, Feedback, Field, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { retryOrder, selectPayment } from '@/app/_shared/services/local/commerce';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { orderLabel } from '@/app/_shared/services/local/transport';
import type { LocalOrder } from '@/app/_shared/services/local/types';

export default function LocalPayment({ params }: { params: { id: string } }) {
  const { user, loading } = useAuth();
  const { data, error } = useLocalData();
  const order = data?.orders.find(item => item.id === Number(params.id) && item.accountId === user?.id);
  return <main className="min-h-screen bg-gaucho-paper text-gaucho-ink"><Header />
    <div className="mx-auto max-w-3xl space-y-6 px-5 pb-20 pt-36">
      <h1 className="font-display text-4xl font-black">Pagamento de demonstração</h1>
      {!localDataMode ? <p>Este fluxo está disponível no modo local.</p> : error ? <Feedback error={error} /> : loading || !data ? <p>Carregando pedido…</p> :
        !user ? <Link className={primary} href={`/login?returnTo=${encodeURIComponent(`/checkout/local/${params.id}`)}`}>Entre para consultar o pedido</Link> :
        order ? <PaymentForm key={order.id} order={order} /> : <p>Pedido não encontrado nesta conta.</p>}
    </div>
  </main>;
}

function PaymentForm({ order }: { order: LocalOrder }) {
  const action = useLocalAction();
  const [method, setMethod] = useState(order.method ?? 'PIX');
  const [holders, setHolders] = useState<Record<string, string[]>>(order.holders ?? {});
  const status = orderStatus(order);
  return <>
    <Panel title={`Pedido CG-${String(order.id).padStart(4, '0')}`}>
      <p className="font-bold text-gaucho-green">{orderLabel(order)}</p>
      <ul className="divide-y divide-gaucho-ink/10">{order.items.map(item => <li key={item.key ?? item.name} className="flex justify-between gap-4 py-2"><span>{item.quantity} × {item.name}</span><b>{brl(item.total)}</b></li>)}</ul>
      {order.participants && <p className="text-sm">Participantes: {order.participants.map(person => person.name).join(', ')}.</p>}
      <p className="text-lg font-bold">Total {brl(order.total)}</p>
      {status === 'PENDENTE' && <p className="text-sm">Reserva até {localDate(order.expiresAt)}.</p>}
      {status === 'PAGO' && <div className="flex flex-wrap gap-2">
        <Link href={order.participants ? '/minha-conta/inscricoes' : '/minha-conta/ingressos'} className={primary}>{order.participants ? 'Consultar minhas inscrições' : 'Consultar meus ingressos'}</Link>
        {order.items.some(item => item.courseId) && <Link href="/minha-conta/cursos" className={secondary}>Abrir meus cursos</Link>}
      </div>}
    </Panel>
    {status === 'PENDENTE' && <Panel title="Forma de pagamento">
      <form className="grid gap-4" onSubmit={event => {
        event.preventDefault();
        void action.run(() => selectPayment(order.id, method, holders), 'Forma de pagamento registrada. Aguarde a confirmação no painel financeiro.');
      }}>
        <fieldset className="flex flex-wrap gap-5"><legend className="sr-only">Selecione a forma de pagamento</legend>
          {(['PIX', 'CARTAO'] as const).map(value => <label key={value} className="font-bold"><input type="radio" name="method" className="mr-2 accent-gaucho-green" checked={method === value} onChange={() => setMethod(value)} />{value === 'PIX' ? 'Pix' : 'Cartão'}</label>)}
        </fieldset>
        {order.items.filter(item => item.itemType === 'EVENT').map(item => <fieldset key={item.eventId} className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-bold">{item.name}</legend>
          {Array.from({ length: item.quantity }, (_, index) => <Field key={index} label={`Portador do ingresso ${index + 1} (opcional)`} maxLength={100}
            value={holders[String(item.eventId)]?.[index] ?? ''} onChange={event => {
              const value = event.target.value;
              setHolders(previous => ({ ...previous, [String(item.eventId)]: Array.from({ length: item.quantity }, (_, pos) => pos === index ? value : previous[String(item.eventId)]?.[pos] ?? '') }));
            }} />)}
        </fieldset>)}
        <p className="text-sm text-gaucho-ink/70">Nenhum dado bancário é necessário. A equipe simula a confirmação no painel financeiro.</p>
        <button className={`${primary} w-fit`} disabled={action.busy}>Registrar forma de pagamento</button>
      </form>
    </Panel>}
    {['EXPIRADO', 'FALHOU', 'CANCELADO'].includes(status) && <button className={primary} disabled={action.busy} onClick={() => void action.run(() => retryOrder(order.id), 'Reserva reaberta.')}>Reabrir reserva</button>}
    <Feedback {...action} />
    <Link className="font-bold text-gaucho-green" href={`/minha-conta/pedidos/${order.id}`}>Ver histórico do pedido</Link>
  </>;
}
