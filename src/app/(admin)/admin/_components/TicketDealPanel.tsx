'use client';

import { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { saveTicketDeal } from '@/app/_shared/services/local/adminCatalog';
import { groupDetails } from '@/app/_shared/services/local/adminPeople';
import { eventAvailability } from '@/app/_shared/services/local/catalog';
import { quotaReady } from '@/app/_shared/services/local/workflow';
import type { Group, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';

const num = (fields: FormData, name: string) => Number(fields.get(name));
type Draft = { studentTicketsEnabled: boolean; quotaSize: number; initialTickets: number; quotaLesson: number; minimumAttendances: number };
const draftOf = (form: HTMLFormElement): Draft => {
  const fields = new FormData(form);
  return { studentTicketsEnabled: fields.has('studentTicketsEnabled'), quotaSize: num(fields, 'quotaSize'), initialTickets: num(fields, 'initialTickets'), quotaLesson: num(fields, 'quotaLesson'), minimumAttendances: num(fields, 'minimumAttendances') };
};

// Prévia do que muda ao salvar, com os dados já carregados (mesmo critério da entrega automática: quotaReady e vagas do baile).
function previewOf(data: LocalData, group: Group, eventId: number, draft: Draft) {
  const lines: string[] = [];
  const active = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const event = data.events.find(item => item.id === eventId);
  if (draft.studentTicketsEnabled !== (group.rules.studentTicketsEnabled === true)) lines.push(`${active.length} ${active.length === 1 ? 'aluno passa' : 'alunos passam'} a ${draft.studentTicketsEnabled ? 'ver' : 'não ver'} os ingressos na Minha Conta.`);
  if (draft.quotaSize !== group.rules.quotaSize) lines.push(`O compromisso de venda muda de ${group.rules.quotaSize} para ${draft.quotaSize} ingressos (alunos com compromisso próprio mantêm o deles).`);
  const valid = [draft.quotaSize, draft.initialTickets, draft.quotaLesson, draft.minimumAttendances].every(Number.isInteger);
  if (!valid || !event || event.status !== 'PUBLICADO' || !draft.quotaSize || !draft.initialTickets) return { lines, deliver: 0, short: 0 };
  const candidate: Group = { ...group, rules: { ...group.rules, eventId, quotaSize: draft.quotaSize, quotaLesson: draft.quotaLesson, minimumAttendances: draft.minimumAttendances }, details: { ...groupDetails(group), initialTickets: draft.initialTickets } };
  let free = eventAvailability(data, event), deliver = 0, short = 0;
  for (const enrollment of active) {
    if (enrollment.quotaIssued || enrollment.quotaCanceled || !quotaReady(data, candidate, enrollment)) continue;
    if (free >= draft.initialTickets) { deliver += 1; free -= draft.initialTickets; } else short += 1;
  }
  return { lines, deliver, short };
}

// O combinado edita a mesma turma selecionada na lista de ingressos.
export function TicketDealDialog({ data, group, onClose, onSaved }: { data: LocalData; group: Group; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const details = groupDetails(group);
  const rules = group.rules;
  const lessons = group.lessons.length;
  const [eventId, setEventId] = useState(rules.eventId);
  const [draft, setDraft] = useState<Draft>({ studentTicketsEnabled: rules.studentTicketsEnabled === true, quotaSize: rules.quotaSize, initialTickets: details.initialTickets, quotaLesson: rules.quotaLesson, minimumAttendances: rules.minimumAttendances });
  const event = data.events.find(item => item.id === eventId);
  const issued = data.enrollments.some(item => item.groupId === group.id && item.quotaIssued);
  const preview = previewOf(data, group, eventId, draft);
  return <AdminDialog title="Combinado de ingressos" subtitle={`${group.title} · ${group.city}`} busy={action.busy} onClose={onClose} footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="submit" form={formId} className={primary} disabled={action.busy || !lessons}>{action.busy ? 'Salvando…' : preview.deliver ? `Salvar e entregar a ${preview.deliver} ${preview.deliver === 1 ? 'aluno' : 'alunos'}` : 'Salvar combinado'}</button></>}>
  <form id={formId} onChange={change => setDraft(draftOf(change.currentTarget))} onSubmit={async submit => {
    submit.preventDefault();
    const fields = new FormData(submit.currentTarget);
    const saved = await action.run(async () => { await saveTicketDeal(group.id, {
      studentTicketsEnabled: fields.has('studentTicketsEnabled'), eventId, quotaSize: num(fields, 'quotaSize'), initialTickets: num(fields, 'initialTickets'), courtesyEvery: num(fields, 'courtesyEvery'), tableLimit: num(fields, 'tableLimit'),
      quotaLesson: num(fields, 'quotaLesson'), minimumAttendances: num(fields, 'minimumAttendances'), requireTerm: fields.has('requireTerm')
    }); return true; });
    if (saved) onSaved(`Combinado de ingressos salvo para ${group.title}.${preview.deliver ? ` Ingressos entregues a ${preview.deliver} ${preview.deliver === 1 ? 'aluno' : 'alunos'} que já cumpriam os critérios.` : ''}`);
  }}>
    <fieldset disabled={action.busy} className="grid gap-4 sm:grid-cols-2">
    {!lessons && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900 sm:col-span-2">Esta turma ainda não tem aulas no calendário. Cadastre as aulas em Cadastro de turmas para definir a entrega dos ingressos.</p>}
    <label className="grid gap-2 text-sm sm:col-span-2"><span className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name="studentTicketsEnabled" aria-label="Exibir ingressos no painel do aluno" aria-describedby={`${formId}-visibility-help`} defaultChecked={rules.studentTicketsEnabled === true} className="size-5 shrink-0 accent-gaucho-green" /> Exibir ingressos no painel do aluno</span><span id={`${formId}-visibility-help`} className="leading-relaxed text-[var(--muted)]">Vale somente para os alunos vinculados a esta turma. A entrega dos ingressos continua seguindo as regras abaixo. Desabilitar preserva os ingressos entregues e as baixas registradas.</span></label>
    <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Evento dos ingressos (baile da formatura)<select className={inputStyle} value={eventId} disabled={issued} onChange={change => setEventId(Number(change.target.value))}>
      <option value={0}>Ainda não definido</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
      <span className="text-xs font-normal text-[var(--muted)]">{issued ? 'Os ingressos desta turma já foram entregues: o evento não pode mais ser trocado.' : event ? `Preço do ingresso: ${brl(event.price)}, definido no cadastro do evento.${event.status !== 'PUBLICADO' ? ' O evento precisa estar publicado para a entrega automática.' : ''}` : 'Sem evento, nenhum ingresso é entregue aos alunos.'}</span></label>
    <h3 className="border-t border-[var(--line)] pt-4 font-display font-bold sm:col-span-2">Distribuição e benefícios</h3>
    <Field name="initialTickets" label="Entrega inicial de ingressos" type="number" inputMode="numeric" min={0} max={200} defaultValue={details.initialTickets} required />
    <Field name="quotaSize" label="Compromisso de venda (ingressos)" type="number" inputMode="numeric" min={0} max={200} defaultValue={rules.quotaSize} required />
    <Field name="courtesyEvery" label="Benefício a cada (ingressos pagos)" type="number" inputMode="numeric" min={0} max={200} defaultValue={details.courtesyEvery} required />
    <Field name="tableLimit" label="Limite de mesas por aluno" type="number" inputMode="numeric" min={0} max={200} defaultValue={details.tableLimit} required />
    <h3 className="border-t border-[var(--line)] pt-4 font-display font-bold sm:col-span-2">Regras de entrega</h3>
    <Field name="quotaLesson" label="Entrega automática a partir da aula (aberta ou encerrada)" type="number" inputMode="numeric" min={1} max={Math.max(1, lessons)} defaultValue={Math.min(Math.max(1, rules.quotaLesson), Math.max(1, lessons))} required />
    <Field name="minimumAttendances" label="Presenças mínimas na entrega automática" type="number" inputMode="numeric" min={0} max={lessons} defaultValue={Math.min(rules.minimumAttendances, lessons)} required />
    <p className="text-sm text-[var(--muted)] sm:col-span-2">Use zero na entrega inicial ou no compromisso para desativar a entrega automática.</p>
    <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules.requireTerm} className="size-5 shrink-0 accent-gaucho-green" /> Cobrar o termo assinado (pendência do aluno e lembretes; não segura a entrega dos ingressos)</label>
    <div role="status" className="grid gap-1 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-3 text-sm sm:col-span-2">
      <b className="flex items-center gap-2"><FontAwesomeIcon icon={faCircleInfo} aria-hidden="true" />Ao salvar</b>
      {preview.deliver > 0 && <p><b>{preview.deliver} {preview.deliver === 1 ? 'aluno recebe' : 'alunos recebem'} {draft.initialTickets} ingressos na hora</b>, porque já {preview.deliver === 1 ? 'cumpre' : 'cumprem'} os critérios de entrega.</p>}
      {preview.short > 0 && <p className="font-semibold text-amber-900">{preview.short} {preview.short === 1 ? 'aluno cumpre' : 'alunos cumprem'} os critérios, mas o baile não tem vagas livres para {preview.short === 1 ? 'ele' : 'eles'}.</p>}
      {preview.lines.map(line => <p key={line}>{line}</p>)}
      {!preview.deliver && !preview.short && !preview.lines.length && <p className="text-[var(--muted)]">Nenhum aluno recebe ingressos agora; a entrega automática segue as regras acima.</p>}
    </div>
    </fieldset>
    <div className="mt-3"><Feedback {...action} /></div>
  </form>
  </AdminDialog>;
}
