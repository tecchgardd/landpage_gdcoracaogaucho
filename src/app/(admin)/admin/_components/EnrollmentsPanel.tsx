'use client';

import { appHref, absoluteUrl } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { orderMessageEmail } from '@/app/_shared/services/local/course';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { faCircleCheck, faCreditCard, faFileCsv, faGift, faLink, faLock, faLockOpen, faMoneyBill, faPlus, faReceipt, faUserPlus, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { deadlineLabel, groupAvailability, orderStatus, signupExpired, signupLesson } from '@/app/_shared/services/local/catalog';
import { enrollByStaff, type StaffEnrollmentPayment } from '@/app/_shared/services/local/commerce';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import { enrollmentWelcome } from '@/app/_shared/services/local/welcome';
import { staffPaymentLabels, type Enrollment, type LocalData, type LocalOrder, type OrderStatus, type Participant, type StaffPayment } from '@/app/_shared/services/local/types';
import { accountMatches, personMatches, studentMatches } from '@/app/_shared/services/local/search';
import { AdminDialog } from './AdminDialog';
import { PaymentLinkButton } from './PaymentLinkButton';
import { BulkImportDialog } from './BulkImportDialog';
import { card, chip, docHref, Empty, firstName, formatPhone, maskCpf, orderCode, PrintLink, ReleaseDialog, Search, SendButtons, siteUrl, small, tones } from './CourseKit';
import { paymentLabel, StudentDialog } from './StudentsPanel';
import { ClientDialog } from './ClientsPanel';

const labels: Record<OrderStatus, string> = { PAGO: 'Confirmada', PENDENTE: 'Aguardando pagamento', EXPIRADO: 'Expirada', FALHOU: 'Pagamento falhou', CANCELADO: 'Cancelada', ESTORNADO: 'Estornada' };
const statusTone: Record<OrderStatus, keyof typeof tones> = { PAGO: 'ok', PENDENTE: 'warn', EXPIRADO: 'off', FALHOU: 'bad', CANCELADO: 'off', ESTORNADO: 'bad' };
const payIcons: Record<StaffPayment, IconDefinition> = { PIX: faPix, DEBITO: faCreditCard, CREDITO: faCreditCard, DINHEIRO: faMoneyBill, CORTESIA: faGift };
type Row = { key: string; order: LocalOrder; person: Participant; enrollment?: Enrollment; group?: LocalData['groups'][number] };

// Uma linha por pessoa inscrita: inscrições do site e da equipe, confirmadas ou aguardando pagamento.
function rowsOf(data: LocalData): Row[] {
  return data.orders.filter(order => order.participants?.length && order.items[0]?.itemType === 'DANCE')
    .flatMap(order => order.participants!.map((person, index) => ({ key: `${order.id}-${index}`, order, person, enrollment: data.enrollments.find(item => item.orderId === order.id && item.participant.cpf === person.cpf), group: data.groups.find(item => item.id === order.items[0].eventId) })))
    .sort((a, b) => Date.parse(b.order.createdAt) - Date.parse(a.order.createdAt));
}

export function paymentMessage(data: LocalData, order: LocalOrder) {
  const person = order.participants?.[0];
  const company = mergeCompany(data.company);
  const hasAccount = !order.accountId.startsWith('equipe:');
  // Link do Asaas gerado: fatura pública (Pix ou cartão), sem precisar entrar na conta.
  const invoice = order.gateway?.provider === 'ASAAS' ? order.gateway.invoiceUrl : '';
  const how = invoice ? `Pague por Pix ou cartão neste link: ${invoice}` : hasAccount ? `Pague pelo link (entre com seu usuário): ${absoluteUrl(`/checkout/local/${order.id}`, siteUrl())}` : `Pague por Pix${company.pixKey ? ` (chave ${company.pixKey})` : ''} ou com a equipe na aula e envie o comprovante por aqui.`;
  return renderMessage(data, 'cobranca-inscricao', { nome: firstName(person?.name ?? ''), turma: order.items[0]?.name ?? 'turma', pedido: orderCode(order.id), valor: brl(order.total), como_pagar: how, validade: localDate(order.expiresAt) });
}

export function EnrollmentsPanel({ data }: { data: LocalData }) {
  const [query, setQuery] = useState('');
  const [groupId, setGroupId] = useState(0);
  const [filter, setFilter] = useState<'todas' | 'PAGO' | 'PENDENTE'>('todas');
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState('');
  const [linkError, setLinkError] = useState('');
  const [done, setDone] = useState<{ orderId: number; enrollmentId: string | null } | null>(null);
  const all = rowsOf(data);
  const term = query.trim();
  const rows = all.filter(row => (!groupId || row.group?.id === groupId) && (filter === 'todas' || orderStatus(row.order) === filter)
    && personMatches(query, { ...row.person, code: row.enrollment?.qr ?? orderCode(row.order.id) }));
  const pending = all.filter(row => orderStatus(row.order) === 'PENDENTE').length;
  const doneOrder = done ? data.orders.find(item => item.id === done.orderId) : undefined;
  const doneEnrollment = done?.enrollmentId ? data.enrollments.find(item => item.id === done.enrollmentId) : undefined;
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <div role="tablist" aria-label="Situação" className="grid grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full">
        {([['todas', 'Todas', all.length], ['PAGO', 'Confirmadas', all.length - pending], ['PENDENTE', 'A pagar', pending]] as const).map(([key, label, count]) => <button key={key} role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`rounded-md px-3 py-2 ${filter === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label} <span className="tabular-nums opacity-60">{count}</span></button>)}
      </div>
      <Search value={query} onChange={setQuery} label="Buscar inscrição" placeholder="Nome, CPF, telefone, e-mail ou código" />
      <label className="min-w-0 basis-48 max-sm:flex-1"><span className="sr-only">Turma</span><select className={inputStyle} value={groupId} onChange={event => setGroupId(Number(event.target.value))}><option value={0}>Todas as turmas</option>{data.groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}</option>)}</select></label>
      <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setDone(null); setNotice(''); setImporting(true); }}><FontAwesomeIcon icon={faFileCsv} className="mr-2" aria-hidden="true" />Importar CSV</button>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setDone(null); setNotice(''); setCreating(true); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Nova inscrição</button>
    </section>
    {notice && <Feedback message={notice} />}
    {linkError && <Feedback error={linkError} />}
    {importing && <BulkImportDialog data={data} kind="inscricoes" onClose={() => setImporting(false)} onDone={message => { setImporting(false); setNotice(message); }} />}

    {doneOrder && <section role="status" className={`${card} grid gap-3 border-gaucho-green/30 p-4 sm:p-5`}>
      <p className="flex items-start gap-2 font-bold text-gaucho-green"><FontAwesomeIcon icon={faCircleCheck} className="mt-1" aria-hidden="true" />{doneEnrollment ? `${doneEnrollment.participant.name} inscrito em ${doneOrder.items[0]?.name}. Pagamento registrado.` : `Inscrição de ${doneOrder.participants?.[0]?.name} reservada. Envie o link de pagamento; a matrícula é confirmada na baixa em Financeiro.`}</p>
      <div className="flex flex-wrap items-center gap-2">
        {doneEnrollment ? <><PrintLink href={docHref('ficha', { id: doneEnrollment.id })} label="Ficha de inscrição" /><SendButtons phone={doneEnrollment.participant.phone} email={doneEnrollment.participant.email} {...enrollmentWelcome(data, doneEnrollment)} target={{ enrollmentId: doneEnrollment.id }} /><PrintLink href={docHref('recibo', { id: doneOrder.id })} label="Recibo" /></>
          : <><PaymentLinkButton order={doneOrder} onError={setLinkError} /><SendButtons phone={doneOrder.participants?.[0]?.phone} email={orderMessageEmail(data, doneOrder)} {...paymentMessage(data, doneOrder)} target={{ orderId: doneOrder.id }} /></>}
      </div>
    </section>}

    {rows.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Inscrições" className="cg-mobile-table w-full min-w-[60rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Aluno</th><th className="px-3">Turma</th><th className="px-3">Data</th><th className="px-3">Pagamento</th><th className="px-3">Situação</th><th className="px-3 text-right">Valor</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(({ key, order, person, enrollment, group }) => { const status = orderStatus(order); return <tr key={key} className="align-middle">
        <td data-label="Aluno" className="py-3 pl-5">{enrollment ? <Link href={appHref(`/admin/alunos/${enrollment.id}`)} className="font-bold text-[var(--accent)] hover:underline">{person.name}</Link> : <b>{person.name}</b>}
          <span className="block text-xs text-[var(--muted)]">CPF {maskCpf(person.cpf)}{person.partner ? ` · par: ${person.partner}` : ''}</span>{enrollment?.lateSignup && <span className={`${chip} ${tones.warn} mt-1`}>Fora do prazo</span>}</td>
        <td data-label="Turma" className="px-3">{group?.title ?? '—'}<span className="block text-xs text-[var(--muted)]">{group?.city}</span></td>
        <td data-label="Data" className="px-3 text-xs">{localDate(order.createdAt)}<span className="block text-[var(--muted)]">{order.createdBy ? `Equipe · ${order.createdBy}` : order.accountId.startsWith('equipe:') ? 'Equipe' : 'Site'}</span></td>
        <td data-label="Pagamento" className="px-3 text-xs font-semibold">{status === 'PENDENTE' ? 'Link de pagamento' : paymentLabel(order)}</td>
        <td data-label="Situação" className="px-3"><span className={`${chip} ${tones[statusTone[status]]}`}>{labels[status]}</span></td>
        <td data-label="Valor" className="px-3 text-right font-bold tabular-nums">{brl(order.total / order.participants!.length)}</td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap justify-end gap-2">
          {enrollment && status === 'PAGO' && <><PrintLink compact href={docHref('ficha', { id: enrollment.id })} label="Ficha" /><SendButtons compact phone={person.phone} email={person.email} {...enrollmentWelcome(data, enrollment)} target={{ enrollmentId: enrollment.id }} /></>}
          {status === 'PENDENTE' && <><PaymentLinkButton order={order} onError={setLinkError} /><SendButtons compact phone={person.phone} email={orderMessageEmail(data, order)} {...paymentMessage(data, order)} target={{ orderId: order.id }} /><Link href={appHref(`/admin/financeiro?pedido=${order.id}`)} className={small}><FontAwesomeIcon icon={faReceipt} aria-hidden="true" /><span className="max-sm:sr-only">Dar baixa</span></Link></>}
        </div></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>{term || groupId || filter !== 'todas' ? 'Nenhuma inscrição com esses filtros.' : 'Nenhuma inscrição ainda. Use “Nova inscrição” ou divulgue o link da turma.'}</Empty>}
    {creating && <EnrollmentDialog data={data} onClose={() => setCreating(false)} onDone={value => { setCreating(false); setDone(value); }} />}
  </div>;
}

function EnrollmentDialog({ data, onClose, onDone }: { data: LocalData; onClose: () => void; onDone: (value: { orderId: number; enrollmentId: string | null }) => void }) {
  const action = useLocalAction();
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const [groupId, setGroupId] = useState(0);
  const [studentId, setStudentId] = useState('');
  const [query, setQuery] = useState('');
  const [payment, setPayment] = useState<StaffEnrollmentPayment | ''>('');
  const [release, setRelease] = useState<{ groupId: number; token: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [newStudent, setNewStudent] = useState<string | false>(false);
  const [newClient, setNewClient] = useState(false);
  const [note, setNote] = useState('');
  const group = groups.find(item => item.id === groupId);
  const student = data.students?.find(item => item.id === studentId);
  const late = group ? signupExpired(group) : false;
  const token = late && release?.groupId === group?.id ? release?.token : undefined;
  const enrolledHere = (id: string) => data.enrollments.some(item => item.studentId === id && item.groupId === groupId && item.status === 'ATIVA');
  // Busca alunos e também clientes que ainda não são alunos (o cadastro da pessoa começa em Clientes).
  const students = data.students ?? [];
  const found = [
    ...students.filter(item => studentMatches(query, item)).map(item => ({ key: item.id, name: item.name, cpf: item.cpf, phone: item.phone, email: item.email, city: item.city, student: item.id, client: '' })),
    ...data.accounts.filter(item => !students.some(other => other.clientId === item.id || (item.profile.cpf && other.cpf === item.profile.cpf)) && accountMatches(query, item)).map(item => ({ key: item.id, name: item.profile.name || 'Sem nome', cpf: item.profile.cpf, phone: item.profile.phone, email: item.profile.email, city: item.profile.city, student: '', client: item.id }))
  ].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const [limit, setLimit] = useState(8);
  const [active, setActive] = useState(0);
  const options = found.slice(0, limit);
  const pick = (item: typeof found[number]) => item.student ? setStudentId(item.student) : setNewStudent(item.client);
  // Teclado na lista: ↑ ↓ escolhem, Enter seleciona.
  const keys = (event: React.KeyboardEvent) => {
    if (!options.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setActive(current => (current + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length); }
    if (event.key === 'Enter') { event.preventDefault(); pick(options[Math.min(active, options.length - 1)]); }
  };
  const total = !group || payment === 'CORTESIA' ? 0 : group.price;
  const formId = 'nova-inscricao';
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!group || !student || !payment) return;
    void action.run(() => enrollByStaff(group.id, student.id, payment, token)).then(result => { if (result) onDone(result); });
  };
  return <><AdminDialog wide title="Nova inscrição" subtitle="Escolha a turma e o aluno, e registre como a inscrição será paga." busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !group || !student || !payment || (late && !token) || (student && enrolledHere(student.id))}><FontAwesomeIcon icon={payment === 'LINK' ? faLink : faUserPlus} className="mr-2" aria-hidden="true" />{payment === 'LINK' ? 'Reservar e gerar link' : 'Inscrever e confirmar pagamento'}</button></>}>
    <form id={formId} onSubmit={submit} className="grid gap-5">
      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">1. Turma</legend>
        <select className={inputStyle} value={groupId || ''} required onChange={event => { setGroupId(Number(event.target.value)); setRelease(null); }} aria-label="Turma">
          <option value="" disabled>Selecione a turma</option>
          {groups.map(item => { const free = groupAvailability(data, item); return <option key={item.id} value={item.id} disabled={free < 1}>{item.title} · {item.city} · {brl(item.price)}{free < 1 ? ' · lotada' : ` · ${free} vagas`}{signupExpired(item) ? ' · inscrições encerradas' : ''}</option>; })}
        </select>
        {group && late && (token
          ? <p role="status" className="flex items-start gap-2 rounded-xl border border-gaucho-green/20 bg-green-50 px-4 py-3 text-sm font-semibold text-gaucho-green"><FontAwesomeIcon icon={faLockOpen} className="mt-0.5" aria-hidden="true" />Inscrição fora do prazo liberada para um aluno, por 15 minutos.</p>
          : <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900"><p className="flex min-w-0 flex-1 items-start gap-2"><FontAwesomeIcon icon={faLock} className="mt-0.5" aria-hidden="true" /><span><b className="block">Turma em andamento · inscrições encerradas</b>O prazo foi até a {signupLesson(group)}ª aula, em {deadlineLabel(group)}.</span></p><button type="button" className={secondary} onClick={() => setAsking(true)}><FontAwesomeIcon icon={faLockOpen} className="mr-2" aria-hidden="true" />Liberar inscrição</button></div>)}
      </fieldset>

      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">2. Aluno</legend>
        {student ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gaucho-green/30 bg-green-50/60 px-4 py-3 text-sm">
          <span><b className="block">{student.name}</b><span className="text-[var(--muted)]">CPF {maskCpf(student.cpf)} · {student.phone ? student.phone.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3') : 'sem WhatsApp'}{student.partner ? ` · par: ${student.partner}` : ''}</span></span>
          <button type="button" className={small} onClick={() => setStudentId('')}>Trocar aluno</button>
          {enrolledHere(student.id) && <p className="w-full font-bold text-red-700">Este aluno já está inscrito nesta turma.</p>}
        </div> : <>
          <div className="flex flex-wrap gap-3" onKeyDown={keys}><Search value={query} onChange={value => { setQuery(value); setActive(0); setLimit(8); }} label="Buscar aluno ou cliente" placeholder="Nome, CPF, telefone ou e-mail" /><button type="button" className={secondary} onClick={() => setNewClient(true)}><FontAwesomeIcon icon={faUserPlus} className="mr-2" aria-hidden="true" />Novo aluno</button></div>
          {query.trim() && <p role="status" className="text-xs text-[var(--muted)]">{found.length === 1 ? '1 cadastro encontrado' : `${found.length} cadastros encontrados`}{found.length > options.length ? ` · mostrando ${options.length}` : ''}{options.length ? '. Use ↑ ↓ e Enter para escolher.' : ''}</p>}
          {options.length ? <ul role="listbox" aria-label="Alunos e clientes" className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)]">{options.map((item, index) => <li key={item.key}><button type="button" role="option" aria-selected={index === active} onMouseEnter={() => setActive(index)} onClick={() => pick(item)} className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-[var(--soft)] ${index === active ? 'bg-[var(--soft)]' : ''}`}><span className="min-w-0"><b>{item.name}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(item.cpf)} · {item.phone ? formatPhone(item.phone) : 'sem WhatsApp'}{item.email && !item.email.endsWith('.invalid') ? ` · ${item.email}` : ''}{item.city ? ` · ${item.city}` : ''}</span></span>{item.client ? <span className={`${chip} ${tones.warn}`}>Cliente · cadastrar como aluno</span> : groupId > 0 && enrolledHere(item.student) && <span className={`${chip} ${tones.off}`}>Já inscrito</span>}</button></li>)}</ul>
            : <Empty>{students.length || data.accounts.length ? 'Nenhum aluno ou cliente com esse nome, CPF, telefone ou e-mail.' : 'Nenhum aluno cadastrado ainda.'} Use “Novo aluno” ou “Novo cliente”.</Empty>}
          {found.length > options.length && <button type="button" className={`${small} w-fit`} onClick={() => setLimit(current => current + 8)}>Mostrar mais {Math.min(8, found.length - options.length)}</button>}
        </>}
      </fieldset>

      <fieldset className="grid gap-3"><legend className="mb-2 font-display text-lg font-black">3. Pagamento</legend>
        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === 'LINK' ? 'border-gaucho-green bg-gaucho-green/10' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>
          <input type="radio" name="pagamento" className="sr-only" checked={payment === 'LINK'} onChange={() => setPayment('LINK')} required /><FontAwesomeIcon icon={faLink} className="mt-1 text-[var(--accent)]" aria-hidden="true" />
          <span><b className="block">Link de pagamento</b><span className="text-[var(--muted)]">A vaga fica reservada por 7 dias. O aluno paga depois e a inscrição é confirmada na baixa, em Financeiro.</span></span>
        </label>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Ou pagamento avulso, recebido agora</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{(Object.keys(staffPaymentLabels) as StaffPayment[]).map(key => <label key={key} className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>
          <input type="radio" name="pagamento" value={key} checked={payment === key} onChange={() => setPayment(key)} className="sr-only" /><FontAwesomeIcon icon={payIcons[key]} className="text-lg" aria-hidden="true" />{staffPaymentLabels[key]}
        </label>)}</div>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[var(--soft)] px-4 py-3"><span className="text-sm text-[var(--muted)]">{group ? <>Inscrição em <b className="text-[var(--ink)]">{group.title}</b>{payment ? ` · ${payment === 'LINK' ? 'link de pagamento' : staffPaymentLabels[payment]}` : ''}</> : 'Selecione a turma para ver o valor.'}</span><b className="font-display text-2xl tabular-nums">{brl(total)}</b></div>
      </fieldset>
      <Feedback error={action.error} message={note} />
    </form>
  </AdminDialog>
  {asking && group && <ReleaseDialog group={group} onClose={() => setAsking(false)} onReleased={value => { setRelease({ groupId: group.id, token: value }); setAsking(false); }} />}
  {/* Formulário central do cliente com o perfil de aluno marcado; CPF já cadastrado: usa a pessoa existente. */}
  {newClient && <ClientDialog data={data} context="inscricao" onClose={() => setNewClient(false)}
    onExisting={id => { setNewClient(false); const student = (data.students ?? []).find(item => item.clientId === id); if (student) setStudentId(student.id); else setNewStudent(id); }}
    onSaved={(message, id, result) => { setNewClient(false); setNote(message); if (result?.studentId) setStudentId(result.studentId); else setNewStudent(id); }} />}
  {newStudent !== false && <StudentDialog data={data} clientId={newStudent || undefined} onClose={() => setNewStudent(false)} onSaved={(message, id) => { setNewStudent(false); setStudentId(id); setNote(message); }} />}
  </>;
}
