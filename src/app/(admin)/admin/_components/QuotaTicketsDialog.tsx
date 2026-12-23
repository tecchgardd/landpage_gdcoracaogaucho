'use client';

import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faBoxOpen, faCheck, faPen, faPrint, faRotateLeft, faSignature, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SignaturePad, type SignaturePadHandle } from '@/app/_shared/components/documents/SignaturePad';
import { brl, Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { cancelQuotaDelivery, closeQuotaTickets, editQuotaTicket, signTicketReceipt, ticketClosable as closable } from '@/app/_shared/services/local/course';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { printTicketReceipt, receiptDeclaration } from './printTicketReceipt';
import { chip, small, tones } from './CourseKit';

const statusOf = (ticket: Ticket): [string, keyof typeof tones] =>
  ticket.access === 'UTILIZADO' ? ['Usado na portaria', 'off'] : ticket.closed?.as === 'DEVOLVIDO' ? [ticket.closed.previous ? 'Devolvido · estornado' : 'Devolvido', 'off'] : ticket.finance === 'CANCELADO' ? [ticket.closed?.previous ? 'Cancelado · estornado' : 'Cancelado', 'bad']
    : ticket.finance === 'PAGO' ? ['Pago', 'ok'] : ticket.finance === 'RESERVADO' ? ['Pagamento em análise', 'warn'] : ['Em aberto', 'warn'];
const kindLabel = (ticket: Ticket) => `${ticket.kind === 'EXTRA' ? 'Adicional' : ticket.kind === 'CORTESIA' ? 'Cortesia' : 'Entregue'}${ticket.origin === 'PAPEL' ? ' · papel' : ''}`;

// Controle dos ingressos de um aluno: devolve ou cancela os selecionados (pagos viram estorno), desfaz a entrega inteira e corrige valor, número do papel e portador.
export function QuotaTicketsDialog({ data, enrollment, onClose, onDone, receipt: startReceipt = false, mode: section = 'all' }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone?: (message: string) => void; receipt?: boolean; mode?: 'all' | 'view' | 'receipt' | 'cancel' }) {
  const action = useLocalAction();
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id).sort((a, b) => (a.number ?? 1e9) - (b.number ?? 1e9) || a.code.localeCompare(b.code));
  const [selected, setSelected] = useState<string[]>(() => startReceipt ? tickets.filter(item => item.finance !== 'CANCELADO' && !(enrollment.ticketReceipts ?? []).some(receipt => receipt.codes.includes(item.code))).map(item => item.code) : []);
  const [mode, setMode] = useState<'DEVOLVIDO' | 'CANCELADO' | null>(null);
  const [undo, setUndo] = useState<'DEVOLVIDO' | 'CANCELADO' | null>(null);
  const [reason, setReason] = useState('');
  const [editing, setEditing] = useState<{ code: string; price: string; number: string; holder: string; cpf: string } | null>(null);
  const open = tickets.filter(closable);
  const receipts = enrollment.ticketReceipts ?? [], receiptOf = (code: string) => receipts.find(item => item.codes.includes(code));
  const unsigned = tickets.filter(item => item.finance !== 'CANCELADO' && !receiptOf(item.code));
  const [receipt, setReceipt] = useState(startReceipt && unsigned.length > 0);
  const [signer, setSigner] = useState(enrollment.participant.name);
  const [drawn, setDrawn] = useState(false);
  const pad = useRef<SignaturePadHandle>(null);
  const [attempt, setAttempt] = useState(() => crypto.randomUUID());
  const [printError, setPrintError] = useState('');
  const print = (item: typeof receipts[number]) => { setPrintError(''); try { printTicketReceipt(data, enrollment, item); } catch (caught) { setPrintError(caught instanceof Error ? caught.message : 'Não foi possível abrir a impressão.'); } };
  const openReceipt = () => { setMode(null); setUndo(null); setSelected(selected.length ? selected.filter(code => unsigned.some(item => item.code === code)) : unsigned.map(item => item.code)); setReceipt(true); };
  const receiptCodes = selected.filter(code => unsigned.some(item => item.code === code));
  const signReceipt = () => void action.run(() => signTicketReceipt(enrollment.id, receiptCodes, pad.current?.toDataUrl() ?? '', signer, attempt)).then(id => {
    if (!id) return;
    setAttempt(crypto.randomUUID());
    onDone?.(`Recebimento de ${receiptCodes.length} ingresso(s) assinado por ${signer || enrollment.participant.name}.`);
    setReceipt(false); setSelected([]); setDrawn(false);
  });
  const paidSelected = tickets.filter(item => selected.includes(item.code) && item.finance === 'PAGO').length;
  const live = tickets.filter(item => item.finance !== 'CANCELADO'), livePaid = live.filter(item => item.finance === 'PAGO').length;
  const needsReason = mode === 'CANCELADO' || paidSelected > 0;
  const undoDelivery = () => undo && void action.run(() => cancelQuotaDelivery(enrollment.id, undo, reason)).then(total => {
    if (total === undefined) return;
    onDone?.(`Entrega dos ingressos de ${enrollment.participant.name} desfeita: ${total} ingresso(s) ${undo === 'DEVOLVIDO' ? 'devolvido(s)' : 'cancelado(s)'}.`);
    setUndo(null); setReason(''); setSelected([]);
  });
  const toggle = (code: string) => setSelected(list => list.includes(code) ? list.filter(item => item !== code) : [...list, code]);
  const close = () => mode && void action.run(() => closeQuotaTickets(enrollment.id, selected, mode, reason)).then(total => {
    if (!total) return;
    onDone?.(`${total} ingresso(s) ${mode === 'DEVOLVIDO' ? 'devolvido(s)' : 'cancelado(s)'} de ${enrollment.participant.name}.`);
    setSelected([]); setMode(null); setReason('');
  });
  const save = () => editing && void action.run(() => {
    const ticket = tickets.find(item => item.code === editing.code)!;
    return editQuotaTicket(enrollment.id, editing.code, { price: Number(editing.price), ...(ticket.origin === 'PAPEL' && editing.number ? { number: Number(editing.number) } : {}), holder: editing.holder, holderCpf: editing.cpf });
  }).then(done => { if (done) { onDone?.('Ingresso atualizado.'); setEditing(null); } });
  const count = (label: string) => tickets.filter(item => statusOf(item)[0] === label).length;
  return <AdminDialog wide title={section === 'cancel' ? 'Cancelar ou devolver ingressos' : section === 'receipt' ? 'Recibo de entrega' : 'Ingressos do aluno'} subtitle={`${enrollment.participant.name} · ${tickets.length} ingresso(s)`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Fechar</button>
      {(section === 'all' || section === 'receipt') && <button type="button" className={secondary} disabled={action.busy || !unsigned.length} onClick={openReceipt}><FontAwesomeIcon icon={faSignature} className="mr-2" aria-hidden="true" />Assinar recebimento</button>}
      {(section === 'all' || section === 'cancel') && <><button type="button" className={secondary} disabled={action.busy || !selected.length} onClick={() => { setUndo(null); setReceipt(false); setMode('DEVOLVIDO'); }}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />Devolver{selected.length ? ` ${selected.length}` : ''}</button>
      <button type="button" className={secondary} disabled={action.busy || !selected.length} onClick={() => { setUndo(null); setReceipt(false); setMode('CANCELADO'); }}><FontAwesomeIcon icon={faBan} className="mr-2" aria-hidden="true" />Cancelar{selected.length ? ` ${selected.length}` : ''}</button></>}</>}>
    <div className="grid gap-4">
      <p className="text-sm text-[var(--muted)]">Em aberto: <b className="text-[var(--ink)]">{count('Em aberto')}</b> · pagos: <b className="text-[var(--ink)]">{count('Pago')}</b> · em análise: {count('Pagamento em análise')} · devolvidos: {count('Devolvido')} · cancelados: {count('Cancelado')}. Pago devolvido ou cancelado entra como estorno no financeiro; usado na portaria e baixa em análise não saem.</p>
      <div className="flex flex-wrap gap-2">{section !== 'view' && open.length > 0 && <button type="button" className={small} onClick={() => setSelected((receipt ? unsigned : open).map(item => item.code))}>Selecionar todos ({(receipt ? unsigned : open).length})</button>}{selected.length > 0 && <button type="button" className={small} onClick={() => setSelected([])}>Limpar seleção</button>}
        {enrollment.quotaIssued && (section === 'all' || section === 'cancel') && <button type="button" className={small} disabled={action.busy} onClick={() => { setMode(null); setReceipt(false); setReason(''); setUndo('CANCELADO'); }}><FontAwesomeIcon icon={faBoxOpen} aria-hidden="true" />Desfazer a entrega dos ingressos</button>}</div>
      {undo && <div role="group" aria-label="Desfazer a entrega" className="grid gap-3 rounded-xl border border-red-300/60 bg-red-50 p-4">
        <p className="text-sm font-bold text-[var(--ink)]">Desfazer a entrega dos ingressos de {enrollment.participant.name}? Os {live.length} ingresso(s) ainda válidos saem do saldo{livePaid ? ` (${livePaid} pago(s) entram como estorno)` : ''} e os ingressos voltam a “não entregues”. A entrega não é refeita sozinha: para entregar de novo, use Entregar ingressos.</p>
        <div className="flex flex-wrap gap-4 text-sm font-semibold">{(['CANCELADO', 'DEVOLVIDO'] as const).map(value => <label key={value} className="flex min-h-11 items-center gap-2"><input type="radio" name="desfazer" className="size-5 accent-[#005b25]" checked={undo === value} onChange={() => setUndo(value)} />{value === 'CANCELADO' ? 'Cancelar (erro ou teste)' : 'Devolvidos pelo aluno'}</label>)}</div>
        <label className="grid gap-1.5 text-sm font-semibold">Motivo (obrigatório)<input className={inputStyle} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder="Ex.: entrega de teste / entregue para o aluno errado" /></label>
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || reason.trim().length < 3} onClick={undoDelivery}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />Desfazer entrega</button><button type="button" className={secondary} onClick={() => setUndo(null)}>Voltar</button></div>
      </div>}
      {receipt && <div role="group" aria-label="Assinatura de recebimento" className="grid gap-3 rounded-xl border border-gaucho-green/30 bg-green-50 p-4">
        <p className="text-sm font-bold text-[var(--ink)]">Recibo de entrega: {receiptCodes.length} ingresso(s) marcado(s) na lista{(() => { const list = tickets.filter(item => receiptCodes.includes(item.code)).flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b); return list.length ? ` · nº ${list.map(value => String(value).padStart(3, '0')).join(', ')}` : ''; })()}. Quem recebe assina no quadro abaixo.</p>
        <label className="grid gap-1.5 text-sm font-semibold">Nome de quem recebe<input className={inputStyle} value={signer} maxLength={120} onChange={event => setSigner(event.target.value)} /></label>
        <p className="text-xs text-[var(--muted)]">{receiptDeclaration}</p>
        <SignaturePad ref={pad} onChange={setDrawn} label="Quadro para a assinatura de recebimento" />
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || !drawn || !receiptCodes.length} onClick={signReceipt}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />Confirmar recebimento</button><button type="button" className={secondary} onClick={() => pad.current?.clear()}>Limpar quadro</button><button type="button" className={secondary} onClick={() => setReceipt(false)}>Voltar</button></div>
      </div>}
      {receipts.length > 0 && <details open={section === 'receipt' || undefined} className="rounded-xl border border-[var(--line)] p-3"><summary className="min-h-11 cursor-pointer content-center text-sm font-bold">Recibos assinados ({receipts.length})</summary>
        <ul className="mt-2 grid gap-2">{receipts.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-2 text-sm">
          <img src={item.signature} alt={`Assinatura de ${item.signer}`} className="h-14 max-w-[12rem] rounded bg-white object-contain" />
          <span className="min-w-0"><b>{item.signer}</b><span className="block text-xs text-[var(--muted)]">{new Date(item.at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} · {item.codes.length} ingresso(s){item.numbers ? ` · nº ${item.numbers}` : ''}</span></span>
          <button type="button" className={`${small} ml-auto`} onClick={() => print(item)}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />Imprimir recibo</button></li>)}</ul>{printError && <p role="alert" className="mt-2 text-sm text-red-800">{printError}</p>}</details>}
      {mode && <div role="group" aria-label="Confirmar" className={`grid gap-3 rounded-xl border p-4 ${mode === 'CANCELADO' ? 'border-red-300/60 bg-red-50' : 'border-amber-300/60 bg-amber-50'}`}>
        <p className="text-sm font-bold text-[var(--ink)]">{mode === 'DEVOLVIDO' ? `Devolver ${selected.length} ingresso(s)?` : `Cancelar ${selected.length} ingresso(s)?`} Eles saem do saldo do aluno e liberam a vaga e o número no baile, que pode ser entregue a outra pessoa.{paidSelected ? ` ${paidSelected} já pago(s): entram como estorno no financeiro.` : ''}</p>
        <label className="grid gap-1.5 text-sm font-semibold">{needsReason ? 'Motivo (obrigatório)' : 'Observação (opcional)'}<input className={inputStyle} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder={mode === 'CANCELADO' ? 'Ex.: ingresso extraviado' : 'Ex.: aluno devolveu o bloco na aula'} /></label>
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || (needsReason && reason.trim().length < 3)} onClick={close}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />Confirmar</button><button type="button" className={secondary} onClick={() => setMode(null)}>Voltar</button></div>
      </div>}
      <Feedback error={action.error} />
      {tickets.length ? <ul className="grid gap-2">{tickets.map(ticket => {
        const [label, tone] = statusOf(ticket), can = closable(ticket), edit = editing?.code === ticket.code;
        return <li key={ticket.code} className="rounded-xl border border-[var(--line)] p-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">{section !== 'view' && <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" disabled={receipt ? ticket.finance === 'CANCELADO' || Boolean(receiptOf(ticket.code)) : !can} checked={selected.includes(ticket.code)} onChange={() => toggle(ticket.code)} aria-label={`Selecionar ${ticketLabel(ticket)}`} />}
              <span className="min-w-0"><b className="tabular-nums">{ticketLabel(ticket)}</b> <span className="text-xs text-[var(--muted)]">{kindLabel(ticket)} · {brl(ticket.price)}{ticket.holder ? ` · ${ticket.holder}` : ''}</span>
                {ticket.closed?.reason && <span className="block text-xs text-[var(--muted)]">{ticket.closed.reason}</span>}</span></label>
            {receiptOf(ticket.code) && <span className={`${chip} ${tones.ok}`} title="Recebimento assinado"><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Recibo</span>}
            <span className={`${chip} ${tones[tone]}`}>{label}</span>
            {ticket.finance !== 'CANCELADO' && (section === 'all' || section === 'view') && <button type="button" className={small} disabled={action.busy} onClick={() => setEditing(edit ? null : { code: ticket.code, price: String(ticket.price), number: ticket.number ? String(ticket.number) : '', holder: ticket.holder ?? '', cpf: ticket.holderCpf ? formatCpf(ticket.holderCpf) : '' })} aria-label={`Editar ${ticketLabel(ticket)}`}><FontAwesomeIcon icon={edit ? faXmark : faPen} aria-hidden="true" /><span className="max-sm:sr-only">{edit ? 'Fechar' : 'Editar'}</span></button>}
          </div>
          {edit && editing && <form className="mt-3 grid gap-3 border-t border-[var(--line)] pt-3 sm:grid-cols-4" onSubmit={event => { event.preventDefault(); save(); }}>
            <label className="grid gap-1.5 text-sm font-semibold">Valor (R$)<input className={inputStyle} type="number" min={0} max={10000} step="0.01" disabled={ticket.finance !== 'ABERTO'} value={editing.price} onChange={event => setEditing({ ...editing, price: event.target.value })} /></label>
            <label className="grid gap-1.5 text-sm font-semibold">Número{ticket.origin === 'PAPEL' ? ' do papel' : ''}<input className={inputStyle} type="number" min={1} disabled={ticket.origin !== 'PAPEL' || ticket.access === 'UTILIZADO'} value={editing.number} onChange={event => setEditing({ ...editing, number: event.target.value })} title={ticket.origin === 'PAPEL' ? undefined : 'O número da plataforma é fixo.'} /></label>
            <label className="grid gap-1.5 text-sm font-semibold">Portador<input className={inputStyle} maxLength={120} value={editing.holder} onChange={event => setEditing({ ...editing, holder: event.target.value })} placeholder="Quem vai usar (opcional)" /></label>
            <label className="grid gap-1.5 text-sm font-semibold">CPF do portador<input className={inputStyle} inputMode="numeric" value={editing.cpf} onChange={event => setEditing({ ...editing, cpf: event.target.value })} placeholder="Opcional" /></label>
            <div className="flex gap-2 sm:col-span-4"><button className={primary} disabled={action.busy}>Salvar</button><button type="button" className={secondary} onClick={() => setEditing(null)}>Cancelar edição</button></div>
          </form>}
        </li>;
      })}</ul> : <p className="text-sm text-[var(--muted)]">Este aluno ainda não recebeu ingressos.</p>}
    </div>
  </AdminDialog>;
}
