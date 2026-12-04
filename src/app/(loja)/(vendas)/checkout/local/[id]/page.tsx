'use client';

import Link from 'next/link';
import { AnimatedPayment } from '@/app/(loja)/(vendas)/_components/checkout/AnimatedPayment';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { Feedback, primary, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { localDataMode } from '@/app/_shared/services/local/mode';

export default function LocalPayment({ params }: { params: { id: string } }) {
  const { user, loading } = useAuth();
  const { data, error } = useLocalData();
  const order = data?.orders.find(item => item.id === Number(params.id) && item.accountId === user?.id);
  return <main className="min-h-screen bg-gaucho-paper text-gaucho-ink"><Header />
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-20 pt-32 sm:px-5">
      <h1 className="font-display text-3xl font-black sm:text-4xl">Finalizar pagamento</h1>
      {!localDataMode ? <p>Este fluxo está disponível no modo local.</p> : error ? <Feedback error={error} /> : loading || !data ? <div className="h-96 animate-pulse rounded-3xl bg-black/10" /> :
        !user ? <Link className={primary} href={`/login?returnTo=${encodeURIComponent(`/checkout/local/${params.id}`)}`}>Entre para consultar o pedido</Link> :
        order ? <AnimatedPayment key={order.id} order={order} /> : <p>Pedido não encontrado nesta conta.</p>}
    </div>
  </main>;
}
