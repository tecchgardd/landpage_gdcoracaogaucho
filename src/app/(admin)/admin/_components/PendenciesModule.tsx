'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faLock, faPlus, faRotateLeft, faScrewdriverWrench, faUnlock } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { activePendencies, canSeeGroup, derivedTypes, levelLabels, manualTypes, openPendency, pendencyLabels, releaseStudent, pendencyStatusLabels, reactivate, regularizationLabels, regularize, restrictionsOf, studentStatusLabels, studentStatuses, type RegularizationAction, type StudentStatus } from '@/app/_shared/services/local/pendencies';
import { termState, termStateLabels } from '@/app/_shared/services/local/termNotices';
import { grantsOf, registerAttendance } from '@/app/_shared/services/local/workflow';
import { pendencyTypes, type Enrollment, type Group, type LocalData, type Pendency, type PendencyLevel, type PendencyType } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { card, chip, Empty, maskCpf, plain, Search, small, Stat, tones } from './CourseKit';

const statusTone: Record<StudentStatus, keyof typeof tones> = { ATIVO: 'ok', PENDENTE: 'warn', BLOQUEADO: 'bad', EM_REGULARIZACAO: 'warn', CONCLUIDO: 'ok', DESISTENTE: 'off', CANCELADO: 'off' };
const levelTone: Record<PendencyLevel, keyof typeof tones> = { INFORMATIVA: 'off', RESTRITIVA: 'warn', SUSPENSAO: 'bad' };
const financial: PendencyType[] = ['PAGAMENTO_INSCRICAO_PENDENTE', 'PAGAMENTO_EM_ATRASO'];
type Row = { enrollment: Enrollment; group: Group; info: ReturnType<typeof restrictionsOf> };

function useRows(data: LocalData) {
  return useMemo(() => data.enrollments.flatMap(enrollment => {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    return group && canSeeGroup(data, group.id) && (enrollment.status === 'ATIVA' || enrollment.pendencies?.length) ? [{ enrollment, group, info: restrictionsOf(data, enrollment) }] : [];
  }).sort((a, b) => studentStatuses.indexOf(a.info.status) - studentStatuses.indexOf(b.info.status) || a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR')), [data]);
}
const order: Record<StudentStatus, number> = { BLOQUEADO: 0, EM_REGULARIZACAO: 1, PENDENTE: 2, ATIVO: 3, CONCLUIDO: 4, DESISTENTE: 5, CANCELADO: 6 };

// Regularização de alunos: o professor vê os alunos das suas turmas com bloqueio ou pendência e resolve daqui.
export function RegularizationPanel({ data }: { data: LocalData }) {
  const rows = useRows(data).filter(row => row.info.pendencies.some(item => item.level !== 'INFORMATIVA') || row.info.status === 'EM_REGULARIZACAO').sort((a, b) => order[a.info.status] - order[b.info.status]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const shown = rows.filter(row => !query.trim() || plain(`${row.enrollment.participant.name} ${row.enrollment.participant.cpf} ${row.group.title}`).includes(plain(query)));
  const current = rows.find(row => row.enrollment.id === selected);
  return <div className="grid gap-4">
    <section className={`${card} grid gap-3 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center gap-3"><Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Nome, CPF ou turma" /><span className="text-sm text-[var(--muted)]">{rows.filter(row => row.info.status === 'BLOQUEADO').length} bloqueado(s) · {rows.length} com pendência</span></div>
      {shown.length ? <ul className="grid gap-2 md:grid-cols-2">{shown.map(row => <li key={row.enrollment.id}><button type="button" onClick={() => setSelected(row.enrollment.id)} className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-[var(--line)] p-3 text-left hover:border-gaucho-green">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${row.info.suspended ? 'bg-red-50 text-gaucho-red' : 'bg-amber-50 text-amber-800'}`}><FontAwesomeIcon icon={row.info.suspended ? faLock : faScrewdriverWrench} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-sm">{row.enrollment.participant.name}</b><span className="block truncate text-xs text-[var(--muted)]">{row.group.title} · {row.info.reasons.join(', ') || 'em regularização'}</span></span>
        <span className={`${chip} ${tones[statusTone[row.info.status]]}`}>{studentStatusLabels[row.info.status]}</span>
      </button></li>)}</ul> : <Empty>{rows.length ? 'Nenhum aluno com essa busca.' : 'Nenhum aluno bloqueado ou com pendência nas suas turmas.'}</Empty>}
    </section>
    {current && <StudentPendencies data={data} row={current} onClose={() => setSelected(null)} />}
  </div>;
}

