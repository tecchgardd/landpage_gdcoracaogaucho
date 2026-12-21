'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { faCheck, faCopy, faCreditCard, faLink, faMoneyBill, faMoneyBillTransfer, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { commandChanged } from '@/app/_shared/services/local/command';
import { LocalError } from '@/app/_shared/services/local/mode';
import type { MessageTarget } from '@/app/_shared/services/local/course';
import { staffPaymentLabels, type ExternalPayment } from '@/app/_shared/services/local/types';
import { SendButtons, small } from './CourseKit';
import { useAsaasConfigured } from './PaymentLinkButton';

// Como o valor foi (ou será) pago: link de pagamento do Asaas ou pagamento recebido fora da plataforma.
export type PaymentChoiceValue = 'LINK' | ExternalPayment;
const options: Array<[PaymentChoiceValue, string, IconDefinition]> = [
  ['LINK', 'Link de pagamento', faLink], ['PIX', staffPaymentLabels.PIX, faPix], ['DINHEIRO', staffPaymentLabels.DINHEIRO, faMoneyBill],
  ['DEBITO', staffPaymentLabels.DEBITO, faCreditCard], ['CREDITO', staffPaymentLabels.CREDITO, faCreditCard], ['TRANSFERENCIA', staffPaymentLabels.TRANSFERENCIA, faMoneyBillTransfer]
];

export function PaymentChoice({ value, onChange, name, link = true, legend = 'Como foi pago' }: { value: PaymentChoiceValue | ''; onChange: (value: PaymentChoiceValue) => void; name: string; link?: boolean; legend?: string }) {
  const asaas = useAsaasConfigured();
  return <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">{legend}</legend>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{options.filter(([key]) => link || key !== 'LINK').map(([key, label, icon]) => { const off = key === 'LINK' && !asaas; return <label key={key} title={off ? 'Disponível com o Asaas configurado no servidor' : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${off ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${value === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)]'}`}>
      <input type="radio" name={name} value={key} checked={value === key} disabled={off} onChange={() => onChange(key)} className="sr-only" /><FontAwesomeIcon icon={icon} className="w-4 shrink-0" aria-hidden="true" />{label}
    </label>; })}</div>
    {link && value === 'LINK' && <p className="text-xs text-[var(--muted)]">Gera a cobrança no Asaas (Pix ou cartão). A baixa entra sozinha quando o pagamento for confirmado.</p>}
    {link && !asaas && <p className="text-xs text-[var(--muted)]">Link de pagamento disponível com o Asaas configurado no servidor.</p>}
  </fieldset>;
}

export type ChargeLinkInput = { kind: 'ingressos'; enrollmentId: string; codes: string[] } | { kind: 'mesa'; eventId: number; tableId: string; reservationId: string };
export async function requestChargeLink(input: ChargeLinkInput) {
  const response = await fetch('/api/painel/asaas/link', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const payload = await response.json().catch(() => ({})) as { data?: { invoiceUrl?: string }; message?: string; code?: string };
  if (!response.ok || !payload.data?.invoiceUrl) throw new LocalError(payload.message || 'Não foi possível gerar o link de pagamento.', response.status, payload.code);
  window.dispatchEvent(new Event(commandChanged));
  return payload.data.invoiceUrl;
}

// Link gerado: copiar ou mandar pelo WhatsApp/e-mail a mensagem com o link.
export function ChargeLinkResult({ url, phone, email, title, text, target }: { url: string; phone?: string; email?: string; title: string; text: string; target: MessageTarget }) {
  const [copied, setCopied] = useState(false);
  return <div className="grid gap-3 rounded-xl border border-gaucho-green/30 bg-gaucho-green/5 p-4 text-sm">
    <p className="font-bold">Link de pagamento pronto</p>
    <p className="break-all rounded-lg bg-[var(--surface)] px-3 py-2 font-mono text-xs">{url}</p>
    <div className="flex flex-wrap gap-2"><button type="button" className={`${small} min-h-11`} onClick={() => void navigator.clipboard?.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2500); }, () => undefined)}><FontAwesomeIcon icon={copied ? faCheck : faCopy} aria-hidden="true" />{copied ? 'Copiado' : 'Copiar link'}</button>
      <SendButtons row phone={phone} email={email} title={title} text={`${text}\n\n${url}`} target={target} /></div>
    <p className="text-xs text-[var(--muted)]">A baixa entra sozinha quando o Asaas confirmar o pagamento.</p>
  </div>;
}
