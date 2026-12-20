'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCertificate, faCommentDots, faFileSignature, faGear, faLockOpen, faSignature, faGraduationCap, faPenNib, faRotateLeft, faTicket, faTriangleExclamation, faUserClock } from '@fortawesome/free-solid-svg-icons';
import { brl, danger, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent, situationOf } from '@/app/_shared/services/local/adminPeople';
import { signupDeadline } from '@/app/_shared/services/local/catalog';
import { answerMoreTickets, graduates, issueGroupCertificates, registerContact, openOnlineTerm, registerPaperTerm, undoPaperTerm, type ContactChannel } from '@/app/_shared/services/local/course';
import { attendanceCount, currentAcceptance, fileIncident, maySign, publishTerm, resolveIncident } from '@/app/_shared/services/local/workflow';
import { termOverview } from '@/app/_shared/services/local/termSigning';
import { defaultTermText } from '@/app/_shared/services/local/documents';
import { renderMessage } from '@/app/_shared/services/local/messages';
import type { Enrollment, Group, Incident, LocalData } from '@/app/_shared/services/local/types';
import { RequestDialog } from './QuotaPanel';
import { openRequestStatuses, quotaRequestLabel } from './quotaRows';
import { AdminDialog } from './AdminDialog';
import { InPersonTermDialog } from './InPersonTermDialog';
import { TermDashboard, TermStudentDialog } from './TermControlPanel';
import { SettingsCard } from './SettingsCard';
import { DueChip, TermSendDialog } from './DeliveryDialogs';
import { dueLabel, termOverdue } from '@/app/_shared/services/local/deadlines';
import { card, chip, docHref, Empty, firstName, PrintLink, SendButtons, small, Stat, tones } from './CourseKit';

const dateOnly = (value: string) => new Date(value).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const groupsOf = (data: LocalData) => data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
const active = (data: LocalData, groupId?: number) => data.enrollments.filter(item => item.status === 'ATIVA' && (!groupId || item.groupId === groupId)).sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
// Inscrito depois do prazo (liberação da equipe) ou depois do fim do dia da aula-limite.
const lateJoin = (data: LocalData, enrollment: Enrollment) => { const group = data.groups.find(item => item.id === enrollment.groupId); const deadline = group ? signupDeadline(group) : null; return Boolean(enrollment.lateSignup || (deadline && Date.parse(enrollment.joinedAt) > deadline.getTime())); };

