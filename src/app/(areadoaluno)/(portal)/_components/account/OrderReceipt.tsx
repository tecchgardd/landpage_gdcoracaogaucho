'use client';

import { useState } from 'react';
import { DocumentSheet } from '@/app/_shared/components/documents/DocumentSheet';
import { downloadDocument } from '@/app/_shared/components/documents/documentFiles';
import { Feedback, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { purchaseReceipt } from '@/app/_shared/services/local/documents';

// Comprovante de Compra (arte oficial) do pedido pago, para ver e baixar em PDF. Sem validade fiscal.
export function OrderReceipt({ id }: { id: number }) {
  const { data } = useLocalData();
  const [open, setOpen] = useState(false);
  const action = useLocalAction();
  const order = data?.orders.find(item => item.id === id && item.accountId === data.session);
  const doc = data && order?.status === 'PAGO' ? purchaseReceipt(data, order, window.location.origin) : null;
  if (!doc) return null;
  return <section className="space-y-3 rounded-xl bg-white p-6 shadow-lg">
    <h2 className="text-xl font-black">Comprovante de compra</h2>
    <p className="text-sm text-black/60">Documento sem validade fiscal, com código e QR para conferência pela equipe.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={secondary} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? 'Fechar comprovante' : 'Visualizar comprovante'}</button>
      <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => downloadDocument(doc))}>Baixar PDF</button>
    </div>
    <Feedback error={action.error} />
    {open && <DocumentSheet doc={doc} />}
  </section>;
}
