'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRotateLeft, faHourglassHalf, faLink, faLock, faLockOpen, faPlus, faUser, faUserMinus } from '@fortawesome/free-solid-svg-icons';
import { appHref } from '@/app/_shared/utils/hosts';
import { brl, Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { deadlineLabel, groupAvailability, signupExpired, signupLesson } from '@/app/_shared/services/local/catalog';
import { personMatches } from '@/app/_shared/services/local/search';
import { staffPaymentLabels, staffPayments, waitMotives, type Enrollment, type LocalData, type WaitMotive } from '@/app/_shared/services/local/types';
import { addToWaitlist, previousPaid, reintegrate, removeFromWaitlist, resumedEnrollment, waitlistOf, waitMotiveLabels, waitState, waitStateLabels, type ReintegratePayment, type WaitState } from '@/app/_shared/services/local/waitlist';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { AdminDialog } from './AdminDialog';
import { card, chip, Empty, maskCpf, ReleaseDialog, Search, tones } from './CourseKit';
import { FilterBar, FilterSelect } from './DataTable';
import { RowMenu } from './RowMenu';

const stateTone: Record<WaitState, keyof typeof tones> = { ESPERA: 'warn', AGUARDANDO_PAGAMENTO: 'warn', REINTEGRADO: 'ok', RETIRADO: 'off' };
const groupName = (data: LocalData, id?: number) => data.groups.find(item => item.id === id)?.title ?? 'Turma removida';

// Lista de espera (Curso › Inscrições › Em espera): quem saiu da turma e pode voltar. Reintegrar cria a inscrição nova,
// ligada à antiga, com a cobrança escolhida na hora.
export function WaitlistPanel({ data }: { data: LocalData }) {
  const [query, setQuery] = useState('');
  const [motive, setMotive] = useState('');
  const [history, setHistory] = useState(false);
  const [notice, setNotice] = useState('');
  const [resuming, setResuming] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [including, setIncluding] = useState(false);
  const all = waitlistOf(data).map(enrollment => ({ enrollment, state: waitState(data, enrollment)! }));
  const waiting = all.filter(row => row.state === 'ESPERA' || row.state === 'AGUARDANDO_PAGAMENTO');
  const rows = (history ? all.filter(row => row.state === 'REINTEGRADO' || row.state === 'RETIRADO') : waiting)
    .filter(row => (!motive || row.enrollment.waitlist!.motive === motive) && personMatches(query, row.enrollment.participant))
    .sort((a, b) => Date.parse(b.enrollment.waitlist!.at) - Date.parse(a.enrollment.waitlist!.at));
  const find = (id: string | null) => id ? data.enrollments.find(item => item.id === id) : undefined;
  return <div className="grid gap-4">
    <section className={`${card} grid gap-3 p-3 sm:p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--ink-2)]"><FontAwesomeIcon icon={faHourglassHalf} className="mr-2 text-[var(--accent)]" aria-hidden="true" />Alunos que saíram da turma e podem voltar. A volta é uma inscrição nova, ligada à anterior.</p>
        <button type="button" className={`${secondary} whitespace-nowrap max-sm:w-full`} onClick={() => { setNotice(''); setIncluding(true); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Incluir aluno cancelado</button>
      </div>
      <FilterBar>
        <Search value={query} onChange={setQuery} label="Buscar na lista de espera" placeholder="Nome, CPF, telefone ou e-mail" />
        <FilterSelect label="Motivo" value={motive} onChange={setMotive}><option value="">Todos os motivos</option>{waitMotives.map(key => <option key={key} value={key}>{waitMotiveLabels[key]}</option>)}</FilterSelect>
        <FilterSelect label="Mostrar" value={history ? 'h' : ''} onChange={value => setHistory(value === 'h')}><option value="">Aguardando a volta ({waiting.length})</option><option value="h">Reintegrados e retirados ({all.length - waiting.length})</option></FilterSelect>
      </FilterBar>
    </section>
    {notice && <Feedback message={notice} />}
    {rows.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Lista de espera" className="cg-mobile-table w-full min-w-[56rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)] bg-[var(--soft)]">{['Aluno', 'Turma de origem', 'Motivo', 'Na lista desde', 'Inscrição anterior', 'Situação'].map((label, index) => <th key={label} scope="col" className={`py-3 ${index ? 'px-3' : 'pl-5'}`}>{label}</th>)}<th scope="col" className="pr-3"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(({ enrollment, state }) => { const wait = enrollment.waitlist!; const person = enrollment.participant; const paid = previousPaid(data, enrollment); const back = resumedEnrollment(data, enrollment); return <tr key={enrollment.id} className="align-middle">
        <td data-label="Aluno" className="min-w-[11rem] py-3 pl-5"><Link href={appHref(`/admin/alunos/${enrollment.id}`)} className="font-bold text-[var(--accent)] hover:underline">{person.name}</Link><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(person.cpf)}{person.partner ? ` · par: ${person.partner}` : ''}</span></td>
        <td data-label="Turma de origem" className="min-w-40 px-3">{groupName(data, enrollment.groupId)}</td>
        <td data-label="Motivo" className="max-w-[16rem] px-3"><b className="block">{waitMotiveLabels[wait.motive]}</b><span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{wait.reason}</span></td>
        <td data-label="Na lista desde" className="px-3 text-xs"><span className="whitespace-nowrap">{localDate(wait.at)}</span><span className="block text-[var(--muted)]">{wait.by}</span></td>
        <td data-label="Inscrição anterior" className="px-3 text-xs font-semibold">{paid ? `Paga · ${brl(paid)}` : <span className="text-[var(--muted)]">Sem valor pago</span>}</td>
        <td data-label="Situação" className="max-w-[14rem] px-3 [&_*]:whitespace-normal"><span className={`${chip} ${tones[stateTone[state]]}`}>{waitStateLabels[state]}</span>
          {wait.resumed && state !== 'ESPERA' && <span className="mt-1 block text-xs text-[var(--muted)]">{back ? <Link href={appHref(`/admin/alunos/${back.id}`)} className="underline">{groupName(data, wait.resumed.groupId)}</Link> : groupName(data, wait.resumed.groupId)}{wait.resumed.reused ? ' · inscrição aproveitada' : ''}</span>}
          {wait.closed && <span className="mt-1 block text-xs text-[var(--muted)]">{localDate(wait.closed.at)}: {wait.closed.reason}</span>}</td>
        <td data-label="Ações" className="pl-1 pr-3 text-right"><RowMenu label={`Ações de ${person.name} na lista de espera`} title={person.name}
          note={state === 'AGUARDANDO_PAGAMENTO' ? 'A volta foi reservada com link de pagamento. Se o link expirar ou for cancelado, o aluno volta para a lista.' : undefined}
          items={[
            state === 'ESPERA' && { label: 'Reintegrar em turma', icon: faArrowRotateLeft, strong: true, onSelect: () => { setNotice(''); setResuming(enrollment.id); } },
            { label: 'Ficha do aluno', icon: faUser, href: appHref(`/admin/alunos/${enrollment.id}`) },
            state === 'AGUARDANDO_PAGAMENTO' && wait.resumed && { label: 'Ver o pagamento', icon: faLink, href: appHref(`/admin/financeiro?pedido=${wait.resumed.orderId}`) },
            state === 'ESPERA' && { label: 'Retirar da lista', icon: faUserMinus, danger: true, onSelect: () => { setNotice(''); setRemoving(enrollment.id); } }
          ]} /></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>{query || motive ? 'Ninguém na lista com esses filtros.' : history ? 'Nenhum aluno reintegrado ou retirado ainda.' : 'Ninguém na lista de espera. Ao cancelar uma inscrição por desistência, transferência, trancamento ou não formado, marque “Manter na lista de espera”.'}</Empty>}
    {find(resuming) && <ReintegrateDialog data={data} enrollment={find(resuming)!} onClose={() => setResuming(null)} onDone={message => { setResuming(null); setNotice(message); }} />}
    {find(removing) && <RemoveDialog enrollment={find(removing)!} onClose={() => setRemoving(null)} onDone={message => { setRemoving(null); setNotice(message); }} />}
    {including && <IncludeDialog data={data} onClose={() => setIncluding(false)} onDone={message => { setIncluding(false); setNotice(message); }} />}
  </div>;
}

const choice = (active: boolean) => `flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${active ? 'border-gaucho-green bg-gaucho-green/10' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`;

function ReintegrateDialog({ data, enrollment, onClose, onDone }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const [groupId, setGroupId] = useState(0);
  const [payment, setPayment] = useState<ReintegratePayment | ''>('');
  const [release, setRelease] = useState<{ groupId: number; token: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const group = groups.find(item => item.id === groupId);
  const late = group ? signupExpired(group) : false;
  const token = late && release && release.groupId === group?.id ? release.token : undefined;
  const paid = previousPaid(data, enrollment);
  const finance = grantsOf(data).includes('financeiro');
  const canReuse = paid > 0 || finance;
  const name = enrollment.participant.name;
  const enrolledHere = group ? data.enrollments.some(item => item.groupId === group.id && item.status === 'ATIVA' && item.participant.cpf === enrollment.participant.cpf) : false;
  const total = !group || payment === 'APROVEITAR' ? 0 : group.price;
  const run = () => void action.run(() => reintegrate(enrollment.id, groupId, payment as ReintegratePayment, token)).then(result => {
    if (!result || !group) return;
    onDone(result.enrollmentId ? `${name} voltou para ${group.title}${payment === 'APROVEITAR' ? ' com a inscrição anterior aproveitada' : ''}. A nova inscrição está em Inscrições.` : `Volta de ${name} para ${group.title} reservada. Envie o link de pagamento pela linha da inscrição; a matrícula é confirmada na baixa.`);
  });
  return <><AdminDialog wide title="Reintegrar em turma" subtitle={`${name} · saiu de ${groupName(data, enrollment.groupId)} (${waitMotiveLabels[enrollment.waitlist!.motive].toLowerCase()})`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !group || !payment || (late && !token) || enrolledHere} onClick={run}><FontAwesomeIcon icon={payment === 'LINK' ? faLink : faArrowRotateLeft} className="mr-2" aria-hidden="true" />{payment === 'LINK' ? 'Reservar e gerar link' : 'Reintegrar aluno'}</button></>}>
    <div className="grid gap-5 text-sm">
      <p className="rounded-xl bg-[var(--soft)] p-3">A volta cria uma <b>inscrição nova</b> na turma escolhida, com o mesmo cadastro, par e padrinhos. A inscrição antiga fica no histórico, ligada à nova. Presenças, termo e ingressos começam do zero na turma nova.</p>
      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">1. Turma</legend>
        <select className={inputStyle} value={groupId || ''} onChange={event => { setGroupId(Number(event.target.value)); setRelease(null); }} aria-label="Turma">
          <option value="" disabled>Selecione a turma</option>
          {groups.map(item => { const free = groupAvailability(data, item); return <option key={item.id} value={item.id} disabled={free < 1}>{item.title} · {item.city} · {brl(item.price)}{free < 1 ? ' · lotada' : ` · ${free} vagas`}{signupExpired(item) ? ' · inscrições encerradas' : ''}</option>; })}
        </select>
        {enrolledHere && <p className="font-bold text-red-700">Este aluno já está inscrito nesta turma.</p>}
        {group && late && (token
          ? <p role="status" className="flex items-start gap-2 rounded-xl border border-gaucho-green/20 bg-green-50 px-4 py-3 font-semibold text-gaucho-green"><FontAwesomeIcon icon={faLockOpen} className="mt-0.5" aria-hidden="true" />Inscrição fora do prazo liberada para um aluno, por 15 minutos.</p>
          : <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-amber-900"><p className="flex min-w-0 flex-1 items-start gap-2"><FontAwesomeIcon icon={faLock} className="mt-0.5" aria-hidden="true" /><span><b className="block">Inscrições encerradas</b>O prazo foi até a {signupLesson(group)}ª aula, em {deadlineLabel(group)}.</span></p><button type="button" className={secondary} onClick={() => setAsking(true)}><FontAwesomeIcon icon={faLockOpen} className="mr-2" aria-hidden="true" />Liberar inscrição</button></div>)}
      </fieldset>
      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">2. Cobrança</legend>
        <label className={`${choice(payment === 'APROVEITAR')} ${canReuse ? '' : 'cursor-not-allowed opacity-60'}`}><input type="radio" name="cobranca" className="sr-only" disabled={!canReuse} checked={payment === 'APROVEITAR'} onChange={() => setPayment('APROVEITAR')} /><FontAwesomeIcon icon={faArrowRotateLeft} className="mt-1 text-[var(--accent)]" aria-hidden="true" />
          <span><b className="block">Aproveitar a inscrição anterior</b><span className="text-[var(--muted)]">{paid ? `Sem nova cobrança: a inscrição em ${groupName(data, enrollment.groupId)} foi paga (${brl(paid)}).` : finance ? 'A inscrição anterior não tem valor pago (cortesia, gratuita ou não paga). Aproveitar fica registrado como decisão do Financeiro.' : 'A inscrição anterior não tem valor pago: aproveitar exige a permissão Financeiro.'}{group && paid > 0 && group.price > paid ? ` A turma nova custa ${brl(group.price)}: se houver diferença, cobre pelo link ou por um pagamento abaixo.` : ''}</span></span></label>
        <label className={choice(payment === 'LINK')}><input type="radio" name="cobranca" className="sr-only" checked={payment === 'LINK'} onChange={() => setPayment('LINK')} /><FontAwesomeIcon icon={faLink} className="mt-1 text-[var(--accent)]" aria-hidden="true" />
          <span><b className="block">Link de pagamento</b><span className="text-[var(--muted)]">Cobra o valor da turma nova. A vaga fica reservada por 7 dias e a inscrição é confirmada na baixa.</span></span></label>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Ou pagamento recebido agora</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{staffPayments.filter(key => key !== 'CORTESIA').map(key => <label key={key} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-center font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}><input type="radio" name="cobranca" className="sr-only" checked={payment === key} onChange={() => setPayment(key)} />{staffPaymentLabels[key]}</label>)}</div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[var(--soft)] px-4 py-3"><span className="text-[var(--muted)]">{group ? <>Volta para <b className="text-[var(--ink)]">{group.title}</b></> : 'Selecione a turma para ver o valor.'}</span><b className="font-display text-2xl tabular-nums">{brl(total)}</b></div>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>
  {asking && group && <ReleaseDialog group={group} onClose={() => setAsking(false)} onReleased={value => { setRelease({ groupId: group.id, token: value }); setAsking(false); }} />}
  </>;
}

function RemoveDialog({ enrollment, onClose, onDone }: { enrollment: Enrollment; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [reason, setReason] = useState('');
  const name = enrollment.participant.name;
  return <AdminDialog title="Retirar da lista de espera" subtitle={name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Voltar</button><button type="button" className={`${primary} !bg-gaucho-red hover:!bg-red-900`} disabled={action.busy || reason.trim().length < 5} onClick={() => void action.run(() => removeFromWaitlist(enrollment.id, reason)).then(result => { if (result) onDone(`${name} saiu da lista de espera.`); })}>Retirar da lista</button></>}>
    <div className="grid gap-4 text-sm">
      <p>Use quando o aluno avisou que não vai voltar. O cadastro e o histórico continuam; se ele mudar de ideia, inclua de novo pela lista.</p>
      <label className="grid gap-1.5 font-semibold">Motivo<textarea className={`${inputStyle} min-h-20`} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder="Ex.: avisou que mudou de cidade e não vai continuar" /></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

// Inscrições já canceladas (antes da lista existir, ou sem marcar a opção) entram na lista por aqui.
function IncludeDialog({ data, onClose, onDone }: { data: LocalData; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [query, setQuery] = useState('');
  const [id, setId] = useState('');
  const [motive, setMotive] = useState<WaitMotive | ''>('');
  const [reason, setReason] = useState('');
  const candidates = data.enrollments.filter(item => item.status === 'CANCELADA' && (!item.waitlist || waitState(data, item) === 'RETIRADO' || waitState(data, item) === 'REINTEGRADO'));
  const found = candidates.filter(item => personMatches(query, item.participant)).sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR')).slice(0, 8);
  const chosen = candidates.find(item => item.id === id);
  const run = () => void action.run(() => addToWaitlist(id, motive as WaitMotive, reason)).then(result => { if (result && chosen) onDone(`${chosen.participant.name} entrou na lista de espera.`); });
  return <AdminDialog title="Incluir na lista de espera" subtitle="Inscrições já canceladas" busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !chosen || !motive || reason.trim().length < 5} onClick={run}><FontAwesomeIcon icon={faHourglassHalf} className="mr-2" aria-hidden="true" />Incluir na lista</button></>}>
    <div className="grid gap-4 text-sm">
      {chosen ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gaucho-green/30 bg-green-50/60 px-4 py-3"><span><b className="block">{chosen.participant.name}</b><span className="text-[var(--muted)]">{groupName(data, chosen.groupId)} · cancelada em {localDate(chosen.canceled?.at ?? chosen.joinedAt)}</span></span><button type="button" className={secondary} onClick={() => setId('')}>Trocar</button></div>
        : <><Search value={query} onChange={setQuery} label="Buscar inscrição cancelada" placeholder="Nome, CPF, telefone ou e-mail" />
          {found.length ? <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)]">{found.map(item => <li key={item.id}><button type="button" className="flex min-h-11 w-full flex-col px-4 py-2.5 text-left hover:bg-[var(--soft)]" onClick={() => { setId(item.id); if (item.canceled && (waitMotives as readonly string[]).includes(item.canceled.motive)) setMotive(item.canceled.motive as WaitMotive); }}><b>{item.participant.name}</b><span className="text-xs text-[var(--muted)]">CPF {maskCpf(item.participant.cpf)} · {groupName(data, item.groupId)}{item.canceled ? ` · ${item.canceled.reason}` : ''}</span></button></li>)}</ul>
            : <Empty>{candidates.length ? 'Nenhuma inscrição cancelada com essa busca.' : 'Nenhuma inscrição cancelada fora da lista.'}</Empty>}</>}
      <fieldset><legend className="mb-1.5 font-semibold">Motivo</legend><div className="grid gap-1.5 sm:grid-cols-2">{waitMotives.map(key => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3"><input type="radio" name="motivo-espera" className="accent-[#005b25]" checked={motive === key} onChange={() => setMotive(key)} />{waitMotiveLabels[key]}</label>)}</div></fieldset>
      <label className="grid gap-1.5 font-semibold">Observação<textarea className={`${inputStyle} min-h-20`} value={reason} maxLength={300} onChange={event => setReason(event.target.value)} placeholder="Ex.: quer voltar na próxima turma de Palhoça" /></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
