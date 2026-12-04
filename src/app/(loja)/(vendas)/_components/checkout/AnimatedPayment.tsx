'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { faArrowRight, faCheck, faCreditCard, faLock, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, localDate, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { retryOrder, selectPayment } from '@/app/_shared/services/local/commerce';
import type { LocalOrder } from '@/app/_shared/services/local/types';

type Method = 'PIX' | 'CARTAO';
// form → processing (envio) → waiting (aguardando o gateway) → success (só quando o pedido está PAGO de fato).
type Stage = 'form' | 'processing' | 'waiting' | 'success' | 'closed';
const ease = [0.22, 1, 0.36, 1] as const;
const code = (order: LocalOrder) => `CG-${String(order.id).padStart(4, '0')}`;

export function AnimatedPayment({ order }: { order: LocalOrder }) {
  const status = orderStatus(order);
  const action = useLocalAction();
  const [method, setMethod] = useState<Method>(order.method ?? 'PIX');
  const [holders, setHolders] = useState<Record<string, string[]>>(order.holders ?? {});
  const [sending, setSending] = useState(false);
  const stage: Stage = status === 'PAGO' ? 'success' : status !== 'PENDENTE' ? 'closed' : sending ? 'processing' : order.method ? 'waiting' : 'form';
  const step = stage === 'form' ? 2 : stage === 'success' ? 4 : 3;

  const pay = () => void action.run(async () => {
    setSending(true);
    try { await Promise.all([selectPayment(order.id, method, holders), new Promise(resolve => setTimeout(resolve, 1600))]); }
    finally { setSending(false); }
  });

  return <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 px-5 py-4 sm:px-8">
      <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gaucho-green text-xs font-black text-gaucho-gold">CG</span><b className="font-display">Pagamento seguro</b></div>
      <Stepper step={step} />
    </header>
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="relative flex min-h-[320px] flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-br from-gaucho-cream via-gaucho-paper to-white px-6 py-10">
        <Backdrop />
        <PaymentCard order={order} method={method} stage={stage} />
        <div className="relative flex flex-wrap justify-center gap-2 text-xs font-bold text-gaucho-ink/70">
          <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5"><FontAwesomeIcon icon={faShieldHalved} className="text-gaucho-green" />Conexão protegida</span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-black/5"><FontAwesomeIcon icon={faLock} className="text-gaucho-green" />Preço confirmado pelo servidor</span>
        </div>
      </section>
      <section className="relative min-h-[420px] px-5 py-7 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          {stage === 'form' && <motion.div key="form" {...panel}>
            <h2 className="font-display text-2xl font-black">Forma de pagamento</h2>
            <p className="mt-1 text-sm text-black/55">Pedido {code(order)} · reserva até {localDate(order.expiresAt)}</p>
            <fieldset className="mt-5 grid grid-cols-2 gap-3"><legend className="sr-only">Selecione a forma de pagamento</legend>
              {([['PIX', faPix, 'Pix', 'Confirmação rápida'], ['CARTAO', faCreditCard, 'Cartão', 'Crédito ou débito']] as const).map(([value, icon, title, text]) =>
                <label key={value} className={`relative cursor-pointer rounded-2xl border-2 p-4 transition ${method === value ? 'border-gaucho-green bg-gaucho-green/5' : 'border-black/10 hover:border-black/25'}`}>
                  <input type="radio" name="method" className="sr-only" checked={method === value} onChange={() => setMethod(value)} />
                  <FontAwesomeIcon icon={icon} className={`text-xl ${method === value ? 'text-gaucho-green' : 'text-black/40'}`} />
                  <b className="mt-2 block">{title}</b><span className="text-xs text-black/55">{text}</span>
                  {method === value && <motion.span layoutId="method-check" className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-gaucho-green text-[10px] text-white"><FontAwesomeIcon icon={faCheck} /></motion.span>}
                </label>)}
            </fieldset>
            <Holders order={order} holders={holders} setHolders={setHolders} />
            <ul className="mt-5 divide-y divide-black/5 text-sm">{order.items.map(item => <li key={item.key ?? item.name} className="flex justify-between gap-4 py-2"><span>{item.quantity} × {item.name}</span><b>{brl(item.total)}</b></li>)}</ul>
            {order.participants && <p className="text-xs text-black/55">Participantes: {order.participants.map(person => person.name).join(', ')}.</p>}
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-gaucho-paper px-4 py-3"><span className="text-sm text-black/60">Valor a pagar</span><b className="font-display text-2xl text-gaucho-green">{brl(order.total)}</b></div>
            <p className="mt-3 text-xs text-black/50">{method === 'CARTAO' ? 'Os dados do cartão são informados somente no ambiente seguro do gateway de pagamento — nunca neste site.' : 'O código Pix é gerado pelo gateway de pagamento.'} Nesta demonstração, nenhum dado bancário é solicitado.</p>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} disabled={action.busy} onClick={pay}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gaucho-green px-6 py-4 font-black text-white shadow-lg shadow-gaucho-green/25 disabled:opacity-50">
              Pagar {brl(order.total)} <FontAwesomeIcon icon={faArrowRight} />
            </motion.button>
          </motion.div>}
          {stage === 'processing' && <motion.div key="processing" {...panel} className="flex min-h-[380px] flex-col items-center justify-center text-center" role="status">
            <Spinner />
            <h2 className="mt-6 font-display text-2xl font-black">Processando</h2>
            <p className="mt-1 text-sm text-black/55">Registrando a forma de pagamento com segurança…</p>
          </motion.div>}
          {stage === 'waiting' && <motion.div key="waiting" {...panel} className="flex min-h-[380px] flex-col items-center justify-center text-center" role="status">
            <Pulse />
            <h2 className="mt-6 font-display text-2xl font-black">Aguardando a confirmação</h2>
            <p className="mt-2 max-w-sm text-sm text-black/60">Pagamento via {order.method === 'CARTAO' ? 'cartão' : 'Pix'} enviado. Assim que o gateway confirmar, seus itens são liberados automaticamente — esta tela atualiza sozinha.</p>
            <p className="mt-4 text-xs text-black/45">Demonstração: a confirmação é simulada pela equipe em /admin/financeiro.</p>
            <Link href={`/minha-conta/pedidos/${order.id}`} className="mt-6 text-sm font-black text-gaucho-green">Ver histórico do pedido →</Link>
          </motion.div>}
          {stage === 'success' && <motion.div key="success" {...panel} className="flex min-h-[380px] flex-col items-center justify-center text-center" role="status">
            <SuccessMark />
            <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-6 font-display text-3xl font-black">Pagamento confirmado!</motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }} className="mt-2 max-w-sm text-sm text-black/60">
              {order.participants ? 'Bem-vindo(a) à família Coração Gaúcho! Sua ficha e seu QR Code já estão na sua conta. 💚' : 'Tudo certo! Seus itens já estão disponíveis na sua conta. 💚'}</motion.p>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/minha-conta" className="rounded-2xl bg-gaucho-green px-5 py-3 text-sm font-black text-white">Ir para Minha Conta</Link>
              {order.items.some(item => item.courseId) && <Link href="/minha-conta/cursos" className="rounded-2xl border border-black/15 px-5 py-3 text-sm font-black">Abrir meus cursos</Link>}
            </motion.div>
          </motion.div>}
          {stage === 'closed' && <motion.div key="closed" {...panel} className="flex min-h-[380px] flex-col items-center justify-center text-center">
            <h2 className="font-display text-2xl font-black">Pagamento não concluído</h2>
            <p className="mt-2 text-sm text-black/60">A reserva do pedido {code(order)} não está mais aguardando pagamento.</p>
            {['EXPIRADO', 'FALHOU', 'CANCELADO'].includes(status) && <button className="mt-5 rounded-2xl bg-gaucho-green px-5 py-3 text-sm font-black text-white" disabled={action.busy} onClick={() => void action.run(() => retryOrder(order.id), 'Reserva reaberta.')}>Reabrir reserva</button>}
          </motion.div>}
        </AnimatePresence>
        <div className="mt-4"><Feedback error={action.error} message={action.message} /></div>
      </section>
    </div>
  </div>;
}

