'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGift } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { grantTicketCourtesy, revokeTicketCourtesy } from '@/app/_shared/services/local/course';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { small } from './CourseKit';

type Mode = 'NOVOS' | 'PAPEL' | 'ISENTAR';
const modes: [Mode, string, string][] = [['NOVOS', 'Ingressos novos', 'Gerados pela plataforma, com QR'], ['PAPEL', 'Números do bloco', 'Ingressos em papel já numerados'], ['ISENTAR', 'Isentar adicionais', 'Os que ele pegou a mais, em aberto']];

// Ingressos de cortesia do aluno (ex.: vendeu os 10, pegou mais e a coordenação dá alguns de presente). Ficam pagos com valor
// zero, valem na portaria e não contam como venda.
export function TicketCourtesyForm({ data, enrollment, onDone }: { data: LocalData; enrollment: Enrollment; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const mine = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const open = mine.filter(item => item.finance === 'ABERTO' && item.kind === 'EXTRA');
  const given = mine.filter(item => item.kind === 'CORTESIA' && item.finance === 'PAGO');
  const [mode, setMode] = useState<Mode>('NOVOS');
  const [quantity, setQuantity] = useState(1);
  const [numbers, setNumbers] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [undo, setUndo] = useState<{ code: string; reason: string } | null>(null);
  const ready = note.trim().length >= 5 && (mode === 'NOVOS' ? quantity >= 1 : mode === 'PAPEL' ? numbers.trim().length > 0 : codes.length > 0);
  const toggle = (code: string) => setCodes(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
  const submit = () => void action.run(() => grantTicketCourtesy(enrollment.id, { note, ...(mode === 'NOVOS' ? { quantity } : mode === 'PAPEL' ? { numbers } : { codes }) })).then(count => {
    if (!count) return;
    setNote(''); setCodes([]); setNumbers('');
    onDone(`${count} ingresso(s) de cortesia lançado(s) para ${enrollment.participant.name}.`);
  });
  return <section className="grid gap-4 rounded-xl border border-[var(--line)] p-4">
    <header><h3 className="flex items-center gap-2 font-display text-lg font-black"><FontAwesomeIcon icon={faGift} className="text-gaucho-green" aria-hidden="true" />Ingressos de cortesia</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">Para dar ingressos de presente ao aluno, por exemplo quando ele vendeu os {enrollment.quotaPlan?.quantity ?? 10} e pegou mais. Eles ficam pagos com valor zero, valem na portaria e não contam como venda.</p></header>
    {given.length > 0 && <div className="grid gap-1.5"><b className="text-sm">{given.length} ingresso(s) de cortesia</b>
      <ul className="grid gap-1.5">{given.map(item => <li key={item.code} className="grid gap-2 rounded-lg bg-[var(--soft)] px-3 py-2 text-sm">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="tabular-nums">{ticketLabel(item)}</b><span className="text-[var(--muted)]">{item.courtesy ? `${localDate(item.courtesy.at)} · ${item.courtesy.by} · ${item.courtesy.note}${item.courtesy.price !== undefined ? ` · era ${brl(item.courtesy.price)}` : ''}` : 'Benefício por vendas'}{item.access === 'UTILIZADO' ? ' · usado na portaria' : ''}</span>
          {item.courtesy?.price !== undefined && item.access !== 'UTILIZADO' && undo?.code !== item.code && <button type="button" className={`${small} ml-auto min-h-11`} onClick={() => setUndo({ code: item.code, reason: '' })}>Desfazer</button>}</span>
        {undo?.code === item.code && <span className="flex flex-wrap items-end gap-2"><label className="grid min-w-0 flex-1 gap-1 text-xs font-semibold">Motivo<input className={inputStyle} value={undo.reason} maxLength={200} onChange={event => setUndo({ ...undo, reason: event.target.value })} placeholder="Ex.: lançada por engano" /></label>
          <button type="button" className={`${small} min-h-11`} disabled={action.busy || undo.reason.trim().length < 5} onClick={() => void action.run(() => revokeTicketCourtesy(enrollment.id, [item.code], undo.reason)).then(count => { if (count) { setUndo(null); onDone('Cortesia desfeita. O ingresso voltou para em aberto.'); } })}>Voltar para em aberto</button>
          <button type="button" className={`${small} min-h-11`} onClick={() => setUndo(null)}>Cancelar</button></span>}
      </li>)}</ul>
      <p className="text-xs text-[var(--muted)]">Ingresso novo de cortesia sai por “Cancelar ingressos”. Para isentar o compromisso de venda inteiro, use a cortesia da inscrição, abaixo.</p></div>}
    <form className="grid gap-4" onSubmit={event => { event.preventDefault(); submit(); }}>
      <fieldset className="grid gap-2 sm:grid-cols-3"><legend className="mb-2 text-sm font-semibold">Como lançar</legend>
        {modes.map(([key, title, hint]) => { const off = key === 'ISENTAR' && !open.length; return <label key={key} className={`flex min-h-11 cursor-pointer items-start gap-2 rounded-lg border border-[var(--line)] p-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 ${off ? 'cursor-not-allowed opacity-50' : ''}`}>
          <input type="radio" name="modo-cortesia" className="mt-0.5 size-4 accent-[#005b25]" checked={mode === key} disabled={off} onChange={() => setMode(key)} /><span><b className="block">{title}</b><span className="text-xs text-[var(--muted)]">{off ? 'Nenhum adicional em aberto' : hint}</span></span></label>; })}
      </fieldset>
      {mode === 'NOVOS' && <Field label="Quantidade" type="number" min={1} max={30} required value={quantity} onChange={event => setQuantity(Number(event.target.value))} />}
      {mode === 'PAPEL' && <Field label="Números do bloco" required value={numbers} onChange={event => setNumbers(event.target.value)} placeholder="Ex.: 011-012, 025" />}
      {mode === 'ISENTAR' && <ul className="grid max-h-56 gap-1.5 overflow-y-auto sm:grid-cols-2">{open.map(item => <li key={item.code}><label className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="checkbox" className="size-4 accent-[#005b25]" checked={codes.includes(item.code)} onChange={() => toggle(item.code)} /><b className="tabular-nums">{ticketLabel(item)}</b><span className="ml-auto tabular-nums text-[var(--muted)]">{brl(item.price)}</span></label></li>)}</ul>}
      <label className="grid gap-1.5 text-sm font-semibold">Motivo da cortesia<textarea className={inputStyle} rows={2} required maxLength={300} value={note} onChange={event => setNote(event.target.value)} placeholder="Ex.: vendeu os 10 ingressos e pegou mais 2; coordenação liberou como cortesia" /></label>
      <Feedback error={action.error} />
      <button className={`${primary} w-fit gap-2`} disabled={action.busy || !ready}><FontAwesomeIcon icon={faGift} aria-hidden="true" />{mode === 'ISENTAR' ? `Isentar ${codes.length} ingresso(s)` : 'Lançar cortesia'}</button>
    </form>
  </section>;
}
