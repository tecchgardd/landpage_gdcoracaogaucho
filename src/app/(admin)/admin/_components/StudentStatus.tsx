'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faIdCard, faSignature, faTicket, faUnlock } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { deliverStudentTickets, derivedTypes, levelLabels, openPendency, pendencyLabels, regularize, releaseStudent, releaseStudents, restrictionsOf, studentStatusLabels } from '@/app/_shared/services/local/pendencies';
import { canReceiveQuota, grantsOf, lessonClosed, registerAttendance } from '@/app/_shared/services/local/workflow';
import type { Enrollment, Group, LocalData, Pendency } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { InPersonTermDialog } from './InPersonTermDialog';
import { SettingsCard } from './SettingsCard';
import { chip, small, tones } from './CourseKit';
import { printIssued } from './BadgesPanel';

const muted = 'text-xs text-[var(--muted)]';
const statusTone = { ATIVO: 'ok', PENDENTE: 'warn', BLOQUEADO: 'bad', EM_REGULARIZACAO: 'warn', CONCLUIDO: 'ok', DESISTENTE: 'off', CANCELADO: 'off' } as const;
const levelTone = { INFORMATIVA: 'off', RESTRITIVA: 'warn', SUSPENSAO: 'bad' } as const;
const lessonTone = { PRESENTE: 'bg-gaucho-green text-white', FALTA: 'bg-red-100 text-red-800', JUSTIFICADA: 'bg-amber-100 text-amber-900' } as const;
const stateLabels = { PRESENTE: 'Presente', FALTA: 'Falta', JUSTIFICADA: 'Falta justificada' } as const;
type Dialog = '' | 'reativar' | 'bloquear' | 'ingressos' | 'termo' | { resolve: Pendency } | { lesson: string };

