'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faFileCsv, faIdCard, faPen, faPlus, faPrint, faSignature, faUserPlus, faUsers, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { addNote, adjustCommitment, commitmentOf, setSituation, situationLabels, situationOf } from '@/app/_shared/services/local/adminPeople';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { saveStudent } from '@/app/_shared/services/local/course';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { clientHasAccess } from '@/app/_shared/services/local/clients';
import { attendanceCount, currentAcceptance, issueClaim } from '@/app/_shared/services/local/workflow';
import { situations, staffPaymentLabels, type Enrollment, type LocalData, type Group, type LocalOrder, type Situation, type Student } from '@/app/_shared/services/local/types';
import { formatCpf, onlyDigits } from '@/app/_shared/utils/validators';
import { accountMatches, queryReady, studentMatches } from '@/app/_shared/services/local/search';
import { AdminDialog } from './AdminDialog';
import { InPersonTermDialog } from './InPersonTermDialog';
import { SettingsCard } from './SettingsCard';
import { BulkImportDialog } from './BulkImportDialog';
import { printIssued } from './BadgesPanel';
import { AccessChip, accessLabel, ClientDialog } from './ClientsPanel';
import { AttendanceEditor, ReleaseDialog, StudentSituationCard } from './StudentStatus';
import { DealCell, DealDetails, DealDialog } from './TicketDealView';
import { dealSummary, type DealSummary } from '@/app/_shared/services/local/courseRules';
import { restrictionsOf, studentStatusLabels } from '@/app/_shared/services/local/pendencies';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import { SendMessageLink } from './messages/SendMessageLink';
import { card, chip, docHref, Empty, formatPhone, maskCpf, orderCode, plain, PrintLink, Search, SendButtons, small, Stat, tones } from './CourseKit';
import { RowMenu } from './RowMenu';
import { accessStatus, accessStatusLabels } from '@/app/_shared/services/local/clients';
import { FilterBar, FilterSelect, sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

const tone: Record<Situation, string> = { INSCRITO: 'bg-gaucho-cream text-gaucho-leather ring-1 ring-gaucho-leather/25', ATIVO: 'bg-gaucho-green text-white', ACOMPANHAMENTO: 'bg-gaucho-red/10 text-gaucho-red ring-1 ring-gaucho-red/25', DESISTENTE: 'bg-gaucho-ink/10 text-gaucho-ink/70', TRANSFERIDO: 'bg-gaucho-leather/15 text-gaucho-leather', TRANCADO: 'bg-amber-100 text-amber-900', NAO_FORMADO: 'bg-gaucho-ink/10 text-gaucho-ink/70', FORMADO: 'bg-gaucho-gold text-gaucho-ink' };
const digits = (value: string) => value.replace(/\D/g, '');
// Filtros de ingressos da lista de alunos, todos a partir do combinado (dealSummary).
const ticketFilters = { aguardando: 'Aguardando aula de entrega', nao_recebidos: 'Ingressos não recebidos', sem_recibo: 'Vinculados sem recebimento', recebidos: 'Ingressos recebidos', pendente: 'Acerto pendente', parcial: 'Acerto parcial', concluido: 'Compromisso concluído', vencido: 'Prazo vencido' } as const;
type TicketFilter = keyof typeof ticketFilters;
const ticketMatch: Record<TicketFilter, (item: DealSummary) => boolean> = {
  aguardando: item => ['AGUARDANDO_AULA', 'LIBERADA', 'BLOQUEADA'].includes(item.delivery), nao_recebidos: item => item.delivery === 'NAO_RECEBIDOS', sem_recibo: item => item.delivery === 'SEM_RECIBO', recebidos: item => item.delivery === 'ENTREGUE',
  pendente: item => item.settlement === 'PENDENTE', parcial: item => item.settlement === 'PARCIAL', concluido: item => item.settlement === 'CONCLUIDO' && item.linked > 0, vencido: item => item.settlement === 'VENCIDO'
};

export function Badge({ situation }: { situation: Situation }) { return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[situation]}`}>{situationLabels[situation]}</span>; }

const sortColumns = [['aluno', 'Aluno'], ['contato', 'Contato'], ['turmas', 'Turmas'], ['ingressos', 'Ingressos'], ['par', 'Par e padrinhos'], ['plataforma', 'Plataforma']] as const;
type SortKey = typeof sortColumns[number][0];

export function StudentsPanel({ data, initialStatus = '' }: { data: LocalData; initialStatus?: '' | 'bloqueados' | 'pendentes' }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [importing, setImporting] = useState(false);
  const [status, setStatus] = useState<'' | 'bloqueados' | 'pendentes'>(initialStatus);
  const [selected, setSelected] = useState<string[]>([]);
  const [releasing, setReleasing] = useState(false);
  const [ticketFilter, setTicketFilter] = useState<TicketFilter | ''>('');
  const [deal, setDeal] = useState<string | null>(null);
  const manage = grantsOf(data).includes('alunos');
  const { sort, sortBy, choose } = useSort<SortKey>('aluno');
  const enrollmentsOf = (student: Student) => data.enrollments.filter(item => item.studentId === student.id);
  const situation = useMemo(() => new Map(data.enrollments.filter(item => item.status === 'ATIVA').map(item => [item.id, restrictionsOf(data, item)])), [data]);
  const restricted = (student: Student) => enrollmentsOf(student).filter(item => { const info = situation.get(item.id); return info && (status === 'bloqueados' ? info.blocked : !info.regular); });
  const deals = useMemo(() => new Map(data.enrollments.filter(item => item.status === 'ATIVA').map(item => [item.id, dealSummary(data, item)])), [data]);
  const dealsOf = (student: Student) => enrollmentsOf(student).flatMap(item => deals.get(item.id) ?? []).filter(item => item.delivery !== 'SEM_COTA');
  const students = sortRows((data.students ?? []).filter(item => studentMatches(query, item) && (!status || restricted(item).length > 0) && (!ticketFilter || dealsOf(item).some(ticketMatch[ticketFilter]))), sort, (item, key) => {
    if (key === 'aluno') return item.name;
    if (key === 'contato') return item.phone ? formatPhone(item.phone) : null;
    if (key === 'turmas') return enrollmentsOf(item).map(entry => data.groups.find(group => group.id === entry.groupId)?.title ?? '').filter(Boolean).join(', ') || null;
    if (key === 'ingressos') { const list = dealsOf(item); return list.length ? list.reduce((sum, entry) => sum + entry.received, 0) : null; }
    if (key === 'par') return item.partner || null;
    const account = accountOf(item); return account ? accessStatusLabels[accessStatus(account)] : 'Não liberada';
  }, (a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const targets = students.filter(item => selected.includes(item.id)).flatMap(item => enrollmentsOf(item).filter(entry => situation.get(entry.id) && !situation.get(entry.id)!.regular));
  const pick = (value: typeof status) => { setStatus(value); setSelected([]); };
  const accountOf = (student: Student) => student.accountId ? data.accounts.find(item => item.id === student.accountId) : undefined;
  return <div className="grid gap-4">
    <section className={`${card} grid gap-3 p-3 sm:p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-[var(--muted)]"><FontAwesomeIcon icon={faUsers} className="mr-1.5" aria-hidden="true" />{status || ticketFilter || query.trim() ? `${students.length} de ` : ''}{(data.students ?? []).length} aluno(s)</span>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <SendMessageLink data={data} category={status ? 'OCORRENCIAS' : 'COMUNICADOS'} ids={(selected.length ? students.filter(item => selected.includes(item.id)) : students).flatMap(item => enrollmentsOf(item)).filter(entry => entry.status === 'ATIVA').map(entry => `i:${entry.id}`)} className={`${secondary} whitespace-nowrap max-sm:flex-1 gap-2`} />
          {manage && <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setImporting(true); }}><FontAwesomeIcon icon={faFileCsv} className="mr-2" aria-hidden="true" />Importar CSV</button>}
          {manage && <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setEditing(''); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar aluno</button>}
        </div>
      </div>
      <FilterBar>
        <Search value={query} onChange={setQuery} label="Buscar aluno" placeholder="Nome, CPF, telefone ou e-mail" />
        <FilterSelect label="Situação" value={status} onChange={value => pick(value as typeof status)}><option value="">Todos os alunos</option><option value="bloqueados">Alunos bloqueados</option><option value="pendentes">Com pendência (inclui bloqueados)</option></FilterSelect>
        <FilterSelect label="Ingressos" value={ticketFilter} onChange={value => setTicketFilter(value as TicketFilter | '')}><option value="">Todos os ingressos</option>{(Object.keys(ticketFilters) as TicketFilter[]).map(key => <option key={key} value={key}>{ticketFilters[key]}</option>)}</FilterSelect>
        <SortSelect columns={sortColumns} sort={sort} onChange={choose} />
      </FilterBar>
    </section>
    {status && students.length > 0 && <section className={`${card} flex flex-wrap items-center gap-2 p-3 sm:p-4`}>
      <button type="button" className={small} onClick={() => setSelected(students.map(item => item.id))}>Selecionar todos ({students.length})</button>
      <button type="button" className={small} disabled={!selected.length} onClick={() => setSelected([])}>Desmarcar todos</button>
      <span className="text-sm font-bold" role="status">{selected.length} selecionado(s)</span>
      <button type="button" className={`${primary} ml-auto`} disabled={!targets.length} onClick={() => { setNotice(''); setReleasing(true); }}>Reativar selecionados</button>
    </section>}
    {releasing && <ReleaseDialog data={data} enrollments={targets} onClose={() => setReleasing(false)} onDone={text => { setReleasing(false); setSelected([]); setNotice(text); }} />}
    {notice && <Feedback message={notice} />}
    {importing && <BulkImportDialog data={data} kind="alunos" onClose={() => setImporting(false)} onDone={message => { setImporting(false); setNotice(message); }} />}
    {students.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Alunos" className="cg-mobile-table w-full min-w-[66rem] text-sm">
      <thead className={theadClass}><tr className={theadRow}>{status && <th scope="col" className="w-10 py-3 pl-5"><span className="sr-only">Selecionar</span></th>}{sortColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} />)}<th scope="col" className="pr-5"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{students.map(student => { const enrollments = enrollmentsOf(student); const account = accountOf(student); const latest = enrollments.at(-1); const flags = enrollments.map(item => situation.get(item.id)).filter(info => info && !info.regular); return <tr key={student.id} className="align-middle">
        {status && <td data-label="Selecionar" className="py-3 pl-5"><input type="checkbox" aria-label={`Selecionar ${student.name}`} className="size-5 accent-[#005b25]" checked={selected.includes(student.id)} onChange={event => setSelected(list => event.target.checked ? [...list, student.id] : list.filter(item => item !== student.id))} /></td>}
        <td data-label="Aluno" className="py-3 pl-5"><b className="block leading-tight">{student.name}</b>{flags.map((info, index) => <span key={index} className={`${chip} ${info!.blocked ? tones.bad : tones.warn} mr-1 mt-1`} title={info!.reasons.join(', ')}>{studentStatusLabels[info!.status]}</span>)}<span className="block text-xs text-[var(--muted)]">CPF {maskCpf(student.cpf)}{student.birthDate ? ` · nasc. ${student.birthDate.split('-').reverse().join('/')}` : ''}</span></td>
        <td data-label="Contato" className="px-3 text-xs">{student.phone ? formatPhone(student.phone) : '—'}<span className="block max-w-[13rem] truncate text-[var(--muted)]" title={student.email}>{student.email || 'Sem e-mail'}</span></td>
        <td data-label="Turmas" className="px-3 text-xs">{enrollments.length ? enrollments.map(item => <span key={item.id} className="block">{data.groups.find(group => group.id === item.groupId)?.title ?? 'Turma removida'}{item.status === 'CANCELADA' ? ' · cancelada' : ''}</span>) : <span className="text-[var(--muted)]">Sem inscrição</span>}</td>
        <td data-label="Ingressos" className="px-3">{dealsOf(student).length ? <span className="grid gap-2">{dealsOf(student).map(item => <span key={item.enrollment.id} className="grid gap-0.5">{dealsOf(student).length > 1 && <span className="text-xs font-semibold">{item.group?.title}</span>}<DealCell summary={item} onOpen={() => setDeal(item.enrollment.id)} /></span>)}</span> : <span className="text-xs text-[var(--muted)]">—</span>}</td>
        <td data-label="Par e padrinhos" className="px-3 text-xs">{student.partner || <span className="text-[var(--muted)]">Sem par</span>}<span className="block text-[var(--muted)]">{[student.sponsorOne, student.sponsorTwo].filter(Boolean).join(' e ') || 'Sem padrinhos'}</span></td>
        <td data-label="Plataforma" className="px-3">{account ? <AccessChip account={account} /> : <span className={`${chip} ${tones.off}`}>Não liberada</span>}{!student.clientId && <span className="mt-1 block text-xs font-bold text-amber-700">Sem cliente vinculado</span>}</td>
        <td data-label="Ações" className="pr-3 text-right"><RowMenu label={`Ações de ${student.name}`} title={student.name} items={[
          latest && { label: 'Ficha do aluno', icon: faIdCard, strong: true, href: appHref(`/admin/alunos/${latest.id}`) },
          manage && { label: 'Editar cadastro', icon: faPen, onSelect: () => { setNotice(''); setEditing(student.id); } },
          !manage && flags.length > 0 && latest && { label: 'Resolver pendência', icon: faTriangleExclamation, danger: true, href: appHref(`/admin/alunos/${(enrollments.find(item => situation.get(item.id) && !situation.get(item.id)!.regular) ?? latest).id}`) }
        ]}><SendButtons row phone={student.phone} email={student.email} {...renderMessage(data, 'saudacao', { nome: student.name.split(' ')[0] })} target={latest ? { enrollmentId: latest.id } : { clientId: student.clientId }} /></RowMenu></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>{query.trim() ? 'Nenhum aluno encontrado nessa busca.' : 'Nenhum aluno cadastrado ainda. Cadastre aqui ou inscreva pelo site: a inscrição cria o cadastro do aluno.'}</Empty>}
    {deal && data.enrollments.some(item => item.id === deal) && <DealDialog data={data} enrollment={data.enrollments.find(item => item.id === deal)!} onClose={() => setDeal(null)} />}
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
  const ready = queryReady(query);
  const options = ready ? data.accounts.filter(item => !taken.has(item.id) && accountMatches(query, item)).slice(0, 8) : [];
  // Quem já é aluno não aparece na lista: avisa em vez de "nenhum resultado", para não duplicar a pessoa.
  const alreadyStudent = ready && !options.length ? data.accounts.find(item => taken.has(item.id) && accountMatches(query, item)) : undefined;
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
          <div className="flex flex-wrap gap-3"><Search value={query} onChange={setQuery} label="Buscar cliente" placeholder="Nome, CPF, telefone, e-mail ou usuário" /><button type="button" className={`${secondary} whitespace-nowrap`} onClick={() => setCreating('novo')}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar novo cliente</button></div>
          {options.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{options.map(item => <li key={item.id}><button type="button" className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-[var(--soft)]" onClick={() => choose(item.id)}><span><b>{item.profile.name || 'Sem nome'}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(item.profile.cpf)} · {item.profile.phone ? formatPhone(item.profile.phone) : 'sem WhatsApp'}</span></span><AccessChip account={item} /></button></li>)}</ul>
            : query && <p className="text-sm text-[var(--muted)]">{!ready ? 'Digite ao menos 2 letras ou 3 números.' : alreadyStudent ? `${alreadyStudent.profile.name} já é aluno. Feche e escolha o aluno na busca da inscrição.` : 'Nenhum cliente disponível com essa busca. Quem já é aluno não aparece.'}</p>}
        </div>}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-3"><legend className="mb-2 font-display text-lg font-black">Par e padrinhos <span className="text-sm font-normal text-[var(--muted)]">(opcional)</span></legend>
        <Field label="Nome do par" autoComplete="off" maxLength={100} value={form.partner} onChange={set('partner')} />
        <Field label="Padrinho ou madrinha 1" autoComplete="off" maxLength={100} value={form.sponsorOne} onChange={set('sponsorOne')} />
        <Field label="Padrinho ou madrinha 2" autoComplete="off" maxLength={100} value={form.sponsorTwo} onChange={set('sponsorTwo')} />
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-4"><legend className="px-1 font-display text-lg font-black">Plataforma de cursos</legend>
        <label className={`flex items-center gap-3 text-sm font-semibold ${client && !hasAccess ? 'opacity-60' : ''}`}><input type="checkbox" className="size-5 accent-[#005b25]" disabled={!client || !hasAccess} checked={platform && hasAccess} onChange={event => setPlatform(event.target.checked)} />Liberar acesso à plataforma (Área do Aluno: turmas, ingressos, termos e certificados)</label>
        <p className="text-xs text-[var(--muted)]">{!client ? 'Escolha o cliente primeiro.' : hasAccess ? `Usa o mesmo usuário e senha do cliente${accessLabel(client) ? ` (${accessLabel(client)})` : ''}. Ele continua podendo comprar ingressos e outros cursos na loja.` : 'Este cliente ainda não tem acesso. Libere em Clientes › Gerenciar acesso (convite por e-mail) e depois marque esta opção.'}</p>
      </fieldset>
      <Feedback error={action.error} message={action.message} />
    </form>
    {student && <StudentCourses data={data} student={student} />}
    {creating && <ClientDialog data={data} client={creating === 'editar' ? client : undefined} initial={creating === 'novo' && student ? { name: student.name, cpf: student.cpf, birthDate: student.birthDate, phone: student.phone, email: student.email, cep: student.cep, address: student.address, number: student.number, complement: student.complement, neighborhood: student.neighborhood, city: student.city, state: student.state } : creating === 'novo' && onlyDigits(query).length === 11 ? { cpf: onlyDigits(query) } : creating === 'novo' && query ? { name: query } : undefined}
      onClose={() => setCreating(null)} onExisting={id => { setCreating(null); choose(id); }} onSaved={(_message, id) => { setCreating(null); choose(id); }} />}
  </AdminDialog>;
}

export const paymentLabel = (order?: LocalOrder) => !order ? '—' : order.reused ? 'Inscrição aproveitada' : order.payment ? staffPaymentLabels[order.payment] : order.total === 0 ? 'Gratuita' : order.method === 'PIX' ? 'Pix (site)' : order.method === 'CARTAO' ? 'Cartão (site)' : 'A definir';

const muted = 'text-xs text-[var(--muted)]';
const channelLabel = { ONLINE: 'Online', PAPEL: 'Papel', PRESENCIAL: 'Na aula' } as const;
const statusLabel: Record<string, [string, keyof typeof tones]> = { PAGO: ['Paga', 'ok'], PENDENTE: ['Aguardando', 'warn'], PROCESSANDO: ['Processando', 'warn'], EXPIRADO: ['Expirada', 'bad'], CANCELADO: ['Cancelada', 'bad'], FALHOU: ['Falhou', 'bad'], ESTORNADO: ['Estornada', 'off'] };
const statusOf = (order: LocalOrder) => statusLabel[orderStatus(order)] ?? [orderStatus(order), 'off'] as [string, keyof typeof tones];
// Antes → depois só quando os dois existem; senão, o valor que houver.
const change = (before?: string, after?: string) => before && after ? `${before} → ${after}` : before ?? after ?? '';

// Ficha do aluno: no topo, os cursos da pessoa (em andamento e realizados) e o resumo de situação, termo e inscrição;
// à esquerda o acompanhamento do curso, à direita cadastro, termo, carteirinha e situação (no celular, primeiro).
export function StudentFile({ data, id }: { data: LocalData; id: string }) {
  const [tab, setTab] = useState<'geral' | 'combinado'>('geral');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) return <div className="grid gap-4"><Link href={appHref('/admin/alunos')} className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green">← Todos os alunos</Link><Empty>Aluno não encontrado.</Empty></div>;
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const person = enrollment.participant;
  const acceptance = currentAcceptance(data, enrollment);
  const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id);
  const paid = tickets.filter(item => item.finance === 'PAGO').length;
  const deal = dealSummary(data, enrollment);
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const present = attendanceCount(enrollment, 'PRESENTE');
  const situation = situationOf(enrollment, group);
  const info = restrictionsOf(data, enrollment);
  return <div className="grid gap-4 sm:gap-5">
    <Link href={appHref('/admin/alunos')} className="inline-flex min-h-11 w-fit items-center text-sm font-bold text-gaucho-green hover:underline">← Todos os alunos</Link>
    <section className={`${card} grid gap-5 p-4 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="font-display text-2xl font-black leading-tight sm:text-3xl">{person.name}</h2><p className="mt-1 text-sm text-[var(--muted)]">{group ? `${group.title}${group.city ? ` · ${group.city}` : ''}` : 'Turma removida'} · inscrito em {localDate(enrollment.joinedAt)}</p></div>
        <div className="flex flex-wrap gap-1.5"><Badge situation={situation} />{enrollment.status === 'ATIVA' ? <span className={`${chip} ${tones[info.regular ? 'ok' : info.suspended ? 'bad' : 'warn']}`}>{studentStatusLabels[info.status]}</span> : <span className={`${chip} ${tones.bad}`}>Inscrição cancelada</span>}</div>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Presenças" value={group ? `${present}/${group.lessons.length}` : '—'} />
        <Stat label="Termo" value={acceptance ? 'Assinado' : 'Pendente'} tone={acceptance ? 'ok' : 'warn'} />
        <Stat label="Ingressos acertados" value={deal.delivery === 'SEM_COTA' ? '—' : `${deal.settled}/${deal.commitment}`} tone={deal.settlement === 'CONCLUIDO' && deal.linked ? 'ok' : deal.settlement === 'VENCIDO' ? 'bad' : undefined} />
        <Stat label="Inscrição" value={order ? statusOf(order)[0] : '—'} tone={order ? statusOf(order)[1] : undefined} />
      </dl>
      <CourseSwitcher data={data} enrollment={enrollment} />
    </section>
    <div role="tablist" aria-label="Ficha do aluno" className="flex flex-wrap gap-1 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold">{([['geral', 'Visão geral'], ['combinado', 'Combinado de ingressos']] as const).map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-11 flex-1 basis-40 rounded-md px-3 ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{label}</button>)}</div>
    {tab === 'combinado' ? <section className={`${card} p-4 sm:p-6`}><DealDetails data={data} enrollment={enrollment} /></section> : <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]">
      <div className="grid min-w-0 content-start gap-4 sm:gap-5">
        {group && <StudentSituationCard data={data} enrollment={enrollment} group={group} badges={false} />}
        {group && <AttendanceEditor data={data} enrollment={enrollment} group={group} />}
        <Commitment data={data} enrollment={enrollment} ticketsCount={tickets.length} paid={paid} />
        <SettingsCard title="Pagamentos">{order ? <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><div><b>Inscrição · {orderCode(order.id)}</b><p className={muted}>{paymentLabel(order)}</p></div><span className="flex items-center gap-3"><b className="tabular-nums">{brl(order.total)}</b><span className={`${chip} ${tones[statusOf(order)[1]]}`}>{statusOf(order)[0]}</span></span></div> : <Empty>Nenhum pagamento vinculado.</Empty>}</SettingsCard>
        <SettingsCard title="Formatura" actions={enrollment.certificate ? <span className={`${chip} ${tones.ok}`}>Certificado em {localDate(enrollment.certificate.issuedAt)}</span> : situation === 'FORMADO' && <span className={`${chip} ${tones.ok}`}>Curso concluído</span>}>{enrollment.graduation ? <dl className="grid gap-4 text-sm sm:grid-cols-3"><Info label="Nome no certificado"><b>{enrollment.graduation.certificateName}</b></Info><Info label="Par ou convidado">{enrollment.graduation.partner || '—'}</Info><Info label="Padrinhos">{[enrollment.graduation.sponsorOne, enrollment.graduation.sponsorTwo].filter(Boolean).join(' e ') || '—'}</Info></dl> : <Empty>Dados da formatura ainda não enviados.</Empty>}</SettingsCard>
        <Notes enrollment={enrollment} />
        <History data={data} enrollment={enrollment} />
      </div>
      <div className="grid min-w-0 content-start gap-4 max-lg:order-first sm:gap-5">
        <PersonalData enrollment={enrollment} />
        <TermCard data={data} enrollment={enrollment} />
        <Card enrollment={enrollment} group={group} />
        <SituationForm enrollment={enrollment} situation={situation} />
        <AccessPanel enrollment={enrollment} />
      </div>
    </div>}
  </div>;
}

// Os cursos da mesma pessoa (cadastro do aluno ou CPF): o que está em andamento primeiro, depois os já realizados.
function CourseSwitcher({ data, enrollment }: { data: LocalData; enrollment: Enrollment }) {
  const cpf = onlyDigits(enrollment.participant.cpf);
  const mine = (item: Enrollment) => item.id === enrollment.id || (enrollment.studentId ? item.studentId === enrollment.studentId : false) || (cpf.length === 11 && onlyDigits(item.participant.cpf) === cpf);
  const rows = data.enrollments.filter(mine).map(item => { const group = data.groups.find(entry => entry.id === item.groupId); const situation = situationOf(item, group); const current = item.status === 'ATIVA' && !['FORMADO', 'DESISTENTE', 'TRANSFERIDO', 'TRANCADO', 'NAO_FORMADO'].includes(situation); return { item, group, situation, current }; })
    .sort((a, b) => Number(b.current) - Number(a.current) || b.item.joinedAt.localeCompare(a.item.joinedAt));
  const ongoing = rows.filter(row => row.current);
  const past = rows.filter(row => !row.current);
  const link = ({ item, group, situation }: typeof rows[number]) => <Link key={item.id} href={appHref(`/admin/alunos/${item.id}`)} aria-current={item.id === enrollment.id ? 'page' : undefined}
    className={`flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm ${item.id === enrollment.id ? 'border-gaucho-green bg-green-50/60 ring-1 ring-gaucho-green' : 'border-[var(--line)] hover:border-gaucho-green'}`}>
    <span className="min-w-0"><b className="block truncate">{group?.title ?? 'Turma removida'}</b><span className={muted}>{group?.city ? `${group.city} · ` : ''}{localDate(item.joinedAt)}</span></span>
    {item.status === 'CANCELADA' ? <span className={`${chip} ${tones.off}`}>Cancelada</span> : <Badge situation={situation} />}
  </Link>;
  return <div className="grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
    <div className="grid content-start gap-2"><p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Curso em andamento</p>{ongoing.length ? ongoing.map(link) : <p className="rounded-xl border border-dashed border-[var(--line)] p-3 text-sm text-[var(--muted)]">Nenhum curso em andamento. <Link href={appHref('/admin/inscricoes')} className="font-bold text-gaucho-green hover:underline">Fazer nova inscrição</Link></p>}</div>
    <div className="grid content-start gap-2"><p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Cursos realizados</p>{past.length ? past.map(link) : <p className="rounded-xl border border-dashed border-[var(--line)] p-3 text-sm text-[var(--muted)]">Nenhum curso concluído ainda.</p>}</div>
  </div>;
}

function Info({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return <div className={`min-w-0 ${wide ? 'sm:col-span-2' : ''}`}><dt className={muted}>{label}</dt><dd className="mt-0.5 break-words">{children}</dd></div>;
}

function PersonalData({ enrollment }: { enrollment: Enrollment }) {
  const [showCpf, setShowCpf] = useState(false);
  const person = enrollment.participant;
  const address = [[person.address, person.number].filter(Boolean).join(', '), person.complement, person.neighborhood, [person.city, person.state].filter(Boolean).join('/')].filter(Boolean).join(' · ');
  return <SettingsCard title="Dados cadastrais"><dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
    <Info label="CPF"><span className="flex items-center gap-2"><span className="tabular-nums">{showCpf ? formatCpf(person.cpf) : maskCpf(person.cpf)}</span><button type="button" className="text-xs font-bold text-gaucho-green hover:underline" onClick={() => setShowCpf(value => !value)}>{showCpf ? 'Ocultar' : 'Mostrar'}</button></span></Info>
    <Info label="WhatsApp">{person.phone ? <a className="font-bold text-gaucho-green hover:underline" href={`https://wa.me/55${digits(person.phone)}`} target="_blank" rel="noreferrer">{formatPhone(person.phone)}</a> : '—'}</Info>
    <Info label="E-mail"><span className="break-all">{person.email || '—'}</span></Info>
    <Info label="Par">{person.partner || 'Sem par informado'}</Info>
    <Info label="Endereço" wide>{address || '—'}</Info>
  </dl></SettingsCard>;
}

function TermCard({ data, enrollment }: { data: LocalData; enrollment: Enrollment }) {
  const [collecting, setCollecting] = useState(false);
  const acceptance = currentAcceptance(data, enrollment);
  return <SettingsCard title="Termo de compromisso" actions={<span className={`${chip} ${acceptance ? tones.ok : tones.warn}`}>{acceptance ? `Assinado · ${channelLabel[acceptance.channel ?? 'ONLINE']}` : enrollment.terms.length ? 'Versão nova pendente' : 'Pendente'}</span>}
    footer={<><PrintLink compact href={docHref('termo', { id: enrollment.id })} label={acceptance ? 'Ver termo' : 'Gerar termo'} />{!acceptance && enrollment.status === 'ATIVA' && data.terms.length > 0 && <button type="button" className={small} onClick={() => setCollecting(true)}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Coletar assinatura</button>}</>}>
    {acceptance ? <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"><Info label="Versão">{acceptance.version}</Info><Info label="Assinado em">{localDate(acceptance.signedAt)}</Info><Info label="Por">{acceptance.signer}{acceptance.registeredBy ? ` · registrado por ${acceptance.registeredBy}` : ''}</Info>{acceptance.document?.code && <Info label="Código"><span className="font-mono text-xs">{acceptance.document.code}</span></Info>}</dl>
      : <p className="rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Termo ainda não assinado. Os ingressos podem ser entregues mesmo assim.</p>}
    {enrollment.terms.length > 1 && <p className={`mt-3 ${muted}`}>{enrollment.terms.length} aceites registrados no histórico.</p>}
    {collecting && <InPersonTermDialog data={data} enrollment={enrollment} onClose={() => setCollecting(false)} />}
  </SettingsCard>;
}

// Carteirinha: QR da matrícula (o mesmo da chamada, sem CPF), com o crachá para imprimir.
function Card({ enrollment, group }: { enrollment: Enrollment; group?: Group }) {
  const action = useLocalAction();
  const [src, setSrc] = useState('');
  const qr = enrollment.qr;
  const badge = enrollment.badges?.at(-1);
  useEffect(() => { if (qr) QRCode.toDataURL(qr, { width: 320, margin: 1 }).then(setSrc).catch(() => setSrc('')); }, [qr]);
  return <SettingsCard title="Carteirinha" subtitle="QR da matrícula, o mesmo da chamada. Sem CPF." bodyClassName="grid gap-4"
    footer={qr && group && <><button type="button" className={`${small} flex-1`} disabled={action.busy} onClick={() => void action.run(async () => { await printIssued([enrollment.id]); }, 'Crachá enviado para impressão.')}><FontAwesomeIcon icon={faPrint} aria-hidden="true" />{badge ? 'Imprimir de novo' : 'Imprimir crachá'}</button><span className={`${muted} flex-1`}>{badge ? `Último em ${localDate(badge.at)} · ${badge.by}` : 'Crachá ainda não impresso.'}</span></>}>
    {!qr ? <p className="text-sm text-[var(--muted)]">Esta inscrição ainda não tem QR.</p> : <>
      <div className="mx-auto grid w-full max-w-[15rem] justify-items-center gap-2 rounded-2xl border border-[var(--line)] bg-white p-4 text-center text-gaucho-ink shadow-[var(--shadow-sm)]">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gaucho-green">Curso de Danças · Coração Gaúcho</p>
        {src ? <Image src={src} alt={`QR da carteirinha de ${enrollment.participant.name}`} width={160} height={160} unoptimized className="size-40" /> : <div className="size-40 animate-pulse rounded-lg bg-[var(--soft)]" />}
        <p className="font-display text-base font-black leading-tight">{enrollment.participant.name}</p>
        {group && <p className="text-xs text-gaucho-ink/60">{group.title}{group.city ? ` · ${group.city}` : ''}</p>}
      </div>
      <p className="break-all text-center font-mono text-[11px] text-[var(--muted)]">{qr}</p>
      <Feedback {...action} />
    </>}
  </SettingsCard>;
}

function Commitment({ data, enrollment, ticketsCount, paid }: { data: LocalData; enrollment: Enrollment; ticketsCount: number; paid: number }) {
  const action = useLocalAction();
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const value = commitmentOf(group, enrollment);
  return <SettingsCard title="Ingressos e compromisso" subtitle={`Padrão da turma: ${group?.rules.quotaSize ?? 0}. O ajuste vale só para este aluno; o par mantém o próprio compromisso.`}><div className="grid gap-4">
    <dl className="grid grid-cols-3 gap-2"><Stat label="Compromisso" value={value} /><Stat label="Atribuídos" value={ticketsCount} /><Stat label="Pagos" value={paid} tone={ticketsCount && paid >= value ? 'ok' : undefined} /></dl>
    <form className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-end" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await adjustCommitment(enrollment.id, Number(fields.get('value')), String(fields.get('reason'))); form.reset(); }, 'Compromisso ajustado.'); }}>
      <Field name="value" label="Novo compromisso" type="number" min={0} max={200} defaultValue={value} required />
      <Field name="reason" label="Motivo interno (o aluno não vê)" required minLength={3} />
      <button className={secondary} disabled={action.busy}>Ajustar</button>
    </form>
    <Feedback {...action} />
    {enrollment.commitmentHistory?.length ? <ul className="divide-y divide-[var(--line)] text-sm">{enrollment.commitmentHistory.map(item => <li key={item.at} className="py-2.5"><span className="tabular-nums">{item.before} → <b>{item.after}</b></span><span className={`block ${muted}`}>{localDate(item.at)} · {item.actor} · {item.reason}</span></li>)}</ul> : null}
  </div></SettingsCard>;
}

function SituationForm({ enrollment, situation }: { enrollment: Enrollment; situation: Situation }) {
  const action = useLocalAction();
  return <SettingsCard title="Situação no curso" subtitle={enrollment.situation ? 'Definida pela equipe.' : 'Automática: inscrito, ativo depois da 1ª presença e formado quando todas as aulas da turma forem encerradas.'} actions={<Badge situation={situation} />}>
    <form className="grid gap-3" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await setSituation(enrollment.id, fields.get('situation') as Situation, String(fields.get('reason'))); form.reset(); }, 'Situação atualizada.'); }}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Mudar para<select className={inputStyle} name="situation" defaultValue={situation}>{situations.map(item => <option key={item} value={item}>{situationLabels[item]}</option>)}</select></label>
        <Field name="reason" label="Motivo" required minLength={3} />
      </div>
      <button className={`${primary} w-full sm:w-fit`} disabled={action.busy}>Salvar situação</button>
      <Feedback {...action} />
    </form>
  </SettingsCard>;
}

