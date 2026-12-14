'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faIdCard, faSignature, faTicket, faUnlock } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { deliverStudentTickets, derivedTypes, levelLabels, openPendency, pendencyLabels, regularize, releaseStudent, releaseStudents, restrictionsOf, studentStatusLabels } from '@/app/_shared/services/local/pendencies';
import { grantsOf, lessonClosed, registerAttendance } from '@/app/_shared/services/local/workflow';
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
export function StudentSituationCard({ data, enrollment, group }: { data: LocalData; enrollment: Enrollment; group?: Group }) {
  const [dialog, setDialog] = useState<Dialog>('');
  const [notice, setNotice] = useState('');
  const action = useLocalAction();
  const info = restrictionsOf(data, enrollment);
  const active = enrollment.status === 'ATIVA';
  const event = group && data.events.find(item => item.id === group.rules.eventId);
  const ticketsDue = Boolean(active && group && event && !enrollment.quotaIssued && group.rules.quotaSize && lessonClosed(group, group.rules.quotaLesson));
  const badge = enrollment.badges?.at(-1);
  const done = (text: string) => { setNotice(text); setDialog(''); };
  const actionFor = (item: Pendency) => {
    if (item.type === 'TERMO_NAO_ASSINADO') return <button type="button" className={small} onClick={() => setDialog('termo')}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Coletar assinatura</button>;
    if (item.type === 'PAGAMENTO_INSCRICAO_PENDENTE') return <Link className={small} href={appHref('/admin/financeiro')}>Dar baixa no Financeiro</Link>;
    if (item.type === 'PAGAMENTO_EM_ATRASO' || item.type === 'INGRESSOS_PENDENTES') return <Link className={small} href={appHref('/admin/solicitacoes-baixa')}>Baixa dos ingressos</Link>;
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
        {active && group && event && <li className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line)] p-3">
          <span className="mr-auto"><b>Entrega de ingressos</b><span className={`block ${muted}`}>{enrollment.quotaIssued ? `Entregues${enrollment.quotaLesson ? ` na ${enrollment.quotaLesson.number}ª aula` : ''}.` : ticketsDue ? `Era para ter saído na ${group.rules.quotaLesson}ª aula e ainda não foi entregue.` : `Sai na ${group.rules.quotaLesson}ª aula.`}</span></span>
          {!enrollment.quotaIssued && <button type="button" className={small} onClick={() => setDialog('ingressos')}><FontAwesomeIcon icon={faTicket} aria-hidden="true" />Entregar ingressos</button>}
        </li>}
        {active && group && <li className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line)] p-3">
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
  const [notice, setNotice] = useState('');
  const editable = enrollment.status === 'ATIVA' && grantsOf(data).includes('frequencia');
  const present = Object.values(enrollment.attendance).filter(item => item.state === 'PRESENTE').length;
  const absent = Object.values(enrollment.attendance).filter(item => item.state === 'FALTA').length;
  return <SettingsCard title="Presença" subtitle={`${present} presença(s) · ${absent} falta(s) · ${group.lessons.filter(item => item.status === 'ENCERRADA').length} de ${group.lessons.length} aulas encerradas`}>
    <div className="grid gap-3">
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
      <p className={muted}>{editable ? 'Toque numa aula aberta ou encerrada para registrar ou corrigir a presença. O ícone de ingresso marca a aula em que os ingressos foram entregues.' : enrollment.status !== 'ATIVA' ? 'Inscrição inativa: a presença não pode ser alterada.' : 'A presença é registrada por quem tem a permissão Frequência.'}</p>
    </div>
    {lessonId && <AttendanceDialog group={group} enrollment={enrollment} lessonId={lessonId} onClose={() => setLessonId('')} onDone={text => { setNotice(text); setLessonId(''); }} />}
  </SettingsCard>;
}

function AttendanceDialog({ group, enrollment, lessonId, onClose, onDone }: { group: Group; enrollment: Enrollment; lessonId: string; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const index = group.lessons.findIndex(item => item.id === lessonId);
  const current = enrollment.attendance[lessonId];
  const [state, setState] = useState<keyof typeof stateLabels>(current?.state === 'PRESENTE' ? 'FALTA' : 'PRESENTE');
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

function DeliverDialog({ data, enrollment, group, onClose, onDone }: { data: LocalData; enrollment: Enrollment; group: Group; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const lessons = group.lessons.map((lesson, index) => ({ lesson, index })).filter(item => item.lesson.status !== 'AGENDADA');
  const [lessonId, setLessonId] = useState((lessons.find(item => item.lesson.status === 'ABERTA') ?? lessons.at(-1))?.lesson.id ?? '');
  const [present, setPresent] = useState(true);
  const count = group.details?.initialTickets ?? 10;
  const event = data.events.find(item => item.id === group.rules.eventId);
  return <AdminDialog title="Entregar ingressos" subtitle={`${enrollment.participant.name} · ${count} ingressos${event ? ` do ${event.title}` : ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !lessonId} onClick={() => void action.run(async () => { const result = await deliverStudentTickets(enrollment.id, lessonId, present); onDone(`${result.count} ingressos entregues na ${result.lesson}ª aula${present ? ', com presença registrada' : ''}.`); })}>Entregar</button></>}>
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
