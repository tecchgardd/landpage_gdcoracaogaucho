'use client';

import { appHref, absoluteUrl } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { orderMessageEmail } from '@/app/_shared/services/local/course';
import { Fragment, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPix } from '@fortawesome/free-brands-svg-icons';
import { faCircleCheck, faCreditCard, faPenToSquare, faUserXmark, faUser, faTicket, faFileCsv, faGift, faLink, faLock, faLockOpen, faMoneyBill, faPlus, faReceipt, faUserPlus, faAddressCard, type IconDefinition , faPrint } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { deadlineLabel, groupAvailability, orderStatus, signupExpired, signupLesson } from '@/app/_shared/services/local/catalog';
import { courtesyReasonLabels, editEnrollment, enrollByStaff, type CourtesyInput, type StaffEnrollmentPayment } from '@/app/_shared/services/local/commerce';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import { enrollmentWelcome } from '@/app/_shared/services/local/welcome';
import { staffPaymentLabels, staffPayments, type Enrollment, type LocalData, type LocalOrder, type OrderStatus, type Participant, type StaffPayment } from '@/app/_shared/services/local/types';
import { accountMatches, personMatches, studentMatches } from '@/app/_shared/services/local/search';
import { AdminDialog } from './AdminDialog';
import { PaymentLinkButton } from './PaymentLinkButton';
import { BulkImportDialog } from './BulkImportDialog';
import { SendMessageLink } from './messages/SendMessageLink';
import { card, chip, docHref, Empty, firstName, formatPhone, maskCpf, orderCode, PrintLink, ReleaseDialog, Search, SendButtons, siteUrl, small, tones } from './CourseKit';
import { paymentLabel, StudentDialog } from './StudentsPanel';
import { ClientDialog } from './ClientsPanel';
import { DealCell, DealDialog, SettlementChip } from './TicketDealView';
import { AccessInviteButton } from './AccessInviteButton';
import { CancelEnrollmentDialog } from './CancelEnrollmentDialog';
import { WaitlistPanel } from './WaitlistPanel';
import { waitlistOf, waitState } from '@/app/_shared/services/local/waitlist';
import { clientHasAccess } from '@/app/_shared/services/local/clients';
import { CourtesyChip, CourtesyDialog } from './CourtesyDialog';
import { RowMenu, rowMenuButton } from './RowMenu';
import { dealSummary } from '@/app/_shared/services/local/courseRules';
import { FilterBar, FilterSelect, sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

type RowStatus = OrderStatus | 'INSCRICAO_CANCELADA';
// Pedido pago com a inscrição cancelada pela equipe: a linha mostra o cancelamento, não "Confirmada".
const rowStatus = (order: LocalOrder, enrollment?: Enrollment): RowStatus => enrollment?.status === 'CANCELADA' && orderStatus(order) === 'PAGO' ? 'INSCRICAO_CANCELADA' : orderStatus(order);
const labels: Record<RowStatus, string> = { INSCRICAO_CANCELADA: 'Inscrição cancelada', PAGO: 'Confirmada', PENDENTE: 'Aguardando pagamento', EXPIRADO: 'Expirada', FALHOU: 'Pagamento falhou', CANCELADO: 'Cancelada', ESTORNADO: 'Estornada' };
const statusTone: Record<RowStatus, keyof typeof tones> = { INSCRICAO_CANCELADA: 'off', PAGO: 'ok', PENDENTE: 'warn', EXPIRADO: 'off', FALHOU: 'bad', CANCELADO: 'off', ESTORNADO: 'bad' };
const payIcons: Record<StaffPayment, IconDefinition> = { PIX: faPix, DEBITO: faCreditCard, CREDITO: faCreditCard, DINHEIRO: faMoneyBill, TRANSFERENCIA: faMoneyBill, CORTESIA: faGift };
const sortColumns = [['aluno', 'Aluno'], ['turma', 'Turma'], ['data', 'Data'], ['pagamento', 'Pagamento'], ['situacao', 'Situação'], ['ingressos', 'Ingressos'], ['compromisso', 'Compromisso'], ['valor', 'Valor']] as const;
type SortKey = typeof sortColumns[number][0];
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
  const [filter, setFilter] = useState<'todas' | 'PAGO' | 'PENDENTE' | 'ESPERA'>('todas');
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState('');
  const [linkError, setLinkError] = useState('');
  const [done, setDone] = useState<{ orderId: number; enrollmentId: string | null } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [canceling, setCanceling] = useState<string | null>(null);
  const [deal, setDeal] = useState<string | null>(null);
  const [courtesyFor, setCourtesyFor] = useState<string | null>(null);
  const all = rowsOf(data);
  const { sort, sortBy, choose } = useSort<SortKey>('data', true);
  const dealOf = deal ? data.enrollments.find(item => item.id === deal) : undefined;
  const term = query.trim();
  const rows = sortRows(all.filter(row => (!groupId || row.group?.id === groupId) && (filter === 'todas' || rowStatus(row.order, row.enrollment) === filter)
    && personMatches(query, { ...row.person, code: row.enrollment?.qr ?? orderCode(row.order.id) })), sort, (row, key) => {
    const summary = key === 'ingressos' || key === 'compromisso' ? (row.enrollment ? dealSummary(data, row.enrollment) : undefined) : undefined;
    const status = rowStatus(row.order, row.enrollment);
    return { aluno: row.person.name, turma: row.group?.title, data: Date.parse(row.order.createdAt), pagamento: status === 'PENDENTE' ? 'Link de pagamento' : paymentLabel(row.order), situacao: labels[status],
      ingressos: summary && summary.delivery !== 'SEM_COTA' ? summary.received : null, compromisso: summary && summary.delivery !== 'SEM_COTA' && summary.commitment ? summary.settled / summary.commitment : null, valor: row.order.total / (row.order.participants?.length || 1) }[key];
  }, (a, b) => a.person.name.localeCompare(b.person.name, 'pt-BR'));
  const pending = all.filter(row => orderStatus(row.order) === 'PENDENTE').length;
  const editRow = editing ? all.find(row => row.key === editing) : undefined;
  const cancelRow = canceling ? all.find(row => row.key === canceling) : undefined;
  const doneOrder = done ? data.orders.find(item => item.id === done.orderId) : undefined;
  const doneEnrollment = done?.enrollmentId ? data.enrollments.find(item => item.id === done.enrollmentId) : undefined;
  const waiting = waitlistOf(data).filter(item => ['ESPERA', 'AGUARDANDO_PAGAMENTO'].includes(waitState(data, item) ?? '')).length;
  const tabs = <div role="tablist" aria-label="Situação" className="grid grid-cols-2 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full sm:grid-cols-4">
        {([['todas', 'Todas', all.length], ['PAGO', 'Confirmadas', all.length - pending], ['PENDENTE', 'A pagar', pending], ['ESPERA', 'Em espera', waiting]] as const).map(([key, label, count]) => <button key={key} role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`whitespace-nowrap rounded-md px-3 py-2 ${filter === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label} <span className="tabular-nums opacity-60">{count}</span></button>)}
      </div>;
  if (filter === 'ESPERA') return <div className="grid gap-4"><section className={`${card} p-3 sm:p-4`}>{tabs}</section><WaitlistPanel data={data} /></div>;
  return <div className="grid gap-4">
    <section className={`${card} grid gap-3 p-3 sm:p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
      {tabs}
      <div className="flex flex-wrap gap-2 max-sm:w-full">
      {filter === 'PENDENTE' ? <SendMessageLink data={data} subject="PEDIDO" category="INSCRICOES" reason="Pagamento pendente" ids={rows.map(row => `p:${row.order.id}`)} className={`${secondary} whitespace-nowrap max-sm:flex-1 gap-2`} />
        : <SendMessageLink data={data} category="INSCRICOES" ids={rows.flatMap(row => row.enrollment ? [`i:${row.enrollment.id}`] : [])} className={`${secondary} whitespace-nowrap max-sm:flex-1 gap-2`} />}
      <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setDone(null); setNotice(''); setImporting(true); }}><FontAwesomeIcon icon={faFileCsv} className="mr-2" aria-hidden="true" />Importar CSV</button>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:basis-full`} onClick={() => { setDone(null); setNotice(''); setCreating(true); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Nova inscrição</button>
      </div>
      </div>
      <FilterBar>
        <Search value={query} onChange={setQuery} label="Buscar inscrição" placeholder="Nome, CPF, telefone, e-mail ou código" />
        <FilterSelect label="Turma" value={groupId} onChange={value => setGroupId(Number(value))}><option value={0}>Todas as turmas</option>{data.groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}</option>)}</FilterSelect>
        <SortSelect columns={sortColumns} sort={sort} onChange={choose} />
      </FilterBar>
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

    {rows.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Inscrições" className="cg-mobile-table w-full min-w-[66rem] text-sm">
      <thead className={theadClass}><tr className={theadRow}>{sortColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} align={key === 'valor' ? 'right' : 'left'} />)}<th scope="col" className="pr-3"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(({ key, order, person, enrollment, group }) => { const status = rowStatus(order, enrollment); const summary = enrollment ? dealSummary(data, enrollment) : undefined; return <Fragment key={key}><tr className="align-middle">
        <td data-label="Aluno" className="min-w-[11rem] py-3 pl-5">{enrollment ? <Link href={appHref(`/admin/alunos/${enrollment.id}`)} className="font-bold text-[var(--accent)] hover:underline">{person.name}</Link> : <b>{person.name}</b>}
          <span className="block text-xs text-[var(--muted)]">CPF {maskCpf(person.cpf)}{person.partner ? ` · par: ${person.partner}` : ''}</span>{enrollment?.lateSignup && <span className={`${chip} ${tones.warn} mt-1`}>Fora do prazo</span>}<CourtesyChip courtesy={enrollment?.courtesy} className="mt-1" /></td>
        <td data-label="Turma" className="min-w-40 px-3">{group?.title ?? '—'}{group?.city && !group.title.toLowerCase().includes(group.city.toLowerCase()) && <span className="block text-xs text-[var(--muted)]">{group.city}</span>}</td>
        <td data-label="Data" className="px-3 text-xs"><span className="whitespace-nowrap">{localDate(order.createdAt)}</span><span className="block max-w-44 truncate text-[var(--muted)]">{order.createdBy ? `Equipe · ${order.createdBy}` : order.accountId.startsWith('equipe:') ? 'Equipe' : 'Site'}</span></td>
        <td data-label="Pagamento" className="px-3 text-xs font-semibold">{status === 'PENDENTE' ? 'Link de pagamento' : paymentLabel(order)}</td>
        <td data-label="Situação" className="max-w-[10rem] px-3 [&_*]:whitespace-normal"><span className={`${chip} ${tones[statusTone[status]]}`}>{labels[status]}</span></td>
        <td data-label="Ingressos" className="max-w-[12rem] px-3 [&_*]:whitespace-normal">{summary ? <DealCell summary={summary} onOpen={() => setDeal(summary.enrollment.id)} /> : <span className="text-xs text-[var(--muted)]">—</span>}</td>
        <td data-label="Compromisso" className="px-3">{summary && summary.delivery !== 'SEM_COTA' ? <span className="grid justify-items-start gap-1"><span className="text-xs tabular-nums"><b>{summary.settled}</b> de {summary.commitment} acertados</span><SettlementChip summary={summary} /></span> : <span className="text-xs text-[var(--muted)]">—</span>}</td>
        <td data-label="Valor" className="px-3 text-right font-bold tabular-nums">{brl(order.total / order.participants!.length)}</td>
        <td data-label="Ações" className="pl-1 pr-3 text-right"><RowMenu label={`Ações da inscrição de ${person.name}`} title={person.name}
          note={status === 'PAGO' || status === 'PENDENTE' ? undefined : status === 'INSCRICAO_CANCELADA' ? `Cancelada em ${localDate(enrollment?.canceled?.at ?? order.createdAt)}${enrollment?.canceled ? `: ${enrollment.canceled.reason}` : ''}. O aluno continua cadastrado.` : `Inscrição ${labels[status].toLowerCase()}: sem ações disponíveis.`}
          items={[
            (status === 'PAGO' || status === 'PENDENTE') && { label: 'Editar inscrição', icon: faPenToSquare, strong: true, onSelect: () => { setNotice(''); setEditing(key); } },
            enrollment && (status === 'PAGO' || status === 'INSCRICAO_CANCELADA') && { label: 'Ficha do aluno', icon: faUser, href: appHref(`/admin/alunos/${enrollment.id}`) },
            enrollment && status === 'PAGO' && { label: 'Imprimir ficha', icon: faPrint, href: docHref('ficha', { id: enrollment.id }), newTab: true },
            enrollment && status === 'PAGO' && summary?.delivery !== 'SEM_COTA' && { label: 'Visualizar combinado', icon: faTicket, onSelect: () => setDeal(enrollment.id) },
            enrollment && status === 'PAGO' && { label: 'Cortesia', icon: faGift, onSelect: () => { setNotice(''); setCourtesyFor(enrollment.id); } },
            status === 'PENDENTE' && { label: 'Dar baixa', icon: faReceipt, href: appHref(`/admin/financeiro?pedido=${order.id}`) },
            (status === 'PAGO' || status === 'PENDENTE') && { label: 'Cancelar inscrição', icon: faUserXmark, danger: true, onSelect: () => { setNotice(''); setCanceling(key); } }
          ]}>
          {enrollment && status === 'PAGO' && <><SendButtons row phone={person.phone} email={person.email} {...enrollmentWelcome(data, enrollment)} target={{ enrollmentId: enrollment.id }} /><AccessInviteButton key={enrollment.id} data={data} enrollment={enrollment} phone={person.phone} /></>}
          {status === 'PENDENTE' && <><PaymentLinkButton className={rowMenuButton} order={order} onError={setLinkError} /><SendButtons row phone={person.phone} email={orderMessageEmail(data, order)} {...paymentMessage(data, order)} target={{ orderId: order.id }} /></>}
        </RowMenu></td>
      </tr>
      </Fragment>; })}</tbody>
    </table></section> : <Empty>{term || groupId || filter !== 'todas' ? 'Nenhuma inscrição com esses filtros.' : 'Nenhuma inscrição ainda. Use “Nova inscrição” ou divulgue o link da turma.'}</Empty>}
    {dealOf && <DealDialog data={data} enrollment={dealOf} onClose={() => setDeal(null)} />}
    {courtesyFor && data.enrollments.some(item => item.id === courtesyFor) && <CourtesyDialog data={data} enrollment={data.enrollments.find(item => item.id === courtesyFor)!} onClose={() => setCourtesyFor(null)} onDone={message => { setCourtesyFor(null); setNotice(message); }} />}
    {cancelRow && <CancelEnrollmentDialog data={data} enrollment={cancelRow.enrollment} order={cancelRow.order} name={cancelRow.person.name} onClose={() => setCanceling(null)} onDone={message => { setCanceling(null); setNotice(message); }} />}
    {editRow && <EditEnrollmentDialog data={data} row={editRow} onClose={() => setEditing(null)} onSaved={message => { setEditing(null); setNotice(message); }} />}
    {creating && <EnrollmentDialog data={data} onClose={() => setCreating(false)} onDone={value => { setCreating(false); setDone(value); }} />}
  </div>;
}

const editablePayments = staffPayments.filter(item => item !== 'CORTESIA');

// Editar inscrição: turma, valor da reserva, forma de pagamento registrada pela equipe, anotação e dados do aluno.
function EditEnrollmentDialog({ data, row, onClose, onSaved }: { data: LocalData; row: Row; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const { order, person, enrollment } = row;
  const status = orderStatus(order);
  const item = order.items[0];
  const finance = grantsOf(data).includes('financeiro');
  const groups = data.groups.filter(group => group.id === item.eventId || isCurrent(group)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const started = Boolean(enrollment && (Object.keys(enrollment.attendance).length || enrollment.quotaIssued || enrollment.graduation || enrollment.certificate || data.tickets.some(ticket => ticket.enrollmentId === enrollment.id)));
  const multiple = (order.participants?.length ?? 0) > 1;
  const canPrice = status === 'PENDENTE' && !order.gateway && finance;
  const canPayment = status === 'PAGO' && Boolean(order.payment) && order.payment !== 'CORTESIA' && !order.gateway && finance;
  const [groupId, setGroupId] = useState(item.eventId ?? 0);
  const [price, setPrice] = useState(item.unitPrice.toFixed(2));
  const [payment, setPayment] = useState<StaffPayment | ''>(order.payment ?? '');
  const [note, setNote] = useState(enrollment ? '' : order.note?.text ?? '');
  const [reason, setReason] = useState('');
  const [editingPerson, setEditingPerson] = useState(false);
  const [personMessage, setPersonMessage] = useState('');
  const student = data.students?.find(entry => entry.id === enrollment?.studentId) ?? data.students?.find(entry => entry.cpf === person.cpf);
  const client = student ? undefined : data.accounts.find(entry => entry.profile.cpf === person.cpf);
  const value = Number(price.replace(',', '.'));
  const changes = { groupId: groupId !== item.eventId ? groupId : undefined, price: canPrice && value !== item.unitPrice ? value : undefined, payment: canPayment && payment && payment !== order.payment ? payment : undefined };
  const sensitive = Object.values(changes).some(entry => entry !== undefined);
  const pickGroup = (id: number) => { setGroupId(id); const next = data.groups.find(group => group.id === id); if (canPrice && next) setPrice(next.price.toFixed(2)); };
  const hint = 'text-xs text-[var(--muted)]';
  const formId = 'editar-inscricao';
  if (editingPerson && student) return <StudentDialog data={data} student={student} onClose={() => setEditingPerson(false)} onSaved={message => { setEditingPerson(false); setPersonMessage(message); }} />;
  if (editingPerson && client) return <ClientDialog data={data} client={client} onClose={() => setEditingPerson(false)} onSaved={message => { setEditingPerson(false); setPersonMessage(message); }} />;
  return <AdminDialog title="Editar inscrição" subtitle={`${person.name} · ${orderCode(order.id)} · ${labels[status]}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || (sensitive && reason.trim().length < 3) || (!sensitive && !note.trim())}>Salvar alterações</button></>}>
    <form id={formId} className="grid gap-5" onSubmit={event => { event.preventDefault(); void action.run(() => editEnrollment(order.id, person.cpf, { ...changes, note, reason })).then(done => { if (done) onSaved(`Inscrição de ${person.name} atualizada: ${done.join(', ')}.`); }); }}>
      <section className="grid gap-2 rounded-xl border border-[var(--line)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">Dados do aluno</h3><p className={hint}>CPF {maskCpf(person.cpf)} · {person.phone ? formatPhone(person.phone) : 'sem WhatsApp'}{person.partner ? ` · par: ${person.partner}` : ''}</p></div>
          {student || client ? <button type="button" className={`${secondary} min-h-11 gap-2`} onClick={() => { setPersonMessage(''); setEditingPerson(true); }}><FontAwesomeIcon icon={faUser} aria-hidden="true" />{student ? 'Editar aluno' : 'Editar cliente'}</button> : <span className={hint}>O cadastro do aluno nasce na confirmação do pagamento.</span>}</div>
        {personMessage && <p role="status" className="text-sm font-semibold text-[var(--accent)]">{personMessage}</p>}
      </section>
      <label className="grid gap-1.5 text-sm font-semibold">Turma
        <select className={inputStyle} value={groupId} disabled={started || multiple} onChange={event => pickGroup(Number(event.target.value))}>{groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}{group.id === item.eventId ? ' (atual)' : ''}</option>)}</select>
        {(started || multiple) && <span className={`${hint} font-normal`}>{multiple ? 'Pedido com outras pessoas: a turma não pode ser trocada só para esta.' : 'Já há presença, ingressos ou formatura nesta turma. Use a situação “Transferido” e faça uma nova inscrição.'}</span>}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {status === 'PENDENTE' ? <div className="grid gap-1.5"><Field label="Valor por pessoa (R$)" type="number" min="0.01" step="0.01" inputMode="decimal" value={price} disabled={!canPrice} onChange={event => setPrice(event.target.value)} />
          {!canPrice && <span className={hint}>{order.gateway ? 'Já existe cobrança no Asaas com este valor.' : 'Exige a permissão Financeiro.'}</span>}</div>
          : <div className="grid gap-1.5 text-sm"><span className="font-semibold">Valor</span><span className="min-h-11 content-center font-bold tabular-nums">{brl(item.unitPrice)}</span><span className={hint}>Valor já pago. Para devolver, use o estorno no Financeiro.</span></div>}
        {status === 'PAGO' && <label className="grid gap-1.5 text-sm font-semibold">Forma de pagamento
          {canPayment ? <select className={inputStyle} value={payment} onChange={event => setPayment(event.target.value as StaffPayment)}>{editablePayments.map(entry => <option key={entry} value={entry}>{staffPaymentLabels[entry]}</option>)}</select>
            : <><span className="min-h-11 content-center">{paymentLabel(order)}</span><span className={`${hint} font-normal`}>{order.gateway || !order.payment ? 'Pago pelo site: a forma vem do gateway.' : order.payment === 'CORTESIA' ? 'Cortesia não muda de forma.' : 'Exige a permissão Financeiro.'}</span></>}
        </label>}
      </div>
      <label className="grid gap-1.5 text-sm font-semibold">{enrollment ? 'Nova anotação de acompanhamento' : 'Anotação da reserva'}
        <textarea className={`${inputStyle} min-h-20`} maxLength={1000} value={note} onChange={event => setNote(event.target.value)} placeholder={enrollment ? 'Opcional. Fica no histórico do aluno.' : 'Opcional. Vira anotação do aluno na confirmação.'} />
      </label>
      {sensitive && <Field label="Motivo da alteração" required minLength={3} maxLength={300} value={reason} onChange={event => setReason(event.target.value)} placeholder="Ex.: turma escolhida por engano" />}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