const panel = { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.35, ease } };

function Stepper({ step }: { step: number }) {
  return <ol className="flex items-center gap-2 text-xs font-bold sm:gap-4">{['Pedido', 'Pagamento', 'Confirmação'].map((name, index) => {
    const done = index + 1 < step; const current = index + 1 === step;
    return <li key={name} className={`flex items-center gap-1.5 ${current || done ? 'text-gaucho-green' : 'text-black/35'}`}>
      <motion.span animate={{ scale: current ? 1.1 : 1 }} className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${done ? 'bg-gaucho-green text-white' : current ? 'ring-2 ring-gaucho-green' : 'ring-1 ring-black/20'}`}>{done ? <FontAwesomeIcon icon={faCheck} /> : index + 1}</motion.span>
      <span className={current ? '' : 'hidden sm:inline'}>{name}</span>
    </li>;
  })}</ol>;
}

// Cartão 3D da marca: inclina com o ponteiro, gira para o verso no Pix e "pulsa" enquanto aguarda.
function PaymentCard({ order, method, stage }: { order: LocalOrder; method: Method; stage: Stage }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0); const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 150, damping: 15 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]), { stiffness: 150, damping: 15 });
  const ref = useRef<HTMLDivElement>(null);
  const flipped = method === 'PIX' && stage === 'form';
  return <div ref={ref} className="relative w-full max-w-[340px]" style={{ perspective: 1000 }}
    onPointerMove={event => { if (reduce || !ref.current) return; const box = ref.current.getBoundingClientRect(); x.set((event.clientX - box.left) / box.width - 0.5); y.set((event.clientY - box.top) / box.height - 0.5); }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>
    <motion.div className="absolute inset-x-6 -bottom-4 h-full rounded-2xl bg-gaucho-gold/40 blur-sm" animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
    <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      animate={reduce ? undefined : stage === 'waiting' || stage === 'processing' ? { y: [0, -10, 0], scale: [1, 1.02, 1] } : { y: [0, -6, 0] }}
      transition={{ duration: stage === 'processing' ? 1.2 : 4, repeat: Infinity, ease: 'easeInOut' }} className="relative aspect-[1.586] w-full">
      <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.7, ease }} style={{ transformStyle: 'preserve-3d' }} className="absolute inset-0">
        <div style={{ backfaceVisibility: 'hidden' }} className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-gaucho-green via-[#0b4a24] to-gaucho-night p-5 text-white shadow-2xl">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gaucho-gold/20 blur-2xl" />
          <div className="flag-sash absolute inset-x-0 bottom-0 h-1.5" />
          <div className="relative flex items-start justify-between"><span className="font-script text-2xl text-gaucho-gold">Coração Gaúcho</span><FontAwesomeIcon icon={faCreditCard} className="text-white/60" /></div>
          <div className="relative h-8 w-11 rounded-md bg-gradient-to-br from-gaucho-gold to-[#c99a1e]" />
          <div className="relative flex items-end justify-between"><div><p className="font-label text-[10px] uppercase tracking-widest text-white/55">Pedido</p><p className="font-mono tracking-widest">{code(order)}</p></div>
            <div className="text-right"><p className="font-label text-[10px] uppercase tracking-widest text-white/55">Total</p><p className="font-display text-xl font-black">{brl(order.total)}</p></div></div>
        </div>
        <div style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }} className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-gaucho-ink to-gaucho-night text-white shadow-2xl">
          <FontAwesomeIcon icon={faPix} className="text-5xl text-gaucho-gold" />
          <p className="font-display text-lg font-black">Pague com Pix</p><p className="text-xs text-white/60">O código é gerado após confirmar</p>
        </div>
      </motion.div>
      <AnimatePresence>{stage === 'success' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gaucho-green/85 text-5xl text-gaucho-gold" style={{ transform: 'translateZ(40px)' }}><FontAwesomeIcon icon={faCheck} /></motion.div>}</AnimatePresence>
    </motion.div>
  </div>;
}

function Backdrop() {
  return <div aria-hidden className="pointer-events-none absolute inset-0">
    <div className="absolute -left-16 top-10 h-48 w-48 rounded-full bg-gaucho-gold/25 blur-3xl" />
    <div className="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-gaucho-green/15 blur-3xl" />
  </div>;
}

function Spinner() {
  return <div className="relative h-20 w-20">
    <motion.span className="absolute inset-0 rounded-full border-4 border-gaucho-green/15 border-t-gaucho-green" animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
    <motion.span className="absolute inset-3 rounded-full border-4 border-gaucho-gold/20 border-b-gaucho-gold" animate={{ rotate: -360 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }} />
  </div>;
}

function Pulse() {
  return <div className="relative flex h-20 w-20 items-center justify-center">
    {[0, 1, 2].map(index => <motion.span key={index} className="absolute inset-0 rounded-full bg-gaucho-gold/40" initial={{ scale: 0.6, opacity: 0.7 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 2.1, repeat: Infinity, delay: index * 0.7 }} />)}
    <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gaucho-green text-white"><FontAwesomeIcon icon={faLock} /></span>
  </div>;
}

function SuccessMark() {
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(!reduce);
  useEffect(() => { const timer = setTimeout(() => setBurst(false), 1800); return () => clearTimeout(timer); }, []);
  const colors = ['bg-gaucho-green', 'bg-gaucho-red', 'bg-gaucho-gold'];
  return <div className="relative flex h-24 w-24 items-center justify-center">
    {burst && Array.from({ length: 14 }, (_, index) => { const angle = (index / 14) * Math.PI * 2; return <motion.span key={index} className={`absolute h-2 w-2 rounded-full ${colors[index % 3]}`}
      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(angle) * 70, y: Math.sin(angle) * 70, opacity: 0, scale: 0.4 }} transition={{ duration: 1.1, delay: 0.35, ease: 'easeOut' }} />; })}
    <motion.svg viewBox="0 0 52 52" className="h-24 w-24" initial="hidden" animate="visible">
      <motion.circle cx="26" cy="26" r="24" fill="none" stroke="#005b25" strokeWidth="3" variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1, transition: { duration: reduce ? 0 : 0.5, ease } } }} />
      <motion.path d="M15 27l7 7 15-16" fill="none" stroke="#005b25" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1, transition: { delay: reduce ? 0 : 0.45, duration: reduce ? 0 : 0.35, ease } } }} />
    </motion.svg>
  </div>;
}

function Holders({ order, holders, setHolders }: { order: LocalOrder; holders: Record<string, string[]>; setHolders: React.Dispatch<React.SetStateAction<Record<string, string[]>>> }) {
  const events = order.items.filter(item => item.itemType === 'EVENT');
  if (!events.length) return null;
  return <details className="mt-5 rounded-2xl border border-black/10 p-4"><summary className="cursor-pointer text-sm font-bold">Identificar portadores dos ingressos (opcional)</summary>
    {events.map(item => <div key={item.eventId} className="mt-3 grid gap-2 sm:grid-cols-2"><p className="text-xs font-bold sm:col-span-2">{item.name}</p>
      {Array.from({ length: item.quantity }, (_, index) => <input key={index} aria-label={`Portador do ingresso ${index + 1}`} placeholder={`Ingresso ${index + 1}`} maxLength={100}
        className="rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-gaucho-green focus:outline-none" value={holders[String(item.eventId)]?.[index] ?? ''}
        onChange={event => { const value = event.target.value; setHolders(previous => ({ ...previous, [String(item.eventId)]: Array.from({ length: item.quantity }, (_, pos) => pos === index ? value : previous[String(item.eventId)]?.[pos] ?? '') })); }} />)}
    </div>)}
  </details>;
}
