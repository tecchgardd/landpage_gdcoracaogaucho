'use client';

import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faFileCsv, faIdCard, faPen, faPlus, faUserPlus, faUsers } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addNote, adjustCommitment, commitmentOf, lessonsDone, setSituation, situationLabels, situationOf } from '@/app/_shared/services/local/adminPeople';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { saveStudent } from '@/app/_shared/services/local/course';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { clientHasAccess } from '@/app/_shared/services/local/clients';
import { attendanceCount, currentAcceptance, issueClaim } from '@/app/_shared/services/local/workflow';
import { situations, staffPaymentLabels, type Enrollment, type LocalData, type LocalOrder, type Situation, type Student } from '@/app/_shared/services/local/types';
import { formatCpf, onlyDigits } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { BulkImportDialog } from './BulkImportDialog';
import { AccessChip, accessLabel, ClientDialog } from './ClientsPanel';
import { card, chip, docHref, Empty, formatPhone, maskCpf, plain, PrintLink, Search, SendButtons, small, tones } from './CourseKit';

const tone: Record<Situation, string> = { INSCRITO: 'bg-gaucho-cream text-gaucho-leather ring-1 ring-gaucho-leather/25', ATIVO: 'bg-gaucho-green text-white', ACOMPANHAMENTO: 'bg-gaucho-red/10 text-gaucho-red ring-1 ring-gaucho-red/25', DESISTENTE: 'bg-gaucho-ink/10 text-gaucho-ink/70', TRANSFERIDO: 'bg-gaucho-leather/15 text-gaucho-leather', FORMADO: 'bg-gaucho-gold text-gaucho-ink' };
const digits = (value: string) => value.replace(/\D/g, '');

