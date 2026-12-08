'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { brl, localDate, primary } from '@/app/_shared/components/local/LocalUi';
import { meService, type CustomerOrder } from '@/app/_shared/services/account/meService';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { localChanged, localKey } from '@/app/_shared/services/local/storage';
import { OrderReceipt } from './OrderReceipt';

export function OrderDetails({ id }: { id: number }) {
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    function refresh() {
      meService.order(id).then(result => { if (active) { setOrder(result); setError(false); } })
        .catch(() => { if (active) setError(true); });
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === localKey) refresh();
    }
    refresh();
    if (localDataMode) {
      window.addEventListener(localChanged, refresh);
      window.addEventListener('storage', sync);
    }
    return () => {
      active = false;
      window.removeEventListener(localChanged, refresh);
      window.removeEventListener('storage', sync);
    };
  }, [id]);

  if (error) return <p className="rounded-xl bg-red-50 p-6 text-red-700">Pedido não encontrado ou não pertence a esta conta.</p>;
  if (!order || order.id !== id) return <div className="h-60 animate-pulse rounded-xl bg-black/10" />;

  const people = Array.isArray(order.participants) ? order.participants.map(String) : [];
  const canResume = localDataMode && ['PENDENTE', 'FALHOU', 'EXPIRADO', 'CANCELADO'].includes(order.paymentStatus ?? '');
  return <div className="space-y-5">
    <section className="space-y-3 rounded-xl bg-white p-6 shadow-lg">
      <p className="text-sm text-black/55">{order.code} · {localDate(order.createdAt)}</p>
      <h2 className="text-2xl font-black">{order.statusLabel}</h2>
      <p>Forma de pagamento: <b>{order.paymentMethod ?? 'Não informada'}</b></p>
      {people.length > 0 && <p className="text-sm">Participantes: {people.join(', ')}.</p>}
      {canResume && <Link href={`/checkout/local/${order.id}`} className={primary}>Acompanhar pagamento</Link>}
    </section>
    <section className="rounded-xl bg-white p-6 shadow-lg">
      <h2 className="text-xl font-black">Itens</h2>
      {order.items.map((raw, index) => {
        const item = raw as { id?: number; description?: string; quantity?: number; unitPrice?: number; total?: number };
        return <div key={item.id ?? index} className="mt-4 flex justify-between gap-3 border-t pt-4">
          <div><b>{item.description}</b><p className="text-sm text-black/55">{item.quantity} × {brl(Number(item.unitPrice))}</p></div>
          <b>{brl(Number(item.total))}</b>
        </div>;
      })}
      <p className="mt-5 flex justify-between border-t pt-4 text-xl"><span>Total</span><b>{brl(order.total)}</b></p>
    </section>
    {localDataMode && order.paymentStatus === 'PAGO' && <OrderReceipt id={order.id} />}
  </div>;
}
