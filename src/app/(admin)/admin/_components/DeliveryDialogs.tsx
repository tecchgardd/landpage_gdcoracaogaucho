'use client';

import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faFileSignature, faQrcode, faTicket, faTicketSimple, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { eventAvailability } from '@/app/_shared/services/local/catalog';
import { deliverQuotas, dueLabel, openQuotaTickets, reminderOptions, sendTerms, todayBrasilia, type DeadlineInput } from '@/app/_shared/services/local/deadlines';
import { currentAcceptance } from '@/app/_shared/services/local/workflow';
import { numberRanges, parseTicketNumbers, ticketNumberLabel, usedNumbers } from '@/app/_shared/services/local/tickets';
import { formatCpf } from '@/app/_shared/utils/validators';
import type { DeadlinePlan, Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { enrollmentMatches } from '@/app/_shared/services/local/search';
import { AdminDialog } from './AdminDialog';
import { chip, small, Stat, tones } from './CourseKit';

const addDays = (day: string, days: number) => new Date(Date.parse(`${day}T12:00:00-03:00`) + days * 86_400_000).toISOString().slice(0, 10);
const reminderLabel = (days: number) => days === 0 ? 'No dia' : days === 1 ? '1 dia antes' : `${days} dias antes`;
const activeIn = (data: LocalData, group: Group) => data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));

// Prazo de pagamento ou de aceite: vencido, perto de vencer ou em dia.
export function DueChip({ plan }: { plan?: Pick<DeadlinePlan, 'dueAt'> }) {
  if (!plan) return null;
  const left = Date.parse(plan.dueAt) - Date.now();
  return <span className={`${chip} ${left < 0 ? tones.bad : left < 3 * 86_400_000 ? tones.warn : tones.off}`}>{left < 0 ? `Venceu ${dueLabel(plan)}` : `Até ${dueLabel(plan)}`}</span>;
}