// Situação do aluno no cadastro: o que falta (termo, pagamento, ingressos, crachá, faltas) com a ação de cada um,
// reativar e bloquear. A equipe nunca é barrada; as restrições valem só do lado do aluno.
export function StudentSituationCard({ data, enrollment, group, badges = true }: { data: LocalData; enrollment: Enrollment; group?: Group; badges?: boolean }) {
  const [dialog, setDialog] = useState<Dialog>('');
  const [notice, setNotice] = useState('');
  const action = useLocalAction();
  const info = restrictionsOf(data, enrollment);
  const active = enrollment.status === 'ATIVA';
  const event = group && data.events.find(item => item.id === group.rules.eventId);
  const initialTickets = group?.details?.initialTickets ?? 10;
  const ticketsDue = Boolean(active && group && event && !enrollment.quotaIssued && canReceiveQuota(enrollment) && group.rules.quotaSize && initialTickets > 0 && lessonClosed(group, group.rules.quotaLesson));
  // Por que a entrega pela ficha não está disponível (o servidor confere de novo ao entregar).
  const deliverWhy = !group ? '' : !event ? 'A turma ainda não tem o baile dos ingressos (Combinado da turma em Curso › Ingressos).' : !canReceiveQuota(enrollment) ? 'Aluno desistente ou transferido não recebe ingressos.' : initialTickets < 1 ? 'O combinado da turma está sem entrega inicial de ingressos.' : '';
  const ticketsHref = group ? appHref(`/admin/solicitacoes-baixa?${new URLSearchParams({ turma: String(group.id), aluno: enrollment.id })}`) : appHref('/admin/solicitacoes-baixa');
  const badge = enrollment.badges?.at(-1);
  const done = (text: string) => { setNotice(text); setDialog(''); };
  const actionFor = (item: Pendency) => {
    if (item.type === 'TERMO_NAO_ASSINADO') return <button type="button" className={small} onClick={() => setDialog('termo')}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Coletar assinatura</button>;
    if (item.type === 'PAGAMENTO_INSCRICAO_PENDENTE') return <Link className={small} href={appHref('/admin/financeiro')}>Dar baixa no Financeiro</Link>;
    if (item.type === 'PAGAMENTO_EM_ATRASO' || item.type === 'INGRESSOS_PENDENTES') return <Link className={small} href={ticketsHref}>Baixa dos ingressos</Link>;
    if (item.type === 'CADASTRO_INCOMPLETO') return <span className={muted}>Complete o endereço em Clientes.</span>;
    if (item.type === 'FALTAS_CONSECUTIVAS') return <span className={muted}>Corrija a presença abaixo ou reative.</span>;
    if (!derivedTypes.includes(item.type) && item.level !== 'SUSPENSAO') return <button type="button" className={small} onClick={() => setDialog({ resolve: item })}>Resolver</button>;
    return null;
  };
  return <SettingsCard title="Situação e pendências" subtitle={info.regular ? 'Sem restrição para o aluno.' : `O aluno está com restrição: ${info.reasons.join(', ')}. A equipe continua podendo fazer tudo.`}
    actions={<span className={`${chip} ${tones[statusTone[info.status]]}`}>{studentStatusLabels[info.status]}</span>}
    footer={active && <div className="flex flex-wrap gap-2">
      {!info.regular && <button type="button" className={primary} onClick={() => setDialog('reativar')}><FontAwesomeIcon icon={faUnlock} className="mr-2" aria-hidden="true" />Reativar cadastro</button>}
      {!info.suspended && <button type="button" className={secondary} onClick={() => setDialog('bloquear')}><FontAwesomeIcon icon={faBan} className="mr-2" aria-hidden="true" />Bloquear aluno</button>}
    </div>}>
    <div className="grid gap-3 text-sm">
      <Feedback message={notice} error={action.error} />
      <ul className="grid gap-2">
        {info.pendencies.map(item => <li key={item.id} className="grid gap-1.5 rounded-xl border border-[var(--line)] p-3">
          <div className="flex flex-wrap items-center gap-2"><b>{pendencyLabels[item.type]}</b><span className={`${chip} ${tones[levelTone[item.level]]}`}>{levelLabels[item.level]}</span>{item.status === 'EM_REGULARIZACAO' && <span className={`${chip} ${tones.warn}`}>Em regularização</span>}</div>
          <p className="text-[var(--ink-2)]">{item.description}</p>
          <div>{actionFor(item)}</div>
        </li>)}
        {active && group && <li className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line)] p-3">
          <span className="mr-auto"><b>Entrega de ingressos</b><span className={`block ${muted}`}>{enrollment.quotaIssued ? `Entregues${enrollment.quotaLesson ? ` na ${enrollment.quotaLesson.number}ª aula` : ''}.` : deliverWhy || (ticketsDue ? `Era para ter saído na ${group.rules.quotaLesson}ª aula e ainda não foi entregue.` : `Sai na ${group.rules.quotaLesson}ª aula.`)}</span></span>
          {!enrollment.quotaIssued && !deliverWhy && <button type="button" className={small} aria-haspopup="dialog" onClick={() => setDialog('ingressos')}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Entregar ingressos</button>}
          {(enrollment.quotaIssued || deliverWhy) && <Link className={small} href={ticketsHref}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Ver em Ingressos</Link>}
        </li>}
        {active && group && badges && <li className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line)] p-3">
          <span className="mr-auto"><b>Crachá</b><span className={`block ${muted}`}>{badge ? `Gerado em ${localDate(badge.at)} por ${badge.by}.` : 'Ainda não gerado.'}</span></span>
          <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(async () => { await printIssued([enrollment.id]); }, 'Crachá enviado para impressão.')}><FontAwesomeIcon icon={faIdCard} aria-hidden="true" />{badge ? 'Imprimir de novo' : 'Imprimir crachá'}</button>
        </li>}
        {!info.pendencies.length && !group && <li className={muted}>Nada pendente.</li>}
      </ul>
    </div>
    {dialog === 'reativar' && <ReleaseDialog data={data} enrollments={[enrollment]} onClose={() => setDialog('')} onDone={done} />}
    {dialog === 'bloquear' && <BlockDialog enrollment={enrollment} onClose={() => setDialog('')} onDone={done} />}
    {dialog === 'ingressos' && group && <DeliverDialog data={data} enrollment={enrollment} group={group} onClose={() => setDialog('')} onDone={done} />}
    {dialog === 'termo' && <InPersonTermDialog data={data} enrollment={enrollment} onClose={() => setDialog('')} />}
    {typeof dialog === 'object' && 'resolve' in dialog && <ResolveDialog enrollment={enrollment} pendency={dialog.resolve} onClose={() => setDialog('')} onDone={done} />}
  </SettingsCard>;
}