function EnrollmentDialog({ data, onClose, onDone }: { data: LocalData; onClose: () => void; onDone: (value: { orderId: number; enrollmentId: string | null }) => void }) {
  const action = useLocalAction();
  const groups = data.groups.filter(isCurrent).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const [groupId, setGroupId] = useState(0);
  const [studentId, setStudentId] = useState('');
  const [query, setQuery] = useState('');
  const [payment, setPayment] = useState<StaffEnrollmentPayment | ''>('');
  const [courtesy, setCourtesy] = useState<CourtesyInput>({ reason: 'INDICACAO' });
  const [invite, setInvite] = useState(true);
  const courtesyReady = payment !== 'CORTESIA' || (courtesy.exemptTickets && (courtesy.note ?? '').trim().length < 10 ? false : courtesy.reason === 'INDICACAO' ? Boolean(courtesy.referrerStudentId || (courtesy.referrerName ?? '').trim().length >= 3) : !['OUTRO', 'ADMINISTRATIVA'].includes(courtesy.reason) || (courtesy.note ?? '').trim().length >= 5);
  const [release, setRelease] = useState<{ groupId: number; token: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [newStudent, setNewStudent] = useState<string | false>(false);
  const [newClient, setNewClient] = useState(false);
  const [note, setNote] = useState('');
  const group = groups.find(item => item.id === groupId);
  const student = data.students?.find(item => item.id === studentId);
  const client = student ? data.accounts.find(item => item.id === student.clientId) ?? data.accounts.find(item => item.profile.cpf === student.cpf) : undefined;
  const offersInvite = Boolean(student && !clientHasAccess(client) && !client?.access?.disabled);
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
    void action.run(() => enrollByStaff(group.id, student.id, payment, token, payment === 'CORTESIA' ? courtesy : undefined, offersInvite && invite)).then(result => { if (result) onDone(result); });
  };
  return <><AdminDialog wide title="Nova inscrição" subtitle="Escolha a turma e o aluno, e registre como a inscrição será paga." busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !group || !student || !payment || !courtesyReady || (late && !token) || (student && enrolledHere(student.id))}><FontAwesomeIcon icon={payment === 'LINK' ? faLink : faUserPlus} className="mr-2" aria-hidden="true" />{payment === 'LINK' ? 'Reservar e gerar link' : 'Inscrever e confirmar pagamento'}</button></>}>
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
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{(Object.keys(staffPaymentLabels) as StaffPayment[]).map(key => <label key={key} className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>
          <input type="radio" name="pagamento" value={key} checked={payment === key} onChange={() => setPayment(key)} className="sr-only" /><FontAwesomeIcon icon={payIcons[key]} className="text-lg" aria-hidden="true" />{staffPaymentLabels[key]}
        </label>)}</div>
        {payment === 'CORTESIA' && <div className="grid gap-3 rounded-xl border border-[var(--line)] p-4 text-sm">
          <label className="grid gap-1.5 font-semibold">Motivo da cortesia<select className={inputStyle} value={courtesy.reason} onChange={event => setCourtesy({ reason: event.target.value as CourtesyInput['reason'] })}>{(Object.keys(courtesyReasonLabels) as CourtesyInput['reason'][]).map(key => <option key={key} value={key}>{courtesyReasonLabels[key]}</option>)}</select></label>
          {courtesy.reason === 'INDICACAO' && <>
            <label className="grid gap-1.5 font-semibold">Quem indicou (aluno cadastrado)<select className={inputStyle} value={courtesy.referrerStudentId ?? ''} onChange={event => setCourtesy(current => ({ ...current, referrerStudentId: event.target.value || undefined }))}><option value="">Não está cadastrado</option>{students.filter(item => item.id !== student?.id).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            {!courtesy.referrerStudentId && <label className="grid gap-1.5 font-semibold">Nome de quem indicou<input className={inputStyle} value={courtesy.referrerName ?? ''} maxLength={120} onChange={event => setCourtesy(current => ({ ...current, referrerName: event.target.value }))} /><span className="text-xs font-normal text-[var(--muted)]">Fica como indicação pendente de vínculo até o cadastro de quem indicou.</span></label>}
            <p className="text-xs text-[var(--muted)]">Indicação não é par nem padrinho: é só o registro de quem trouxe o aluno.</p>
          </>}
          <label className="grid gap-1.5 font-semibold">Observação{['OUTRO', 'ADMINISTRATIVA'].includes(courtesy.reason) ? ' (obrigatória)' : ''}<input className={inputStyle} value={courtesy.note ?? ''} maxLength={300} onChange={event => setCourtesy(current => ({ ...current, note: event.target.value }))} /></label>
          <p className="text-xs text-[var(--muted)]">O valor original da inscrição{group ? ` (${brl(group.price)})` : ''} e quem autorizou ficam registrados.</p>
          {grantsOf(data).includes('financeiro') && <label className="flex min-h-11 items-start gap-3 rounded-lg bg-[var(--soft)] p-3"><input type="checkbox" className="mt-0.5 size-4 accent-[#005b25]" checked={Boolean(courtesy.exemptTickets)} onChange={event => setCourtesy(current => ({ ...current, exemptTickets: event.target.checked }))} /><span><b className="block">Isentar também a venda de ingressos</b><span className="text-xs text-[var(--muted)]">O compromisso de venda vai a zero. Sem marcar, o aluno segue com o compromisso dos ingressos. Descreva a regra na observação (pelo menos 10 caracteres).</span></span></label>}
        </div>}
        {offersInvite && <label className="flex min-h-11 items-start gap-3 rounded-xl border border-gaucho-green/30 bg-green-50/60 p-3 text-sm"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#005b25]" checked={invite} onChange={event => setInvite(event.target.checked)} /><span><b className="block">Enviar na 1ª aula o link para completar o cadastro</b><span className="text-xs text-[var(--muted)]">{student?.phone ? 'No horário da 1ª aula, o aluno recebe pelo WhatsApp um link individual (vale 72 horas) para criar a senha e acessar a plataforma. Se ele já tiver criado a senha até lá, a mensagem não sai.' : 'O aluno não tem WhatsApp no cadastro: a mensagem não vai sair. Complete o telefone em Clientes.'}</span></span></label>}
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
