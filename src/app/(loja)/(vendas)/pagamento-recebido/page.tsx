import { appHref } from '@/app/_shared/utils/hosts';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/app/_shared/components/layout/Header';

export const metadata: Metadata = { title: 'Pagamento enviado · Coração Gaúcho', robots: { index: false } };

// Volta do Asaas para quem pagou pelo link enviado pela equipe (sem login, às vezes em outro aparelho). Não consulta o
// pedido: a confirmação vem pelo webhook. Fica fora das rotas da loja para valer mesmo com a loja em manutenção.
export default function PaymentReceived() {
  return <main className="min-h-screen bg-gaucho-paper text-black"><Header /><section aria-live="polite" className="mx-auto max-w-2xl px-5 pb-24 pt-32 text-center sm:pt-36">
    <div className="rounded-3xl bg-white p-8 shadow-[0_18px_50px_rgba(40,30,15,0.12)] sm:p-12">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-gaucho-green/10 text-2xl font-black text-gaucho-green" aria-hidden="true">✓</span>
      <h1 className="mt-6 font-display text-4xl font-black">Pagamento enviado</h1>
      <p className="mt-3 text-black/60">Obrigado! Assim que o Asaas confirmar o pagamento, a sua inscrição é confirmada automaticamente e você recebe o aviso da equipe do Coração Gaúcho. No Pix isso leva poucos instantes; no cartão, pode levar alguns minutos.</p>
      <p className="mt-3 text-sm text-black/50">O comprovante fica disponível na própria página do Asaas. Se tiver alguma dúvida, fale com a equipe pelo WhatsApp.</p>
      <Link href={appHref('/')} className="mt-7 inline-block rounded-xl bg-gaucho-green px-6 py-3 font-black text-white hover:bg-gaucho-ink">Voltar ao site</Link>
    </div>
  </section></main>;
}
