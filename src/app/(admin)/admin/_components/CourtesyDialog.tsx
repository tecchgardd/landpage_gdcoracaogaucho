'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGift } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { courtesyReasonLabels, courtesyScope, grantEnrollmentCourtesy, revokeEnrollmentCourtesy, type EnrollmentCourtesyInput } from '@/app/_shared/services/local/commerce';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { courtesyReasons, type Enrollment, type EnrollmentCourtesy, type LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, plain, small, tones } from './CourseKit';

// Selo da cortesia nas tabelas (Inscrições, Ingressos) e na ficha: o que ficou isento.
export function CourtesyChip({ courtesy, className = '' }: { courtesy?: EnrollmentCourtesy; className?: string }) {
  if (!courtesy) return null;
  return <span className={`${chip} ${tones.ok} ${className}`} title={`${courtesy.note}${courtesy.referred ? ` · indicou ${courtesy.referred}` : ''}`}><FontAwesomeIcon icon={faGift} aria-hidden="true" />Cortesia: {courtesyScope(courtesy)}</span>;
}

// Cortesia do aluno inscrito (ex.: o aluno ou o casal indicou outro casal). A regra muda de caso a caso: a equipe escolhe
// se isenta a inscrição, a venda dos ingressos ou os dois, e descreve o combinado na observação.
export function CourtesyDialog({ data, enrollment, onClose, onDone, embedded = false }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone: (message: string) => void; embedded?: boolean }) {
  const action = useLocalAction();
  const live = data.enrollments.find(item => item.id === enrollment.id) ?? enrollment;
  const current = live.courtesy;
  const mates = data.enrollments.filter(item => item.groupId === live.groupId && item.status === 'ATIVA' && item.id !== live.id).sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const partner = live.participant.partner ? mates.find(item => plain(item.participant.name) === plain(live.participant.partner)) : undefined;
  const [pair, setPair] = useState(partner?.id ?? '');
  const [form, setForm] = useState<EnrollmentCourtesyInput>({ registration: false, tickets: false, reason: 'INDICACAO', note: '', referred: '' });
  const [revoking, setRevoking] = useState('');
  const set = (patch: Partial<EnrollmentCourtesyInput>) => setForm(value => ({ ...value, ...patch }));
  const finance = grantsOf(data).includes('financeiro');
  const order = data.orders.find(item => item.id === live.orderId);
  const paid = order?.status === 'PAGO' && order.total > 0 && order.payment !== 'CORTESIA';
  const commitment = live.commitment ?? live.conditions?.commitment ?? data.groups.find(item => item.id === live.groupId)?.rules.quotaSize ?? 0;
  const ready = (form.registration || form.tickets) && form.note.trim().length >= 10 && (form.reason !== 'INDICACAO' || (form.referred ?? '').trim().length >= 3);
  const formId = `cortesia-${live.id}`;
  const names = [live.participant.name, mates.find(item => item.id === pair)?.participant.name].filter(Boolean).join(' e ');
  const submit = () => void action.run(() => grantEnrollmentCourtesy(pair ? [live.id, pair] : [live.id], form)).then(count => { if (count) onDone(`Cortesia registrada para ${names}.`); });
  return <AdminDialog title={embedded ? "Cortesia da inscrição (indicação)" : "Cortesia"} subtitle={`${live.participant.name} · isenta a inscrição, o compromisso de venda ou os dois`} busy={action.busy} onClose={onClose}
    footer={finance ? <><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>{embedded ? 'Voltar' : 'Cancelar'}</button><button form={formId} className={primary} disabled={action.busy || !ready}><FontAwesomeIcon icon={faGift} className="mr-2" aria-hidden="true" />Registrar cortesia</button></> : <button type="button" className={secondary} onClick={onClose}>Fechar</button>}>
    <div className="grid gap-4 text-sm">
      {current && <section className="grid gap-2 rounded-xl border border-gaucho-green/30 bg-gaucho-green/5 p-4">
        <div className="flex flex-wrap items-center gap-2"><CourtesyChip courtesy={current} /><span className="text-xs text-[var(--muted)]">{courtesyReasonLabels[current.reason]} · {localDate(current.at)} · {current.by}</span></div>
        {current.referred && <p>Indicou: <b>{current.referred}</b></p>}
        <p className="whitespace-pre-line">{current.note}</p>
        {current.tickets && <p className="text-xs text-[var(--muted)]">Compromisso de venda: {current.originalCommitment} → 0 ingresso(s).</p>}
        {finance && <div className="flex flex-wrap items-end gap-2 border-t border-[var(--line)] pt-3"><label className="grid min-w-0 flex-1 basis-56 gap-1.5 font-semibold">Motivo para retirar<input className={inputStyle} value={revoking} maxLength={300} onChange={event => setRevoking(event.target.value)} placeholder="Ex.: o casal indicado desistiu" /></label>
          <button type="button" className={`${small} min-h-11 text-gaucho-red`} disabled={action.busy || revoking.trim().length < 5} onClick={() => void action.run(() => revokeEnrollmentCourtesy(live.id, revoking)).then(count => { if (count) onDone(`Cortesia de ${live.participant.name} retirada.`); })}>Retirar cortesia</button></div>}
      </section>}
      {!finance ? <p className="rounded-lg bg-[var(--soft)] p-3">Registrar ou retirar cortesia exige a permissão Financeiro.</p> : <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); submit(); }}>
        {current && <p className="text-[var(--muted)]">Um novo registro soma à cortesia atual (o que já está isento continua isento).</p>}
        <fieldset className="grid gap-2"><legend className="mb-2 font-semibold">O que fica isento</legend>
          <label className="flex min-h-11 items-start gap-3 rounded-xl border border-[var(--line)] p-3 has-[:checked]:border-gaucho-green has-[:checked]:bg-gaucho-green/5"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={form.registration || Boolean(current?.registration)} disabled={Boolean(current?.registration)} onChange={event => set({ registration: event.target.checked })} /><span><b className="block">Inscrição</b><span className="text-xs text-[var(--muted)]">{current?.registration ? 'Já isenta pela cortesia atual.' : paid ? `Já paga (${brl(order!.total / (order!.participants?.length || 1))}): fica registrada a isenção; a devolução do valor é feita no Financeiro.` : 'Sem cobrança da inscrição.'}</span></span></label>
          <label className="flex min-h-11 items-start gap-3 rounded-xl border border-[var(--line)] p-3 has-[:checked]:border-gaucho-green has-[:checked]:bg-gaucho-green/5"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={form.tickets || Boolean(current?.tickets)} disabled={Boolean(current?.tickets)} onChange={event => set({ tickets: event.target.checked })} /><span><b className="block">Venda de ingressos</b><span className="text-xs text-[var(--muted)]">{current?.tickets ? 'Já isenta pela cortesia atual.' : <>O compromisso de {commitment} ingresso(s) vai a zero: sem cobrança, lembretes ou bloqueio por prazo. Os ingressos entregues continuam com o aluno e podem ser vendidos.</>}</span></span></label>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 font-semibold">Motivo<select className={inputStyle} value={form.reason} onChange={event => set({ reason: event.target.value as EnrollmentCourtesyInput['reason'] })}>{courtesyReasons.map(key => <option key={key} value={key}>{courtesyReasonLabels[key]}</option>)}</select></label>
          <label className="grid gap-1.5 font-semibold">Par (casal){mates.length ? <select className={inputStyle} value={pair} onChange={event => setPair(event.target.value)}><option value="">Só {live.participant.name.split(' ')[0]}</option>{mates.map(item => <option key={item.id} value={item.id}>{item.participant.name}{item.id === partner?.id ? ' (par)' : ''}</option>)}</select> : <span className="text-xs font-normal text-[var(--muted)]">Nenhuma outra inscrição ativa na turma.</span>}</label>
        </div>
        {form.reason === 'INDICACAO' && <label className="grid gap-1.5 font-semibold">Quem foi indicado<input className={inputStyle} list={`${formId}-alunos`} value={form.referred ?? ''} maxLength={160} onChange={event => set({ referred: event.target.value })} placeholder="Ex.: casal João Silva e Ana Souza" /><datalist id={`${formId}-alunos`}>{data.enrollments.filter(item => item.status === 'ATIVA' && item.id !== live.id).slice(-300).map(item => <option key={item.id} value={item.participant.name} />)}</datalist></label>}
        <label className="grid gap-1.5 font-semibold">Observação (a regra combinada)<textarea className={`${inputStyle} font-normal`} rows={3} maxLength={500} value={form.note} onChange={event => set({ note: event.target.value })} placeholder="Ex.: indicou um casal que se inscreveu e pagou; isento da inscrição, continua com o compromisso dos ingressos." /><span className="text-xs font-normal text-[var(--muted)]">Pelo menos 10 caracteres. Fica na ficha, no histórico e na auditoria.</span></label>
        <Feedback error={action.error} />
      </form>}
    </div>
  </AdminDialog>;
}
