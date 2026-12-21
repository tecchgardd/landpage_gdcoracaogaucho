'use client';

import { useState } from 'react';
import { brl, Feedback, Field, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addExtraTickets } from '@/app/_shared/services/local/course';
import { settleQuotaManually } from '@/app/_shared/services/local/workflow';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { small } from './CourseKit';


export function QuotaSettleDialog({ data, enrollment, onClose }: { data: LocalData; enrollment: Enrollment; onClose: () => void }) {
  const action = useLocalAction();
  const open = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO');
  const [codes, setCodes] = useState<string[]>([]);
  const [evidence, setEvidence] = useState('');
  const formId = 'baixa-cota';
  const toggle = (code: string) => setCodes(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
  if (!open.length) return <AdminDialog title="Acerto dos ingressos" subtitle={enrollment.participant.name} onClose={onClose} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}><p className="rounded-lg bg-[var(--soft)] p-4 text-sm">Não há ingressos em aberto para registrar acerto.</p></AdminDialog>;
  return <AdminDialog title="Baixa de ingressos do aluno" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !codes.length || !evidence.trim()}>Dar baixa em {codes.length} ingresso(s) · {brl(open.filter(item => codes.includes(item.code)).reduce((sum, item) => sum + item.price, 0))}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => settleQuotaManually(enrollment.id, codes, evidence)).then(count => { if (count) onClose(); }); }}>
      <div className="flex items-center justify-between gap-3"><b className="text-sm">{open.length} ingresso(s) em aberto</b><button type="button" className={small} onClick={() => setCodes(codes.length === open.length ? [] : open.map(item => item.code))}>{codes.length === open.length ? 'Limpar' : 'Marcar todos'}</button></div>
      <ul className="grid max-h-64 gap-1.5 overflow-y-auto sm:grid-cols-2">{open.map(item => <li key={item.code}><label className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="checkbox" className="size-4 accent-[#005b25]" checked={codes.includes(item.code)} onChange={() => toggle(item.code)} /><span className="text-xs"><b className="tabular-nums">{ticketLabel(item)}</b>{item.number ? <span className="block font-mono text-[10px] text-[var(--muted)]">{item.code}</span> : null}</span><span className="ml-auto tabular-nums">{brl(item.price)}</span></label></li>)}</ul>
      <Field label="Forma de pagamento e referência do comprovante" required value={evidence} onChange={event => setEvidence(event.target.value)} placeholder="Ex.: Pix · comprovante de 06/12" />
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