// Gestão de alunos e pendências: indicadores e filtros para a coordenação.
export function PendenciesPanel({ data }: { data: LocalData }) {
  const rows = useRows(data);
  const [filters, setFilters] = useState({ group: '', teacher: '', status: '', type: '', from: '', to: '' });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const set = (patch: Partial<typeof filters>) => setFilters(value => ({ ...value, ...patch }));
  const teachers = [...new Set(data.groups.map(group => group.details?.teacher?.trim()).filter(Boolean) as string[])].sort();
  const inPeriod = (at?: string) => Boolean(at) && (!filters.from || at!.slice(0, 10) >= filters.from) && (!filters.to || at!.slice(0, 10) <= filters.to);
  const shown = rows.filter(row => (!filters.group || String(row.group.id) === filters.group) && (!filters.teacher || row.group.details?.teacher?.trim() === filters.teacher) && (!filters.status || row.info.status === filters.status)
    && (!filters.type || row.info.pendencies.some(item => item.type === filters.type)) && (!(filters.from || filters.to) || (row.enrollment.pendencies ?? []).some(item => inPeriod(item.openedAt) || inPeriod(item.resolvedAt)))
    && (!query.trim() || plain(`${row.enrollment.participant.name} ${row.enrollment.participant.cpf}`).includes(plain(query))));
  const has = (row: Row, types: PendencyType[]) => row.info.pendencies.some(item => types.includes(item.type));
  const concluded = shown.flatMap(row => row.enrollment.pendencies ?? []).filter(item => item.status === 'RESOLVIDA' && item.resolvedBy !== 'sistema' && (!(filters.from || filters.to) || inPeriod(item.resolvedAt))).length;
  const select = (key: keyof typeof filters, label: string, options: Array<[string, string]>, all: string) => <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}<select className={inputStyle} value={filters[key]} onChange={event => set({ [key]: event.target.value })}><option value="">{all}</option>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
  const current = rows.find(row => row.enrollment.id === selected);
  return <div className="grid gap-4">
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <Stat label="Alunos ativos" value={shown.filter(row => row.info.status === 'ATIVO').length} tone="ok" />
      <Stat label="Com pendências" value={shown.filter(row => row.info.pendencies.length).length} />
      <Stat label="Bloqueados" value={shown.filter(row => row.info.status === 'BLOQUEADO').length} tone="bad" />
      <Stat label="Inadimplentes" value={shown.filter(row => has(row, financial)).length} tone="warn" />
      <Stat label="Sem termo assinado" value={shown.filter(row => has(row, ['TERMO_NAO_ASSINADO'])).length} tone="warn" />
      <Stat label="Suspensos por frequência" value={shown.filter(row => has(row, ['FALTAS_CONSECUTIVAS'])).length} tone="bad" />
      <Stat label="Em regularização" value={shown.filter(row => row.info.status === 'EM_REGULARIZACAO').length} tone="warn" />
      <Stat label="Regularizações concluídas" value={concluded} tone="ok" />
      <Stat label="Crachás aguardando liberação" value={shown.filter(row => row.enrollment.status === 'ATIVA' && !row.info.regular).length} />
    </dl>
    <section className={`${card} grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3`} aria-label="Filtros">
      {select('group', 'Curso e turma', data.groups.filter(group => canSeeGroup(data, group.id)).map(group => [String(group.id), `${group.title}${group.city ? ` · ${group.city}` : ''}`]), 'Todas as turmas')}
      {select('teacher', 'Professor', teachers.map(name => [name, name]), 'Todos os professores')}
      {select('status', 'Situação', studentStatuses.map(item => [item, studentStatusLabels[item]]), 'Todas as situações')}
      {select('type', 'Tipo de pendência', pendencyTypes.map(item => [item, pendencyLabels[item]]), 'Todos os tipos')}
      <DateField label="Pendências de" value={filters.from} max={filters.to || undefined} onChange={from => set({ from })} />
      <DateField label="até" value={filters.to} min={filters.from || undefined} onChange={to => set({ to })} />
    </section>
    <section className={`${card} grid gap-3 p-4 sm:p-5`}>
      <Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Nome ou CPF" />
      {shown.length ? <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"><table className="cg-mobile-table w-full min-w-[44rem] text-sm" aria-label="Alunos e pendências"><thead className="text-left text-xs uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2">Aluno</th><th className="px-3">Turma</th><th className="px-3">Situação</th><th className="px-3">Pendências</th><th className="text-right">Ações</th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{shown.map(row => <tr key={row.enrollment.id}><td data-label="Aluno" className="py-2.5"><b className="block">{row.enrollment.participant.name}</b><span className="text-xs text-[var(--muted)]">CPF {maskCpf(row.enrollment.participant.cpf)}</span></td><td data-label="Turma" className="px-3 text-xs">{row.group.title}{row.group.details?.teacher ? <span className="block text-[var(--muted)]">{row.group.details.teacher}</span> : null}</td>
          <td data-label="Situação" className="px-3"><span className={`${chip} ${tones[statusTone[row.info.status]]}`}>{studentStatusLabels[row.info.status]}</span></td>
          <td data-label="Pendências" className="px-3 text-xs">{row.info.pendencies.length ? row.info.pendencies.map(item => pendencyLabels[item.type]).join(', ') : '—'}</td>
          <td className="text-right"><button type="button" className={small} onClick={() => setSelected(row.enrollment.id)}>Ver situação</button></td></tr>)}</tbody></table></div>
        : <Empty>Nenhum aluno com esses filtros.</Empty>}
    </section>
    {current && <StudentPendencies data={data} row={current} onClose={() => setSelected(null)} />}
  </div>;
}

