'use client';

import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBan, faBoxOpen, faCheck, faPen, faRotateLeft, faSignature, faTriangleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SignaturePad, type SignaturePadHandle } from '@/app/_shared/components/documents/SignaturePad';
import { brl, caution, danger, Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { cancelQuotaDelivery, closeQuotaTickets, editQuotaTicket, signTicketReceipt, ticketClosable as closable } from '@/app/_shared/services/local/course';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { chip, small, tones } from './CourseKit';

type Outcome = 'DEVOLVIDO' | 'CANCELADO';
type Editing = { code: string; price: string; number: string; holder: string; cpf: string };

// Glossário único dos ingressos: Entregue, A pagar, Aguardando confirmação, Pago, Devolvido, Cancelado.
const returned = (ticket: Ticket) => ticket.closed?.as === 'DEVOLVIDO';
const canceled = (ticket: Ticket) => ticket.finance === 'CANCELADO' && !returned(ticket);
const statusOf = (ticket: Ticket): [string, keyof typeof tones] =>
  ticket.access === 'UTILIZADO' ? ['Usado na portaria', 'off']
    : returned(ticket) ? [ticket.closed?.previous ? 'Devolvido · estornado' : 'Devolvido', 'off']
    : ticket.finance === 'CANCELADO' ? [ticket.closed?.previous ? 'Cancelado · estornado' : 'Cancelado', 'bad']
    : ticket.finance === 'PAGO' ? ['Pago', 'ok'] : ticket.finance === 'RESERVADO' ? ['Aguardando confirmação', 'warn'] : ['A pagar', 'warn'];
const kindLabel = (ticket: Ticket) => `${ticket.kind === 'EXTRA' ? 'Adicional' : ticket.kind === 'CORTESIA' ? 'Cortesia' : 'Entregue'}${ticket.origin === 'PAPEL' ? ' · papel' : ''}`;
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const numbersOf = (tickets: Ticket[]) => tickets.flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b).map(value => String(value).padStart(3, '0')).join(', ');