// Presença no cadastro: clique numa aula aberta ou encerrada para dar presença, falta ou justificar, com o motivo.
export function AttendanceEditor({ data, enrollment, group }: { data: LocalData; enrollment: Enrollment; group: Group }) {
  const [lessonId, setLessonId] = useState('');
  const [justify, setJustify] = useState(false);
  const [notice, setNotice] = useState('');
  const editable = enrollment.status === 'ATIVA' && grantsOf(data).includes('frequencia');
  const count = (state: keyof typeof stateLabels) => Object.values(enrollment.attendance).filter(item => item.state === state).length;
  const absences = group.lessons.filter(lesson => enrollment.attendance[lesson.id]?.state === 'FALTA');
  const justified = group.lessons.map((lesson, index) => ({ lesson, index, mark: enrollment.attendance[lesson.id] })).filter(item => item.mark?.state === 'JUSTIFICADA');
  return <SettingsCard title="Presença" subtitle={`${group.lessons.filter(item => item.status === 'ENCERRADA').length} de ${group.lessons.length} aulas encerradas`}
    actions={editable && absences.length > 0 && <button type="button" className={small} onClick={() => { setNotice(''); setJustify(true); }}>Justificar faltas ({absences.length})</button>}>
    <div className="grid gap-4">
      <dl className="grid grid-cols-3 gap-2 text-center">{(['PRESENTE', 'FALTA', 'JUSTIFICADA'] as const).map(state => <div key={state} className="rounded-xl bg-[var(--soft)] px-2 py-2.5"><dt className={muted}>{state === 'JUSTIFICADA' ? 'Justificadas' : state === 'FALTA' ? 'Faltas' : 'Presenças'}</dt><dd className="font-display text-xl font-black tabular-nums">{count(state)}</dd></div>)}</dl>
      <Feedback message={notice} />
      <ol className="grid grid-cols-5 gap-2 sm:grid-cols-10">{group.lessons.map((lesson, index) => {
        const mark = enrollment.attendance[lesson.id]?.state;
        const open = editable && lesson.status !== 'AGENDADA';
        const delivered = enrollment.quotaLesson?.lessonId === lesson.id;
        const label = `Aula ${index + 1} · ${localDate(lesson.date)} · ${mark ? stateLabels[mark] : lesson.status === 'AGENDADA' ? 'agendada' : 'sem registro'}${delivered ? ' · ingressos entregues' : ''}`;
        const style = `relative flex h-11 items-center justify-center rounded-lg text-sm font-black tabular-nums ${mark ? lessonTone[mark] : 'bg-[var(--soft)] text-[var(--muted)] ring-1 ring-inset ring-[var(--line)]'}`;
        return <li key={lesson.id}>{open ? <button type="button" title={label} aria-label={`${label}. Alterar`} className={`${style} w-full hover:ring-2 hover:ring-gaucho-green`} onClick={() => { setNotice(''); setLessonId(lesson.id); }}>{index + 1}{delivered && <FontAwesomeIcon icon={faTicket} className="absolute right-1 top-1 text-[9px]" aria-hidden="true" />}</button>
          : <span title={label} className={style}>{index + 1}{delivered && <FontAwesomeIcon icon={faTicket} className="absolute right-1 top-1 text-[9px]" aria-hidden="true" />}</span>}</li>;
      })}</ol>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">{[['bg-gaucho-green', 'Presente'], ['bg-red-200', 'Falta'], ['bg-amber-200', 'Justificada'], ['bg-[var(--soft)] ring-1 ring-[var(--line)]', 'Sem registro']].map(([color, label]) => <li key={label} className="flex items-center gap-1.5"><span className={`size-3 rounded ${color}`} />{label}</li>)}<li className="flex items-center gap-1.5"><FontAwesomeIcon icon={faTicket} className="text-[10px]" aria-hidden="true" />Ingressos entregues</li></ul>
      {justified.length > 0 && <ul className="grid gap-1 border-t border-[var(--line)] pt-3 text-sm">{justified.map(({ lesson, index, mark }) => <li key={lesson.id}><b>{index + 1}ª aula</b> <span className={muted}>· {localDate(lesson.date)}{mark?.reason ? ` · ${mark.reason}` : ''}</span></li>)}</ul>}
      <p className={muted}>{editable ? 'Toque numa aula aberta ou encerrada para registrar, corrigir ou justificar.' : enrollment.status !== 'ATIVA' ? 'Inscrição inativa: a presença não pode ser alterada.' : 'A presença é registrada por quem tem a permissão Frequência.'}</p>
    </div>
    {justify && <JustifyDialog group={group} enrollment={enrollment} lessons={absences} onClose={() => setJustify(false)} onDone={text => { setNotice(text); setJustify(false); }} />}
    {lessonId && <AttendanceDialog group={group} enrollment={enrollment} lessonId={lessonId} onClose={() => setLessonId('')} onDone={text => { setNotice(text); setLessonId(''); }} />}
  </SettingsCard>;
}

