'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faCheck, faPen, faRotateLeft, faXmark } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { closeQuotaTickets, editQuotaTicket } from '@/app/_shared/services/local/course';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { chip, small, tones } from './CourseKit';

const statusOf = (ticket: Ticket): [string, keyof typeof tones] =>
  ticket.access === 'UTILIZADO' ? ['Usado na portaria', 'off'] : ticket.closed?.as === 'DEVOLVIDO' ? ['Devolvido', 'off'] : ticket.finance === 'CANCELADO' ? ['Cancelado', 'bad']
    : ticket.finance === 'PAGO' ? ['Pago', 'ok'] : ticket.finance === 'RESERVADO' ? ['Pagamento em análise', 'warn'] : ['Em aberto', 'warn'];
const kindLabel = (ticket: Ticket) => `${ticket.kind === 'EXTRA' ? 'Adicional' : ticket.kind === 'CORTESIA' ? 'Cortesia' : 'Cota'}${ticket.origin === 'PAPEL' ? ' · papel' : ''}`;
const closable = (ticket: Ticket) => ticket.finance === 'ABERTO' && ticket.access === 'DISPONIVEL';

// Controle dos ingressos de um aluno: seleciona e devolve ou cancela os que estão em aberto, e corrige valor, número do papel e portador.
export function QuotaTicketsDialog({ data, enrollment, onClose, onDone }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone?: (message: string) => void }) {
  const action = useLocalAction();
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id).sort((a, b) => (a.number ?? 1e9) - (b.number ?? 1e9) || a.code.localeCompare(b.code));
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState<'DEVOLVIDO' | 'CANCELADO' | null>(null);
  const [reason, setReason] = useState('');
  const [editing, setEditing] = useState<{ code: string; price: string; number: string; holder: string; cpf: string } | null>(null);
  const open = tickets.filter(closable);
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
  return <AdminDialog wide title="Ingressos do aluno" subtitle={`${enrollment.participant.name} · ${tickets.length} ingresso(s)`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Fechar</button>
      <button type="button" className={secondary} disabled={action.busy || !selected.length} onClick={() => setMode('DEVOLVIDO')}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />Devolver{selected.length ? ` ${selected.length}` : ''}</button>
      <button type="button" className={secondary} disabled={action.busy || !selected.length} onClick={() => setMode('CANCELADO')}><FontAwesomeIcon icon={faBan} className="mr-2" aria-hidden="true" />Cancelar{selected.length ? ` ${selected.length}` : ''}</button></>}>
    <div className="grid gap-4">
      <p className="text-sm text-[var(--muted)]">Em aberto: <b className="text-[var(--ink)]">{count('Em aberto')}</b> · pagos: <b className="text-[var(--ink)]">{count('Pago')}</b> · em análise: {count('Pagamento em análise')} · devolvidos: {count('Devolvido')} · cancelados: {count('Cancelado')}. Só os em aberto podem ser devolvidos ou cancelados; pago se estorna pelo financeiro.</p>
      {open.length > 0 && <div className="flex flex-wrap gap-2"><button type="button" className={small} onClick={() => setSelected(open.map(item => item.code))}>Selecionar os {open.length} em aberto</button>{selected.length > 0 && <button type="button" className={small} onClick={() => setSelected([])}>Limpar seleção</button>}</div>}
      {mode && <div role="group" aria-label="Confirmar" className={`grid gap-3 rounded-xl border p-4 ${mode === 'CANCELADO' ? 'border-red-300/60 bg-red-50' : 'border-amber-300/60 bg-amber-50'}`}>
        <p className="text-sm font-bold text-[var(--ink)]">{mode === 'DEVOLVIDO' ? `Devolver ${selected.length} ingresso(s)?` : `Cancelar ${selected.length} ingresso(s)?`} Eles saem do saldo do aluno e liberam a vaga do baile. O número não é reaproveitado.</p>
        <label className="grid gap-1.5 text-sm font-semibold">{mode === 'CANCELADO' ? 'Motivo (obrigatório)' : 'Observação (opcional)'}<input className={inputStyle} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder={mode === 'CANCELADO' ? 'Ex.: ingresso extraviado' : 'Ex.: aluno devolveu o bloco na aula'} /></label>
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || (mode === 'CANCELADO' && reason.trim().length < 3)} onClick={close}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />Confirmar</button><button type="button" className={secondary} onClick={() => setMode(null)}>Voltar</button></div>
      </div>}
      <Feedback error={action.error} />
      {tickets.length ? <ul className="grid gap-2">{tickets.map(ticket => {
        const [label, tone] = statusOf(ticket), can = closable(ticket), edit = editing?.code === ticket.code;
        return <li key={ticket.code} className="rounded-xl border border-[var(--line)] p-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" disabled={!can} checked={selected.includes(ticket.code)} onChange={() => toggle(ticket.code)} aria-label={`Selecionar ${ticketLabel(ticket)}`} />
              <span className="min-w-0"><b className="tabular-nums">{ticketLabel(ticket)}</b> <span className="text-xs text-[var(--muted)]">{kindLabel(ticket)} · {brl(ticket.price)}{ticket.holder ? ` · ${ticket.holder}` : ''}</span>
                {ticket.closed?.reason && <span className="block text-xs text-[var(--muted)]">{ticket.closed.reason}</span>}</span></label>
            <span className={`${chip} ${tones[tone]}`}>{label}</span>
            {ticket.finance !== 'CANCELADO' && <button type="button" className={small} disabled={action.busy} onClick={() => setEditing(edit ? null : { code: ticket.code, price: String(ticket.price), number: ticket.number ? String(ticket.number) : '', holder: ticket.holder ?? '', cpf: ticket.holderCpf ? formatCpf(ticket.holderCpf) : '' })} aria-label={`Editar ${ticketLabel(ticket)}`}><FontAwesomeIcon icon={edit ? faXmark : faPen} aria-hidden="true" /><span className="max-sm:sr-only">{edit ? 'Fechar' : 'Editar'}</span></button>}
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
