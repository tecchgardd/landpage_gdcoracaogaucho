'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { PaymentCard, StageIcon, type PaymentStage } from '@/app/(loja)/(vendas)/_components/checkout/PaymentCard';
import { CheckoutSteps } from '@/app/(loja)/(vendas)/_components/checkout/CheckoutLayout';
import { meService, type PaymentStatus } from '@/app/_shared/services/account/meService';
import { forgetCheckoutOrder, recoverCheckoutOrder } from '@/app/(loja)/(vendas)/_services/checkoutRecovery';

const WAITING = new Set(['PENDENTE', 'PROCESSANDO']);
const RETRYABLE = new Set(['FALHOU', 'CANCELADO', 'EXPIRADO']);
const COPY: Record<string, [string, string]> = {
  PAGO: ['Pagamento confirmado!', 'Consulte as liberações do seu pedido na sua conta.'],
  FALHOU: ['Pagamento não aprovado', 'A cobrança não foi concluída. Você pode tentar novamente.'],
  CANCELADO: ['Pagamento cancelado', 'O pagamento não foi concluído e o pedido não foi alterado localmente.'],
  EXPIRADO: ['Sessão expirada', 'O prazo desta tentativa terminou. Inicie uma nova tentativa.'],
  ESTORNADO: ['Pagamento reembolsado', 'O valor deste pagamento foi reembolsado integralmente.'],
  PARCIALMENTE_ESTORNADO: ['Reembolso parcial', 'Parte do valor deste pagamento foi reembolsada.'],
  CONTESTADO: ['Pagamento em análise', 'A contestação está em análise. Acompanhe o pedido para novas informações.'],
  CONTESTACAO_PERDIDA: ['Atualização financeira', 'Entre em contato com o atendimento para entender a situação deste pagamento.']
};

export function CheckoutStatusPage() {
  const [orderId, setOrderId] = useState<number | null>(null);
  const [payment, setPayment] = useState<PaymentStatus | null>(null);
  const [error, setError] = useState('');
  const [timedOut, setTimedOut] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const running = useRef(false);
  const { user } = useAuth();

  useEffect(() => { setOrderId(recoverCheckoutOrder()); }, []);
  useEffect(() => {
    if (!orderId) return;
    let active = true; let timer: ReturnType<typeof setTimeout>; let attempts = 0;
    const poll = async () => {
      try {
        const next = await meService.paymentStatus(orderId);
        if (!active) return;
        setPayment(next); attempts += 1;
        if (next.paymentStatus === 'PAGO') forgetCheckoutOrder();
        else if (WAITING.has(next.paymentStatus) && attempts < 15) timer = setTimeout(poll, 2000);
        else if (WAITING.has(next.paymentStatus)) setTimedOut(true);
      } catch (caught) { if (active) setError(caught instanceof Error ? caught.message : 'Não foi possível consultar o pagamento.'); }
    };
    void poll();
    return () => { active = false; clearTimeout(timer); };
  }, [orderId]);

  const retry = async () => {
    if (!orderId || running.current) return;
    running.current = true; setRetrying(true); setError('');
    try { const result = await meService.retryPayment(orderId); if (result.checkoutUrl) window.location.assign(result.checkoutUrl); else setError('Não foi possível abrir uma nova sessão de pagamento.'); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível tentar novamente.'); }
    finally { running.current = false; setRetrying(false); }
  };

  const status = payment?.paymentStatus;
  const stage: PaymentStage = !orderId ? 'idle' : status === 'PAGO' ? 'success' : status && RETRYABLE.has(status) ? 'error' : error || timedOut || (status && !WAITING.has(status)) ? 'idle' : 'processing';
  const [title, description] = status && COPY[status] ? COPY[status] : timedOut ? ['A confirmação está demorando', 'Acompanhe seu pedido. A confirmação continuará sendo processada pelo servidor.'] : ['Confirmando pagamento…', 'A confirmação pode levar alguns segundos. Não feche esta página.'];
  return <main className="min-h-screen bg-gaucho-paper text-black"><Header active="loja" /><section aria-live="polite" className="mx-auto max-w-2xl px-5 pb-24 pt-32 text-center sm:pt-36"><div className="mb-6 flex justify-center"><CheckoutSteps current={status === 'PAGO' ? 3 : 2} /></div><div className="rounded-3xl bg-white p-8 shadow-[0_18px_50px_rgba(40,30,15,0.12)] sm:p-12"><PaymentCard stage={stage} holder={user?.name ?? ''} className="mx-auto w-full max-w-[340px]" />{stage !== 'processing' && <div className="mt-7 flex justify-center">{stage === 'idle' ? <span className="flex size-14 items-center justify-center rounded-full bg-amber-100 text-2xl font-black text-amber-800">!</span> : <StageIcon stage={stage} />}</div>}<h1 className="mt-6 font-display text-4xl font-black">{orderId ? title : 'Pedido não encontrado'}</h1><p className="mt-3 text-black/55">{orderId ? description : 'Acesse seus pedidos para acompanhar ou retomar o pagamento.'}</p>{error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</p>}{status === 'PAGO' && <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/minha-conta/ingressos" className="inline-block rounded-xl bg-gaucho-green px-6 py-3 font-black text-white">Ver meus ingressos</Link><Link href="/minha-conta/cursos" className="inline-block rounded-xl border border-gaucho-green px-6 py-3 font-black text-gaucho-green">Meus cursos online</Link></div>}{status && RETRYABLE.has(status) && <button onClick={retry} disabled={retrying} className="mt-7 w-full rounded-xl bg-gaucho-red px-6 py-4 font-black text-white disabled:opacity-50">{retrying ? 'Abrindo pagamento…' : 'Tentar novamente'}</button>}{orderId && <Link href={`/minha-conta/pedidos/${orderId}`} className="mt-5 block font-bold text-gaucho-green">Ver meu pedido</Link>}<Link href={appHref('/loja')} className="mt-2 flex min-h-11 items-center justify-center text-sm font-bold text-black/50">Voltar à loja</Link></div></section></main>;
}
