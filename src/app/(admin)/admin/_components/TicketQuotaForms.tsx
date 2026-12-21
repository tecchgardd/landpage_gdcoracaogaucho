'use client';

import { useState } from 'react';
import { brl, Feedback, Field, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addExtraTickets } from '@/app/_shared/services/local/course';
import { settleQuotaManually } from '@/app/_shared/services/local/workflow';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { ChargeLinkResult, PaymentChoice, requestChargeLink, type PaymentChoiceValue } from './PaymentChoice';
import { small } from './CourseKit';


// Baixa dos ingressos em aberto: pagamento recebido fora (Pix, dinheiro, cartão, transferência) ou link de pagamento
// do Asaas, que reserva os ingressos escolhidos até o pagamento (a baixa entra pelo webhook).
export function QuotaSettleDialog({ data, enrollment, onClose }: { data: LocalData; enrollment: Enrollment; onClose: () => void }) {
  const action = useLocalAction();
  const open = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO');
  const [codes, setCodes] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentChoiceValue | ''>('');
  const [evidence, setEvidence] = useState('');
  const [link, setLink] = useState<{ url: string; count: number; total: number } | null>(null);
  const formId = 'baixa-cota';
  const toggle = (code: string) => setCodes(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
  const total = open.filter(item => codes.includes(item.code)).reduce((sum, item) => sum + item.price, 0);
  const person = enrollment.participant;
  if (link) return <AdminDialog title="Link de pagamento dos ingressos" subtitle={person.name} onClose={onClose} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}>
    <ChargeLinkResult url={link.url} phone={person.phone} email={person.email} title="Pagamento dos ingressos" text={`Olá, ${person.name.split(' ')[0]}! Segue o link para pagar ${link.count} ingresso(s) do baile (${brl(link.total)}). Dá para pagar por Pix ou cartão.`} target={{ enrollmentId: enrollment.id }} />
  </AdminDialog>;
  if (!open.length) return <AdminDialog title="Acerto dos ingressos" subtitle={person.name} onClose={onClose} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}><p className="rounded-lg bg-[var(--soft)] p-4 text-sm">Não há ingressos em aberto para registrar acerto.</p></AdminDialog>;
  const submit = () => payment === 'LINK'
    ? void action.run(async () => { const url = await requestChargeLink({ kind: 'ingressos', enrollmentId: enrollment.id, codes }); setLink({ url, count: codes.length, total }); return url; })
    : void action.run(() => settleQuotaManually(enrollment.id, codes, evidence, payment || undefined)).then(count => { if (count) onClose(); });
  return <AdminDialog title="Baixa de ingressos do aluno" subtitle={person.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !codes.length || !payment}>{payment === 'LINK' ? 'Gerar link' : 'Dar baixa'} em {codes.length} ingresso(s) · {brl(total)}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); submit(); }}>
      <div className="flex items-center justify-between gap-3"><b className="text-sm">{open.length} ingresso(s) em aberto</b><button type="button" className={small} onClick={() => setCodes(codes.length === open.length ? [] : open.map(item => item.code))}>{codes.length === open.length ? 'Limpar' : 'Marcar todos'}</button></div>
      <ul className="grid max-h-64 gap-1.5 overflow-y-auto sm:grid-cols-2">{open.map(item => <li key={item.code}><label className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="checkbox" className="size-4 accent-[#005b25]" checked={codes.includes(item.code)} onChange={() => toggle(item.code)} /><span className="text-xs"><b className="tabular-nums">{ticketLabel(item)}</b>{item.number ? <span className="block font-mono text-[10px] text-[var(--muted)]">{item.code}</span> : null}</span><span className="ml-auto tabular-nums">{brl(item.price)}</span></label></li>)}</ul>
      <PaymentChoice name="forma-baixa-ingressos" value={payment} onChange={setPayment} legend="Forma de pagamento" />
      {payment && payment !== 'LINK' && <Field label="Referência do comprovante (opcional)" value={evidence} maxLength={200} onChange={event => setEvidence(event.target.value)} placeholder="Ex.: comprovante de 06/12 · final 4821" />}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

export function ExtraDialog({ enrollment, onClose }: { enrollment: Enrollment; onClose: () => void }) {
  const action = useLocalAction();
  const [quantity, setQuantity] = useState(5);
  const [reason, setReason] = useState('');
  const formId = 'ingressos-extras';
  return <AdminDialog title="Entregar mais ingressos" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || quantity < 1}>Entregar {quantity} ingresso(s)</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => addExtraTickets(enrollment.id, quantity, reason)).then(count => { if (count) onClose(); }); }}>
      <p className="text-sm text-[var(--muted)]">Para quando o aluno pede mais ingressos na aula ou pelo WhatsApp. Eles entram em aberto, para baixa.</p>
      <Field label="Quantidade" type="number" min={1} max={30} required value={quantity} onChange={event => setQuantity(Number(event.target.value))} />
      <Field label="Como foi pedido (opcional)" value={reason} onChange={event => setReason(event.target.value)} placeholder="Ex.: pediu na aula de 06/12" />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}