export function Badge({ situation }: { situation: Situation }) { return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[situation]}`}>{situationLabels[situation]}</span>; }

export function StudentsPanel({ data }: { data: LocalData }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [importing, setImporting] = useState(false);
  const term = plain(query);
  const students = (data.students ?? []).filter(item => !term || plain(`${item.name} ${item.email}`).includes(term) || (onlyDigits(query).length >= 3 && item.cpf.includes(onlyDigits(query))))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const enrollmentsOf = (student: Student) => data.enrollments.filter(item => item.studentId === student.id);
  const accountOf = (student: Student) => student.accountId ? data.accounts.find(item => item.id === student.accountId) : undefined;
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Nome, CPF ou e-mail" />
      <span className="text-sm text-[var(--muted)]"><FontAwesomeIcon icon={faUsers} className="mr-1.5" aria-hidden="true" />{(data.students ?? []).length} aluno(s)</span>
      <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setImporting(true); }}><FontAwesomeIcon icon={faFileCsv} className="mr-2" aria-hidden="true" />Importar CSV</button>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setEditing(''); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar aluno</button>
    </section>
    {notice && <Feedback message={notice} />}
    {importing && <BulkImportDialog data={data} kind="alunos" onClose={() => setImporting(false)} onDone={message => { setImporting(false); setNotice(message); }} />}
    {students.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Alunos" className="cg-mobile-table w-full min-w-[56rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-3">Contato</th><th className="px-3">Turmas</th><th className="px-3">Par e padrinhos</th><th className="px-3">Plataforma</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{students.map(student => { const enrollments = enrollmentsOf(student); const account = accountOf(student); const latest = enrollments.at(-1); return <tr key={student.id} className="align-middle">
        <td data-label="Aluno" className="py-3 pl-5"><b className="block leading-tight">{student.name}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(student.cpf)}{student.birthDate ? ` · nasc. ${student.birthDate.split('-').reverse().join('/')}` : ''}</span></td>
        <td data-label="Contato" className="px-3 text-xs">{student.phone ? formatPhone(student.phone) : '—'}<span className="block max-w-[13rem] truncate text-[var(--muted)]" title={student.email}>{student.email || 'Sem e-mail'}</span></td>
        <td data-label="Turmas" className="px-3 text-xs">{enrollments.length ? enrollments.map(item => <span key={item.id} className="block">{data.groups.find(group => group.id === item.groupId)?.title ?? 'Turma removida'}{item.status === 'CANCELADA' ? ' · cancelada' : ''}</span>) : <span className="text-[var(--muted)]">Sem inscrição</span>}</td>
        <td data-label="Par e padrinhos" className="px-3 text-xs">{student.partner || <span className="text-[var(--muted)]">Sem par</span>}<span className="block text-[var(--muted)]">{[student.sponsorOne, student.sponsorTwo].filter(Boolean).join(' e ') || 'Sem padrinhos'}</span></td>
        <td data-label="Plataforma" className="px-3">{account ? <AccessChip account={account} /> : <span className={`${chip} ${tones.off}`}>Não liberada</span>}{!student.clientId && <span className="mt-1 block text-xs font-bold text-amber-700">Sem cliente vinculado</span>}</td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap justify-end gap-2 sm:flex-nowrap">
          <button type="button" className={small} onClick={() => { setNotice(''); setEditing(student.id); }}><FontAwesomeIcon icon={faPen} aria-hidden="true" /><span className="max-sm:sr-only">Editar</span></button>
          {latest && <Link href={`/admin/alunos/${latest.id}`} className={small}><FontAwesomeIcon icon={faIdCard} aria-hidden="true" /><span className="max-sm:sr-only">Ficha</span></Link>}
          <SendButtons compact phone={student.phone} email={student.email} {...renderMessage(data, 'saudacao', { nome: student.name.split(' ')[0] })} target={latest ? { enrollmentId: latest.id } : { clientId: student.clientId }} />
        </div></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>{term ? 'Nenhum aluno encontrado nessa busca.' : 'Nenhum aluno cadastrado ainda. Cadastre aqui ou inscreva pelo site: a inscrição cria o cadastro do aluno.'}</Empty>}
    {editing !== null && <StudentDialog data={data} student={(data.students ?? []).find(item => item.id === editing)} onClose={() => setEditing(null)} onSaved={message => { setEditing(null); setNotice(message); }} />}
  </div>;
}

// Modal do aluno: o aluno é um cliente (dados pessoais e acesso vêm de Clientes) + par e padrinhos. O checkbox libera a
// plataforma de cursos (Área do Aluno) com o usuário e a senha do cliente.
export function StudentDialog({ data, student, clientId: preset, onClose, onSaved }: { data: LocalData; student?: Student; clientId?: string; onClose: () => void; onSaved: (message: string, id: string) => void }) {
  const action = useLocalAction();
  const linked = student ? data.accounts.find(item => item.id === student.clientId) ?? data.accounts.find(item => item.profile.cpf === student.cpf && !(data.students ?? []).some(other => other.clientId === item.id && other.id !== student.id)) : undefined;
  const [clientId, setClientId] = useState(linked?.id ?? preset ?? '');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState<'novo' | 'editar' | null>(null);
  const [form, setForm] = useState({ partner: student?.partner ?? '', sponsorOne: student?.sponsorOne ?? '', sponsorTwo: student?.sponsorTwo ?? '' });
  const [platform, setPlatform] = useState(Boolean(student?.accountId));
  const client = data.accounts.find(item => item.id === clientId);
  const hasAccess = clientHasAccess(client);
  const taken = new Set((data.students ?? []).filter(item => item.id !== student?.id && item.clientId).map(item => item.clientId));
  const term = plain(query);
  const options = term.length >= 2 || onlyDigits(query).length >= 3 ? data.accounts.filter(item => !taken.has(item.id) && (plain(`${item.profile.name} ${item.profile.email} ${item.username ?? ''}`).includes(term) || (onlyDigits(query).length >= 3 && item.profile.cpf.includes(onlyDigits(query))))).slice(0, 8) : [];
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm(current => ({ ...current, [key]: event.target.value }));
  const choose = (id: string) => { setClientId(id); setQuery(''); setPlatform(current => current && clientHasAccess(data.accounts.find(item => item.id === id))); };
  const profile = client?.profile;
  const formId = 'cadastro-aluno';
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void action.run(() => saveStudent({ ...form, id: student?.id, clientId }, platform && hasAccess)).then(result => {
      if (!result || !client) return;
      const access = result.access === 'LIBERADO' ? ` Plataforma de cursos liberada: entra com o usuário ${accessLabel(client) || 'do cliente'} e a senha dele.` : '';
      onSaved(`${client.profile.name} ${student ? 'atualizado' : 'cadastrado como aluno'}.${access}`, result.id);
    });
  };
  return <AdminDialog wide title={student ? 'Editar aluno' : 'Cadastrar aluno'} subtitle={student ? student.name : 'Escolha o cliente e informe par e padrinhos. A inscrição na turma é feita em Inscrições.'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !client}><FontAwesomeIcon icon={faUserPlus} className="mr-2" aria-hidden="true" />{student ? 'Salvar alterações' : 'Cadastrar aluno'}</button></>}>
    <form id={formId} onSubmit={submit} className="grid gap-5">
      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">Cliente</legend>
        {client && profile ? <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-4">
          <div className="min-w-0 text-sm"><b className="block text-base">{profile.name}</b><span className="block text-[var(--muted)]">CPF {maskCpf(profile.cpf)}{profile.birthDate ? ` · nasc. ${profile.birthDate.split('-').reverse().join('/')}` : ''} · {profile.phone ? formatPhone(profile.phone) : 'sem WhatsApp'}</span><span className="block text-[var(--muted)]">{[profile.address && `${profile.address}${profile.number ? `, ${profile.number}` : ''}`, profile.city && `${profile.city}/${profile.state}`].filter(Boolean).join(' · ') || 'Sem endereço'}</span><span className="mt-2 block"><AccessChip account={client} /></span></div>
          <div className="flex flex-wrap gap-2"><button type="button" className={small} onClick={() => setCreating('editar')}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar dados do cliente</button>{!student && <button type="button" className={small} onClick={() => setClientId('')}>Trocar cliente</button>}</div>
        </div> : <div className="grid gap-2">
          {student && <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">Este aluno ainda não está ligado a um cliente. Escolha o cliente dele ou cadastre um com os dados do aluno.</p>}
          <div className="flex flex-wrap gap-3"><Search value={query} onChange={setQuery} label="Buscar cliente" placeholder="Nome, CPF, e-mail ou usuário do cliente" /><button type="button" className={`${secondary} whitespace-nowrap`} onClick={() => setCreating('novo')}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar novo cliente</button></div>
          {options.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{options.map(item => <li key={item.id}><button type="button" className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-[var(--soft)]" onClick={() => choose(item.id)}><span><b>{item.profile.name || 'Sem nome'}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(item.profile.cpf)} · {item.profile.phone ? formatPhone(item.profile.phone) : 'sem WhatsApp'}</span></span><AccessChip account={item} /></button></li>)}</ul>
            : query && <p className="text-sm text-[var(--muted)]">{term.length < 2 && onlyDigits(query).length < 3 ? 'Digite ao menos 2 letras ou 3 números.' : 'Nenhum cliente disponível com essa busca. Quem já é aluno não aparece.'}</p>}
        </div>}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-3"><legend className="mb-2 font-display text-lg font-black">Par e padrinhos <span className="text-sm font-normal text-[var(--muted)]">(opcional)</span></legend>
        <Field label="Nome do par" autoComplete="off" maxLength={100} value={form.partner} onChange={set('partner')} />
        <Field label="Padrinho ou madrinha 1" autoComplete="off" maxLength={100} value={form.sponsorOne} onChange={set('sponsorOne')} />
        <Field label="Padrinho ou madrinha 2" autoComplete="off" maxLength={100} value={form.sponsorTwo} onChange={set('sponsorTwo')} />
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-4"><legend className="px-1 font-display text-lg font-black">Plataforma de cursos</legend>
        <label className={`flex items-center gap-3 text-sm font-semibold ${client && !hasAccess ? 'opacity-60' : ''}`}><input type="checkbox" className="size-5 accent-[#005b25]" disabled={!client || !hasAccess} checked={platform && hasAccess} onChange={event => setPlatform(event.target.checked)} />Liberar acesso à plataforma (Área do Aluno: turmas, ingressos da cota, termos e certificados)</label>
        <p className="text-xs text-[var(--muted)]">{!client ? 'Escolha o cliente primeiro.' : hasAccess ? `Usa o mesmo usuário e senha do cliente${accessLabel(client) ? ` (${accessLabel(client)})` : ''}. Ele continua podendo comprar ingressos e outros cursos na loja.` : 'Este cliente ainda não tem usuário e senha. Crie o acesso em "Editar dados do cliente" e depois marque esta opção.'}</p>
      </fieldset>
      <Feedback error={action.error} message={action.message} />
    </form>
    {creating && <ClientDialog data={data} client={creating === 'editar' ? client : undefined} initial={creating === 'novo' && student ? { name: student.name, cpf: student.cpf, birthDate: student.birthDate, phone: student.phone, email: student.email, cep: student.cep, address: student.address, number: student.number, complement: student.complement, neighborhood: student.neighborhood, city: student.city, state: student.state } : creating === 'novo' && onlyDigits(query).length === 11 ? { cpf: onlyDigits(query) } : creating === 'novo' && query ? { name: query } : undefined}
      onClose={() => setCreating(null)} onSaved={(_message, id) => { setCreating(null); choose(id); }} />}
  </AdminDialog>;
}

export const paymentLabel = (order?: LocalOrder) => !order ? '—' : order.payment ? staffPaymentLabels[order.payment] : order.total === 0 ? 'Gratuita' : order.method === 'PIX' ? 'Pix (site)' : order.method === 'CARTAO' ? 'Cartão (site)' : 'A definir';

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
      <Panel title="Pagamentos">{order ? <p className="text-sm">Inscrição · pedido CG-{String(order.id).padStart(4, '0')} · {brl(order.total)} · <b>{orderStatus(order)}</b> · {paymentLabel(order)}</p> : <p className="text-sm">Nenhum pagamento vinculado.</p>}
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
