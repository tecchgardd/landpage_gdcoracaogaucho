'use client';

import { useId, useState } from 'react';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { saveTicketDeal } from '@/app/_shared/services/local/adminCatalog';
import { groupDetails } from '@/app/_shared/services/local/adminPeople';
import type { Group, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';

const num = (fields: FormData, name: string) => Number(fields.get(name));

// O combinado edita a mesma turma selecionada na lista de cotas.
export function TicketDealDialog({ data, group, onClose, onSaved }: { data: LocalData; group: Group; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const details = groupDetails(group);
  const rules = group.rules;
  const [eventId, setEventId] = useState(rules.eventId);
  const event = data.events.find(item => item.id === eventId);
  const issued = data.enrollments.some(item => item.groupId === group.id && item.quotaIssued);
  return <AdminDialog title="Combinado de ingressos" subtitle={`${group.title} · ${group.city}`} busy={action.busy} onClose={onClose} footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="submit" form={formId} className={primary} disabled={action.busy}>{action.busy ? 'Salvando…' : 'Salvar combinado'}</button></>}>
  <form id={formId} onSubmit={async submit => {
    submit.preventDefault();
    const fields = new FormData(submit.currentTarget);
    const saved = await action.run(async () => { await saveTicketDeal(group.id, {
      studentTicketsEnabled: fields.has('studentTicketsEnabled'), eventId, quotaSize: num(fields, 'quotaSize'), initialTickets: num(fields, 'initialTickets'), courtesyEvery: num(fields, 'courtesyEvery'), tableLimit: num(fields, 'tableLimit'),
      quotaLesson: num(fields, 'quotaLesson'), minimumAttendances: num(fields, 'minimumAttendances'), requireTerm: fields.has('requireTerm'),
      termGates: { delivery: fields.has('termDelivery'), badge: fields.has('termBadge') }, settlementHour: num(fields, 'settlementHour')
    }); return true; });
    if (saved) onSaved(`Combinado de ingressos salvo para ${group.title}.`);
  }}>
    <fieldset disabled={action.busy} className="grid gap-4 sm:grid-cols-2">
    <label className="grid gap-2 text-sm sm:col-span-2"><span className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name="studentTicketsEnabled" aria-label="Exibir ingressos no painel do aluno" aria-describedby={`${formId}-visibility-help`} defaultChecked={rules.studentTicketsEnabled === true} className="size-5 shrink-0 accent-gaucho-green" /> Exibir ingressos no painel do aluno</span><span id={`${formId}-visibility-help`} className="leading-relaxed text-[var(--muted)]">Vale somente para os alunos vinculados a esta turma. A entrega dos ingressos continua seguindo as regras abaixo. Desabilitar preserva os ingressos entregues e as baixas registradas.</span></label>
    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Evento dos ingressos (baile da formatura)<select className={inputStyle} value={eventId} disabled={issued} onChange={change => setEventId(Number(change.target.value))}>
      <option value={0}>Ainda não definido</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
      <span className="text-xs font-normal text-[var(--muted)]">{issued ? 'Os ingressos desta turma já foram atribuídos: o evento não pode mais ser trocado.' : event ? `Preço do ingresso: ${brl(event.price)}, definido no cadastro do evento.` : 'Sem evento, nenhum ingresso é atribuído aos alunos.'}</span></label>
    <h3 className="border-t border-[var(--line)] pt-4 font-display font-bold sm:col-span-2">Distribuição e benefícios</h3>
    <Field name="initialTickets" label="Entrega inicial de ingressos" type="number" min={0} max={200} defaultValue={details.initialTickets} required />
    <Field name="quotaSize" label="Compromisso de venda (ingressos)" type="number" min={0} max={200} defaultValue={rules.quotaSize} required />
    <Field name="courtesyEvery" label="Uma cortesia a cada (ingressos pagos)" type="number" min={0} max={200} defaultValue={details.courtesyEvery} required />
    <Field name="tableLimit" label="Limite de mesas por aluno" type="number" min={0} max={200} defaultValue={details.tableLimit} required />
    <h3 className="border-t border-[var(--line)] pt-4 font-display font-bold sm:col-span-2">Regras de entrega</h3>
    <Field name="quotaLesson" label="Aula da entrega dos ingressos" type="number" min={1} max={group.lessons.length} defaultValue={rules.quotaLesson} required />
    <Field name="settlementHour" label="Hora do acerto no dia do baile (Brasília)" type="number" min={0} max={23} defaultValue={rules.settlementHour ?? 17} required />
    <Field name="minimumAttendances" label="Presenças mínimas (referência)" type="number" min={0} max={group.lessons.length} defaultValue={rules.minimumAttendances} required />
    <p className="text-xs text-[var(--muted)] sm:col-span-2">Nada é entregue sozinho: na aula da entrega, cada aluno assina o recebimento. Quem não recebe até o encerramento dessa aula fica bloqueado até regularizar. Mudanças aqui valem para as novas inscrições; quem já confirmou mantém o combinado aceito.</p>
    <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules.requireTerm} className="size-5 shrink-0 accent-gaucho-green" /> Exigir o termo de compromisso (pendência do aluno e lembretes)</label>
    <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="termDelivery" defaultChecked={rules.termGates?.delivery !== false} className="size-5 shrink-0 accent-gaucho-green" /> O termo pendente segura a entrega dos ingressos (salvo autorização excepcional)</label>
    <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="termBadge" defaultChecked={rules.termGates?.badge === true} className="size-5 shrink-0 accent-gaucho-green" /> O termo pendente segura a impressão do crachá</label>
    </fieldset>
    <div className="mt-3"><Feedback {...action} /></div>
  </form>
  </AdminDialog>;
}