// Painel consolidado do aluno: pendências, faltas, termo, financeiro, ingressos e histórico.
function StudentPendencies({ data, row, onClose }: { data: LocalData; row: Row; onClose: () => void }) {
  const [dialog, setDialog] = useState<'' | 'regularizar' | 'reativar' | 'abrir' | 'liberar'>('');
  const [notice, setNotice] = useState('');
  const { enrollment, group } = row;
  const info = restrictionsOf(data, enrollment);
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const orderOf = data.orders.find(item => item.id === enrollment.orderId);
  const history = (enrollment.pendencies ?? []).slice().sort((a, b) => b.openedAt.localeCompare(a.openedAt));
  const lessons = group.lessons.filter(lesson => lesson.status === 'ENCERRADA');
  const mark = { PRESENTE: 'P', FALTA: 'F', JUSTIFICADA: 'J' } as const;
  return <AdminDialog wide title={enrollment.participant.name} subtitle={`${group.title} · ${studentStatusLabels[info.status]}`} onClose={onClose}
    footer={<div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={() => setDialog('abrir')}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Abrir pendência</button>{info.pendencies.length > 0 && <button type="button" className={secondary} onClick={() => setDialog('regularizar')}><FontAwesomeIcon icon={faScrewdriverWrench} className="mr-2" aria-hidden="true" />REGULARIZAR ALUNO</button>}{!info.regular && <button type="button" className={primary} onClick={() => setDialog('liberar')}><FontAwesomeIcon icon={faUnlock} className="mr-2" aria-hidden="true" />LIBERAR ALUNO</button>}{info.suspended && <button type="button" className={secondary} onClick={() => setDialog('reativar')}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />REATIVAR ALUNO</button>}</div>}>
    <div className="grid gap-4 text-sm">
      <Feedback message={notice} />
      <section><h3 className="mb-2 font-bold">Pendências em aberto</h3>{info.pendencies.length ? <ul className="grid gap-2">{info.pendencies.map(item => <li key={item.id} className="rounded-xl border border-[var(--line)] p-3"><div className="flex flex-wrap items-center gap-2"><b>{pendencyLabels[item.type]}</b><span className={`${chip} ${tones[levelTone[item.level]]}`}>{levelLabels[item.level]}</span><span className={`${chip} ${tones.off}`}>{item.origin === 'AUTOMATICA' ? 'Automática' : 'Manual'}</span>{item.status === 'EM_REGULARIZACAO' && <span className={`${chip} ${tones.warn}`}>Em regularização</span>}</div><p className="mt-1 text-[var(--ink-2)]">{item.description}</p><p className="mt-1 text-xs text-[var(--muted)]">Desde {localDate(item.openedAt)} · {item.openedBy}</p></li>)}</ul> : <p className="flex items-center gap-2 text-gaucho-green"><FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" />Nenhuma pendência. Aluno regular.</p>}</section>
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">Termo</dt><dd className="font-bold">{termStateLabels[termState(data, enrollment)]}</dd></div>
        <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">Inscrição</dt><dd className="font-bold">{orderOf ? (orderOf.status === 'PAGO' ? 'Paga' : 'Pagamento pendente') : '—'}</dd></div>
        <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">Ingressos</dt><dd className="font-bold">{tickets.length ? `${tickets.filter(item => item.finance === 'PAGO').length} pagos · ${tickets.filter(item => item.finance === 'ABERTO').length} em aberto` : 'Não entregues'}</dd></div>
      </dl>
      <section><h3 className="mb-2 font-bold">Frequência (aulas encerradas)</h3>{lessons.length ? <ol className="flex flex-wrap gap-1.5">{lessons.map((lesson, index) => { const state = enrollment.attendance[lesson.id]?.state; return <li key={lesson.id} title={state ? `${index + 1}ª aula: ${state.toLowerCase()}` : `${index + 1}ª aula: antes da inscrição`} className={`flex size-9 flex-col items-center justify-center rounded-lg border text-[10px] font-bold ${state === 'FALTA' ? 'border-red-300 bg-red-50 text-red-800' : state === 'PRESENTE' ? 'border-gaucho-green/30 bg-green-50 text-gaucho-green' : 'border-[var(--line)] text-[var(--muted)]'}`}><span>{index + 1}ª</span><span>{state ? mark[state] : '—'}</span></li>; })}</ol> : <p className="text-[var(--muted)]">Nenhuma aula encerrada.</p>}</section>
      <section><h3 className="mb-2 font-bold">Histórico de pendências, bloqueios e reativações</h3>{history.length ? <ul className="grid gap-2">{history.map(item => <li key={item.id} className="rounded-xl border border-[var(--line)] p-3"><b>{pendencyLabels[item.type]}</b> <span className="text-xs text-[var(--muted)]">· {pendencyStatusLabels[item.status]}{item.resolvedAt ? ` em ${localDate(item.resolvedAt)} por ${item.resolvedBy}` : ''}</span>{item.justification && <p className="text-xs">Justificativa: {item.justification}</p>}{item.evidence?.length ? <p className="text-xs">Evidências: {item.evidence.join('; ')}</p> : null}<ul className="mt-1 grid gap-0.5 text-xs text-[var(--muted)]">{item.history.map((event, index) => <li key={index}>{localDate(event.at)} · {event.by} · {event.action}{event.note ? `: ${event.note}` : ''}</li>)}</ul></li>)}</ul> : <p className="text-[var(--muted)]">Sem registros.</p>}</section>
    </div>
    {dialog === 'regularizar' && <RegularizeDialog data={data} row={{ ...row, info }} onClose={() => setDialog('')} onDone={text => { setNotice(text); setDialog(''); }} />}
    {dialog === 'reativar' && <ReactivateDialog data={data} row={{ ...row, info }} onClose={() => setDialog('')} onDone={text => { setNotice(text); setDialog(''); }} />}
    {dialog === 'liberar' && <ReleaseDialog data={data} row={{ ...row, info }} onClose={() => setDialog('')} onDone={text => { setNotice(text); setDialog(''); }} />}
    {dialog === 'abrir' && <OpenPendencyDialog data={data} enrollment={enrollment} onClose={() => setDialog('')} onDone={text => { setNotice(text); setDialog(''); }} />}
  </AdminDialog>;
}

const actionsFor = (item: Pendency): RegularizationAction[] => [
  ...(item.level === 'SUSPENSAO' ? ['COMPARECIMENTO' as const] : []), ...(item.type === 'FALTAS_CONSECUTIVAS' ? ['JUSTIFICAR_FALTAS' as const] : []),
  ...(financial.includes(item.type) || item.type === 'INGRESSOS_PENDENTES' ? ['SOLICITAR_FINANCEIRO' as const] : []), ...(!derivedTypes.includes(item.type) && item.level !== 'SUSPENSAO' ? ['RESOLVER' as const] : []),
  'SOLICITAR_AUTORIZACAO', 'OBSERVACAO'];

function RegularizeDialog({ data, row, onClose, onDone }: { data: LocalData; row: Row; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const list = row.info.pendencies;
  const [pendencyId, setPendencyId] = useState(list[0]?.id ?? '');
  const pendency = list.find(item => item.id === pendencyId);
  const options = pendency ? actionsFor(pendency) : [];
  const [kind, setKind] = useState<RegularizationAction>(options[0] ?? 'OBSERVACAO');
  const [note, setNote] = useState('');
  const [evidence, setEvidence] = useState('');
  const openLesson = row.group.lessons.find(lesson => lesson.status === 'ABERTA');
  const [presence, setPresence] = useState(false);
  const termHint = pendency?.type === 'TERMO_NAO_ASSINADO' ? 'O termo é assinado em Termos › Coletar assinatura ou na chamada (Assinar agora): a pendência sai sozinha depois da assinatura.' : pendency && financial.includes(pendency.type) ? 'O pagamento só é confirmado pelo Asaas ou pela baixa do Financeiro, com auditoria. Daqui você registra a solicitação.' : pendency?.type === 'CADASTRO_INCOMPLETO' ? 'Corrija o cadastro em Alunos ou Clientes: a pendência sai quando o endereço estiver completo.' : '';
  const run = () => void action.run(async () => {
    if (presence && openLesson) await registerAttendance(row.group.id, openLesson.id, row.enrollment.id, 'PRESENTE', `Regularização: ${note}`);
    await regularize(row.enrollment.id, pendencyId, kind, note, evidence);
    onDone(`${regularizationLabels[kind]}: registrado para ${row.enrollment.participant.name}.`);
  });
  return <AdminDialog title="Regularizar aluno" subtitle={row.enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !pendency || note.trim().length < 5} onClick={run}>Registrar</button></>}>
    <div className="grid gap-3 text-sm">
      <label className="grid gap-1.5 font-semibold">Pendência<select className={inputStyle} value={pendencyId} onChange={event => { setPendencyId(event.target.value); const next = list.find(item => item.id === event.target.value); setKind(next ? actionsFor(next)[0] : 'OBSERVACAO'); }}>{list.map(item => <option key={item.id} value={item.id}>{pendencyLabels[item.type]} · {levelLabels[item.level]}</option>)}</select></label>
      {termHint && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{termHint}</p>}
      <fieldset className="grid gap-1.5"><legend className="mb-1 font-semibold">O que foi feito</legend>{options.map(option => <label key={option} className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-3 has-[:checked]:border-gaucho-green"><input type="radio" name="acao" checked={kind === option} onChange={() => setKind(option)} className="size-4 accent-[#005b25]" />{regularizationLabels[option]}</label>)}</fieldset>
      {openLesson && <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[#005b25]" checked={presence} onChange={event => setPresence(event.target.checked)} />Registrar presença na aula aberta agora (manual, sem QR)</label>}
      <label className="grid gap-1.5 font-semibold">Justificativa ou observação<textarea className={`${inputStyle} min-h-24`} value={note} onChange={event => setNote(event.target.value)} maxLength={600} required /></label>
      <label className="grid gap-1.5 font-semibold">Evidência (opcional)<input className={inputStyle} value={evidence} onChange={event => setEvidence(event.target.value)} maxLength={300} placeholder="Ex.: atestado apresentado na aula de 12/03, guardado na pasta da turma" /></label>
      <p className="text-xs text-[var(--muted)]">Nada aqui reativa a inscrição: a suspensão sai em REATIVAR ALUNO, com a confirmação das pendências resolvidas.</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

function ReactivateDialog({ data, row, onClose, onDone }: { data: LocalData; row: Row; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const suspensions = row.info.pendencies.filter(item => item.level === 'SUSPENSAO');
  const others = row.info.pendencies.filter(item => item.level !== 'SUSPENSAO' && item.level !== 'INFORMATIVA');
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [text, setText] = useState('');
  const examples = ['Aluno compareceu presencialmente e justificou as faltas', 'Aluno assinou o termo de compromisso', 'Pagamento confirmado', 'Ingressos regularizados', 'Cadastro atualizado', 'Coordenação autorizou o retorno'];
  return <AdminDialog title="Reativar aluno" subtitle={`${row.enrollment.participant.name} · responsável: ${data.staff?.name ?? data.staff?.role ?? ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || confirmed.length !== suspensions.length || text.trim().length < 5} onClick={() => void action.run(async () => { const result = await reactivate(row.enrollment.id, text, confirmed); onDone(result.remaining.length ? `Aluno reativado. Ainda falta: ${result.remaining.join(', ')}.` : 'Aluno reativado e regular.'); })}>Reativar</button></>}>
    <div className="grid gap-3 text-sm">
      <fieldset className="grid gap-1.5"><legend className="mb-1 font-semibold">Confirme as suspensões resolvidas</legend>{suspensions.map(item => <label key={item.id} className="flex min-h-11 items-start gap-2 rounded-lg border border-[var(--line)] p-3"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={confirmed.includes(item.id)} onChange={event => setConfirmed(list => event.target.checked ? [...list, item.id] : list.filter(id => id !== item.id))} /><span><b>{pendencyLabels[item.type]}</b><span className="block text-xs text-[var(--muted)]">{item.description}</span></span></label>)}</fieldset>
      {others.length > 0 && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">A reativação não resolve: {others.map(item => pendencyLabels[item.type]).join(', ')}. Elas seguem abertas do lado do aluno; para liberar tudo de uma vez, use LIBERAR ALUNO.</p>}
      <label className="grid gap-1.5 font-semibold">Justificativa (obrigatória)<textarea className={`${inputStyle} min-h-24`} value={text} onChange={event => setText(event.target.value)} maxLength={600} /></label>
      <div className="flex flex-wrap gap-1.5">{examples.map(example => <button key={example} type="button" className={small} onClick={() => setText(example)}>{example}</button>)}</div>
      <p className="text-xs text-[var(--muted)]">Fica registrado com o seu nome, a data e o horário. O aluno recebe o aviso pelo WhatsApp.</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

// Liberar aluno: resolve de uma vez suspensões e pendências manuais; termo e pagamentos pendentes deixam de restringir.
function ReleaseDialog({ data, row, onClose, onDone }: { data: LocalData; row: Row; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [text, setText] = useState('');
  const examples = ['Professor liberou o aluno em aula', 'Aluno compareceu e justificou as faltas', 'Termo será assinado na próxima aula', 'Pagamento combinado com a coordenação'];
  return <AdminDialog title="Liberar aluno" subtitle={`${row.enrollment.participant.name} · responsável: ${data.staff?.name ?? data.staff?.role ?? ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || text.trim().length < 5} onClick={() => void action.run(async () => { await releaseStudent(row.enrollment.id, text); onDone('Aluno liberado. O aluno volta a usar a plataforma normalmente.'); })}>Liberar aluno</button></>}>
    <div className="grid gap-3 text-sm">
      <p>Resolve agora: {row.info.blocking.map(item => pendencyLabels[item.type]).join(', ') || 'nenhuma pendência restritiva'}. Suspensões e pendências manuais ficam resolvidas; termo e pagamentos seguem visíveis e saem sozinhos quando forem cumpridos, mas não restringem mais o aluno.</p>
      <label className="grid gap-1.5 font-semibold">Motivo (obrigatório)<textarea className={`${inputStyle} min-h-24`} value={text} onChange={event => setText(event.target.value)} maxLength={600} /></label>
      <div className="flex flex-wrap gap-1.5">{examples.map(example => <button key={example} type="button" className={small} onClick={() => setText(example)}>{example}</button>)}</div>
      <p className="text-xs text-[var(--muted)]">Fica registrado com o seu nome, a data e o horário. Faltas novas voltam a contar a partir de agora.</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

function OpenPendencyDialog({ data, enrollment, onClose, onDone }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [type, setType] = useState<PendencyType>('DOCUMENTACAO_PENDENTE');
  const [level, setLevel] = useState<PendencyLevel>('RESTRITIVA');
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState('');
  return <AdminDialog title="Abrir pendência" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || description.trim().length < 5} onClick={() => void action.run(async () => { await openPendency(enrollment.id, { type, level, description, evidence }); onDone(`${pendencyLabels[type]} registrada.`); })}>Abrir pendência</button></>}>
    <div className="grid gap-3 text-sm">
      <label className="grid gap-1.5 font-semibold">Tipo<select className={inputStyle} value={type} onChange={event => setType(event.target.value as PendencyType)}>{manualTypes.map(item => <option key={item} value={item}>{pendencyLabels[item]}</option>)}</select></label>
      {type !== 'BLOQUEIO_ADMINISTRATIVO' ? <label className="grid gap-1.5 font-semibold">Nível<select className={inputStyle} value={level} onChange={event => setLevel(event.target.value as PendencyLevel)}><option value="INFORMATIVA">Informativa (só aparece)</option><option value="RESTRITIVA">Restritiva (o aluno não recebe ingressos nem vê o QR)</option>{<option value="SUSPENSAO">Suspensão (bloqueia o aluno na plataforma)</option>}</select></label>
        : <p className="rounded-lg bg-red-50 p-3 text-xs text-red-800">O bloqueio administrativo suspende a inscrição e avisa o aluno pelo WhatsApp.</p>}
      <label className="grid gap-1.5 font-semibold">Descrição<textarea className={`${inputStyle} min-h-20`} value={description} onChange={event => setDescription(event.target.value)} maxLength={600} /></label>
      <label className="grid gap-1.5 font-semibold">Evidência (opcional)<input className={inputStyle} value={evidence} onChange={event => setEvidence(event.target.value)} maxLength={300} /></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
