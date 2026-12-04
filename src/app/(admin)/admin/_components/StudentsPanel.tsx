'use client';

import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { listRecoveryForSupport } from '@/app/_shared/services/local/adminCatalog';
import { addNote, adjustCommitment, commitmentOf, lessonsDone, setSituation, situationLabels, situationOf } from '@/app/_shared/services/local/adminPeople';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { attendanceCount, currentAcceptance, issueClaim } from '@/app/_shared/services/local/workflow';
import { situations, type Enrollment, type LocalData, type Situation } from '@/app/_shared/services/local/types';
import { useAdminScope } from './AdminScope';

const tone: Record<Situation, string> = { INSCRITO: 'bg-gaucho-cream text-gaucho-leather ring-1 ring-gaucho-leather/25', ATIVO: 'bg-gaucho-green text-white', ACOMPANHAMENTO: 'bg-gaucho-red/10 text-gaucho-red ring-1 ring-gaucho-red/25', DESISTENTE: 'bg-gaucho-ink/10 text-gaucho-ink/70', TRANSFERIDO: 'bg-gaucho-leather/15 text-gaucho-leather', FORMADO: 'bg-gaucho-gold text-gaucho-ink' };
const digits = (value: string) => value.replace(/\D/g, '');
const maskCpf = (cpf: string) => { const d = digits(cpf); return d.length === 11 ? `***.${d.slice(3, 6)}.***-${d.slice(9)}` : '—'; };
const formatCpf = (cpf: string) => digits(cpf).replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
const formatPhone = (value: string) => { const d = digits(value); return d.length === 11 ? d.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : d.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3'); };

export function Badge({ situation }: { situation: Situation }) { return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[situation]}`}>{situationLabels[situation]}</span>; }

export function StudentsPanel({ data }: { data: LocalData }) {
  const scope = useAdminScope();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Situation | ''>('');
  const groups = new Map(data.groups.map(group => [group.id, group]));
  const scoped = data.enrollments.filter(item => scope.inScope(groups.get(item.groupId)));
  const term = query.trim().toLowerCase();
  const found = scoped.filter(item => (!filter || situationOf(item) === filter) && (!term || item.participant.name.toLowerCase().includes(term) || (digits(term) && (digits(item.participant.cpf).includes(digits(term)) || digits(item.participant.phone).includes(digits(term))))))
    .sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const counts = Object.fromEntries(situations.map(item => [item, scoped.filter(entry => situationOf(entry) === item).length]));
  return <div className="grid gap-4">
    <Panel title={`Alunos (${scoped.length})`}>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Field label="Buscar" type="search" placeholder="Nome, CPF ou WhatsApp" value={query} onChange={event => setQuery(event.target.value)} />
        <Link href="/admin/inscricoes#nova" className={`${primary} self-end`}>+ Cadastrar aluno</Link>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
        <button className={`rounded-full border px-3 py-1.5 text-sm font-bold ${!filter ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-gaucho-ink/15'}`} onClick={() => setFilter('')}>Todos · {scoped.length}</button>
        {situations.map(item => <button key={item} aria-pressed={filter === item} className={`rounded-full border px-3 py-1.5 text-sm font-bold ${filter === item ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-gaucho-ink/15'}`} onClick={() => setFilter(item)}>{situationLabels[item]} · {counts[item]}</button>)}
      </div>
      {!found.length ? <p className="text-sm text-gaucho-ink/60">{scoped.length ? 'Nenhum aluno com esses filtros.' : 'Nenhum aluno inscrito neste recorte. As inscrições confirmadas pelo site aparecem aqui.'}</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-gaucho-ink/10 text-xs uppercase tracking-wider text-gaucho-ink/50"><tr><th className="py-2 pr-3">Aluno</th><th className="pr-3">Turma</th><th className="pr-3">Situação</th><th className="pr-3">Presenças</th><th className="pr-3">Termo</th><th className="pr-3">Compromisso</th></tr></thead>
          <tbody className="divide-y divide-gaucho-ink/10">{found.map(item => { const group = groups.get(item.groupId); return <tr key={item.id} className="hover:bg-gaucho-paper/60">
            <td className="py-3 pr-3"><Link href={`/admin/alunos/${item.id}`} className="font-bold text-gaucho-green hover:underline">{item.participant.name}</Link>{item.participant.partner && <span className="block text-xs text-gaucho-ink/60">Par: {item.participant.partner}</span>}</td>
            <td className="pr-3">{group?.title ?? '—'}<span className="block text-xs text-gaucho-ink/60">{group?.city}</span></td>
            <td className="pr-3"><Badge situation={situationOf(item)} /></td>
            <td className="pr-3">{attendanceCount(item, 'PRESENTE')}/{group ? lessonsDone(group) : 0}</td>
            <td className="pr-3">{currentAcceptance(data, item) ? <span className="font-bold text-gaucho-green">Assinado</span> : <span className="font-bold text-amber-800">Pendente</span>}</td>
            <td className="pr-3">{commitmentOf(group, item)}{item.commitment !== undefined && <span className="ml-1 text-xs text-gaucho-ink/50">(ajustado)</span>}</td>
          </tr>; })}</tbody>
        </table>
      </div>}
    </Panel>
    <RecoveryInbox />
  </div>;
}

function RecoveryInbox() {
  const action = useLocalAction();
  const [inbox, setInbox] = useState<Awaited<ReturnType<typeof listRecoveryForSupport>>>();
  return <Panel title="Recuperação de acesso (simulada)">
    <p className="text-sm">Códigos que, na operação real, seriam entregues por um canal verificado.</p>
    <button className={`${secondary} w-fit`} disabled={action.busy} onClick={() => void action.run(async () => setInbox(await listRecoveryForSupport()))}>Abrir caixa de recuperação</button>
    {inbox && <ul className="grid gap-2">{inbox.length ? inbox.map(item => <li className="break-all text-sm" key={item.accountId}>{item.email} · {item.code}</li>) : <li>Nenhuma solicitação ativa.</li>}</ul>}
    <Feedback {...action} />
  </Panel>;
}

export function StudentFile({ data, id }: { data: LocalData; id: string }) {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) return <Panel title="Aluno não encontrado"><Link href="/admin/alunos" className={secondary}>Voltar para alunos</Link></Panel>;
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const person = enrollment.participant;
  const situation = situationOf(enrollment);
  const acceptance = currentAcceptance(data, enrollment);
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const history = data.audit.filter(item => item.target === enrollment.id);
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/admin/alunos" className="text-sm font-bold text-gaucho-green">← Todos os alunos</Link></div>
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gaucho-ink/10 bg-white p-5 sm:p-6">
      <div><h2 className="font-display text-2xl font-black">{person.name}</h2><p className="text-sm text-gaucho-ink/70">{group ? `${group.title} · ${group.city}` : 'Turma removida'} · inscrito em {localDate(enrollment.joinedAt)}</p></div>
      <Badge situation={situation} />
    </section>
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <PersonalData enrollment={enrollment} />
      <Card qr={enrollment.qr} name={person.name} />
      <Panel title="Presença">{group ? <><p className="text-sm">{attendanceCount(enrollment, 'PRESENTE')} presenças · {attendanceCount(enrollment, 'FALTA')} faltas · {lessonsDone(group)} de {group.lessons.length} aulas realizadas</p>
        <ol className="grid grid-cols-5 gap-2 sm:grid-cols-10">{group.lessons.map((lesson, index) => { const mark = enrollment.attendance[lesson.id]?.state; return <li key={lesson.id} title={`Aula ${index + 1} · ${localDate(lesson.date)}${mark ? ` · ${mark}` : ''}`} className={`flex aspect-square items-center justify-center rounded-lg text-xs font-black ${mark === 'PRESENTE' ? 'bg-gaucho-green text-white' : mark === 'FALTA' ? 'bg-red-100 text-red-800' : mark === 'JUSTIFICADA' ? 'bg-amber-100 text-amber-900' : 'bg-gaucho-paper text-gaucho-ink/50'}`}>{index + 1}</li>; })}</ol>
        <p className="text-xs text-gaucho-ink/60">Verde: presente · vermelho: falta · amarelo: justificada. Só a equipe registra presença, em Frequência.</p></> : <p>Sem turma.</p>}</Panel>
      <Panel title="Termo de compromisso">{acceptance ? <p className="text-sm"><b className="text-gaucho-green">Assinado</b> · versão {acceptance.version} · {localDate(acceptance.signedAt)} por {acceptance.signer}</p> : <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Pendente. Sem o termo assinado nenhum ingresso pode ser entregue.</p>}
        {enrollment.terms.length > 1 && <p className="text-xs text-gaucho-ink/60">{enrollment.terms.length} aceites registrados no histórico.</p>}</Panel>
      <Commitment data={data} enrollment={enrollment} ticketsCount={tickets.length} paid={tickets.filter(item => item.finance === 'PAGO').length} />
      <Panel title="Pagamentos">{order ? <p className="text-sm">Inscrição · pedido CG-{String(order.id).padStart(4, '0')} · {brl(order.total)} · <b>{orderStatus(order)}</b>{order.method ? ` · ${order.method === 'PIX' ? 'Pix' : 'Cartão'}` : ''}</p> : <p className="text-sm">Nenhum pagamento vinculado.</p>}
        <p className="text-xs text-gaucho-ink/60">Ingressos e mesas entram aqui quando os módulos de ingressos e mesas forem ativados.</p></Panel>
      <Panel title="Formatura">{enrollment.graduation ? <dl className="grid gap-2 text-sm"><div><dt className="text-xs text-gaucho-ink/60">Nome no certificado</dt><dd className="font-bold">{enrollment.graduation.certificateName}</dd></div><div><dt className="text-xs text-gaucho-ink/60">Par ou convidado</dt><dd>{enrollment.graduation.partner || '—'}</dd></div><div><dt className="text-xs text-gaucho-ink/60">Padrinhos</dt><dd>{[enrollment.graduation.sponsorOne, enrollment.graduation.sponsorTwo].filter(Boolean).join(' e ') || '—'}</dd></div></dl> : <p className="text-sm">Dados da formatura ainda não enviados.</p>}
        {enrollment.certificate && <p className="text-sm font-bold text-gaucho-green">Certificado emitido em {localDate(enrollment.certificate.issuedAt)}.</p>}</Panel>
      <SituationForm enrollment={enrollment} />
      <Notes enrollment={enrollment} />
      <AccessPanel enrollment={enrollment} />
      <Panel title="Auditoria">{history.length ? <ul className="divide-y divide-gaucho-ink/10 text-sm">{history.slice(0, 30).map(item => <li key={item.id} className="py-2"><b>{item.action}</b><p className="text-xs text-gaucho-ink/60">{localDate(item.at)} · {item.actor}{item.before || item.after ? ` · ${item.before ?? '—'} → ${item.after ?? '—'}` : ''}{item.reason ? ` · ${item.reason}` : ''}</p></li>)}</ul> : <p className="text-sm">Sem alterações registradas.</p>}</Panel>
    </div>
  </div>;
}

