import type { LocalData, Ticket } from '@/app/_shared/services/local/types';
import { ticketDocumentOf } from '@/app/_shared/services/local/documents';
import { backgroundFile, type OfficialDocument } from '@/app/_shared/services/documents/layout';


// Impressão dos ingressos na impressora térmica de cupom (bobina de 80 mm, 72 mm impressos): um PDF com uma página
// por ingresso, cada página do tamanho exato do cupom (arte oficial com QR, código e número). A janela abre o PDF e
// a impressão deve sair em "tamanho real", sem ajuste à página.
export type PrintItem = { ticket: Ticket; holder?: string };

export async function printTickets(data: LocalData, items: PrintItem[]) {
  const docs = items.map(item => ticketDocumentOf(data, item.ticket, item.holder || item.ticket.holder)).filter((doc): doc is OfficialDocument => Boolean(doc));
  if (!docs.length) throw new Error('Nenhum ingresso para imprimir.');
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  try {
    const { renderPdf } = await import('@/app/_shared/services/documents/pdf');
    const doc: OfficialDocument = { ...docs[0], title: docs.length === 1 ? docs[0].title : `${docs.length} ingressos`, pages: docs.flatMap(item => item.pages) };
    const bytes = await renderPdf(doc, async background => {
      const response = await fetch(backgroundFile(background), { cache: 'force-cache' });
      if (!response.ok) throw new Error('Não foi possível carregar a arte do ingresso.');
      return new Uint8Array(await response.arrayBuffer());
    });
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
    page.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch {
    page.close();
    throw new Error('Não foi possível preparar a impressão. Tente novamente.');
  }
}