function GroupPicker({ groups, value, onChange, children }: { groups: Group[]; value: number; onChange: (id: number) => void; children?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end gap-3"><label className="grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={value} onChange={event => onChange(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>{children}</div>;
}

export function TermPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const groups = groupsOf(data);
  const [picked, setPicked] = useState(0);
  const group = groups.find(item => item.id === picked) ?? groups.find(item => active(data, item.id).length) ?? groups[0];
  const current = data.terms.at(-1);
  const missingLate = active(data).filter(item => !currentAcceptance(data, item) && lateJoin(data, item));
  const students = group ? active(data, group.id) : [];
  const signed = students.filter(item => currentAcceptance(data, item)).length;
  const [sending, setSending] = useState(false);
  const [collecting, setCollecting] = useState<Enrollment>();
  const [managing, setManaging] = useState<Enrollment>();
  const [summary, setSummary] = useState('');
  const late = active(data).filter(item => item.termPlan?.alertTeam && termOverdue(data, item));
  const open = (enrollment: Enrollment) => void action.run(() => openOnlineTerm(enrollment.id), `Assinatura online liberada para ${firstName(enrollment.participant.name)}. O termo já aparece na Minha Conta.`);
  const undo = (enrollment: Enrollment) => {
    const reason = window.prompt(`Desfazer o registro em papel de ${enrollment.participant.name}? O termo volta a ficar pendente e o aluno poderá assinar online na Minha Conta.

Informe o motivo (fica na auditoria):`);
    if (reason === null) return;
    void action.run(() => undoPaperTerm(enrollment.id, reason), `Registro em papel de ${firstName(enrollment.participant.name)} desfeito. O aluno já pode assinar online.`);
  };
  return <div className="grid gap-4">
    {missingLate.length > 0 && <section role="alert" className={`${card} grid gap-3 border-amber-300/70 bg-amber-50/70 p-4 sm:p-5`}>
      <p className="flex items-start gap-2 font-bold text-amber-900"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-1" aria-hidden="true" />{missingLate.length === 1 ? '1 aluno inscrito fora do prazo ainda não tem termo de compromisso.' : `${missingLate.length} alunos inscritos fora do prazo ainda não têm termo de compromisso.`}</p>
      <ul className="grid gap-2">{missingLate.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm"><span><b>{item.participant.name}</b><span className="block text-xs text-[var(--muted)]">{data.groups.find(entry => entry.id === item.groupId)?.title} · inscrito em {dateOnly(item.joinedAt)}</span></span><span className="flex flex-wrap gap-2"><PrintLink compact href={docHref('termo', { id: item.id })} label="Gerar termo" /><button type="button" className={small} disabled={!current} onClick={() => setManaging(item)}><FontAwesomeIcon icon={faGear} aria-hidden="true" /><span className="max-sm:sr-only">Gerenciar termo</span></button></span></li>)}</ul>
    </section>}
    {late.length > 0 && <section role="alert" className={`${card} grid gap-3 border-red-300/70 bg-red-50/70 p-4 sm:p-5`}>
      <p className="flex items-start gap-2 font-bold text-red-900"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-1" aria-hidden="true" />{late.length === 1 ? '1 aluno passou do prazo para aceitar o termo.' : `${late.length} alunos passaram do prazo para aceitar o termo.`}</p>
      <ul className="grid gap-2">{late.map(item => { const turma = data.groups.find(entry => entry.id === item.groupId)?.title ?? ''; return <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm"><span><b>{item.participant.name}</b><span className="block text-xs text-[var(--muted)]">{turma} · venceu {dueLabel(item.termPlan!)}</span></span><SendButtons compact phone={item.participant.phone} email={item.participant.email} {...renderMessage(data, 'termo-pendente', { nome: firstName(item.participant.name), turma, prazo: dueLabel(item.termPlan!) })} target={{ enrollmentId: item.id }} /></li>; })}</ul>
    </section>}
    <Feedback error={action.error} message={action.message || summary} />
    {group ? <section className={`${card} grid gap-4 p-4 sm:p-6`}>
      <GroupPicker groups={groups} value={group.id} onChange={setPicked}><button type="button" className={primary} disabled={!students.length || !current} onClick={() => { setSummary(''); setSending(true); }}><FontAwesomeIcon icon={faFileSignature} className="mr-2" aria-hidden="true" />Enviar termo com prazo</button><PrintLink href={docHref('termo', { turma: group.id })} label={`Gerar termos da turma (${students.length})`} /></GroupPicker>
      {(() => { const view = termOverview(data, group); return <dl aria-label="Situação do termo na turma" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"><Stat label="Inscritos" value={view.enrolled} /><Stat label="Assinados" value={view.signed} tone="ok" /><Stat label="Pendentes" value={view.pending} tone={view.pending ? 'warn' : undefined} /><Stat label="Aguardando atualização" value={view.outdated} tone={view.outdated ? 'warn' : undefined} /><Stat label="Aptos aos ingressos" value={view.apt} tone={view.apt ? 'ok' : undefined} /><Stat label="Com pendência" value={view.blocked} tone={view.blocked ? 'bad' : undefined} /></dl>; })()}
      {!current && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Publique o texto do termo em <Link href={appHref('/admin/configuracoes/termo')} className="underline">Configurações › Termo de compromisso</Link> antes de enviar, gerar e registrar assinaturas.</p>}
    </section> : <Empty>Nenhuma turma em andamento.</Empty>}
    <TermDashboard data={data} onCollect={setCollecting} />
    {managing && <TermStudentDialog data={data} enrollment={managing} onClose={() => setManaging(undefined)} onCollect={() => { setCollecting(managing); setManaging(undefined); }} />}
    {collecting && <InPersonTermDialog data={data} enrollment={collecting} onClose={() => setCollecting(undefined)} />}
    {sending && group && <TermSendDialog data={data} groups={groups} groupId={group.id} onClose={() => setSending(false)} onDone={(text, id) => { setPicked(id); setSummary(text); }} />}
    <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}><p className="text-sm text-[var(--muted)]"><b className="text-[var(--ink)]">Texto do termo</b> · {current ? `versão ${current.version} de ${dateOnly(current.at)}` : <span className="font-semibold text-red-700">nenhum publicado</span>}</p><Link href={appHref('/admin/configuracoes/termo')} className={secondary}><FontAwesomeIcon icon={faGear} className="mr-2" aria-hidden="true" />Editar em Configurações</Link></section>
  </div>;
}

// Texto do termo de compromisso, em Configurações › Termo de compromisso.
export function TermTextEditor({ data }: { data: LocalData; open?: boolean }) {
  const action = useLocalAction();
  const current = data.terms.at(-1);
  const signed = (version: number) => data.enrollments.filter(item => item.terms.some(entry => entry.version === version)).length;
  const publish = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('term'));
    if (current && signed(current.version) && !window.confirm(`Publicar a versão ${current.version + 1}? Quem assinou a versão ${current.version} precisará assinar de novo.`)) return;
    void action.run(() => publishTerm(text), 'Nova versão publicada. Quem assinou a anterior precisa assinar de novo.');
  };
  return <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
    <form onSubmit={publish} className="min-w-0">
      <SettingsCard title="Texto do termo" subtitle={current ? `Versão ${current.version} em vigor desde ${dateOnly(current.at)}.` : 'Nenhuma versão publicada: os alunos ainda não conseguem assinar.'} bodyClassName="grid gap-3"
        actions={current ? <span className={`${chip} ${tones.ok}`}>Versão {current.version}</span> : <span className={`${chip} ${tones.bad}`}>Sem termo</span>}
        footer={<><button className={primary + ' min-h-11 gap-2'} disabled={action.busy}><FontAwesomeIcon icon={faFileSignature} aria-hidden="true" />Publicar nova versão</button><div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback error={action.error} message={action.message} /></div></>}>
        <label className="grid gap-1.5 text-sm font-semibold">Texto integral da nova versão<textarea key={current?.version ?? 0} aria-label="Texto integral da nova versão" className={inputStyle} name="term" rows={16} required minLength={20} defaultValue={current?.text || defaultTermText} /></label>
        <p className="text-xs text-[var(--muted)]">Este texto entra na seção 3 da arte oficial; nome, CPF, telefone, curso, turma, datas e local já são preenchidos do cadastro. Linhas que começam com <code>- </code> viram itens, <code>&gt; </code> vira observação em destaque e <code>**texto**</code> fica em negrito. Marcadores: <code>{'{{turma.inicio}}'}</code>, <code>{'{{turma.termino}}'}</code>, <code>{'{{turma.aulas}}'}</code>, <code>{'{{turma.cotaExtenso}}'}</code>, <code>{'{{turma.aulaCota}}'}</code>, <code>{'{{turma.aulaFinal}}'}</code>, <code>{'{{turma.nome}}'}</code>, <code>{'{{aluno.nome}}'}</code>.</p>
        <p className="text-xs text-[var(--muted)]">Publicar cria uma nova versão. Quem assinou a versão anterior precisa assinar de novo; as assinaturas antigas e os ingressos já entregues continuam valendo.</p>
      </SettingsCard>
    </form>
    <SettingsCard title="Versões publicadas" subtitle={`${data.terms.length} ${data.terms.length === 1 ? 'versão' : 'versões'}`} className="xl:sticky xl:top-6" bodyClassName="!p-0">
      {data.terms.length ? <ul className="divide-y divide-[var(--line)] text-sm">{data.terms.slice().reverse().map(term => <li key={term.version} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="min-w-0"><b>Versão {term.version}</b>{term.version === current?.version && <span className={`${chip} ${tones.ok} ml-2`}>Em vigor</span>}<span className="block text-xs text-[var(--muted)]">{dateOnly(term.at)}</span></span>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--muted)]">{signed(term.version)} {signed(term.version) === 1 ? 'aceite' : 'aceites'}</span>
      </li>)}</ul> : <p className="px-4 py-6 text-center text-sm text-[var(--muted)] sm:px-6">Nenhuma versão publicada ainda.</p>}
    </SettingsCard>
  </div>;
}

// Ocorrências: quem atingiu o limite de faltas, quem tem ingressos sem baixa e as ocorrências abertas pela equipe.
export function IncidentPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [contact, setContact] = useState<{ enrollment: Enrollment; reason: string } | null>(null);
  // ?ocorrencia=<id> (links de Ingressos) abre os registros com a ocorrência em destaque.
  const focus = useSearchParams()?.get('ocorrencia') ?? '';
  const [tab, setTab] = useState<'faltas' | 'ingressos' | 'registros'>(() => focus ? 'registros' : 'faltas');
  const groups = new Map(data.groups.map(group => [group.id, group]));
  const absent = active(data).map(item => { const group = groups.get(item.groupId); const limit = group?.rules.absenceAlert || 3; return { item, group, limit, count: attendanceCount(item, 'FALTA') }; }).filter(row => row.group && row.count >= row.limit).sort((a, b) => b.count - a.count);
  const unpaid = active(data).map(item => { const open = data.tickets.filter(ticket => ticket.enrollmentId === item.id && (ticket.finance === 'ABERTO' || ticket.finance === 'RESERVADO') && ticket.kind !== 'CORTESIA'); return { item, group: groups.get(item.groupId), open, value: open.reduce((sum, ticket) => sum + ticket.price, 0) }; }).filter(row => row.open.length).sort((a, b) => b.open.length - a.open.length);
  const openIncidents = data.incidents.filter(item => !item.decision && !item.answeredAt);
  const lastContact = (enrollment: Enrollment) => enrollment.contacts?.[0];
  return <div className="grid gap-4">
    <dl className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-3">
      <button type="button" onClick={() => setTab('faltas')} className="text-left"><Stat label="Alunos com faltas" value={absent.length} tone={absent.length ? 'bad' : undefined} /></button>
      <button type="button" onClick={() => setTab('ingressos')} className="text-left"><Stat label="Com ingressos sem baixa" value={unpaid.length} tone={unpaid.length ? 'warn' : undefined} /></button>
      <button type="button" onClick={() => setTab('registros')} className="text-left"><Stat label="Ocorrências abertas" value={openIncidents.length} /></button>
    </dl>
    <div role="tablist" aria-label="Acompanhamento" className="grid grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold">
      {([['faltas', 'Faltas'], ['ingressos', 'Ingressos sem baixa'], ['registros', 'Registros']] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`rounded-md px-3 py-2 ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label}</button>)}
    </div>
    <Feedback error={action.error} message={action.message} />
    {tab === 'faltas' && (absent.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Alunos com faltas" className="cg-mobile-table w-full min-w-[52rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-3">Turma</th><th className="px-3 text-center">Faltas</th><th className="px-3">Último contato</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{absent.map(({ item, group, count, limit }) => { const last = lastContact(item); return <tr key={item.id} className="align-middle">
        <td data-label="Aluno" className="py-3 pl-5"><Link href={appHref(`/admin/alunos/${item.id}`)} className="font-bold text-[var(--accent)] hover:underline">{item.participant.name}</Link><span className="block text-xs text-[var(--muted)]">{situationOf(item, group) === 'ACOMPANHAMENTO' ? 'Em acompanhamento' : `${attendanceCount(item, 'PRESENTE')} presença(s)`}</span></td>
        <td data-label="Turma" className="px-3">{group?.title}</td>
        <td data-label="Faltas" className="px-3 text-center"><span className={`${chip} ${tones.bad}`}>{count} de {limit}+</span></td>
        <td data-label="Último contato" className="px-3 text-xs">{last ? <>{localDate(last.at)} · {last.channel.toLowerCase()}<span className="block text-[var(--muted)]">{last.reason}</span></> : <span className="text-[var(--muted)]">Nenhum</span>}</td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap justify-end gap-2"><SendButtons compact phone={item.participant.phone} email={item.participant.email} {...renderMessage(data, 'faltas-contato', { nome: firstName(item.participant.name), turma: group?.title })} target={{ enrollmentId: item.id }} /><button type="button" className={small} onClick={() => setContact({ enrollment: item, reason: `Faltas: ${count}` })}><FontAwesomeIcon icon={faCommentDots} aria-hidden="true" /><span className="max-sm:sr-only">Registrar contato</span></button></div></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>Nenhum aluno atingiu o limite de faltas da turma (padrão: 3).</Empty>)}
    {tab === 'ingressos' && (unpaid.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Ingressos sem baixa" className="cg-mobile-table w-full min-w-[52rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-3">Turma</th><th className="px-3 text-center">Sem baixa</th><th className="px-3 text-right">Valor</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{unpaid.map(({ item, group, open, value }) => <tr key={item.id} className="align-middle">
        <td data-label="Aluno" className="py-3 pl-5"><b>{item.participant.name}</b></td>
        <td data-label="Turma" className="px-3">{group?.title}</td>
        <td data-label="Sem baixa" className="px-3 text-center"><span className={`${chip} ${tones.warn}`}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />{open.length}</span></td>
        <td data-label="Valor" className="px-3 text-right font-bold tabular-nums">{brl(value)}</td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap justify-end gap-2"><SendButtons compact phone={item.participant.phone} email={item.participant.email} {...renderMessage(data, 'ingressos-sem-baixa', { nome: firstName(item.participant.name), quantidade: open.length, valor: brl(value) })} target={{ enrollmentId: item.id }} /><Link href={appHref(`/admin/solicitacoes-baixa?aluno=${item.id}`)} className={small}><FontAwesomeIcon icon={faTicket} aria-hidden="true" /><span className="max-sm:sr-only">Ingressos</span></Link><button type="button" className={small} onClick={() => setContact({ enrollment: item, reason: `Ingressos sem baixa: ${open.length}` })}><FontAwesomeIcon icon={faCommentDots} aria-hidden="true" /><span className="max-sm:sr-only">Registrar contato</span></button></div></td>
      </tr>)}</tbody>
    </table></section> : <Empty>Todos os ingressos entregues estão com baixa.</Empty>)}
    {tab === 'registros' && <Records data={data} focus={focus} />}
    {contact && <ContactDialog enrollment={contact.enrollment} reason={contact.reason} onClose={() => setContact(null)} />}
  </div>;
}

function ContactDialog({ enrollment, reason: initial, onClose }: { enrollment: Enrollment; reason: string; onClose: () => void }) {
  const action = useLocalAction();
  const [channel, setChannel] = useState<ContactChannel>('WHATSAPP');
  const [reason, setReason] = useState(initial);
  const [note, setNote] = useState('');
  const formId = 'registrar-contato';
  return <AdminDialog title="Registrar contato" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || reason.trim().length < 3}>Registrar</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => registerContact(enrollment.id, channel, reason, note)).then(ok => { if (ok) onClose(); }); }}>
      <label className="grid gap-1.5 text-sm font-semibold">Canal<select className={inputStyle} value={channel} onChange={event => setChannel(event.target.value as ContactChannel)}><option value="WHATSAPP">WhatsApp</option><option value="TELEFONE">Telefone</option><option value="EMAIL">E-mail</option><option value="PRESENCIAL">Pessoalmente</option></select></label>
      <Field label="Motivo" required value={reason} onChange={event => setReason(event.target.value)} />
      <label className="grid gap-1.5 text-sm font-semibold">O que o aluno respondeu<textarea className={inputStyle} rows={3} maxLength={1000} value={note} onChange={event => setNote(event.target.value)} /></label>
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function Records({ data, focus }: { data: LocalData; focus: string }) {
  const action = useLocalAction();
  const enrollments = active(data);
  return <div className="grid gap-4">
    <Panel title="Registrar ocorrência">
      <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-end" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); void action.run(async () => { await fileIncident(String(values.get('enrollment')), String(values.get('reason'))); form.reset(); }, 'Ocorrência aberta.'); }}>
        <label className="grid gap-1.5 text-sm font-semibold">Aluno<select className={inputStyle} name="enrollment" required>{enrollments.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}</select></label>
        <Field name="reason" label="O que aconteceu" required />
        <button className={primary} disabled={action.busy || !enrollments.length}>Registrar</button>
      </form>
      <Feedback error={action.error} message={action.message} />
    </Panel>
    {data.incidents.length ? data.incidents.slice().reverse().map(item => <IncidentLine key={item.id} data={data} id={item.id} focus={focus === item.id} />) : <Empty>Nenhuma ocorrência registrada.</Empty>}
  </div>;
}

const incidentKinds: Record<NonNullable<Incident['kind']>, string> = { SOLICITACAO_BAIXA: 'Solicitação de baixa', PEDIDO_INGRESSOS: 'Pedido de mais ingressos' };
const incidentStatus = (item: Incident) => item.kind === 'PEDIDO_INGRESSOS' && item.decision ? item.decision === 'ENCAMINHADA' ? 'Ingressos entregues' : 'Recusado' : item.answeredAt ? 'Respondida' : item.decision === 'ARQUIVADA' ? 'Arquivada' : item.decision === 'ENCAMINHADA' ? 'Encaminhada' : 'Aguardando resposta';

function IncidentLine({ data, id, focus }: { data: LocalData; id: string; focus: boolean }) {
  const action = useLocalAction();
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (focus) box.current?.scrollIntoView({ block: 'center' }); }, [focus]);
  const item = data.incidents.find(entry => entry.id === id)!;
  const enrollment = data.enrollments.find(entry => entry.id === item.enrollmentId);
  const group = data.groups.find(entry => entry.id === enrollment?.groupId);
  const closed = Boolean(item.decision || item.answeredAt);
  return <section ref={box} aria-label={`Ocorrência de ${enrollment?.participant.name ?? 'aluno'}`} className={`${card} grid gap-3 p-4 ${focus ? 'outline outline-2 outline-offset-2 outline-gaucho-green/60' : ''}`}>
    <p className="flex flex-wrap items-center gap-2 text-sm"><b>{enrollment?.participant.name ?? 'Aluno'}</b>{group && <span className="text-[var(--muted)]">· {group.title}</span>}<span className="text-[var(--muted)]">· {localDate(item.createdAt)}</span>
      {item.kind && <span className={`${chip} ${tones.off}`}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />{incidentKinds[item.kind]}</span>}
      <span className={`${chip} ${closed ? tones.off : tones.warn}`}>{incidentStatus(item)}</span></p>
    {item.kind === 'SOLICITACAO_BAIXA' ? <QuotaRequestIncident data={data} item={item} />
      : item.kind === 'PEDIDO_INGRESSOS' ? <MoreTicketsIncident data={data} item={item} enrollment={enrollment} />
      : <>
        <p className="text-sm">{item.reason}</p>
        {item.resolution ? <p className="text-sm text-[var(--muted)]">Decisão: {item.resolution}</p> : <form className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end" onSubmit={event => { event.preventDefault(); const values = new FormData(event.currentTarget); void action.run(() => resolveIncident(item.id, values.get('decision') as 'ARQUIVADA' | 'ENCAMINHADA', String(values.get('resolution'))), 'Decisão registrada.'); }}>
          <label className="grid gap-1.5 text-sm font-semibold">Decisão<select className={inputStyle} name="decision"><option value="ARQUIVADA">Arquivar</option><option value="ENCAMINHADA">Encaminhar ao financeiro</option></select></label>
          <Field name="resolution" label="Justificativa" required /><button className={secondary} disabled={action.busy}>Registrar</button>
        </form>}
        <Feedback error={action.error} message={action.message} />
      </>}
  </section>;
}

// Solicitação de baixa do aluno: a conferência é a mesma janela de Curso › Ingressos.
function QuotaRequestIncident({ data, item }: { data: LocalData; item: Incident }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const request = data.quotaRequests.find(entry => entry.id === item.quotaRequestId);
  const pending = request && openRequestStatuses.includes(request.status);
  return <>
    <p className="text-sm">{item.message || item.reason}{request && <span className="block text-xs text-[var(--muted)]">{request.codes.length} ingresso(s) · {brl(request.total)} · {quotaRequestLabel(request.status)}</span>}</p>
    {item.resolution && <p className="text-sm text-[var(--muted)]">Resposta: {item.resolution}</p>}
    <div className="flex flex-wrap gap-2">
      {pending && <button type="button" className={primary} aria-haspopup="dialog" onClick={() => { setNotice(''); setOpen(true); }}><FontAwesomeIcon icon={faTicket} className="mr-2" aria-hidden="true" />Conferir solicitação</button>}
      {request && <Link href={appHref(`/admin/solicitacoes-baixa?${new URLSearchParams({ aluno: request.enrollmentId, aba: 'solicitacoes' })}`)} className={small}>Ver em Ingressos</Link>}
    </div>
    {!request && <p className="text-xs text-[var(--muted)]">A solicitação não está mais disponível.</p>}
    <Feedback message={notice} />
    {open && request && pending && <RequestDialog data={data} request={request} onClose={() => setOpen(false)} onDone={(text, closed) => { setNotice(text); if (closed) setOpen(false); }} />}
  </>;
}

// Pedido de mais ingressos feito pelo aluno: a equipe entrega a quantidade pedida ou recusa com o motivo.
function MoreTicketsIncident({ data, item, enrollment }: { data: LocalData; item: Incident; enrollment?: Enrollment }) {
  const action = useLocalAction();
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const quantity = item.quantity ?? 0;
  const answered = Boolean(item.answeredAt || item.decision);
  const group = data.groups.find(entry => entry.id === enrollment?.groupId);
  const event = data.events.find(entry => entry.id === group?.rules.eventId);
  const price = enrollment?.quotaPlan?.price ?? event?.price ?? 0;
  const why = !enrollment || enrollment.status !== 'ATIVA' ? 'A inscrição não está ativa.' : !event ? 'A turma está sem o baile dos ingressos.' : '';
  const answer = (accept: boolean) => void action.run(async () => { await answerMoreTickets(item.id, accept, accept ? undefined : reason.trim()); return true; },
    accept ? `${quantity} ingresso(s) entregues a ${enrollment?.participant.name ?? 'o aluno'}.` : 'Pedido recusado. O aluno vê o motivo na Minha Conta.').then(ok => { if (ok) { setRefusing(false); setReason(''); } });
  return <>
    <p className="text-sm">Pediu <b>{quantity} ingresso(s)</b> a mais{price ? ` (${brl(quantity * price)} a pagar)` : ''}.{item.message ? <span className="mt-1 block rounded-lg bg-[var(--soft)] px-3 py-2">“{item.message}”</span> : null}</p>
    {answered ? <p className="text-sm text-[var(--muted)]">{item.resolution ? `Resposta: ${item.resolution}` : 'Pedido respondido.'}{item.answeredBy ? ` · ${item.answeredBy}` : ''}{item.answeredAt ? ` · ${localDate(item.answeredAt)}` : ''}</p>
      : <div className="grid gap-3">
        {why && <p className="text-sm font-semibold text-red-800">{why}</p>}
        {!refusing ? <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} disabled={action.busy || Boolean(why) || quantity < 1} onClick={() => answer(true)}><FontAwesomeIcon icon={faTicket} className="mr-2" aria-hidden="true" />{action.busy ? 'Entregando…' : `Entregar ${quantity} ingresso(s)`}</button>
          <button type="button" className={secondary} disabled={action.busy} onClick={() => setRefusing(true)}>Recusar</button>
        </div> : <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end" onSubmit={submit => { submit.preventDefault(); if (reason.trim().length >= 3) answer(false); }}>
          <Field label="Motivo da recusa (obrigatório)" required minLength={3} maxLength={300} value={reason} disabled={action.busy} onChange={change => setReason(change.target.value)} />
          <button className={danger} disabled={action.busy || reason.trim().length < 3}>Confirmar recusa</button>
          <button type="button" className={secondary} disabled={action.busy} onClick={() => setRefusing(false)}>Voltar</button>
        </form>}
      </div>}
    <Feedback error={action.error} message={action.message} />
  </>;
}

// Formatura: certificados da turma inteira (um por aluno e um por casal de padrinhos), com o modelo de Configurações.
export function GraduationPanel({ data }: { data: LocalData }) {
  const groups = data.groups.filter(group => !group.details?.archived).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}><p className="text-sm text-[var(--muted)]">Arte, texto, assinatura e nome do aluno vêm do modelo do certificado.</p><Link href={appHref('/admin/configuracoes/certificado')} className={secondary}><FontAwesomeIcon icon={faGear} className="mr-2" aria-hidden="true" />Modelo do certificado</Link></section>
    {groups.length ? <ul className="grid gap-4 md:grid-cols-2">{groups.map(group => <li key={group.id} className="min-w-0"><GraduationCard data={data} group={group} /></li>)}</ul> : <Empty>Nenhuma turma cadastrada.</Empty>}
  </div>;
}

function GraduationCard({ data, group }: { data: LocalData; group: Group }) {
  const action = useLocalAction();
  const people = graduates(data, group);
  const certificates = (data.certificates ?? []).filter(item => item.groupId === group.id);
  const students = certificates.filter(item => item.kind === 'ALUNO');
  const sponsors = certificates.filter(item => item.kind === 'PADRINHOS');
  const missing = people.filter(item => !students.some(entry => entry.enrollmentId === item.id)).length;
  const [summary, setSummary] = useState('');
  const run = () => { setSummary(''); void action.run(() => issueGroupCertificates(group.id)).then(result => { if (result) setSummary(`${result.students} certificado(s) de aluno e ${result.sponsors} de padrinhos gerados.${result.skipped.length ? ` Sem presenças mínimas: ${result.skipped.join(', ')}.` : ''}`); }); };
  return <article className={`${card} grid h-full content-start gap-4 p-5`}>
    <header className="flex items-start gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gaucho-gold/30 text-gaucho-ink"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></span><div className="min-w-0"><h2 className="font-display text-lg font-black leading-tight">{group.title}</h2><p className="text-xs text-[var(--muted)]">{group.city} · {group.details?.graduationDate ? `formatura em ${dateOnly(group.details.graduationDate)}` : 'data da formatura a definir'}</p></div></header>
    <dl className="grid grid-cols-3 gap-2"><Stat label="Formandos" value={people.length} /><Stat label="Alunos" value={students.length} tone={students.length ? 'ok' : undefined} /><Stat label="Padrinhos" value={sponsors.length} tone={sponsors.length ? 'ok' : undefined} /></dl>
    {certificates.length > 0 && <details className="rounded-xl border border-[var(--line)] p-3 text-sm"><summary className="cursor-pointer font-bold">Para quem foi gerado ({certificates.length})</summary><ul className="mt-2 grid gap-1">{certificates.map(item => <li key={item.id} className="flex items-start gap-2"><FontAwesomeIcon icon={faCertificate} className={`mt-1 ${item.kind === 'ALUNO' ? 'text-gaucho-green' : 'text-gaucho-gold'}`} aria-hidden="true" /><span>{item.names.join(' e ')}<span className="block text-xs text-[var(--muted)]">{item.kind === 'ALUNO' ? 'Aluno' : 'Padrinhos'} · {item.code}</span></span></li>)}</ul></details>}
    <Feedback error={action.error} message={summary} />
    <div className="mt-auto flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || !people.length} onClick={run}><FontAwesomeIcon icon={faCertificate} className="mr-2" aria-hidden="true" />{students.length ? (missing ? `Gerar os que faltam (${missing})` : 'Atualizar padrinhos') : `Gerar certificados (${people.length})`}</button>{certificates.length > 0 && <PrintLink href={docHref('certificados', { turma: group.id })} label="Imprimir certificados" />}</div>
  </article>;
}
