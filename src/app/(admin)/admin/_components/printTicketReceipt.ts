import type { Enrollment, LocalData, TicketReceipt } from '@/app/_shared/services/local/types';

// Recibo de entrega dos ingressos (A4, retrato): aluno, inscrição, turma, baile, ingressos entregues, a declaração e a
// assinatura coletada no quadro. É separado do termo de compromisso. Montado com textContent (nada de HTML do cadastro).
export const receiptDeclaration = 'Declaro que recebi os ingressos acima e me responsabilizo pela venda ou devolução até o prazo de acerto, conforme o termo de compromisso.';
const maskCpf = (cpf?: string) => { const digits = (cpf ?? '').replace(/\D/g, ''); return digits.length === 11 ? `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**` : '—'; };
const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });

export function receiptRows(data: LocalData, enrollment: Enrollment, receipt: TicketReceipt) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const tickets = data.tickets.filter(item => receipt.codes.includes(item.code));
  const event = data.events.find(item => item.id === tickets[0]?.eventId) ?? data.events.find(item => item.id === group?.rules.eventId);
  const lessonIndex = receipt.lessonId && group ? group.lessons.findIndex(item => item.id === receipt.lessonId) : -1;
  return [
    ['Aluno', enrollment.participant.name], ['CPF', maskCpf(enrollment.participant.cpf)], ['Inscrição', enrollment.qr],
    ['Turma', group?.title ?? '—'], ['Baile', event?.title ?? '—'], ['Entregue em', `${when(receipt.at)}${lessonIndex >= 0 ? ` · ${lessonIndex + 1}ª aula` : ''}`],
    ['Ingressos', `${receipt.codes.length}${receipt.numbers ? ` · nº ${receipt.numbers}` : ''}`], ['Recebido por', receipt.signer], ['Registrado por', receipt.byName || receipt.by]
  ] as const;
}

export function printTicketReceipt(data: LocalData, enrollment: Enrollment, receipt: TicketReceipt) {
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  page.opener = null;
  const doc = page.document;
  doc.documentElement.lang = 'pt-BR';
  doc.title = `Recibo de entrega · ${enrollment.participant.name}`;
  const style = doc.createElement('style');
  style.textContent = `@page { size: A4; margin: 18mm; } * { box-sizing: border-box; } body { margin: 0; font-family: Arial, sans-serif; color: #06110b; font-size: 11pt; }
  h1 { font-size: 18pt; margin: 0 0 1mm; color: #005b25; } .sub { margin: 0 0 6mm; color: #555; font-size: 9pt; } .flag { display: grid; grid-template-columns: 1fr 1fr 1fr; height: 2mm; margin-bottom: 6mm; }
  .flag i:nth-child(1) { background: #005b25; } .flag i:nth-child(2) { background: #cf1616; } .flag i:nth-child(3) { background: #f6c545; }
  dl { display: grid; grid-template-columns: 38mm 1fr; gap: 2.5mm 4mm; margin: 0 0 6mm; } dt { font-weight: 700; } dd { margin: 0; }
  .codes { font-family: Consolas, monospace; font-size: 8.5pt; color: #444; margin: 0 0 6mm; word-break: break-all; } .declaration { border-top: .3mm solid #ccc; padding-top: 4mm; }
  .sign { margin-top: 6mm; width: 90mm; text-align: center; } .sign img { max-width: 90mm; max-height: 32mm; object-fit: contain; } .sign p { border-top: .3mm solid #06110b; margin: 1mm 0 0; padding-top: 1.5mm; }
  .id { margin-top: 10mm; font-size: 8pt; color: #777; } @media screen { body { max-width: 180mm; margin: 10mm auto; } }`;
  doc.head.append(style);
  const add = <K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, text?: string, className?: string) => { const node = doc.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; parent.append(node); return node; };
  const body = doc.body;
  add(body, 'h1', 'Recibo de entrega de ingressos');
  add(body, 'p', 'Grupo de Danças Coração Gaúcho · documento separado do termo de compromisso', 'sub');
  const flag = add(body, 'div', undefined, 'flag'); for (let i = 0; i < 3; i++) add(flag, 'i');
  const list = add(body, 'dl');
  for (const [label, value] of receiptRows(data, enrollment, receipt)) { add(list, 'dt', label); add(list, 'dd', value); }
  add(body, 'p', `Códigos: ${receipt.codes.join(', ')}`, 'codes');
  add(body, 'p', receiptDeclaration, 'declaration');
  const sign = add(body, 'div', undefined, 'sign');
  const image = add(sign, 'img'); image.src = receipt.signature; image.alt = `Assinatura de ${receipt.signer}`;
  add(sign, 'p', receipt.signer);
  add(body, 'p', `Recibo ${receipt.id}`, 'id');
  const run = () => { page.focus(); page.print(); };
  if (image.complete) setTimeout(run, 50); else { image.onload = () => setTimeout(run, 50); image.onerror = run; }
}