function PersonalData({ enrollment }: { enrollment: Enrollment }) {
  const [showCpf, setShowCpf] = useState(false);
  const person = enrollment.participant;
  const address = [[person.address, person.number].filter(Boolean).join(', '), person.complement, person.neighborhood, [person.city, person.state].filter(Boolean).join('/')].filter(Boolean).join(' · ');
  return <Panel title="Dados cadastrais"><dl className="grid gap-3 text-sm sm:grid-cols-2">
    <div><dt className="text-xs text-gaucho-ink/60">CPF</dt><dd className="flex items-center gap-2 font-mono">{showCpf ? formatCpf(person.cpf) : maskCpf(person.cpf)}<button type="button" className="text-xs font-bold text-gaucho-green" onClick={() => setShowCpf(value => !value)}>{showCpf ? 'Ocultar' : 'Mostrar'}</button></dd></div>
    <div><dt className="text-xs text-gaucho-ink/60">WhatsApp</dt><dd>{person.phone ? <a className="font-bold text-gaucho-green" href={`https://wa.me/55${digits(person.phone)}`} target="_blank" rel="noreferrer">{formatPhone(person.phone)}</a> : '—'}</dd></div>
    <div><dt className="text-xs text-gaucho-ink/60">E-mail</dt><dd className="break-all">{person.email || '—'}</dd></div>
    <div><dt className="text-xs text-gaucho-ink/60">Par</dt><dd>{person.partner || 'Sem par informado'}</dd></div>
    <div className="sm:col-span-2"><dt className="text-xs text-gaucho-ink/60">Endereço</dt><dd>{address || '—'}</dd></div>
  </dl></Panel>;
}