function DeadlineFields({ value, onChange, label }: { value: DeadlineInput; onChange: (value: DeadlineInput) => void; label: string }) {
  const toggle = (days: number) => onChange({ ...value, reminders: value.reminders.includes(days) ? value.reminders.filter(item => item !== days) : [...value.reminders, days] });
  return <div className="grid gap-4">
    <DateField label={label} required min={todayBrasilia()} value={value.dueDate} onChange={dueDate => onChange({ ...value, dueDate })} />
    <fieldset className="grid gap-2"><legend className="mb-1 flex items-center gap-2 text-sm font-semibold"><FontAwesomeIcon icon={faBell} aria-hidden="true" />Lembretes para o aluno</legend>
      <div className="flex flex-wrap gap-2">{reminderOptions.map(days => <label key={days} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 has-[:checked]:font-bold"><input type="checkbox" className="size-4 accent-[#005b25]" checked={value.reminders.includes(days)} onChange={() => toggle(days)} />{reminderLabel(days)}</label>)}</div>
      <p className="text-xs text-[var(--muted)]">Saem às 9h na central do aluno e param sozinhos quando a pendência é resolvida.</p>
    </fieldset>
    <fieldset className="grid gap-2"><legend className="mb-1 flex items-center gap-2 text-sm font-semibold"><FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />Alertas quando o prazo vencer</legend>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={value.alertStudent} onChange={event => onChange({ ...value, alertStudent: event.target.checked })} />Avisar o aluno no dia seguinte ao prazo</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={value.alertTeam} onChange={event => onChange({ ...value, alertTeam: event.target.checked })} />Alertar a equipe no painel (Visão geral e nesta tela)</label>
    </fieldset>
  </div>;
}

type Row = { enrollment: Enrollment; status: string; tone: keyof typeof tones; disabled: boolean; preset: boolean };
// Busca por nome (sem acento, em qualquer ordem), CPF, telefone, e-mail ou matrícula (services/local/search.ts).
const matches = (enrollment: Enrollment, query: string) => enrollmentMatches(query, enrollment);
function StudentChecklist({ rows, selected, onChange }: { rows: Row[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const [query, setQuery] = useState('');
  const visible = rows.filter(row => matches(row.enrollment, query));
  const enabled = visible.filter(row => !row.disabled).map(row => row.enrollment.id);
  const all = enabled.length > 0 && enabled.every(id => selected.includes(id));
  return <fieldset className="grid gap-3">
    <legend className="mb-3 flex w-full flex-wrap items-center justify-between gap-2 text-sm font-semibold"><span>Alunos ({selected.length} de {rows.length} selecionados)</span><span className="flex gap-2">
      {!all && enabled.length > 0 && <button type="button" className={small} onClick={() => onChange([...new Set([...selected, ...enabled])])}>{query.trim() ? `Marcar encontrados (${enabled.length})` : 'Marcar todos'}</button>}
      {selected.length > 0 && <button type="button" className={small} onClick={() => onChange([])}>Limpar seleção</button>}</span></legend>
    {rows.length > 0 && <input type="search" aria-label="Buscar aluno por nome ou CPF" placeholder="Buscar aluno por nome ou CPF" className={inputStyle} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />}
    {query.trim() && <p className="text-xs text-[var(--muted)]">{visible.length ? `${visible.length} aluno(s) encontrado(s). Os marcados fora da busca continuam selecionados.` : 'Nenhum aluno encontrado nesta turma.'}</p>}
    <ul className="grid max-h-80 gap-2 overflow-y-auto p-0.5 pr-1.5">{visible.map(row => <li key={row.enrollment.id}><label className={`flex min-h-14 items-center gap-x-3.5 gap-y-1.5 rounded-lg max-sm:flex-wrap border border-[var(--line)] px-4 py-2.5 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 ${row.disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" disabled={row.disabled} checked={selected.includes(row.enrollment.id)} onChange={event => onChange(event.target.checked ? [...selected, row.enrollment.id] : selected.filter(id => id !== row.enrollment.id))} />
      <span className="min-w-0 flex-1"><b className="block leading-snug">{row.enrollment.participant.name}</b>{row.enrollment.participant.cpf && <span className="mt-0.5 block text-xs text-[var(--muted)]">CPF {formatCpf(row.enrollment.participant.cpf)}</span>}</span><span className={`${chip} ${tones[row.tone]} sm:shrink-0 max-sm:ml-[2.125rem]`}>{row.status}</span>
    </label></li>)}</ul>
  </fieldset>;
}

function GroupSelect({ groups, value, onChange }: { groups: Group[]; value: number; onChange: (id: number) => void }) {
  return <label className="grid gap-1.5 text-sm font-semibold">Turma<select aria-label="Turma" className={inputStyle} value={value} onChange={event => onChange(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>;
}

function quotaRows(data: LocalData, group: Group, quantity: number): Row[] {
  return activeIn(data, group).map(enrollment => {
    if (enrollment.quotaIssued) { const open = openQuotaTickets(data, enrollment).length; return { enrollment, status: open ? `Já recebeu · ${open} sem baixa${enrollment.quotaPlan ? ` · até ${dueLabel(enrollment.quotaPlan)}` : ''}` : 'Ingressos quitados', tone: 'off', disabled: !open, preset: false }; }
    if (group.rules.requireTerm && !currentAcceptance(data, enrollment)) return { enrollment, status: `Recebe ${quantity} ingressos · termo pendente`, tone: 'warn', disabled: false, preset: true };
    return { enrollment, status: `Recebe ${quantity} ingressos`, tone: 'ok', disabled: false, preset: true };
  });
}

// Entrega de cotas: turma, alunos, ingressos por aluno, valor, prazo de pagamento, lembretes e alertas.
export function QuotaDeliveryDialog({ data, groups, groupId, onClose, onDone }: { data: LocalData; groups: Group[]; groupId: number; onClose: () => void; onDone: (summary: string, groupId: number) => void }) {
  const action = useLocalAction();
  const defaults = (group: Group) => {
    const event = data.events.find(item => item.id === group.rules.eventId);
    const before = event && Date.parse(event.date) > Date.now() + 2 * 86_400_000 ? addDays(new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(event.date)), -1) : addDays(todayBrasilia(), 15);
    const quantity = group.details?.initialTickets ?? 10;
    return { quantity, price: group.details?.ticketPrice ?? event?.price ?? 0, deadline: { dueDate: before, reminders: [3, 1, 0], alertStudent: true, alertTeam: true }, selected: quotaRows(data, group, quantity).filter(row => row.preset).map(row => row.enrollment.id) };
  };
  const [group, setGroup] = useState(() => groups.find(item => item.id === groupId) ?? groups[0]);
  const [form, setForm] = useState(() => defaults(group));
  const pick = (id: number) => { const next = groups.find(item => item.id === id)!; setGroup(next); setForm(defaults(next)); };
  const event = data.events.find(item => item.id === group.rules.eventId);
  const rows = quotaRows(data, group, form.quantity);
  const fresh = rows.filter(row => row.preset && form.selected.includes(row.enrollment.id)).length;
  const updates = form.selected.length - fresh;
  const free = event ? eventAvailability(data, event) : 0;
  const short = fresh * form.quantity > free;
  const formId = 'entrega-cotas';
  // Em papel: a partir do primeiro número do bloco, cada aluno novo (na ordem da lista) recebe uma faixa seguida.
  const [paper, setPaper] = useState(false);
  const [first, setFirst] = useState('');
  const [ranges, setRanges] = useState<Record<string, string>>({});
  const start = Math.trunc(Number(first));
  // Faixa de cada aluno: sugerida a partir do primeiro número (na ordem da lista) e editável aluno a aluno.
  const blocks = paper ? rows.filter(row => row.preset && form.selected.includes(row.enrollment.id)).map((row, index) => {
    const auto = start > 0 && form.quantity > 0 ? `${ticketNumberLabel(start + index * form.quantity)}-${ticketNumberLabel(start + (index + 1) * form.quantity - 1)}` : '';
    return { row, value: ranges[row.enrollment.id] ?? auto };
  }) : [];
  // Conferência antes de enviar: faixa legível, com a quantidade escolhida e sem número em dois alunos.
  const parsed = blocks.map(block => { try { return block.value.trim() ? parseTicketNumbers(block.value) : null; } catch { return undefined; } });
  const owners = new Map<number, number>(), taken0 = event ? usedNumbers(data, event.id) : new Set<number>();
  parsed.forEach((list, index) => list?.forEach(value => owners.set(value, (owners.get(value) ?? 0) + 1)));
  const problems = blocks.map((_, index) => { const list = parsed[index]; if (list === null) return ''; if (list === undefined) return 'Use números e faixas, como 001-010.'; if (list.length !== form.quantity) return `São ${list.length} números; precisa de ${form.quantity}.`; const twice = list.filter(value => (owners.get(value) ?? 0) > 1); if (twice.length) return `Nº ${numberRanges(twice)} também está com outro aluno.`; const taken = list.filter(value => taken0.has(value)); if (taken.length) return `Nº ${numberRanges(taken)} já está registrado neste baile.`; const over = event?.capacity ? list.filter(value => value > event.capacity) : []; return over.length ? `A capacidade do baile vai até o nº ${ticketNumberLabel(event!.capacity)}.` : ''; });
  const missingRange = blocks.some((block, index) => !block.value.trim() || problems[index]);
  const submit = () => void action.run(() => deliverQuotas(group.id, form.selected, { ...form.deadline, quantity: form.quantity, price: form.price, ...(paper ? { paper: Object.fromEntries(blocks.map(block => [block.row.enrollment.id, block.value])) } : {}) })).then(result => {
    if (!result) return;
    onDone([result.delivered && `ingressos entregues a ${result.delivered} aluno(s), ${form.quantity} para cada, a ${brl(form.price)}${paper && blocks.length ? ' em papel' : ''}`, result.updated && `${result.updated} prazo(s) atualizado(s)`, result.skipped.length && `com pendência (termo, pagamento ou bloqueio): ${result.skipped.join(', ')}`].filter(Boolean).join(' · ') + '.', group.id);
    onClose();
  });
  return <AdminDialog wide title="Entregar ingressos aos alunos" subtitle="Escolha a turma, os alunos, o valor e o prazo de pagamento." busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !form.selected.length || !event || short || (paper && fresh > 0 && missingRange)}><FontAwesomeIcon icon={faTicket} className="mr-2" aria-hidden="true" />{fresh ? `Entregar a ${fresh} aluno(s) · ${fresh * form.quantity} ingressos` : updates ? `Atualizar prazo de ${updates} aluno(s)` : 'Entregar ingressos'}</button></>}>
    <form id={formId} className="grid gap-5" onSubmit={submitEvent => { submitEvent.preventDefault(); submit(); }}>
      <GroupSelect groups={groups} value={group.id} onChange={pick} />
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Alunos ativos" value={rows.length} /><Stat label="A receber" value={rows.filter(row => row.preset).length} tone="ok" /><Stat label="Já com ingressos" value={rows.filter(row => row.enrollment.quotaIssued).length} /><Stat label="Sem termo" value={rows.filter(row => row.disabled && !row.enrollment.quotaIssued).length} tone={rows.some(row => row.disabled && !row.enrollment.quotaIssued) ? 'warn' : undefined} /></dl>
      {event ? <p className="text-sm text-[var(--muted)]">Baile: <b className="text-[var(--ink)]">{event.title}</b> · {free} ingressos livres · compromisso de venda: <b className="text-[var(--ink)]">{group.rules.quotaSize}</b> por aluno.</p> : <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Escolha o baile dos ingressos no combinado de ingressos da turma.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Ingressos por aluno<input aria-label="Ingressos por aluno" type="number" min={1} max={50} required className={inputStyle} value={form.quantity} onChange={change => setForm(value => ({ ...value, quantity: Number(change.target.value) }))} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Valor de cada ingresso (R$)<input aria-label="Valor de cada ingresso" type="number" min={0} max={10000} step="0.01" required className={inputStyle} value={form.price} onChange={change => setForm(value => ({ ...value, price: Number(change.target.value) }))} /></label>
      </div>
      <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Como os ingressos são entregues</legend>
        <div className="grid gap-2 sm:grid-cols-2">{([[false, faQrcode, 'Gerar na plataforma', 'Ingressos com QR na Minha Conta do aluno.'], [true, faTicketSimple, 'Em papel (bloco impresso)', 'Registre os números do bloco; na portaria entram pelo número.']] as const).map(([value, icon, title, hint]) => <label key={title} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="radio" name="entrega-modo" className="mt-0.5 size-5 accent-[#005b25]" checked={paper === value} onChange={() => setPaper(value)} /><span><b className="flex items-center gap-2"><FontAwesomeIcon icon={icon} aria-hidden="true" />{title}</b><span className="text-xs text-[var(--muted)]">{hint}</span></span></label>)}</div>
        {paper && <div className="grid gap-2 rounded-xl bg-[var(--soft)] p-3">
          <div className="flex flex-wrap items-end gap-3"><label className="grid gap-1.5 text-sm font-semibold sm:max-w-xs">Primeiro número (sugestão)<input aria-label="Primeiro número do bloco" type="number" inputMode="numeric" min={1} className={inputStyle} value={first} onChange={change => { setFirst(change.target.value); setRanges({}); }} placeholder="Ex.: 1" /></label>
            {Object.keys(ranges).length > 0 && <button type="button" className={secondary} onClick={() => setRanges({})}>Refazer a sugestão</button>}</div>
          <p className="text-xs text-[var(--muted)]">Selecione os alunos abaixo e confira a numeração de cada um: {form.quantity} números por aluno, como 001-010 ou 011-015, 021-025. O primeiro número preenche a sequência sozinho; depois é só ajustar quem recebeu outro bloco.</p>
          {blocks.length > 0 ? <ul className="grid max-h-72 gap-2 overflow-auto pr-1 text-sm">{blocks.map((block, index) => <li key={block.row.enrollment.id} className="grid items-center gap-1.5 sm:grid-cols-[1fr_12rem] sm:gap-3"><span className="truncate font-semibold">{block.row.enrollment.participant.name}</span><input inputMode="text" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" aria-label={`Números de ${block.row.enrollment.participant.name}`} aria-invalid={Boolean(problems[index])} className={`${inputStyle} tabular-nums ${problems[index] ? '!border-red-400' : ''}`} value={block.value} onChange={change => setRanges(current => ({ ...current, [block.row.enrollment.id]: change.target.value }))} placeholder="001-010" />{problems[index] && <span role="alert" className="text-xs font-semibold text-red-700 sm:col-start-2">{problems[index]}</span>}</li>)}</ul>
            : <p className="text-sm text-[var(--muted)]">Selecione na lista de alunos quem recebe o bloco.</p>}
        </div>}
      </fieldset>
      <DeadlineFields label="Data limite para pagamento" value={form.deadline} onChange={deadline => setForm(value => ({ ...value, deadline }))} />
      <StudentChecklist rows={rows} selected={form.selected} onChange={selected => setForm(value => ({ ...value, selected }))} />
      {fresh > 0 && <p className="rounded-lg bg-[var(--soft)] px-4 py-3 text-sm leading-relaxed"><b>{fresh} aluno(s) × {form.quantity} ingressos = {fresh * form.quantity} ingressos</b> · {brl(fresh * form.quantity * form.price)} a receber{updates ? ` · ${updates} aluno(s) que já têm ingressos só terão o prazo atualizado` : ''}.</p>}
      {short && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">O baile tem só {free} ingressos livres.</p>}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function termRows(data: LocalData, group: Group): Row[] {
  return activeIn(data, group).map(enrollment => currentAcceptance(data, enrollment)
    ? { enrollment, status: 'Assinado', tone: 'ok', disabled: true, preset: false }
    : enrollment.termPlan ? { enrollment, status: `Enviado · até ${dueLabel(enrollment.termPlan)}`, tone: Date.parse(enrollment.termPlan.dueAt) < Date.now() ? 'bad' : 'warn', disabled: false, preset: false }
    : { enrollment, status: 'Pendente', tone: 'warn', disabled: false, preset: true });
}

// Envio do termo: turma, alunos sem aceite, prazo, lembretes e alertas. O termo fica liberado na hora para o aluno.
export function TermSendDialog({ data, groups, groupId, onClose, onDone }: { data: LocalData; groups: Group[]; groupId: number; onClose: () => void; onDone: (summary: string, groupId: number) => void }) {
  const action = useLocalAction();
  const term = data.terms.at(-1);
  const defaults = (group: Group) => ({ deadline: { dueDate: addDays(todayBrasilia(), 7), reminders: [3, 1, 0], alertStudent: true, alertTeam: true }, selected: termRows(data, group).filter(row => row.preset).map(row => row.enrollment.id) });
  const [group, setGroup] = useState(() => groups.find(item => item.id === groupId) ?? groups[0]);
  const [form, setForm] = useState(() => defaults(group));
  const pick = (id: number) => { const next = groups.find(item => item.id === id)!; setGroup(next); setForm(defaults(next)); };
  const rows = termRows(data, group);
  const formId = 'envio-termo';
  const submit = () => void action.run(() => sendTerms(group.id, form.selected, form.deadline)).then(result => {
    if (!result) return;
    onDone(`Termo enviado a ${result.sent} aluno(s) com prazo até ${new Date(`${form.deadline.dueDate}T12:00:00-03:00`).toLocaleDateString('pt-BR')}.${result.skipped.length ? ` Já assinado: ${result.skipped.join(', ')}.` : ''}`, group.id);
    onClose();
  });
  return <AdminDialog wide title="Enviar termo de compromisso" subtitle={term ? `Versão ${term.version} · o aluno aceita na central da matrícula.` : 'Nenhum termo publicado.'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !form.selected.length || !term}><FontAwesomeIcon icon={faFileSignature} className="mr-2" aria-hidden="true" />Enviar a {form.selected.length} aluno(s)</button></>}>
    <form id={formId} className="grid gap-5" onSubmit={submitEvent => { submitEvent.preventDefault(); submit(); }}>
      <GroupSelect groups={groups} value={group.id} onChange={pick} />
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Alunos ativos" value={rows.length} /><Stat label="Assinados" value={rows.filter(row => row.tone === 'ok').length} tone="ok" /><Stat label="Pendentes" value={rows.filter(row => row.tone !== 'ok').length} tone={rows.some(row => row.tone !== 'ok') ? 'warn' : undefined} /><Stat label="Já enviados" value={rows.filter(row => row.enrollment.termPlan && row.tone !== 'ok').length} /></dl>
      {!term && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Publique o texto do termo antes de enviar.</p>}
      <DeadlineFields label="Data limite para o aceite" value={form.deadline} onChange={deadline => setForm(value => ({ ...value, deadline }))} />
      <StudentChecklist rows={rows} selected={form.selected} onChange={selected => setForm(value => ({ ...value, selected }))} />
      <p className="text-xs text-[var(--muted)]">Quem já recebeu o termo e for marcado de novo terá o prazo e os lembretes substituídos.</p>
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}