function Notes({ enrollment }: { enrollment: Enrollment }) {
  const action = useLocalAction();
  return <SettingsCard title="Notas de acompanhamento" subtitle="Visíveis só para a equipe."><div className="grid gap-4">
    <form className="grid gap-3" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); void action.run(async () => { await addNote(enrollment.id, String(fields.get('note'))); form.reset(); }, 'Nota registrada.'); }}>
      <label className="grid gap-1.5 text-sm font-semibold">Nova nota<textarea className={inputStyle} name="note" rows={3} required minLength={2} maxLength={1000} /></label>
      <button className={`${secondary} w-fit`} disabled={action.busy}>Adicionar nota</button>
      <Feedback {...action} />
    </form>
    {enrollment.notes?.length ? <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)] text-sm">{enrollment.notes.map(note => <li key={note.id} className="py-2.5"><p className="whitespace-pre-line">{note.text}</p><p className={`mt-0.5 ${muted}`}>{localDate(note.at)} · {note.actor}</p></li>)}</ul> : <p className={muted}>Nenhuma nota ainda.</p>}
  </div></SettingsCard>;
}

function AccessPanel({ enrollment }: { enrollment: Enrollment }) {
  const action = useLocalAction();
  const [code, setCode] = useState('');
  return <SettingsCard title="Acesso à Central do Aluno" actions={<span className={`${chip} ${enrollment.accountId ? tones.ok : tones.off}`}>{enrollment.accountId ? 'Conta vinculada' : 'Sem conta'}</span>}>
    {enrollment.accountId ? <p className="text-sm text-[var(--muted)]">O aluno acessa a Central com o próprio login.</p> : <div className="grid gap-3">
      <p className="text-sm">Esta inscrição ainda não está ligada a uma conta. Gere um convite de vínculo para enviar ao aluno.</p>
      {enrollment.status === 'ATIVA' && <button className={`${secondary} w-fit`} disabled={action.busy} onClick={() => void action.run(async () => setCode(await issueClaim(enrollment.id)))}>Gerar convite de vínculo</button>}
      {code && <p className="break-all rounded-lg bg-[var(--soft)] p-3 font-mono text-sm font-bold">Convite: {code}</p>}
      <Feedback {...action} />
    </div>}
  </SettingsCard>;
}