function Card({ qr, name }: { qr: string; name: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(qr, { width: 200, margin: 1 }).then(setSrc).catch(() => setSrc('')); }, [qr]);
  return <Panel title="Carteirinha"><div className="flex items-center gap-4">{src ? <Image src={src} alt={`QR da carteirinha de ${name}`} width={128} height={128} unoptimized className="rounded-lg border border-gaucho-ink/10" /> : <div className="size-32 animate-pulse rounded-lg bg-gaucho-ink/10" />}<div className="text-sm"><p>QR individual e permanente durante o curso, sem CPF.</p><p className="mt-2 break-all font-mono text-xs text-gaucho-ink/60">{qr}</p></div></div></Panel>;
}

function Commitment({ data, enrollment, ticketsCount, paid }: { data: LocalData; enrollment: Enrollment; ticketsCount: number; paid: number }) {
  const action = useLocalAction();
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const value = commitmentOf(group, enrollment);
  return <Panel title="Ingressos e compromisso">
    <dl className="grid grid-cols-3 gap-3 text-center text-sm"><div className="rounded-lg bg-gaucho-paper p-3"><dt className="text-xs text-gaucho-ink/60">Compromisso</dt><dd className="font-display text-2xl font-black">{value}</dd></div><div className="rounded-lg bg-gaucho-paper p-3"><dt className="text-xs text-gaucho-ink/60">Atribuídos</dt><dd className="font-display text-2xl font-black">{ticketsCount}</dd></div><div className="rounded-lg bg-gaucho-paper p-3"><dt className="text-xs text-gaucho-ink/60">Pagos</dt><dd className="font-display text-2xl font-black">{paid}</dd></div></dl>
    <p className="text-xs text-gaucho-ink/60">Padrão da turma: {group?.rules.quotaSize ?? 0}. O ajuste vale só para este aluno; o par mantém o próprio compromisso.</p>
    <form className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-end" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await adjustCommitment(enrollment.id, Number(fields.get('value')), String(fields.get('reason'))); form.reset(); }, 'Compromisso ajustado.'); }}>
      <Field name="value" label="Novo compromisso" type="number" min={0} max={200} defaultValue={value} required />
      <Field name="reason" label="Motivo interno (o aluno não vê)" required minLength={3} />
      <button className={secondary} disabled={action.busy}>Ajustar</button>
    </form>
    <Feedback {...action} />
    {enrollment.commitmentHistory?.length ? <ul className="divide-y divide-gaucho-ink/10 text-sm">{enrollment.commitmentHistory.map(item => <li key={item.at} className="py-2">{item.before} → <b>{item.after}</b><span className="block text-xs text-gaucho-ink/60">{localDate(item.at)} · {item.actor} · {item.reason}</span></li>)}</ul> : null}
  </Panel>;
}