// "Gerenciar ingressos" de um aluno. Dois modos separados:
// - Ingressos: seleção para devolver (âmbar) ou cancelar (vermelho), com a confirmação no rodapé, junto da ação; edição de valor, número do papel e portador.
// - Recibo de entrega: seleção própria dos ingressos ainda sem recibo e assinatura de quem recebe.
// Desfazer a entrega inteira fica na zona de risco, no fim da lista.
export function QuotaTicketsDialog({ data, enrollment, onClose, onDone, receipt: startReceipt = false }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone?: (message: string) => void; receipt?: boolean }) {
  const action = useLocalAction();
  const busy = action.busy;
  const name = enrollment.participant.name;
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id).sort((a, b) => (a.number ?? 1e9) - (b.number ?? 1e9) || a.code.localeCompare(b.code));
  const receipts = enrollment.ticketReceipts ?? [];
  const receiptOf = (code: string) => receipts.find(item => item.codes.includes(code));
  const live = tickets.filter(item => item.finance !== 'CANCELADO');
  const open = tickets.filter(closable);
  const unsigned = live.filter(item => !receiptOf(item.code));

  const [view, setView] = useState<'lista' | 'recibo'>(startReceipt && unsigned.length ? 'recibo' : 'lista');
  const [notice, setNotice] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [mode, setMode] = useState<Outcome | null>(null);
  const [reason, setReason] = useState('');
  const [undo, setUndo] = useState<Outcome | null>(null);
  const [undoReason, setUndoReason] = useState('');
  const [undoCodes, setUndoCodes] = useState<string[]>([]);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [receiptPicked, setReceiptPicked] = useState<string[]>(() => unsigned.map(item => item.code));
  const [signer, setSigner] = useState(name);
  const [drawn, setDrawn] = useState(false);
  const pad = useRef<SignaturePadHandle>(null);

  // A seleção vale só para o que ainda pode sair do saldo (o estado pode mudar entre uma ação e outra).
  const selected = picked.filter(code => open.some(item => item.code === code));
  const selectedTickets = open.filter(item => selected.includes(item.code));
  const paidSelected = selectedTickets.filter(item => item.finance === 'PAGO').length;
  const needsReason = mode === 'CANCELADO' || paidSelected > 0;
  const receiptCodes = receiptPicked.filter(code => unsigned.some(item => item.code === code));
  const receiptTickets = unsigned.filter(item => receiptCodes.includes(item.code));

  const livePaid = live.filter(item => item.finance === 'PAGO').length;
  const usedLive = live.filter(item => item.access === 'UTILIZADO').length;
  const reservedLive = live.filter(item => item.finance === 'RESERVADO').length;
  const undoBlocked = usedLive || reservedLive
    ? [usedLive && `${plural(usedLive, 'ingresso já foi usado', 'ingressos já foram usados')} na portaria`, reservedLive && `${plural(reservedLive, 'ingresso está aguardando', 'ingressos estão aguardando')} confirmação de baixa (conclua ou devolva a solicitação antes)`].filter(Boolean).join(' e ')
    : '';

  const counts = {
    'A pagar': tickets.filter(item => item.finance === 'ABERTO' && item.access !== 'UTILIZADO').length,
    'Aguardando confirmação': tickets.filter(item => item.finance === 'RESERVADO').length,
    Pago: tickets.filter(item => item.finance === 'PAGO').length,
    Devolvido: tickets.filter(returned).length,
    Cancelado: tickets.filter(canceled).length,
  };

  const done = (message: string) => { setNotice(message); onDone?.(message); };
  const switchView = (next: 'lista' | 'recibo') => { setNotice(''); setMode(null); setUndo(null); setEditing(null); setView(next); if (next === 'recibo') setReceiptPicked(unsigned.map(item => item.code)); };
  const toggle = (code: string) => setPicked(list => list.includes(code) ? list.filter(item => item !== code) : [...list, code]);
  const toggleReceipt = (code: string) => setReceiptPicked(list => list.includes(code) ? list.filter(item => item !== code) : [...list, code]);

  const confirmClose = () => mode && void action.run(() => closeQuotaTickets(enrollment.id, selected, mode, reason)).then(total => {
    if (!total) return;
    done(`${plural(total, 'ingresso', 'ingressos')} ${mode === 'DEVOLVIDO' ? (total === 1 ? 'devolvido' : 'devolvidos') : (total === 1 ? 'cancelado' : 'cancelados')} de ${name}.`);
    setPicked([]); setMode(null); setReason('');
  });
  const undoStale = undo && (live.length !== undoCodes.length || live.some(item => !undoCodes.includes(item.code)));
  const confirmUndo = () => undo && !undoBlocked && !undoStale && void action.run(() => cancelQuotaDelivery(enrollment.id, undo, undoReason, undoCodes)).then(total => {
    if (total === undefined) return;
    done(`Entrega dos ingressos de ${name} desfeita: ${plural(total, 'ingresso', 'ingressos')} ${undo === 'DEVOLVIDO' ? 'devolvido(s)' : 'cancelado(s)'}.`);
    setUndo(null); setUndoReason(''); setPicked([]);
  });
  const signReceipt = () => void action.run(() => signTicketReceipt(enrollment.id, receiptCodes, pad.current?.toDataUrl() ?? '', signer)).then(id => {
    if (!id) return;
    done(`Recebimento de ${plural(receiptCodes.length, 'ingresso assinado', 'ingressos assinado')} por ${signer.trim() || name}.`);
    pad.current?.clear(); setDrawn(false); setView('lista');
  });

  const editTicket = editing ? tickets.find(item => item.code === editing.code) : undefined;
  const priceEditable = editTicket?.finance === 'ABERTO';
  const priceValue = Number(editing?.price);
  const priceInvalid = Boolean(editing && priceEditable && (editing.price.trim() === '' || !Number.isFinite(priceValue) || priceValue < 0 || priceValue > 10000));
  const save = () => {
    if (!editing || !editTicket || priceInvalid) return;
    const input: { price?: number; number?: number; holder: string; holderCpf: string } = { holder: editing.holder, holderCpf: editing.cpf };
    if (priceEditable && priceValue !== editTicket.price) input.price = priceValue;
    if (editTicket.origin === 'PAPEL' && editing.number.trim() && Number(editing.number) !== editTicket.number) input.number = Number(editing.number);
    void action.run(() => editQuotaTicket(enrollment.id, editing.code, input)).then(saved => { if (saved) { done(`${ticketLabel(editTicket)} atualizado.`); setEditing(null); } });
  };

  const outcomeVerb = mode === 'DEVOLVIDO' ? 'Devolver' : 'Cancelar';
  const footer = view === 'recibo'
    ? <>
      <button type="button" className={secondary} disabled={busy} onClick={() => switchView('lista')}><FontAwesomeIcon icon={faArrowLeft} className="mr-2" aria-hidden="true" />Voltar aos ingressos</button>
      <button type="button" className={primary} disabled={busy || !drawn || !receiptCodes.length} onClick={signReceipt}><FontAwesomeIcon icon={faSignature} className="mr-2" aria-hidden="true" />{busy ? 'Registrando…' : `Confirmar recebimento de ${plural(receiptCodes.length, 'ingresso', 'ingressos')}`}</button>
    </>
    : mode
      ? <div role="group" aria-label={`${outcomeVerb} ingressos selecionados`} className="grid w-full gap-3">
        <p className="text-sm font-bold text-[var(--ink)]">{outcomeVerb} {plural(selected.length, 'ingresso', 'ingressos')}{numbersOf(selectedTickets) ? ` (nº ${numbersOf(selectedTickets)})` : ''}? Eles saem do saldo do aluno e liberam a vaga do baile. O número não é reaproveitado.{paidSelected ? ` ${plural(paidSelected, 'já pago entra', 'já pagos entram')} como estorno no financeiro.` : ''}</p>
        <label className="grid gap-1.5 text-sm font-semibold">{needsReason ? 'Motivo (obrigatório)' : 'Observação (opcional)'}<input className={inputStyle} disabled={busy} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder={mode === 'CANCELADO' ? 'Ex.: ingresso extraviado' : 'Ex.: aluno devolveu o bloco na aula'} /></label>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={secondary} disabled={busy} onClick={() => setMode(null)}>Voltar</button>
          <button type="button" className={mode === 'CANCELADO' ? danger : caution} disabled={busy || !selected.length || (needsReason && reason.trim().length < 3)} onClick={confirmClose}><FontAwesomeIcon icon={mode === 'CANCELADO' ? faBan : faRotateLeft} className="mr-2" aria-hidden="true" />{busy ? 'Registrando…' : `${outcomeVerb} ${plural(selected.length, 'ingresso', 'ingressos')}`}</button>
        </div>
      </div>
      : <>
        <button type="button" className={secondary} disabled={busy} onClick={onClose}>Fechar</button>
        {selected.length > 0 && <>
          <button type="button" className={caution} disabled={busy} onClick={() => { setNotice(''); setUndo(null); setReason(''); setMode('DEVOLVIDO'); }}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />Devolver {selected.length}</button>
          <button type="button" className={danger} disabled={busy} onClick={() => { setNotice(''); setUndo(null); setReason(''); setMode('CANCELADO'); }}><FontAwesomeIcon icon={faBan} className="mr-2" aria-hidden="true" />Cancelar {selected.length}</button>
        </>}
      </>;

  return <AdminDialog wide title={view === 'recibo' ? 'Recibo de entrega' : 'Gerenciar ingressos'} subtitle={`${name} · ${plural(tickets.length, 'ingresso', 'ingressos')}`} busy={busy} onClose={onClose} footer={footer}>
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      <div role="group" aria-label="Modo da janela" className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--soft)] p-1 text-sm font-bold">
        {([['lista', 'Ingressos'], ['recibo', `Recibo de entrega${unsigned.length ? ` (${unsigned.length} sem recibo)` : ''}`]] as const).map(([key, label]) =>
          <button key={key} type="button" aria-pressed={view === key} disabled={key === 'recibo' && !unsigned.length && view !== 'recibo'} onClick={() => view !== key && switchView(key)}
            className={`min-h-11 rounded-lg px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:opacity-45 ${view === key ? 'bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)]'}`}>{label}</button>)}
      </div>

      <Feedback error={action.error} message={notice} />

      {view === 'recibo' ? <>
        <p className="text-sm text-[var(--muted)]">Marque os ingressos entregues agora. Quem recebe confere os números e assina no quadro.</p>
        <ul className="grid gap-2 sm:grid-cols-2">{unsigned.map(ticket => <li key={ticket.code}>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50">
            <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" checked={receiptPicked.includes(ticket.code)} onChange={() => toggleReceipt(ticket.code)} />
            <span className="min-w-0"><b className="tabular-nums">{ticketLabel(ticket)}</b><span className="block text-xs text-[var(--muted)]">{kindLabel(ticket)} · {statusOf(ticket)[0]}</span></span>
          </label></li>)}</ul>
        <div className="grid gap-3 rounded-xl border border-gaucho-green/30 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-[var(--ink)]">{plural(receiptCodes.length, 'ingresso marcado', 'ingressos marcados')}{numbersOf(receiptTickets) ? ` · nº ${numbersOf(receiptTickets)}` : ''}</p>
          <label className="grid gap-1.5 text-sm font-semibold">Nome de quem recebe<input className={inputStyle} value={signer} maxLength={120} onChange={event => setSigner(event.target.value)} /></label>
          <p className="text-xs text-[var(--muted)]">Declaro que recebi os ingressos acima e me responsabilizo pela venda ou devolução, conforme o termo de compromisso.</p>
          <SignaturePad ref={pad} onChange={setDrawn} label="Quadro para a assinatura de recebimento" />
          <div><button type="button" className={secondary} onClick={() => pad.current?.clear()}>Limpar quadro</button></div>
        </div>
        {receipts.length > 0 && <ReceiptHistory receipts={receipts} />}
      </> : <>
        <dl aria-label="Situação dos ingressos" className="flex flex-wrap gap-2 text-sm">{Object.entries(counts).map(([label, value]) => <div key={label} className={`${chip} ${value ? tones[label === 'Pago' ? 'ok' : label === 'Cancelado' ? 'bad' : label === 'Devolvido' ? 'off' : 'warn'] : tones.off}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>)}</dl>
        <p className="text-xs text-[var(--muted)]">Pago devolvido ou cancelado entra como estorno no financeiro. Ingresso usado na portaria ou aguardando confirmação não sai do saldo.</p>
        {open.length > 0 && <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">{selected.length ? `${plural(selected.length, 'selecionado', 'selecionados')}` : 'Marque para devolver ou cancelar'}</span>
          {selected.length < open.length && <button type="button" className={small} onClick={() => setPicked(open.map(item => item.code))}>Selecionar todos ({open.length})</button>}
          {selected.length > 0 && <button type="button" className={small} onClick={() => { setPicked([]); setMode(null); }}>Limpar seleção</button>}
        </div>}

        {tickets.length ? <ul className="grid gap-2">{tickets.map(ticket => {
          const [label, tone] = statusOf(ticket), can = closable(ticket), edit = editing?.code === ticket.code;
          return <li key={ticket.code} className={`rounded-xl border p-3 ${selected.includes(ticket.code) ? 'border-gaucho-green' : 'border-[var(--line)]'}`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <label className={`flex min-h-11 min-w-0 flex-1 items-center gap-3 ${can ? 'cursor-pointer' : ''}`}>
                <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" disabled={!can || Boolean(mode)} checked={selected.includes(ticket.code)} onChange={() => toggle(ticket.code)} aria-label={`Selecionar ${ticketLabel(ticket)}`} />
                <span className="min-w-0"><b className="tabular-nums">{ticketLabel(ticket)}</b> <span className="text-xs text-[var(--muted)]">{kindLabel(ticket)} · {brl(ticket.price)}{ticket.holder ? ` · ${ticket.holder}` : ''}</span>
                  {ticket.closed?.reason && <span className="block text-xs text-[var(--muted)]">{ticket.closed.reason}</span>}</span>
              </label>
              {receiptOf(ticket.code) && <span className={`${chip} ${tones.ok}`} title="Recebimento assinado"><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Recibo</span>}
              <span className={`${chip} ${tones[tone]}`}>{label}</span>
              {ticket.finance !== 'CANCELADO' && <button type="button" className={small} onClick={() => setEditing(edit ? null : { code: ticket.code, price: String(ticket.price), number: ticket.number ? String(ticket.number) : '', holder: ticket.holder ?? '', cpf: ticket.holderCpf ? formatCpf(ticket.holderCpf) : '' })} aria-label={`${edit ? 'Fechar edição de' : 'Editar'} ${ticketLabel(ticket)}`} aria-expanded={edit}><FontAwesomeIcon icon={edit ? faXmark : faPen} aria-hidden="true" /><span className="max-sm:sr-only">{edit ? 'Fechar' : 'Editar'}</span></button>}
            </div>
            {edit && editing && <form className="mt-3 grid gap-3 border-t border-[var(--line)] pt-3 sm:grid-cols-4" onSubmit={event => { event.preventDefault(); save(); }}>
              <label className="grid gap-1.5 text-sm font-semibold">Valor (R$)<input className={inputStyle} type="number" min={0} max={10000} step="0.01" required={priceEditable} disabled={!priceEditable} aria-invalid={priceInvalid} value={editing.price} onChange={event => setEditing({ ...editing, price: event.target.value })} title={priceEditable ? undefined : 'O valor só muda enquanto o ingresso está a pagar.'} /></label>
              <label className="grid gap-1.5 text-sm font-semibold">Número{ticket.origin === 'PAPEL' ? ' do papel' : ''}<input className={inputStyle} type="number" min={1} disabled={ticket.origin !== 'PAPEL' || ticket.access === 'UTILIZADO'} value={editing.number} onChange={event => setEditing({ ...editing, number: event.target.value })} title={ticket.origin === 'PAPEL' ? undefined : 'O número da plataforma é fixo.'} /></label>
              <label className="grid gap-1.5 text-sm font-semibold">Portador<input className={inputStyle} maxLength={120} value={editing.holder} onChange={event => setEditing({ ...editing, holder: event.target.value })} placeholder="Quem vai usar (opcional)" /></label>
              <label className="grid gap-1.5 text-sm font-semibold">CPF do portador<input className={inputStyle} inputMode="numeric" value={editing.cpf} onChange={event => setEditing({ ...editing, cpf: formatCpf(event.target.value) })} placeholder="Opcional" /></label>
              {priceInvalid && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-4">Informe um valor entre R$ 0 e R$ 10.000.</p>}
              <div className="flex flex-wrap gap-2 sm:col-span-4"><button className={primary} disabled={priceInvalid}>{busy ? 'Salvando…' : 'Salvar ingresso'}</button><button type="button" className={secondary} onClick={() => setEditing(null)}>Cancelar edição</button></div>
            </form>}
          </li>;
        })}</ul> : <p className="text-sm text-[var(--muted)]">Este aluno ainda não recebeu ingressos.</p>}

        {receipts.length > 0 && <ReceiptHistory receipts={receipts} />}

        {enrollment.quotaIssued && <section aria-labelledby="zona-risco-ingressos" className="grid gap-3 rounded-xl border border-red-300/60 p-4">
          <h3 id="zona-risco-ingressos" className="flex items-center gap-2 text-sm font-bold text-red-800"><FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />Zona de risco</h3>
          <p className="text-sm text-[var(--muted)]">Desfazer a entrega tira do saldo {plural(live.length, 'ingresso ainda válido', 'ingressos ainda válidos')}{livePaid ? ` (${plural(livePaid, 'pago entra', 'pagos entram')} como estorno)` : ''} e volta o aluno para “a entregar”. A entrega não é refeita sozinha.</p>
          {undoBlocked ? <p role="note" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Não dá para desfazer agora: {undoBlocked}.</p>
            : !undo ? <div><button type="button" className={danger} disabled={Boolean(mode)} onClick={() => { setNotice(''); setMode(null); setUndoReason(''); setUndoCodes(live.map(item => item.code)); setUndo('CANCELADO'); }}><FontAwesomeIcon icon={faBoxOpen} className="mr-2" aria-hidden="true" />Desfazer a entrega…</button></div>
            : <div role="group" aria-label="Desfazer a entrega" className="grid gap-3 rounded-lg bg-red-50 p-3">
              {undoStale && <Feedback error="Os ingressos mudaram. Volte e confira a entrega antes de desfazer." />}
              <fieldset className="flex flex-wrap gap-x-4 text-sm font-semibold"><legend className="sr-only">O que aconteceu</legend>{(['CANCELADO', 'DEVOLVIDO'] as const).map(value => <label key={value} className="flex min-h-11 items-center gap-2"><input type="radio" name="desfazer" className="size-5 accent-[#005b25]" checked={undo === value} onChange={() => setUndo(value)} />{value === 'CANCELADO' ? 'Cancelar (erro ou teste)' : 'Devolvidos pelo aluno'}</label>)}</fieldset>
              <label className="grid gap-1.5 text-sm font-semibold">Motivo (obrigatório)<input className={inputStyle} value={undoReason} maxLength={300} onChange={event => setUndoReason(event.target.value)} placeholder="Ex.: entrega de teste / entregue para o aluno errado" /></label>
              <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={() => setUndo(null)}>Voltar</button><button type="button" className={danger} disabled={Boolean(undoStale) || undoReason.trim().length < 3} onClick={confirmUndo}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />{busy ? 'Desfazendo…' : `Desfazer a entrega de ${plural(live.length, 'ingresso', 'ingressos')}`}</button></div>
            </div>}
        </section>}
      </>}
    </fieldset>
  </AdminDialog>;
}

function ReceiptHistory({ receipts }: { receipts: NonNullable<Enrollment['ticketReceipts']> }) {
  return <details className="rounded-xl border border-[var(--line)] p-3"><summary className="min-h-11 cursor-pointer content-center text-sm font-bold">Recibos assinados ({receipts.length})</summary>
    <ul className="mt-2 grid gap-2">{receipts.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-2 text-sm">
      {/* eslint-disable-next-line @next/next/no-img-element -- assinatura em data URL */}
      <img src={item.signature} alt={`Assinatura de ${item.signer}`} className="h-14 max-w-[12rem] rounded bg-white object-contain" />
      <span className="min-w-0"><b>{item.signer}</b><span className="block text-xs text-[var(--muted)]">{new Date(item.at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} · {plural(item.codes.length, 'ingresso', 'ingressos')}{item.numbers ? ` · nº ${item.numbers}` : ''}</span></span></li>)}</ul></details>;
}