function History({ data, enrollment }: { data: LocalData; enrollment: Enrollment }) {
  const [all, setAll] = useState(false);
  const history = data.audit.filter(item => item.target === enrollment.id);
  const shown = all ? history.slice(0, 100) : history.slice(0, 8);
  return <SettingsCard title="Histórico" subtitle="Alterações feitas nesta inscrição, da mais recente para a mais antiga." footer={history.length > shown.length && <button type="button" className={small} onClick={() => setAll(true)}>Mostrar todo o histórico ({history.length})</button>}>
    {history.length ? <ol className="grid gap-0">{shown.map(item => { const detail = change(item.before, item.after); return <li key={item.id} className="relative border-l-2 border-[var(--line)] pb-4 pl-4 last:pb-0">
      <span aria-hidden className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-gaucho-green" />
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"><b>{item.action}</b><time className={`${muted} tabular-nums`}>{localDate(item.at)}</time></p>
      <p className={`mt-0.5 ${muted}`}>{item.actor}{detail ? ` · ${detail}` : ''}{item.reason ? ` · motivo: ${item.reason}` : ''}</p>
    </li>; })}</ol> : <Empty>Sem alterações registradas.</Empty>}
  </SettingsCard>;
}

// No cadastro do aluno: para cada inscrição ativa, a situação (pendências, ingressos, crachá, reativar e bloquear) e a presença.
function StudentCourses({ data, student }: { data: LocalData; student: Student }) {
  const enrollments = data.enrollments.filter(item => item.studentId === student.id && item.status === 'ATIVA');
  if (!enrollments.length) return <p className="mt-5 rounded-xl border border-[var(--line)] p-4 text-sm text-[var(--muted)]">Sem inscrição ativa: pendências, presença e ingressos aparecem quando o aluno estiver inscrito numa turma.</p>;
  return <div className="mt-6 grid gap-4">{enrollments.map(enrollment => { const group = data.groups.find(item => item.id === enrollment.groupId); return group && <section key={enrollment.id} className="grid gap-4">
    <h3 className="font-display text-lg font-black">{group.title}{group.city ? ` · ${group.city}` : ''}</h3>
    <StudentSituationCard data={data} enrollment={enrollment} group={group} />
    <AttendanceEditor data={data} enrollment={enrollment} group={group} />
  </section>; })}</div>;
}