function AttendanceDialog({ group, enrollment, lessonId, onClose, onDone }: { group: Group; enrollment: Enrollment; lessonId: string; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const index = group.lessons.findIndex(item => item.id === lessonId);
  const current = enrollment.attendance[lessonId];
  const [state, setState] = useState<keyof typeof stateLabels>(current?.state === 'FALTA' ? 'JUSTIFICADA' : current?.state === 'PRESENTE' ? 'FALTA' : 'PRESENTE');
  const [reason, setReason] = useState('');
  return <AdminDialog title={`Presença na ${index + 1}ª aula`} subtitle={`${enrollment.participant.name} · ${localDate(group.lessons[index].date)}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || reason.trim().length < 3} onClick={() => void action.run(async () => { const changed = await registerAttendance(group.id, lessonId, enrollment.id, state, reason); onDone(changed ? `${index + 1}ª aula: ${stateLabels[state].toLowerCase()}.` : 'Nada mudou: o registro já era esse.'); })}>Salvar</button></>}>
    <div className="grid gap-3 text-sm">
      <p>Hoje: <b>{current ? stateLabels[current.state] : 'sem registro'}</b>{current?.reason ? ` · ${current.reason}` : ''}</p>
      <label className="grid gap-1.5 font-semibold">Registrar como<select className={inputStyle} value={state} onChange={event => setState(event.target.value as keyof typeof stateLabels)}>{Object.entries(stateLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="grid gap-1.5 font-semibold">Motivo (obrigatório)<input className={inputStyle} value={reason} onChange={event => setReason(event.target.value)} maxLength={300} placeholder="Ex.: veio à aula e não passou o QR" /></label>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

// Justifica de uma vez as faltas escolhidas, com o mesmo motivo (atestado, viagem, trabalho...).
function JustifyDialog({ group, enrollment, lessons, onClose, onDone }: { group: Group; enrollment: Enrollment; lessons: Group['lessons']; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [chosen, setChosen] = useState(() => lessons.map(lesson => lesson.id));
  const [reason, setReason] = useState('');
  const number = (id: string) => group.lessons.findIndex(lesson => lesson.id === id) + 1;
  const toggle = (id: string) => setChosen(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  return <AdminDialog title="Justificar faltas" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !chosen.length || reason.trim().length < 3} onClick={() => void action.run(async () => { for (const id of chosen) await registerAttendance(group.id, id, enrollment.id, 'JUSTIFICADA', reason); onDone(`${chosen.length} falta(s) justificada(s).`); })}>Justificar {chosen.length || ''}</button></>}>
    <div className="grid gap-3 text-sm">
      <ul className="grid gap-1">{lessons.map(lesson => <li key={lesson.id}><label className="flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-[var(--soft)]"><input type="checkbox" className="size-4 accent-[#005b25]" checked={chosen.includes(lesson.id)} onChange={() => toggle(lesson.id)} /><b>{number(lesson.id)}ª aula</b><span className={muted}>{localDate(lesson.date)}</span></label></li>)}</ul>
      <label className="grid gap-1.5 font-semibold">Motivo (obrigatório)<input className={inputStyle} value={reason} onChange={event => setReason(event.target.value)} maxLength={300} placeholder="Ex.: atestado médico, viagem a trabalho" /></label>
      <p className={muted}>Falta justificada não conta para a suspensão por faltas seguidas. Se o aluno já foi suspenso, reative o cadastro na Situação.</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

function DeliverDialog({ data, enrollment, group, onClose, onDone }: { data: LocalData; enrollment: Enrollment; group: Group; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const lessons = group.lessons.map((lesson, index) => ({ lesson, index })).filter(item => item.lesson.status !== 'AGENDADA');
  const [lessonId, setLessonId] = useState((lessons.find(item => item.lesson.status === 'ABERTA') ?? lessons.at(-1))?.lesson.id ?? '');
  const [present, setPresent] = useState(true);
  const count = group.details?.initialTickets ?? 10;
  const event = data.events.find(item => item.id === group.rules.eventId);
  return <AdminDialog title="Entregar ingressos" subtitle={`${enrollment.participant.name} · ${count} ingressos${event ? ` do ${event.title}` : ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !lessonId} onClick={() => void action.run(async () => { const result = await deliverStudentTickets(enrollment.id, lessonId, present); onDone(`${result.count} ingressos entregues na ${result.lesson}ª aula${present ? ', com presença registrada' : ''}${result.prazo ? `. Prazo para pagar: ${result.prazo}` : ''}.`); })}>Entregar</button></>}>
    <div className="grid gap-3 text-sm">
      {lessons.length ? <label className="grid gap-1.5 font-semibold">Aula da entrega<select className={inputStyle} value={lessonId} onChange={event => setLessonId(event.target.value)}>{lessons.map(({ lesson, index }) => <option key={lesson.id} value={lesson.id}>{index + 1}ª aula · {localDate(lesson.date)}{lesson.status === 'ABERTA' ? ' · aberta' : ''}</option>)}</select></label> : <p>Nenhuma aula aberta ou encerrada ainda.</p>}
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-4 accent-[#005b25]" checked={present} onChange={event => setPresent(event.target.checked)} />Registrar a presença do aluno nesta aula</label>
      <p className={muted}>A entrega fica marcada nessa aula, na presença e no histórico. Os ingressos seguem o combinado da turma ({group.rules.quotaLesson}ª aula, compromisso de {enrollment.commitment ?? group.rules.quotaSize}).</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

function ResolveDialog({ enrollment, pendency, onClose, onDone }: { enrollment: Enrollment; pendency: Pendency; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [text, setText] = useState('');
  return <AdminDialog title={`Resolver: ${pendencyLabels[pendency.type]}`} subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || text.trim().length < 5} onClick={() => void action.run(async () => { await regularize(enrollment.id, pendency.id, 'RESOLVER', text); onDone('Pendência resolvida.'); })}>Resolver</button></>}>
    <div className="grid gap-3 text-sm"><p>{pendency.description}</p>
      <label className="grid gap-1.5 font-semibold">Como foi resolvida<textarea className={`${inputStyle} min-h-20`} value={text} onChange={event => setText(event.target.value)} maxLength={600} /></label>
      <Feedback error={action.error} /></div>
  </AdminDialog>;
}

function BlockDialog({ enrollment, onClose, onDone }: { enrollment: Enrollment; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [text, setText] = useState('');
  return <AdminDialog title="Bloquear aluno" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || text.trim().length < 5} onClick={() => void action.run(async () => { await openPendency(enrollment.id, { type: 'BLOQUEIO_ADMINISTRATIVO', description: text }); onDone('Aluno bloqueado. Ele recebe o aviso pelo WhatsApp.'); })}>Bloquear</button></>}>
    <div className="grid gap-3 text-sm"><p>O aluno perde o acesso à inscrição na plataforma, não recebe ingressos automaticamente e não compra nem se inscreve até ser reativado. A equipe continua fazendo tudo normalmente.</p>
      <label className="grid gap-1.5 font-semibold">Motivo (obrigatório)<textarea className={`${inputStyle} min-h-20`} value={text} onChange={event => setText(event.target.value)} maxLength={600} /></label>
      <Feedback error={action.error} /></div>
  </AdminDialog>;
}

// Reativar um ou vários: resolve suspensões e pendências manuais e tira a restrição de termo e pagamento.
export function ReleaseDialog({ data, enrollments, onClose, onDone }: { data: LocalData; enrollments: Enrollment[]; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const [text, setText] = useState('');
  const examples = ['Professor reativou o aluno em aula', 'Aluno compareceu e justificou as faltas', 'Termo será assinado na próxima aula', 'Pagamento combinado com a coordenação'];
  const one = enrollments.length === 1;
  const reasons = one ? restrictionsOf(data, enrollments[0]).reasons : [];
  return <AdminDialog title={one ? 'Reativar cadastro' : `Reativar ${enrollments.length} alunos`} subtitle={one ? enrollments[0].participant.name : 'Todos os selecionados'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || text.trim().length < 5} onClick={() => void action.run(async () => { if (one) await releaseStudent(enrollments[0].id, text); else await releaseStudents(enrollments.map(item => item.id), text); onDone(one ? 'Cadastro reativado: o aluno volta a usar a plataforma.' : `${enrollments.length} alunos reativados.`); })}>Reativar</button></>}>
    <div className="grid gap-3 text-sm">
      <p>{one && reasons.length ? `Resolve agora: ${reasons.join(', ')}. ` : ''}Suspensões e bloqueios saem; termo e pagamentos pendentes continuam visíveis e saem sozinhos quando forem cumpridos, mas não restringem mais o aluno. Volta o acesso à plataforma, o QR e a entrega automática dos ingressos.</p>
      <label className="grid gap-1.5 font-semibold">Motivo (obrigatório)<textarea className={`${inputStyle} min-h-20`} value={text} onChange={event => setText(event.target.value)} maxLength={600} /></label>
      <div className="flex flex-wrap gap-1.5">{examples.map(example => <button key={example} type="button" className={small} onClick={() => setText(example)}>{example}</button>)}</div>
      <p className={muted}>Fica registrado com o seu nome, a data e o horário. Faltas novas voltam a contar a partir de agora.</p>
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
