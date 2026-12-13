'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faLink } from '@fortawesome/free-solid-svg-icons';
import { commandChanged } from '@/app/_shared/services/local/command';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import type { LocalOrder } from '@/app/_shared/services/local/types';
import { small } from './CourseKit';

// Asaas ligado no servidor? Consultado uma vez por carregamento do painel.
let configured: Promise<boolean> | undefined;
const loadConfigured = () => configured ??= serverDataMode
  ? fetch('/api/pagamentos/asaas', { cache: 'no-store' }).then(response => response.json()).then((body: { data?: { configured?: boolean } }) => Boolean(body.data?.configured), () => false)
  : Promise.resolve(false);
export function useAsaasConfigured() {
  const [value, setValue] = useState(false);
  useEffect(() => { let alive = true; void loadConfigured().then(result => { if (alive) setValue(result); }); return () => { alive = false; }; }, []);
  return value;
}

export async function requestPaymentLink(orderId: number) {
  const response = await fetch('/api/painel/asaas/link', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) });
  const payload = await response.json().catch(() => ({})) as { data?: { invoiceUrl?: string }; message?: string; code?: string };
  if (!response.ok || !payload.data?.invoiceUrl) throw new LocalError(payload.message || 'Não foi possível gerar o link de pagamento.', response.status, payload.code);
  window.dispatchEvent(new Event(commandChanged));
  return payload.data.invoiceUrl;
}

// Gera (ou reaproveita) a fatura do Asaas do pedido e copia o link. A mensagem de cobrança passa a levar esse link.
export function PaymentLinkButton({ order, onError, className }: { order: LocalOrder; onError?: (message: string) => void; className?: string }) {
  const enabled = useAsaasConfigured();
  const [state, setState] = useState<'idle' | 'busy' | 'copied'>('idle');
  if (!enabled) return null;
  const run = async () => {
    setState('busy');
    try {
      const url = await requestPaymentLink(order.id);
      await navigator.clipboard?.writeText(url).catch(() => undefined);
      setState('copied');
      window.setTimeout(() => setState('idle'), 2500);
    } catch (caught) { setState('idle'); onError?.(caught instanceof Error ? caught.message : 'Não foi possível gerar o link de pagamento.'); }
  };
  const has = order.gateway?.provider === 'ASAAS' && Boolean(order.gateway.invoiceUrl);
  return <button type="button" className={className ?? small} disabled={state === 'busy'} onClick={() => void run()} title={has ? 'Copiar o link do Asaas (atualiza se venceu)' : 'Gerar o link de pagamento no Asaas (Pix ou cartão)'}>
    <FontAwesomeIcon icon={state === 'copied' ? faCheck : faLink} aria-hidden="true" className={className ? 'w-4' : ''} />
    <span className={className ? '' : 'max-sm:sr-only'}>{state === 'busy' ? 'Gerando…' : state === 'copied' ? 'Link copiado' : has ? 'Copiar link' : 'Gerar link'}</span>
  </button>;
}
