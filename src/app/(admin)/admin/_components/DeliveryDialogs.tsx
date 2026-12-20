'use client';

import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faFileSignature, faQrcode, faTicket, faTicketSimple, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { enrollmentLabel } from '@/app/_shared/services/local/documents';
import { eventAvailability } from '@/app/_shared/services/local/catalog';
import { deliverQuotas, dueDay, dueLabel, openQuotaTickets, reminderOptions, sendTerms, todayBrasilia, type DeadlineInput } from '@/app/_shared/services/local/deadlines';
import { canReceiveQuota, currentAcceptance } from '@/app/_shared/services/local/workflow';
import { numberRanges, parseTicketNumbers, ticketNumberLabel, usedNumbers } from '@/app/_shared/services/local/tickets';
import type { DeadlinePlan, Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { enrollmentMatches } from '@/app/_shared/services/local/search';
import { AdminDialog } from './AdminDialog';
import { defaultDueDate, quotaGlossary } from './quotaRows';
import { useNow } from './useNow';
import { chip, small, Stat, tones } from './CourseKit';

const addDays = (day: string, days: number) => new Date(Date.parse(`${day}T12:00:00-03:00`) + days * 86_400_000).toISOString().slice(0, 10);
const reminderLabel = (days: number) => days === 0 ? 'No dia' : days === 1 ? '1 dia antes' : `${days} dias antes`;
const activeIn = (data: LocalData, group: Group) => data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));

// Prazo de pagamento ou de aceite: vencido, perto de vencer ou em dia.
export function DueChip({ plan }: { plan?: Pick<DeadlinePlan, 'dueAt'> }) {
  const now = useNow();
  if (!plan) return null;
  const left = Date.parse(plan.dueAt) - now;
  return <span className={`${chip} ${left < 0 ? tones.bad : left < 3 * 86_400_000 ? tones.warn : tones.off}`}>{left < 0 ? `Venceu ${dueLabel(plan)}` : `Até ${dueLabel(plan)}`}</span>;
}

