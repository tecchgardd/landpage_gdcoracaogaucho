'use client';

import { useState } from 'react';
import type { TicketValues } from '@/app/_shared/services/documents/templates';

// Baixa o ingresso na arte oficial (PDF no tamanho do cupom, com QR, código e número), montado no navegador.
export function TicketPdfButton({ values }: { values: TicketValues }) {
  const [state, setState] = useState<{ busy: boolean; error: string }>({ busy: false, error: '' });
  const download = async () => {
    setState({ busy: true, error: '' });
    try {
      const [{ ticketDocument }, { downloadDocument }] = await Promise.all([import('@/app/_shared/services/documents/templates'), import('@/app/_shared/components/documents/documentFiles')]);
      await downloadDocument(ticketDocument(values));
      setState({ busy: false, error: '' });
    } catch (error) { setState({ busy: false, error: error instanceof Error ? error.message : 'Não foi possível gerar o ingresso.' }); }
  };
  return <div className="mt-3 grid justify-items-center gap-1">
    <button type="button" onClick={() => void download()} disabled={state.busy} className="inline-flex min-h-11 items-center rounded-lg bg-gaucho-green px-4 py-2 text-sm font-bold text-white hover:bg-gaucho-ink disabled:opacity-60">{state.busy ? 'Gerando o ingresso...' : 'Baixar ingresso (PDF)'}</button>
    {state.error && <p role="alert" className="text-xs font-semibold text-gaucho-red">{state.error}</p>}
  </div>;
}
