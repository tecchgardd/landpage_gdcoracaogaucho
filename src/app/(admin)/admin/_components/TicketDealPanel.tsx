'use client';

import { useState } from 'react';
import { brl, Feedback, Field, inputStyle, Panel, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { saveTicketDeal } from '@/app/_shared/services/local/adminCatalog';
import { groupDetails, isCurrent } from '@/app/_shared/services/local/adminPeople';
import type { Group, LocalData } from '@/app/_shared/services/local/types';

const num = (fields: FormData, name: string) => Number(fields.get(name));

// Combinado de ingressos do documento mestre, separado do cadastro da turma.
export function TicketDealPanel({ data }: { data: LocalData }) {
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.city.localeCompare(b.city, 'pt-BR') || a.title.localeCompare(b.title, 'pt-BR'));
  const [picked, setPicked] = useState(0);
  const group = groups.find(item => item.id === picked) ?? groups[0];
  return <Panel title="Combinado de ingressos por turma">
    {group ? <>
      <label className="grid gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.id} onChange={event => setPicked(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>
      <DealForm key={group.id} data={data} group={group} />
    </> : <p className="text-sm text-gaucho-ink/60">Nenhuma turma em andamento.</p>}
  </Panel>;
}

function DealForm({ data, group }: { data: LocalData; group: Group }) {
  const action = useLocalAction();
  const details = groupDetails(group);
  const rules = group.rules;
  const [eventId, setEventId] = useState(rules.eventId);
  const event = data.events.find(item => item.id === eventId);
  const issued = data.enrollments.some(item => item.groupId === group.id && item.quotaIssued);
  return <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit => {
    submit.preventDefault();
    const fields = new FormData(submit.currentTarget);
    void action.run(() => saveTicketDeal(group.id, {
      studentTicketsEnabled: fields.has('studentTicketsEnabled'), eventId, quotaSize: num(fields, 'quotaSize'), initialTickets: num(fields, 'initialTickets'), courtesyEvery: num(fields, 'courtesyEvery'), tableLimit: num(fields, 'tableLimit'),
      quotaLesson: num(fields, 'quotaLesson'), minimumAttendances: num(fields, 'minimumAttendances'), requireTerm: fields.has('requireTerm')
    }), 'Combinado de ingressos salvo.');
  }}>
    <label className="grid gap-2 text-sm sm:col-span-2"><span className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name="studentTicketsEnabled" defaultChecked={rules.studentTicketsEnabled === true} className="size-5 accent-gaucho-green" /> Exibir ingressos e cotas no painel do aluno</span><span className="text-gaucho-ink/70">Vale somente para os alunos vinculados a esta turma. A entrega dos ingressos continua seguindo as regras abaixo. Desabilitar preserva as cotas e baixas registradas.</span></label>
    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Evento dos ingressos (baile da formatura)<select className={inputStyle} value={eventId} disabled={issued} onChange={change => setEventId(Number(change.target.value))}>
      <option value={0}>Ainda não definido</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
      <span className="text-xs font-normal text-gaucho-ink/60">{issued ? 'Os ingressos desta turma já foram atribuídos: o evento não pode mais ser trocado.' : event ? `Preço do ingresso: ${brl(event.price)}, definido no cadastro do evento.` : 'Sem evento, nenhum ingresso é atribuído aos alunos.'}</span></label>
    <Field name="initialTickets" label="Entrega inicial de ingressos" type="number" min={0} max={200} defaultValue={details.initialTickets} required />
    <Field name="quotaSize" label="Compromisso de venda (ingressos)" type="number" min={0} max={200} defaultValue={rules.quotaSize} required />
    <Field name="courtesyEvery" label="Uma cortesia a cada (ingressos pagos)" type="number" min={0} max={200} defaultValue={details.courtesyEvery} required />
    <Field name="tableLimit" label="Limite de mesas por aluno" type="number" min={0} max={200} defaultValue={details.tableLimit} required />
    <Field name="quotaLesson" label="Liberar os ingressos após a aula" type="number" min={1} max={group.lessons.length} defaultValue={rules.quotaLesson} required />
    <Field name="minimumAttendances" label="Presenças mínimas para receber" type="number" min={0} max={group.lessons.length} defaultValue={rules.minimumAttendances} required />
    <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules.requireTerm} /> Só entregar ingressos com o termo assinado</label>
    <button className={`${primary} w-fit`} disabled={action.busy}>Salvar combinado</button>
    <div className="sm:col-span-2"><Feedback {...action} /></div>
  </form>;
}
