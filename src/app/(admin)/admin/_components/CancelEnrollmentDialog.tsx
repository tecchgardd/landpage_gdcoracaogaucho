'use client';

import { useState } from 'react';
import { Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { cancelEnrollment, cancelMotiveLabels, cancelPreview, isWaitMotive } from '@/app/_shared/services/local/enrollmentCancel';
import { numberRanges } from '@/app/_shared/services/local/tickets';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { cancelMotives, type CancelMotive, type Enrollment, type LocalData, type LocalOrder, type Ticket } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';

const muted = 'text-xs text-[var(--muted)]';
const numbers = (list: Ticket[]) => { const value = numberRanges(list.flatMap(item => item.number ? [item.number] : [])); return value ? ` (nº ${value})` : ''; };

// Cancelar a inscrição: o aluno sai da turma e a vaga volta; cliente, registro de aluno e histórico ficam.
// Mostra antes o que acontece com os ingressos e o pagamento; motivo obrigatório, sem desfazer.
export function CancelEnrollmentDialog({ data, enrollment, order, name, onClose, onDone }: { data: LocalData; enrollment?: Enrollment; order?: LocalOrder; name: string; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [motive, setMotive] = useState<CancelMotive | ''>('');
  const [reason, setReason] = useState('');
  const [returnPaid, setReturnPaid] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [keep, setKeep] = useState(true);
  const preview = enrollment ? cancelPreview(data, enrollment) : undefined;
  const finance = grantsOf(data).includes('financeiro');
  const group = data.groups.find(item => item.id === (enrollment?.groupId ?? order?.items[0]?.eventId));
  const waitlist = Boolean(enrollment && motive && isWaitMotive(motive) && keep);
  const ready = motive && reason.trim().length >= 5 && confirm && !preview?.review;
  const run = () => void action.run(async () => {
    const result = await cancelEnrollment(enrollment ? { enrollmentId: enrollment.id } : { orderId: order!.id }, { motive: motive as CancelMotive, reason, returnPaid, waitlist });
    onDone(enrollment ? `Inscrição de ${name} cancelada${result.waitlist ? ' e o aluno foi para a lista de espera (Inscrições › Em espera)' : ''}. ${result.returned ? `${result.returned} ingresso(s) devolvido(s). ` : ''}${result.keptPaid ? `${result.keptPaid} ingresso(s) pago(s) ficaram com o aluno. ` : ''}${result.orderPaid ? 'O valor da inscrição não foi devolvido: faça o estorno no Financeiro, se for o caso.' : ''}` : `Reserva de ${name} cancelada.`);
  });
  return <AdminDialog title="Cancelar inscrição" subtitle={`${name}${group ? ` · ${group.title}` : ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Voltar</button><button type="button" className={`${primary} !bg-gaucho-red hover:!bg-red-900`} disabled={!ready || action.busy} onClick={run}>{waitlist ? 'Cancelar e pôr na espera' : 'Cancelar inscrição'}</button></>}>
    <div className="grid gap-4 text-sm">
      <ul className="grid gap-1.5 rounded-xl bg-[var(--soft)] p-3">
        <li>O aluno sai da turma e a vaga volta para novas inscrições.</li>
        <li><b>Continuam cadastrados:</b> o cliente{preview?.student ? ', o registro de aluno' : ''} e o histórico da inscrição (presenças, termo, recibos e auditoria).</li>
        {preview ? <>
          {preview.open.length > 0 && <li>{preview.open.length} ingresso(s) em aberto{numbers(preview.open)} serão devolvidos e os números ficam livres para outra entrega.</li>}
          {preview.paid.length > 0 && <li>{preview.paid.length} ingresso(s) pago(s){numbers(preview.paid)} {returnPaid ? 'serão devolvidos e entram como estorno no financeiro.' : 'ficam válidos com o aluno.'}</li>}
          {preview.used.length > 0 && <li>{preview.used.length} ingresso(s) já usado(s) na portaria não mudam.</li>}
          {preview.orderPaid && <li>A inscrição foi paga: o valor <b>não</b> é devolvido aqui. Se for o caso, faça o estorno no Financeiro{preview.asaas ? ' (pago pelo Asaas: “Estornar no Asaas”)' : ''}.</li>}
        </> : <li>A reserva ainda não foi paga: o pedido fica cancelado{order?.gateway ? '. Há cobrança no Asaas: se o aluno pagar depois, o pagamento aparece no histórico do pedido' : ''}.</li>}
      </ul>
      {preview?.review ? <p role="alert" className="font-semibold text-red-800">Há baixa de ingressos em análise. Conclua ou recuse a solicitação antes de cancelar.</p> : null}
      <fieldset><legend className="mb-1.5 font-semibold">Motivo</legend><div className="grid gap-1.5">{cancelMotives.map(key => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3"><input type="radio" name="motivo" className="accent-[#005b25]" checked={motive === key} onChange={() => setMotive(key)} />{cancelMotiveLabels[key]}</label>)}</div></fieldset>
      <label className="grid gap-1.5 font-semibold">Descrição do motivo<textarea className={`${inputStyle} min-h-20`} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder="Ex.: pediu para sair por mudança de horário no trabalho" /></label>
      {enrollment && motive && isWaitMotive(motive) && <label className="flex min-h-11 items-start gap-2 rounded-xl border border-gaucho-green/30 bg-green-50/60 p-3"><input type="checkbox" className="mt-0.5 size-5 accent-[#005b25]" checked={keep} onChange={event => setKeep(event.target.checked)} /><span><b className="block">Manter na lista de espera para voltar depois</b><span className={muted}>O aluno continua ligado ao grupo e aparece em Inscrições › Em espera. Na volta, a equipe escolhe a turma e a cobrança (pode aproveitar esta inscrição).</span></span></label>}
      {preview && preview.paid.length > 0 && <label className="flex min-h-11 items-start gap-2"><input type="checkbox" className="mt-0.5 size-5 accent-[#005b25]" disabled={!finance} checked={returnPaid} onChange={event => setReturnPaid(event.target.checked)} /><span>Devolver também os ingressos pagos (estorno no financeiro){!finance && <span className={`block ${muted}`}>Exige a permissão Financeiro.</span>}</span></label>}
      <label className="flex min-h-11 items-start gap-2"><input type="checkbox" className="mt-0.5 size-5 accent-[#005b25]" checked={confirm} onChange={event => setConfirm(event.target.checked)} /><span>Confirmo o cancelamento. Ele não pode ser desfeito: {waitlist ? 'a volta é pela lista de espera, numa inscrição nova.' : 'para voltar, faça uma nova inscrição.'}</span></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