function SituationForm({ enrollment }: { enrollment: Enrollment }) {
  const action = useLocalAction();
  return <Panel title="Situação">
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await setSituation(enrollment.id, fields.get('situation') as Situation, String(fields.get('reason'))); form.reset(); }, 'Situação atualizada.'); }}>
      <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} name="situation" defaultValue={situationOf(enrollment)}>{situations.map(item => <option key={item} value={item}>{situationLabels[item]}</option>)}</select></label>
      <Field name="reason" label="Motivo" required minLength={3} />
      <p className="text-xs text-gaucho-ink/60 sm:col-span-2">Faltas nunca mudam a situação sozinhas. Use “Em acompanhamento” para quem precisa de atenção.</p>
      <button className={`${primary} w-fit`} disabled={action.busy}>Salvar situação</button>
    </form>
    <Feedback {...action} />
  </Panel>;
}

function Notes({ enrollment }: { enrollment: Enrollment }) {
  const action = useLocalAction();
  return <Panel title="Notas privadas de acompanhamento">
    <form className="grid gap-3" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await addNote(enrollment.id, String(fields.get('note'))); form.reset(); }, 'Nota registrada.'); }}>
      <label className="grid gap-1.5 text-sm font-semibold">Nova nota (visível só para a equipe)<textarea className={inputStyle} name="note" rows={3} required minLength={2} maxLength={1000} /></label>
      <button className={`${secondary} w-fit`} disabled={action.busy}>Adicionar nota</button>
    </form>
    <Feedback {...action} />
    {enrollment.notes?.length ? <ul className="divide-y divide-gaucho-ink/10 text-sm">{enrollment.notes.map(note => <li key={note.id} className="py-2"><p className="whitespace-pre-line">{note.text}</p><p className="text-xs text-gaucho-ink/60">{localDate(note.at)} · {note.actor}</p></li>)}</ul> : <p className="text-sm text-gaucho-ink/60">Nenhuma nota ainda.</p>}
  </Panel>;
}

function AccessPanel({ enrollment }: { enrollment: Enrollment }) {
  const action = useLocalAction();
  const [code, setCode] = useState('');
  return <Panel title="Acesso à Central do Aluno">{enrollment.accountId ? <p className="text-sm"><b className="text-gaucho-green">Conta vinculada.</b> O aluno acessa a Central com o próprio login.</p> : <>
    <p className="text-sm">Esta inscrição ainda não está ligada a uma conta. Gere um convite de vínculo para enviar ao aluno.</p>
    {enrollment.status === 'ATIVA' && <button className={`${secondary} w-fit`} disabled={action.busy} onClick={() => void action.run(async () => setCode(await issueClaim(enrollment.id)))}>Gerar convite de vínculo</button>}
    {code && <p className="break-all font-mono text-sm font-bold">Convite simulado: {code}</p>}
    <Feedback {...action} />
  </>}</Panel>;
}
