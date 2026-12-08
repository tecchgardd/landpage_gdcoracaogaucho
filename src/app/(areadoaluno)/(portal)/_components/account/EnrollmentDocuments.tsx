'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DocumentSheet } from '@/app/_shared/components/documents/DocumentSheet';
import { downloadAcceptance, downloadDocument, signatureSource } from '@/app/_shared/components/documents/documentFiles';
import { Feedback, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import type { OfficialDocument } from '@/app/_shared/services/documents/layout';
import { currentSignedAcceptance, enrollmentForm, purchaseReceipt, signedTermDocument } from '@/app/_shared/services/local/documents';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';

// Documentos da inscrição: ficha, comprovante e termo, com a arte oficial. Ficha e comprovante são montados na hora
// a partir dos dados gravados (nada fica salvo); o termo assinado vem do registro da assinatura.
type Row = { key: string; title: string; status: string; issued?: string; doc: OfficialDocument | null; signature?: string; download?: () => Promise<void>; hint?: string };

export function EnrollmentDocuments({ enrollment, data, base }: { enrollment: Enrollment; data: LocalData; base: string }) {
  const [open, setOpen] = useState('');
  const action = useLocalAction();
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const acceptance = currentSignedAcceptance(data, enrollment);
  const term = acceptance ? signedTermDocument(acceptance) : null;
  const rows: Row[] = [
    { key: 'ficha', title: 'Ficha de Inscrição', status: enrollment.status === 'ATIVA' ? 'Inscrição confirmada' : 'Inscrição cancelada', issued: enrollment.joinedAt, doc: enrollmentForm(data, enrollment), signature: signatureSource(acceptance) },
    { key: 'comprovante', title: 'Comprovante de Compra', status: order?.status === 'PAGO' ? 'Pagamento confirmado' : 'Aguardando pagamento', issued: order?.paidAt ?? order?.createdAt, doc: order ? purchaseReceipt(data, order, typeof window === 'undefined' ? '' : window.location.origin) : null, hint: 'O comprovante fica disponível depois da confirmação do pagamento.' },
    { key: 'termo', title: 'Termo de Compromisso', status: acceptance ? `Assinado · versão ${acceptance.version}` : enrollment.terms.length ? 'Nova versão aguardando assinatura' : 'Assinatura pendente', issued: acceptance?.signedAt, doc: term, signature: signatureSource(acceptance), download: acceptance ? () => downloadAcceptance(acceptance, term) : undefined, hint: acceptance && !term ? 'Termo registrado em papel pela equipe.' : 'Assine o termo para gerar o documento.' }
  ];
  return <Panel title="Meus documentos">
    <ul className="divide-y divide-gaucho-ink/10">{rows.map(row => <li key={row.key} className="grid gap-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><h3 className="font-bold">{row.title}</h3><p className="text-sm text-gaucho-ink/70">{row.status}{row.issued && row.doc ? ` · emitido em ${localDate(row.issued)}` : ''}</p></div>
        {row.doc ? <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} aria-expanded={open === row.key} onClick={() => setOpen(open === row.key ? '' : row.key)}>{open === row.key ? 'Fechar' : 'Visualizar'}</button>
          <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => row.download ? row.download() : downloadDocument(row.doc!, row.signature))}>Baixar PDF</button>
        </div> : row.key === 'termo' && !acceptance ? <Link className={primary} href={`${base}/termo`}>Assinar termo</Link> : <p className="text-sm text-gaucho-ink/60">{row.hint}</p>}
      </div>
      {open === row.key && row.doc && <DocumentSheet doc={row.doc} signature={row.signature} />}
    </li>)}</ul>
    <Feedback error={action.error} />
  </Panel>;
}