function DeadlineFields({ value, onChange, label }: { value: DeadlineInput; onChange: (value: DeadlineInput) => void; label: string }) {
  const toggle = (days: number) => onChange({ ...value, reminders: value.reminders.includes(days) ? value.reminders.filter(item => item !== days) : [...value.reminders, days] });
  return <div className="grid gap-4">
    <DateField label={label} required min={todayBrasilia()} value={value.dueDate} onChange={dueDate => onChange({ ...value, dueDate })} />
    <fieldset className="grid gap-2"><legend className="mb-1 flex items-center gap-2 text-sm font-semibold"><FontAwesomeIcon icon={faBell} aria-hidden="true" />Lembretes para o aluno</legend>
      <div className="flex flex-wrap gap-2">{reminderOptions.map(days => <label key={days} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] px-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 has-[:checked]:font-bold"><input type="checkbox" className="size-4 accent-[#005b25]" checked={value.reminders.includes(days)} onChange={() => toggle(days)} />{reminderLabel(days)}</label>)}</div>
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
const matches = (enrollment: Enrollment, query: string) => enrollmentMatches(query, enrollment) || enrollment.id.toLowerCase().includes(query.trim().toLowerCase());
function StudentChecklist({ rows, selected, onChange }: { rows: Row[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const [query, setQuery] = useState('');
  const visible = rows.filter(row => matches(row.enrollment, query));
  const enabled = visible.filter(row => !row.disabled).map(row => row.enrollment.id);
  const all = enabled.length > 0 && enabled.every(id => selected.includes(id));
  return <fieldset className="grid gap-3">
    <legend className="mb-3 flex w-full flex-wrap items-center justify-between gap-2 text-sm font-semibold"><span>Alunos ({selected.length} de {rows.length} selecionados)</span><span className="flex flex-wrap gap-2">
      {!all && enabled.length > 0 && <button type="button" className={small} onClick={() => onChange([...new Set([...selected, ...enabled])])}>{query.trim() ? `Marcar encontrados (${enabled.length})` : 'Marcar todos'}</button>}
      {selected.length > 0 && <button type="button" className={small} onClick={() => onChange([])}>Limpar seleção</button>}</span></legend>
    {rows.length > 0 && <input type="search" aria-label="Buscar por nome, matrícula ou CPF" placeholder="Buscar por nome, matrícula ou CPF" className={inputStyle} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />}
    {query.trim() && <p className="text-xs text-[var(--muted)]">{visible.length ? `${visible.length} aluno(s) encontrado(s). Os marcados fora da busca continuam selecionados.` : 'Nenhum aluno encontrado nesta turma.'}</p>}
    <ul className="grid gap-2 p-0.5 sm:max-h-80 sm:overflow-y-auto sm:pr-1.5">{visible.map(row => <li key={row.enrollment.id}><label className={`flex min-h-14 items-center gap-x-3.5 gap-y-1.5 rounded-lg max-sm:flex-wrap border border-[var(--line)] px-4 py-2.5 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50 ${row.disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <input type="checkbox" className="size-5 shrink-0 accent-[#005b25]" disabled={row.disabled} checked={selected.includes(row.enrollment.id)} onChange={event => onChange(event.target.checked ? [...selected, row.enrollment.id] : selected.filter(id => id !== row.enrollment.id))} />
      <span className="min-w-0 flex-1"><b className="block leading-snug">{row.enrollment.participant.name}</b><span className="mt-0.5 block break-all text-xs text-[var(--muted)]">{enrollmentLabel(row.enrollment.qr)}</span></span><span className={`${chip} ${tones[row.tone]} !whitespace-normal sm:max-w-[55%] max-sm:ml-[2.125rem] max-sm:basis-full`}>{row.status}</span>
    </label></li>)}</ul>
  </fieldset>;
}

function GroupSelect({ groups, value, onChange }: { groups: Group[]; value: number; onChange: (id: number) => void }) {
  return <label className="grid gap-1.5 text-sm font-semibold">Turma<select aria-label="Turma" className={inputStyle} value={value} onChange={event => onChange(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>;
}

// Linhas da entrega: quem ainda não recebeu (entrega nova) e quem tem ingressos a pagar (só o prazo muda).
function deliveryRows(data: LocalData, group: Group): Row[] {
  return activeIn(data, group).map(enrollment => {
    if (enrollment.quotaIssued) {
      const open = openQuotaTickets(data, enrollment).length;
      const reserved = data.tickets.some(item => item.enrollmentId === enrollment.id && item.finance === 'RESERVADO');
      const status = open ? `Alterar prazo · ${open} ${quotaGlossary.ABERTO.toLowerCase()}${enrollment.quotaPlan ? ` · até ${dueLabel(enrollment.quotaPlan)}` : ''}` : reserved ? quotaGlossary.RESERVADO : 'Nada a pagar';
      return { enrollment, status, tone: reserved ? 'warn' : 'off', disabled: !open, preset: false };
    }
    if (!canReceiveQuota(enrollment)) return { enrollment, status: enrollment.situation === 'TRANSFERIDO' ? 'Transferido' : 'Desistente', tone: 'off', disabled: true, preset: false };
    const pending = group.rules.requireTerm && !currentAcceptance(data, enrollment);
    return { enrollment, status: pending ? 'Entregar · termo pendente' : 'Entregar ingressos', tone: pending ? 'warn' : 'ok', disabled: false, preset: true };
  });
}

// preselect: 'new' marca quem ainda não recebeu; 'open' marca quem tem ingressos a pagar (só o prazo muda).
type DeliveryProps = { data: LocalData; groups: Group[]; groupId: number; initialEnrollmentId?: string; preselect?: 'new' | 'open'; onClose: () => void; onDone: (summary: string, groupId: number) => void };

export function QuotaDeliveryDialog(props: DeliveryProps) {
  const [groupId, pick] = useState(props.groupId);
  const group = props.groups.find(item => item.id === groupId);
  if (!group) return <AdminDialog title="Turma indisponível" onClose={props.onClose}>Feche a janela e selecione outra turma.</AdminDialog>;
  return <DeliveryForm key={group.id} {...props} group={group} pick={pick} />;
}

function DeliveryForm({ data, groups, group, initialEnrollmentId, preselect, onClose, onDone, pick }: DeliveryProps & { group: Group; pick: (id: number) => void }) {
  const action = useLocalAction();
  const event = data.events.find(item => item.id === group.rules.eventId);
  const now = useNow();
  const rows = deliveryRows(data, group);
  const target = rows.find(row => row.enrollment.id === initialEnrollmentId);
  const [form, setForm] = useState(() => {
    const before = defaultDueDate(event?.date, now);
    const plan = target?.enrollment.quotaPlan;
    const deadline: DeadlineInput = plan ? { dueDate: dueDay(plan) < todayBrasilia() ? '' : dueDay(plan), reminders: plan.reminders, alertStudent: plan.alertStudent, alertTeam: plan.alertTeam } : { dueDate: before, reminders: [3, 1, 0], alertStudent: true, alertTeam: true };
    const marked = initialEnrollmentId ? [initialEnrollmentId] : preselect ? rows.filter(row => !row.disabled && (preselect === 'new') === row.preset).map(row => row.enrollment.id) : [];
    return { quantity: String(group.details?.initialTickets ?? 10), price: String(event?.price ?? 0), deadline, eventId: event?.id,
      selected: marked, expectedNewIds: rows.filter(row => row.preset && marked.includes(row.enrollment.id)).map(row => row.enrollment.id) };
  });
  const select = (selected: string[]) => setForm(value => ({ ...value, selected, expectedNewIds: rows.filter(row => row.preset && selected.includes(row.enrollment.id)).map(row => row.enrollment.id) }));
  // A lista mudou (atualização automática ou outra pessoa): mantém quem ainda pode ser escolhido e confere de novo.
  const refresh = () => {
    const keep = rows.filter(row => !row.disabled && form.selected.includes(row.enrollment.id)).map(row => row.enrollment.id);
    setForm(value => ({ ...value, eventId: event?.id, selected: keep, expectedNewIds: rows.filter(row => row.preset && keep.includes(row.enrollment.id)).map(row => row.enrollment.id) }));
  };
  const chosen = rows.filter(row => form.selected.includes(row.enrollment.id));
  const stale = event?.id !== form.eventId || chosen.length !== form.selected.length || chosen.some(row => row.disabled || row.preset !== form.expectedNewIds.includes(row.enrollment.id));
  const fresh = form.expectedNewIds.length;
  const updates = form.selected.length - fresh;
  const quantity = Number(form.quantity), price = Number(form.price);
  const validValues = Number.isInteger(quantity) && quantity >= 1 && quantity <= 50 && form.price !== '' && price >= 0 && price <= 10000;
  const free = event ? eventAvailability(data, event) : 0;
  const short = fresh * quantity > free;
  const formId = 'entrega-cotas';
  // Em papel: a partir do primeiro número do bloco, cada aluno novo (na ordem da lista) recebe uma faixa seguida.
  const [paper, setPaper] = useState(false);
  const [first, setFirst] = useState('');
  const [ranges, setRanges] = useState<Record<string, string>>({});
  const start = Math.trunc(Number(first));
  // Faixa de cada aluno: sugerida a partir do primeiro número (na ordem da lista) e editável aluno a aluno.
  const blocks = paper ? rows.filter(row => row.preset && form.selected.includes(row.enrollment.id)).map((row, index) => {
    const auto = start > 0 && quantity > 0 ? `${ticketNumberLabel(start + index * quantity)}-${ticketNumberLabel(start + (index + 1) * quantity - 1)}` : '';
    return { row, value: ranges[row.enrollment.id] ?? auto };
  }) : [];
  // Conferência antes de enviar: faixa legível, com a quantidade escolhida e sem número em dois alunos.
  const parsed = blocks.map(block => { try { return block.value.trim() ? parseTicketNumbers(block.value) : null; } catch { return undefined; } });
  const owners = new Map<number, number>(), taken0 = event ? usedNumbers(data, event.id) : new Set<number>();
  parsed.forEach((list, index) => list?.forEach(value => owners.set(value, (owners.get(value) ?? 0) + 1)));
  const problems = blocks.map((_, index) => { const list = parsed[index]; if (list === null) return ''; if (list === undefined) return 'Use números e faixas, como 001-010.'; if (list.length !== quantity) return `São ${list.length} números; precisa de ${quantity}.`; const twice = list.filter(value => (owners.get(value) ?? 0) > 1); if (twice.length) return `Nº ${numberRanges(twice)} também está com outro aluno.`; const taken = list.filter(value => taken0.has(value)); if (taken.length) return `Nº ${numberRanges(taken)} já está registrado neste baile.`; const over = event?.capacity ? list.filter(value => value > event.capacity) : []; return over.length ? `A capacidade do baile vai até o nº ${ticketNumberLabel(event!.capacity)}.` : ''; });
  const missingRange = blocks.some((block, index) => !block.value.trim() || problems[index]);
  const blocked = action.busy || !form.selected.length || !event || stale || short || !form.deadline.dueDate || (fresh > 0 && (!validValues || missingRange));
  const submit = () => void action.run(() => deliverQuotas(group.id, form.selected, { ...form.deadline, quantity: fresh ? quantity : 1, price: fresh ? price : 0, expectedNewIds: form.expectedNewIds, ...(blocks.length ? { paper: Object.fromEntries(blocks.map(block => [block.row.enrollment.id, block.value])) } : {}) })).then(result => {
    if (!result) return;
    onDone([result.delivered && `Ingressos entregues a ${result.delivered} aluno(s), ${quantity} para cada, a ${brl(price)}${paper && blocks.length ? ' em papel' : ''}`, result.updated && `${result.updated} prazo(s) atualizado(s)`, result.skipped.length && `Sem alteração para ${result.skipped.join(', ')}`].filter(Boolean).join(' · ') + '.', group.id);
    onClose();
  });
  const title = initialEnrollmentId ? updates ? 'Atualizar prazo de pagamento' : 'Entregar ingressos' : preselect === 'new' ? 'Entregar ingressos à turma' : preselect === 'open' ? 'Atualizar prazos de pagamento' : 'Entrega e prazos da turma';
  return <AdminDialog wide title={title} subtitle={target ? `${target.enrollment.participant.name} · ${enrollmentLabel(target.enrollment.qr)} · ${group.title}` : 'Marque quem vai receber ingressos ou um novo prazo.'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={`${primary} min-h-11`} disabled={blocked}><FontAwesomeIcon icon={faTicket} className="mr-2" aria-hidden="true" />{action.busy ? 'Salvando…' : fresh ? updates ? `Entregar e atualizar (${chosen.length})` : `Entregar ${fresh * quantity} ingressos` : updates ? `Atualizar prazo (${updates})` : 'Selecione os alunos'}</button></>}>
    <form id={formId} onSubmit={submitEvent => { submitEvent.preventDefault(); if (!blocked) submit(); }}>
      <fieldset disabled={action.busy} className="grid min-w-0 grid-cols-1 gap-5">
      {!initialEnrollmentId && <GroupSelect groups={groups} value={group.id} onChange={pick} />}
      {event ? <p className="text-sm text-[var(--muted)]">Baile: <b className="text-[var(--ink)]">{event.title}</b> · {free} ingressos livres · compromisso de venda: <b className="text-[var(--ink)]">{group.rules.quotaSize}</b> por aluno.</p> : <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Escolha o baile dos ingressos no combinado de ingressos da turma.</p>}
      {!initialEnrollmentId && (rows.length ? <StudentChecklist rows={rows} selected={form.selected} onChange={select} /> : <p role="status">Nenhuma matrícula ativa nesta turma.</p>)}
      {stale && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900"><span>A situação de algum aluno mudou desde que você abriu esta janela. Atualize a seleção e confira antes de entregar.</span><button type="button" className={`${secondary} min-h-11`} onClick={refresh}>Atualizar seleção</button></div>}
      {fresh > 0 && !stale && <>
      <h3 className="border-t border-[var(--line)] pt-4 font-display font-bold">Nova entrega para {fresh} {fresh === 1 ? 'aluno' : 'alunos'}</h3>
      <p className="-mt-3 text-sm text-[var(--muted)]">A entrega manual é imediata, mesmo antes da aula de liberação.{chosen.some(row => row.preset && row.tone === 'warn') && ' O termo continua como pendência do aluno, com os lembretes; ele não segura a entrega.'}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Ingressos por aluno<input aria-label="Ingressos por aluno" type="number" min={1} max={50} required className={inputStyle} value={form.quantity} onChange={change => setForm({ ...form, quantity: change.target.value })} /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Valor de cada ingresso (R$)<input aria-label="Valor de cada ingresso" type="number" min={0} max={10000} step="0.01" required className={inputStyle} value={form.price} onChange={change => setForm({ ...form, price: change.target.value })} /></label>
      </div>
      <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Como os ingressos são entregues</legend>
        <div className="grid gap-2 sm:grid-cols-2">{([[false, faQrcode, 'Gerar na plataforma', 'O QR digital depende da baixa e da visibilidade na Minha Conta.'], [true, faTicketSimple, 'Em papel (bloco impresso)', 'Registre os números do bloco; na portaria entram pelo número.']] as const).map(([value, icon, title, hint]) => <label key={title} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-sm has-[:checked]:border-gaucho-green has-[:checked]:bg-green-50"><input type="radio" name="entrega-modo" className="mt-0.5 size-5 accent-[#005b25]" checked={paper === value} onChange={() => setPaper(value)} /><span><b className="flex items-center gap-2"><FontAwesomeIcon icon={icon} aria-hidden="true" />{title}</b><span className="text-xs text-[var(--muted)]">{hint}</span></span></label>)}</div>
        {paper && <div className="grid gap-2 rounded-xl bg-[var(--soft)] p-3">
          <div className="flex flex-wrap items-end gap-3"><label className="grid gap-1.5 text-sm font-semibold sm:max-w-xs">Primeiro número (sugestão)<input aria-label="Primeiro número do bloco" type="number" inputMode="numeric" min={1} className={inputStyle} value={first} onChange={change => { setFirst(change.target.value); setRanges({}); }} placeholder="Ex.: 1" /></label>
            {Object.keys(ranges).length > 0 && <button type="button" className={secondary} onClick={() => setRanges({})}>Refazer a sugestão</button>}</div>
          <p className="text-xs text-[var(--muted)]">Confira a numeração de cada aluno. Use {quantity} números por aluno, como 001-010 ou 011-015, 021-025. O primeiro número preenche a sequência sozinho; depois é só ajustar quem recebeu outro bloco.</p>
          {blocks.length > 0 ? <ul className="grid gap-2 text-sm sm:max-h-72 sm:overflow-auto sm:pr-1">{blocks.map((block, index) => <li key={block.row.enrollment.id} className="grid items-center gap-1.5 sm:grid-cols-[1fr_12rem] sm:gap-3"><span className="truncate font-semibold">{block.row.enrollment.participant.name}</span><input inputMode="text" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" aria-label={`Números de ${block.row.enrollment.participant.name}`} aria-invalid={Boolean(problems[index])} className={`${inputStyle} tabular-nums ${problems[index] ? '!border-red-400' : ''}`} value={block.value} onChange={change => setRanges(current => ({ ...current, [block.row.enrollment.id]: change.target.value }))} placeholder="001-010" />{problems[index] && <span role="alert" className="text-xs font-semibold text-red-700 sm:col-start-2">{problems[index]}</span>}</li>)}</ul>
            : <p className="text-sm text-[var(--muted)]">Selecione na lista de alunos quem recebe o bloco.</p>}
        </div>}
      </fieldset>
      {!validValues && <p role="alert" className="text-sm font-semibold text-red-700">Informe de 1 a 50 ingressos por aluno e o valor unitário entre R$ 0 e R$ 10.000.</p>}
      {short && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">O baile tem só {free} ingressos livres.</p>}
      {validValues && <p role="status" className="rounded-lg bg-[var(--soft)] px-4 py-3 text-sm"><b>{fresh} × {quantity} = {fresh * quantity} ingressos</b> · {brl(fresh * quantity * price)} a pagar.</p>}
      </>}
      {updates > 0 && !stale && <p className="rounded-lg bg-[var(--soft)] p-3 text-sm">Para {updates} {updates === 1 ? 'aluno que já recebeu' : 'alunos que já receberam'} ingressos, só o prazo e os avisos serão atualizados. Os valores permanecem iguais.</p>}
      {event && form.deadline.dueDate && Date.parse(`${form.deadline.dueDate}T23:59:59-03:00`) > Date.parse(event.date) && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">O prazo de pagamento fica depois do baile ({new Date(event.date).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}).</p>}
      {chosen.length > 0 && !stale && <DeadlineFields label="Data limite para pagamento" value={form.deadline} onChange={deadline => setForm(value => ({ ...value, deadline }))} />}
      </fieldset>
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function termRows(data: LocalData, group: Group, now: number): Row[] {
  return activeIn(data, group).map(enrollment => currentAcceptance(data, enrollment)
    ? { enrollment, status: 'Assinado', tone: 'ok', disabled: true, preset: false }
    : enrollment.termPlan ? { enrollment, status: `Enviado · até ${dueLabel(enrollment.termPlan)}`, tone: Date.parse(enrollment.termPlan.dueAt) < now ? 'bad' : 'warn', disabled: false, preset: false }
    : { enrollment, status: 'Pendente', tone: 'warn', disabled: false, preset: true });
}

// Envio do termo: turma, alunos sem aceite, prazo, lembretes e alertas. O termo fica liberado na hora para o aluno.
export function TermSendDialog({ data, groups, groupId, onClose, onDone }: { data: LocalData; groups: Group[]; groupId: number; onClose: () => void; onDone: (summary: string, groupId: number) => void }) {
  const action = useLocalAction();
  const now = useNow();
  const term = data.terms.at(-1);
  const defaults = (group: Group) => ({ deadline: { dueDate: addDays(todayBrasilia(), 7), reminders: [3, 1, 0], alertStudent: true, alertTeam: true }, selected: termRows(data, group, now).filter(row => row.preset).map(row => row.enrollment.id) });
  const [group, setGroup] = useState(() => groups.find(item => item.id === groupId) ?? groups[0]);
  const [form, setForm] = useState(() => defaults(group));
  const pick = (id: number) => { const next = groups.find(item => item.id === id)!; setGroup(next); setForm(defaults(next)); };
  const rows = termRows(data, group, now);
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
