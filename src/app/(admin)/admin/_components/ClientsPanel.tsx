'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faCheck, faClockRotateLeft, faEnvelope, faFileCsv, faFileExport, faKey, faPen, faPlus, faRotateLeft, faTriangleExclamation, faUserGraduate, faUserSlash } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { sendClientInvite, type InviteOutcome } from '@/app/_shared/services/account/clientInviteClient';
import { accessStatus, accessStatusLabels, archiveCheck, archiveClient, canClient, clientStatus, clientStatusLabels, internalEmail, makeClientStudent, originLabels, originOf, pendingFields, pendingLabels, reactivateClient, registerClientExport, regularizationReport, setClientAccess, studentOfClient, type AccessStatus, type ClientStatus } from '@/app/_shared/services/local/clients';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { reportCsv } from '@/app/_shared/services/local/reports';
import { accountMatches } from '@/app/_shared/services/local/search';
import { accountWelcome } from '@/app/_shared/services/local/welcome';
import type { Account, ClientOrigin, LocalData } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { BulkImportDialog } from './BulkImportDialog';
import { ClientDialog } from './ClientForm';
import { SendMessageLink } from './messages/SendMessageLink';
import { card, chip, Empty, formatPhone, maskCpf, Search, SendButtons, small, tones } from './CourseKit';
import { faBagShopping, faClipboardList, faComments, faEye } from '@fortawesome/free-solid-svg-icons';
import { RowMenu } from './RowMenu';
import { FilterBar, FilterSelect, sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

export { ClientDialog } from './ClientForm';
export const accessLabel = (account: Account) => account.username ?? (internalEmail(account.profile.email) ? '' : account.profile.email);
const accessTone: Record<AccessStatus, keyof typeof tones> = { SEM_ACESSO: 'off', CONVITE_PENDENTE: 'warn', CONVITE_EXPIRADO: 'bad', ATIVO: 'ok', DESATIVADO: 'bad' };
const statusTone: Record<ClientStatus, keyof typeof tones> = { ATIVO: 'ok', INCOMPLETO: 'warn', ARQUIVADO: 'off' };
const day = (iso?: string) => iso ? new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '—';
const moment = (iso?: string) => iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : '—';
const pageSize = 25;

export function AccessChip({ account }: { account?: Account }) {
  const status = account ? accessStatus(account) : 'SEM_ACESSO';
  return <span className={`${chip} ${tones[accessTone[status]]}`}>{status === 'ATIVO' && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}{accessStatusLabels[status]}{account?.mustChangePassword && status === 'ATIVO' ? ' · senha temporária' : ''}</span>;
}
const StatusChip = ({ account }: { account: Account }) => { const status = clientStatus(account); return <span className={`${chip} ${tones[statusTone[status]]}`}>{clientStatusLabels[status]}</span>; };

type Indicator = 'TODOS' | 'ATIVOS' | 'ALUNOS' | 'ACESSO' | 'SEM_ACESSO' | 'INCOMPLETOS' | 'ARQUIVADOS';
type Filters = { query: string; student: '' | 'SIM' | 'NAO'; access: '' | AccessStatus; status: '' | ClientStatus; origin: '' | ClientOrigin; from: string; to: string };
const blankFilters: Filters = { query: '', student: '', access: '', status: '', origin: '', from: '', to: '' };
const indicatorFilters: Record<Indicator, Partial<Filters>> = { TODOS: {}, ATIVOS: { status: 'ATIVO' }, ALUNOS: { student: 'SIM' }, ACESSO: { access: 'ATIVO' }, SEM_ACESSO: { access: 'SEM_ACESSO' }, INCOMPLETOS: { status: 'INCOMPLETO' }, ARQUIVADOS: { status: 'ARQUIVADO' } };
type Tab = 'dados' | 'cursos' | 'compras' | 'acesso' | 'comunicacoes' | 'historico';

const sortColumns = [['cliente', 'Cliente'], ['contato', 'Contato'], ['aluno', 'Aluno'], ['acesso', 'Acesso'], ['situacao', 'Situação'], ['cadastro', 'Cadastro']] as const;
type SortKey = typeof sortColumns[number][0];

export function ClientsPanel({ data }: { data: LocalData }) {
  const [filters, setFilters] = useState<Filters>(blankFilters);
  const [page, setPage] = useState(0);
  const { sort, sortBy, choose } = useSort<SortKey>('cliente', false, () => setPage(0));
  const [editing, setEditing] = useState<{ id: string; context?: 'regularizacao' } | null>(null);
  const [viewing, setViewing] = useState<{ id: string; tab: Tab } | null>(null);
  const [archiving, setArchiving] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState(false);
  const action = useLocalAction();
  const can = { create: canClient(data, 'cadastrar'), edit: canClient(data, 'editar'), access: canClient(data, 'acesso'), student: canClient(data, 'aluno'), archive: canClient(data, 'arquivar'), reactivate: canClient(data, 'reativar'), export: canClient(data, 'exportar') };
  const counts = useMemo(() => {
    const all = data.accounts;
    const live = all.filter(item => !item.archived);
    return { TODOS: all.length, ATIVOS: live.filter(item => clientStatus(item) === 'ATIVO').length, ALUNOS: live.filter(item => studentOfClient(data, item.id)).length, ACESSO: live.filter(item => accessStatus(item) === 'ATIVO').length,
      SEM_ACESSO: live.filter(item => accessStatus(item) === 'SEM_ACESSO').length, INCOMPLETOS: live.filter(item => clientStatus(item) === 'INCOMPLETO').length, ARQUIVADOS: all.length - live.length } satisfies Record<Indicator, number>;
  }, [data]);
  const filtered = useMemo(() => data.accounts.filter(item => {
    const status = clientStatus(item);
    if (filters.status ? status !== filters.status : status === 'ARQUIVADO') return false;
    if (filters.access && accessStatus(item) !== filters.access) return false;
    if (filters.student && Boolean(studentOfClient(data, item.id)) !== (filters.student === 'SIM')) return false;
    if (filters.origin && originOf(item) !== filters.origin) return false;
    const created = item.createdAt?.slice(0, 10);
    if ((filters.from || filters.to) && (!created || (filters.from && created < filters.from) || (filters.to && created > filters.to))) return false;
    return accountMatches(filters.query, item);
  }), [data, filters]);
  const clients = sortRows(filtered, sort, (item, key) => ({ cliente: item.profile.name || null, contato: item.profile.phone ? formatPhone(item.profile.phone) : null, aluno: studentOfClient(data, item.id) ? 0 : 1,
    acesso: accessStatusLabels[accessStatus(item)], situacao: clientStatusLabels[clientStatus(item)], cadastro: item.createdAt ? Date.parse(item.createdAt) : null })[key], (a, b) => (a.profile.name || '').localeCompare(b.profile.name || '', 'pt-BR'));
  const pages = Math.max(1, Math.ceil(clients.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = clients.slice(current * pageSize, current * pageSize + pageSize);
  const update = (next: Partial<Filters>) => { setFilters(value => ({ ...value, ...next })); setPage(0); };
  const pick = (indicator: Indicator) => { setFilters({ ...blankFilters, query: filters.query, ...indicatorFilters[indicator] }); setPage(0); setReport(false); };
  const active = (indicator: Indicator) => Object.entries({ ...blankFilters, query: filters.query, ...indicatorFilters[indicator] }).every(([key, value]) => filters[key as keyof Filters] === value);
  const exportCsv = () => void action.run(async () => {
    await registerClientExport(clients.length, Object.entries(filters).filter(([, value]) => value).map(([key, value]) => `${key}=${key === 'query' ? '…' : value}`).join(' '));
    const rows = clients.map(item => [item.profile.name, formatCpf(item.profile.cpf), formatPhone(item.profile.phone), internalEmail(item.profile.email) ? '' : item.profile.email, studentOfClient(data, item.id) ? 'Sim' : 'Não', accessStatusLabels[accessStatus(item)], clientStatusLabels[clientStatus(item)], originLabels[originOf(item)], day(item.createdAt), item.profile.city]);
    download(`clientes-${new Date().toISOString().slice(0, 10)}.csv`, reportCsv({ kind: 'alunos', title: 'Clientes', filters: '', columns: ['Nome', 'CPF', 'WhatsApp', 'E-mail', 'Aluno', 'Acesso', 'Situação', 'Origem', 'Cadastro', 'Cidade'], rows }));
  }, 'Lista exportada.');
  const toStudent = (id: string) => void action.run(() => makeClientStudent(id), 'Perfil de aluno criado: o cliente já aparece na busca de inscrições.');
  const resend = (id: string) => void action.run(async () => { const sent = await sendClientInvite(id); setNotice(inviteText(sent)); });
  const reactivate = (id: string) => void action.run(() => reactivateClient(id), 'Cliente reativado.');
  const indicators: Array<[Indicator, string]> = [['TODOS', 'Total'], ['ATIVOS', 'Ativos'], ['ALUNOS', 'Com perfil de aluno'], ['ACESSO', 'Acesso ativo'], ['SEM_ACESSO', 'Sem acesso'], ['INCOMPLETOS', 'Cadastros incompletos'], ['ARQUIVADOS', 'Arquivados']];
  return <div className="grid gap-4">
    <section aria-label="Indicadores de clientes" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">{indicators.map(([key, label]) => <button key={key} type="button" aria-pressed={active(key)} onClick={() => pick(key)} className={`${card} grid min-h-11 gap-0.5 p-3 text-left hover:border-gaucho-green ${active(key) ? 'border-gaucho-green ring-2 ring-gaucho-green/30' : ''}`}>
      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{label}</span><b className="font-display text-2xl">{counts[key]}</b></button>)}</section>
    <section className={`${card} grid gap-3 p-3 sm:p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-[var(--muted)]">{clients.length} cliente(s)</span>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          {can.create && <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setImporting(true); }}><FontAwesomeIcon icon={faFileCsv} className="mr-2" aria-hidden="true" />Importar</button>}
          <SendMessageLink data={data} subject="CLIENTE" category="CLIENTES" ids={clients.map(item => `c:${item.id}`)} className={`${secondary} whitespace-nowrap max-sm:flex-1 gap-2`} />
          {can.export && <button type="button" className={`${secondary} whitespace-nowrap max-sm:flex-1`} disabled={action.busy || !clients.length} onClick={exportCsv}><FontAwesomeIcon icon={faFileExport} className="mr-2" aria-hidden="true" />Exportar</button>}
          <button type="button" aria-pressed={report} className={`${secondary} whitespace-nowrap max-sm:flex-1`} onClick={() => setReport(value => !value)}><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" aria-hidden="true" />Regularização</button>
          {can.create && <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setEditing({ id: '' }); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar cliente</button>}
        </div>
      </div>
      <FilterBar>
        <Search value={filters.query} onChange={query => update({ query })} label="Buscar cliente" placeholder="Nome, CPF, WhatsApp ou e-mail" />
        <FilterSelect label="Perfil de aluno" value={filters.student} onChange={value => update({ student: value as Filters['student'] })}><option value="">Alunos e não alunos</option><option value="SIM">É aluno</option><option value="NAO">Não é aluno</option></FilterSelect>
        <FilterSelect label="Acesso" value={filters.access} onChange={value => update({ access: value as Filters['access'] })}><option value="">Todos os acessos</option>{Object.entries(accessStatusLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <FilterSelect label="Situação" value={filters.status} onChange={value => update({ status: value as Filters['status'] })}><option value="">Ativos e incompletos</option>{Object.entries(clientStatusLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <FilterSelect label="Origem" value={filters.origin} onChange={value => update({ origin: value as Filters['origin'] })}><option value="">Todas as origens</option>{Object.entries(originLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <SortSelect columns={sortColumns} sort={sort} onChange={choose} />
      </FilterBar>
      <details className="text-sm" open={Boolean(filters.from || filters.to)}>
        <summary className="cursor-pointer font-bold">Período do cadastro</summary>
        <div className="mt-3 grid max-w-xl gap-3 sm:grid-cols-2">
          <Field label="Cadastro de" type="date" value={filters.from} onChange={event => update({ from: event.target.value })} />
          <Field label="até" type="date" value={filters.to} onChange={event => update({ to: event.target.value })} />
        </div>
      </details>
      {Object.entries(filters).some(([key, value]) => key !== 'query' && value) && <button type="button" className="w-fit text-xs font-bold underline" onClick={() => { setFilters({ ...blankFilters, query: filters.query }); setPage(0); }}>Limpar filtros</button>}
    </section>
    {(notice || action.error || action.message) && <Feedback message={notice || action.message} error={action.error} />}
    {importing && <BulkImportDialog data={data} kind="clientes" onClose={() => setImporting(false)} onDone={message => { setImporting(false); setNotice(message); }} />}
    {report ? <RegularizationReport data={data} canEdit={can.edit} onEdit={id => setEditing({ id, context: 'regularizacao' })} /> : clients.length ? <section className={`${card} p-3 sm:p-0`}>
      <table aria-label="Clientes" className="cg-mobile-table w-full text-sm">
        <thead className={theadClass}><tr className={theadRow}>{sortColumns.map(([key, label], index) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} first={index === 0} />)}<th scope="col" className="pr-5"><span className="sr-only">Ações</span></th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{visible.map(client => { const profile = client.profile; const student = studentOfClient(data, client.id); const status = accessStatus(client); return <tr key={client.id} className="align-middle">
          <td data-label="Cliente" className="py-3 pl-5"><button type="button" className="text-left font-bold leading-tight hover:underline" onClick={() => setViewing({ id: client.id, tab: 'dados' })}>{profile.name || 'Sem nome'}</button><span className="block text-xs text-[var(--muted)]">CPF {profile.cpf ? maskCpf(profile.cpf) : 'pendente'}</span></td>
          <td data-label="Contato" className="px-3 text-xs">{profile.phone ? formatPhone(profile.phone) : 'Sem WhatsApp'}<span className="block max-w-[14rem] truncate text-[var(--muted)]" title={profile.email}>{internalEmail(profile.email) ? 'Sem e-mail' : profile.email}</span></td>
          <td data-label="Aluno" className="px-3 text-xs">{student ? <span className="font-semibold"><FontAwesomeIcon icon={faUserGraduate} className="mr-1" aria-hidden="true" />Aluno</span> : <span className="text-[var(--muted)]">Não</span>}</td>
          <td data-label="Acesso" className="px-3"><AccessChip account={client} />{client.access?.invite?.status === 'FALHOU' && status === 'CONVITE_PENDENTE' && <span className="mt-1 block text-[11px] font-bold text-red-700">Envio falhou</span>}</td>
          <td data-label="Situação" className="px-3"><StatusChip account={client} /></td>
          <td data-label="Cadastro" className="px-3 text-xs">{day(client.createdAt)}<span className="block text-[var(--muted)]">{originLabels[originOf(client)]}</span></td>
          <td data-label="Ações" className="pr-3 text-right"><RowMenu label={`Ações de ${profile.name}`} title={profile.name || 'Cliente'} items={[
            { label: 'Visualizar cliente', icon: faEye, strong: true, onSelect: () => setViewing({ id: client.id, tab: 'dados' }) },
            can.edit && !client.archived && { label: client.provisional || pendingFields(profile).length ? 'Regularizar cadastro' : 'Editar cadastro', icon: faPen, onSelect: () => { setNotice(''); setEditing({ id: client.id, context: client.provisional ? 'regularizacao' : undefined }); } },
            can.student && !student && !client.archived && { label: 'Cadastrar como aluno', icon: faUserGraduate, onSelect: () => toStudent(client.id) },
            can.access && { label: 'Gerenciar acesso', icon: faKey, onSelect: () => setViewing({ id: client.id, tab: 'acesso' }) },
            can.access && (status === 'CONVITE_PENDENTE' || status === 'CONVITE_EXPIRADO') && { label: 'Reenviar convite', icon: faEnvelope, onSelect: () => resend(client.id) },
            { label: 'Consultar inscrições', icon: faClipboardList, onSelect: () => setViewing({ id: client.id, tab: 'cursos' }) },
            { label: 'Consultar compras', icon: faBagShopping, onSelect: () => setViewing({ id: client.id, tab: 'compras' }) },
            { label: 'Enviar mensagem', icon: faComments, onSelect: () => setViewing({ id: client.id, tab: 'comunicacoes' }) },
            can.archive && !client.archived && { label: 'Arquivar', icon: faBoxArchive, danger: true, onSelect: () => setArchiving(client.id) },
            can.reactivate && client.archived && { label: 'Reativar', icon: faRotateLeft, onSelect: () => reactivate(client.id) }
          ]} /></td>
        </tr>; })}</tbody>
      </table>
      {pages > 1 && <nav aria-label="Páginas" className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] p-3 text-sm">
        <span className="text-[var(--muted)]">{current * pageSize + 1}–{Math.min(clients.length, (current + 1) * pageSize)} de {clients.length}</span>
        <span className="flex gap-2"><button type="button" className={small} disabled={current === 0} onClick={() => setPage(current - 1)}>Anterior</button><button type="button" className={small} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Próxima</button></span>
      </nav>}
    </section> : <Empty>{Object.values(filters).some(Boolean) ? 'Nenhum cliente com esses filtros.' : 'Nenhum cliente cadastrado ainda. Cadastre aqui ou pelo site: quem cria a conta no site já aparece nesta lista.'}</Empty>}
    {editing && <ClientDialog data={data} client={data.accounts.find(item => item.id === editing.id)} context={editing.context ?? 'cliente'} onClose={() => setEditing(null)}
      onExisting={id => setEditing({ id })} onSaved={message => { setEditing(null); setNotice(message); }} />}
    {viewing && data.accounts.some(item => item.id === viewing.id) && <ClientDetails data={data} client={data.accounts.find(item => item.id === viewing.id)!} tab={viewing.tab} onTab={tab => setViewing({ ...viewing, tab })} onClose={() => setViewing(null)}
      onEdit={() => { setEditing({ id: viewing.id }); setViewing(null); }} />}
    {archiving && <ArchiveDialog data={data} client={data.accounts.find(item => item.id === archiving)!} onClose={() => setArchiving(null)} onDone={message => { setArchiving(null); setNotice(message); }} />}
  </div>;
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const inviteText = (sent: InviteOutcome) => sent.delivered ? `Convite enviado para ${sent.email} (vale até ${moment(sent.expiresAt)}).` : `O convite foi gerado, mas o e-mail não saiu (${sent.error ?? 'falha no envio'}). Tente reenviar${sent.link ? ` ou envie este link à pessoa: ${sent.link}` : ''}.`;


// Menu de ações por linha: lista de botões num <details> (teclado e leitor de tela sem biblioteca).

function RegularizationReport({ data, canEdit, onEdit }: { data: LocalData; canEdit: boolean; onEdit: (id: string) => void }) {
  const rows = regularizationReport(data);
  return <section className={`${card} grid gap-3 p-4`} aria-label="Relatório de regularização">
    <div><h3 className="font-display text-lg font-black">Relatório de regularização</h3><p className="text-sm text-[var(--muted)]">Cadastros com CPF ou WhatsApp ausente, inválido ou de preenchimento, CPF repetido e e-mail interno. Nada é excluído nem juntado automaticamente: confira com a pessoa e regularize.</p></div>
    {rows.length ? <ul className="divide-y divide-[var(--line)]">{rows.map(({ account, issues }) => <li key={account.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
      <span className="min-w-0"><b className="block">{account.profile.name || 'Sem nome'}</b><span className="text-xs text-[var(--muted)]">{issues.join(' · ')}</span></span>
      {canEdit && <button type="button" className={small} onClick={() => onEdit(account.id)}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Regularizar</button>}
    </li>)}</ul> : <p className="text-sm font-semibold text-gaucho-green">Nenhum cadastro precisa de regularização.</p>}
  </section>;
}

function ClientDetails({ data, client, tab, onTab, onClose, onEdit }: { data: LocalData; client: Account; tab: Tab; onTab: (tab: Tab) => void; onClose: () => void; onEdit: () => void }) {
  const tabs: Array<[Tab, string]> = [['dados', 'Dados pessoais'], ['cursos', 'Cursos e inscrições'], ['compras', 'Compras e ingressos'], ['acesso', 'Acesso à plataforma'], ['comunicacoes', 'Comunicações'], ['historico', 'Histórico']];
  const profile = client.profile;
  const student = studentOfClient(data, client.id);
  const enrollments = data.enrollments.filter(item => item.accountId === client.id || (student && item.studentId === student.id));
  const enrollmentIds = new Set(enrollments.map(item => item.id));
  return <AdminDialog wide title={profile.name || 'Cliente'} subtitle={`${clientStatusLabels[clientStatus(client)]} · ${accessStatusLabels[accessStatus(client)]}${student ? ' · aluno' : ''}`} onClose={onClose}
    footer={<><button type="button" className={secondary} onClick={onClose}>Fechar</button>{canClient(data, 'editar') && !client.archived && <button type="button" className={primary} onClick={onEdit}><FontAwesomeIcon icon={faPen} className="mr-2" aria-hidden="true" />Editar cadastro</button>}</>}>
    <div role="tablist" aria-label="Seções do cliente" className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1">{tabs.map(([key, label]) => <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => onTab(key)} className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-sm font-bold ${tab === key ? 'bg-gaucho-green text-white' : 'border border-[var(--line)] hover:border-gaucho-green'}`}>{label}</button>)}</div>
    <div role="tabpanel" className="grid gap-3 text-sm">
      {tab === 'dados' && <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{([
        ['CPF', profile.cpf ? (canClient(data, 'editar') ? formatCpf(profile.cpf) : maskCpf(profile.cpf)) : 'Pendente'], ['WhatsApp', profile.phone ? formatPhone(profile.phone) : 'Pendente'], ['E-mail', internalEmail(profile.email) ? 'Não informado' : profile.email],
        ['Nascimento', profile.birthDate ? profile.birthDate.split('-').reverse().join('/') : '—'], ['Endereço', [profile.address && `${profile.address}${profile.number ? `, ${profile.number}` : ''}`, profile.complement, profile.neighborhood, profile.city && `${profile.city}/${profile.state}`].filter(Boolean).join(' · ') || '—'],
        ['Origem', originLabels[originOf(client)]], ['Cadastrado em', `${moment(client.createdAt)}${client.createdBy ? ` por ${client.createdBy}` : ''}`], ['Atualizado em', `${moment(client.updatedAt)}${client.updatedBy ? ` por ${client.updatedBy}` : ''}`],
        ['Pendências', client.provisional ? `Provisório: ${client.provisional.reason} (${pendingFields(profile).map(item => pendingLabels[item]).join(', ') || 'regularizável'})` : pendingFields(profile).map(item => pendingLabels[item]).join(', ') || 'Nenhuma'],
        ['Arquivado', client.archived ? `${moment(client.archived.at)} por ${client.archived.by}: ${client.archived.reason}` : 'Não'], ['Observações', client.notes || '—']
      ] as Array<[string, string]>).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{label}</dt><dd className="break-words">{value}</dd></div>)}</dl>}
      {tab === 'cursos' && <>
        <p>{student ? <><b>Perfil de aluno</b> desde {day(student.createdAt)}{student.partner ? ` · par: ${student.partner}` : ''}.</> : 'Ainda não é aluno. O perfil de aluno não cria inscrição.'}</p>
        {enrollments.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{enrollments.map(item => { const group = data.groups.find(entry => entry.id === item.groupId); return <li key={item.id} className="flex flex-wrap justify-between gap-2 px-3 py-2"><span><b>{group?.title ?? `Turma ${item.groupId}`}</b><span className="block text-xs text-[var(--muted)]">{group?.city} · inscrição em {day(item.joinedAt)}</span></span><span className={`${chip} ${item.status === 'ATIVA' ? tones.ok : tones.off}`}>{item.status === 'ATIVA' ? 'Ativa' : 'Cancelada'}</span></li>; })}</ul> : <p className="text-[var(--muted)]">Nenhuma inscrição.</p>}
      </>}
      {tab === 'compras' && <ClientPurchases data={data} client={client} enrollmentIds={enrollmentIds} />}
      {tab === 'acesso' && <AccessManager data={data} client={client} />}
      {tab === 'comunicacoes' && <>
        <div className="flex flex-wrap gap-2"><SendButtons phone={profile.phone} email={internalEmail(profile.email) ? '' : profile.email} {...accountWelcome(data, client)} target={{ clientId: client.id }} /></div>
        {pendingFields(profile).includes('whatsapp') && <p className="text-xs font-bold text-amber-800">WhatsApp pendente ou inválido: mensagens automáticas não são enviadas.</p>}
        <ul className="divide-y divide-[var(--line)]">{data.notices.filter(item => item.accountId === client.id || (item.enrollmentId && enrollmentIds.has(item.enrollmentId))).slice(0, 40).map(item => <li key={item.key} className="py-2"><b>{item.title}</b><span className="block text-xs text-[var(--muted)]">{moment(item.at)}{item.whatsapp ? ` · WhatsApp: ${item.whatsapp.status.toLowerCase()}` : ''}{item.status === 'CANCELADA' ? ' · cancelada' : ''}</span></li>)}</ul>
      </>}
      {tab === 'historico' && <ul className="divide-y divide-[var(--line)]">{data.audit.filter(item => item.target === client.id || (student && item.target === student.id)).slice(0, 60).map(item => <li key={item.id} className="py-2"><b>{item.action}</b><span className="block text-xs text-[var(--muted)]">{moment(item.at)} · {item.by ?? item.actor}{item.before || item.after ? ` · ${[item.before, item.after].filter(Boolean).join(' → ')}` : ''}{item.reason ? ` · ${item.reason}` : ''}</span></li>)}</ul>}
    </div>
  </AdminDialog>;
}

function ClientPurchases({ data, client, enrollmentIds }: { data: LocalData; client: Account; enrollmentIds: Set<string> }) {
  const orders = data.orders.filter(item => item.accountId === client.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const tickets = data.tickets.filter(item => item.accountId === client.id || (item.enrollmentId && enrollmentIds.has(item.enrollmentId)));
  return <>
    <h4 className="font-bold">Pedidos</h4>
    {orders.length ? <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">{orders.map(order => <li key={order.id} className="flex flex-wrap justify-between gap-2 px-3 py-2"><span><b>#{order.id}</b> · {day(order.createdAt)}<span className="block text-xs text-[var(--muted)]">{order.items.map(item => item.name).filter(Boolean).join(', ')}</span></span><span>{brl(order.total)} · {orderStatus(order).toLowerCase()}</span></li>)}</ul> : <p className="text-[var(--muted)]">Nenhum pedido.</p>}
    <h4 className="font-bold">Ingressos</h4>
    {tickets.length ? <p>{tickets.length} ingresso(s): {tickets.filter(item => item.finance === 'PAGO').length} pago(s), {tickets.filter(item => item.access === 'UTILIZADO').length} usado(s) na portaria, {tickets.filter(item => item.finance === 'CANCELADO').length} cancelado(s).</p> : <p className="text-[var(--muted)]">Nenhum ingresso.</p>}
  </>;
}

function AccessManager({ data, client }: { data: LocalData; client: Account }) {
  const action = useLocalAction();
  const [reason, setReason] = useState('');
  const [outcome, setOutcome] = useState('');
  const status = accessStatus(client);
  const invite = client.access?.invite;
  const can = canClient(data, 'acesso');
  const hasEmail = !internalEmail(client.profile.email);
  const send = () => void action.run(async () => { const sent = await sendClientInvite(client.id); setOutcome(inviteText(sent)); });
  return <div className="grid gap-3">
    <dl className="grid gap-2 sm:grid-cols-2">
      <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Situação</dt><dd><AccessChip account={client} /></dd></div>
      <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">E-mail de acesso</dt><dd>{hasEmail ? client.profile.email : 'Sem e-mail: cadastre para liberar'}</dd></div>
      <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Último acesso</dt><dd>{client.access?.lastLoginAt ? moment(client.access.lastLoginAt) : 'Não registrado'}</dd></div>
      {invite && <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Convite</dt><dd>{invite.status === 'ENVIADO' ? `Enviado em ${moment(invite.sentAt)}` : invite.status === 'FALHOU' ? `Falhou: ${invite.error ?? ''}` : 'Gerado'} · vale até {moment(invite.expiresAt)} · {invite.attempts} envio(s)</dd></div>}
      {client.access?.disabled && <div className="sm:col-span-2"><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Desativado</dt><dd>{moment(client.access.disabled.at)} por {client.access.disabled.by}: {client.access.disabled.reason}</dd></div>}
    </dl>
    {!can ? <p className="text-[var(--muted)]">Seu perfil só consulta o acesso.</p> : client.archived ? <p className="text-[var(--muted)]">Cliente arquivado: reative o cadastro para mexer no acesso.</p> : <div className="flex flex-wrap gap-2">
      {status !== 'DESATIVADO' && hasEmail && <button type="button" className={secondary} disabled={action.busy} onClick={send}><FontAwesomeIcon icon={faEnvelope} className="mr-2" aria-hidden="true" />{status === 'SEM_ACESSO' ? 'Liberar acesso (enviar convite)' : status === 'ATIVO' ? 'Enviar link para nova senha' : 'Reenviar convite'}</button>}
      {status === 'DESATIVADO' && <button type="button" className={secondary} disabled={action.busy} onClick={() => void action.run(() => setClientAccess(client.id, true), 'Acesso reativado.')}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />Reativar acesso</button>}
    </div>}
    {can && !client.archived && status !== 'DESATIVADO' && status !== 'SEM_ACESSO' && <fieldset className="grid gap-2 rounded-xl border border-[var(--line)] p-3"><legend className="px-1 text-sm font-bold">Desativar acesso</legend>
      <p className="text-xs text-[var(--muted)]">Encerra as sessões e impede o login. Não exclui o cliente nem mexe em inscrições, pagamentos ou ingressos.</p>
      <Field label="Motivo" value={reason} maxLength={300} onChange={event => setReason(event.target.value)} />
      <div><button type="button" className={secondary} disabled={action.busy || reason.trim().length < 3} onClick={() => void action.run(() => setClientAccess(client.id, false, reason), 'Acesso desativado e sessões encerradas.').then(() => setReason(''))}><FontAwesomeIcon icon={faUserSlash} className="mr-2" aria-hidden="true" />Desativar acesso</button></div>
    </fieldset>}
    {client.mustChangePassword && <p className="text-xs"><FontAwesomeIcon icon={faKey} className="mr-1" aria-hidden="true" />Acesso antigo com senha temporária: a pessoa troca no primeiro login, ou envie o link para nova senha.</p>}
    <Feedback error={action.error} message={outcome || action.message} />
  </div>;
}

function ArchiveDialog({ data, client, onClose, onDone }: { data: LocalData; client: Account; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [reason, setReason] = useState('');
  const issues = archiveCheck(data, client.id);
  const blocked = issues.some(item => item.blocking);
  return <AdminDialog title="Arquivar cliente" subtitle={client.profile.name} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || blocked || reason.trim().length < 3} onClick={() => void action.run(async () => { await archiveClient(client.id, reason); return true; }).then(ok => { if (ok) onDone(`${client.profile.name} arquivado. O histórico continua disponível; reative quando precisar.`); })}><FontAwesomeIcon icon={faBoxArchive} className="mr-2" aria-hidden="true" />Arquivar</button></>}>
    <div className="grid gap-3 text-sm">
      <p>O arquivamento preserva inscrições, pedidos, ingressos e documentos, e impede novas inscrições e acessos até a reativação. Nada é excluído.</p>
      {issues.length ? <ul className="grid gap-1.5">{issues.map(item => <li key={item.kind} className={`rounded-lg border px-3 py-2 ${item.blocking ? 'border-red-300 bg-red-50 text-red-900' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>{item.blocking ? <b>Impede: </b> : <b>Aviso: </b>}{item.text}</li>)}</ul> : <p className="font-semibold text-gaucho-green"><FontAwesomeIcon icon={faClockRotateLeft} className="mr-1" aria-hidden="true" />Sem pendências.</p>}
      <Field label="Motivo" value={reason} maxLength={300} onChange={event => setReason(event.target.value)} />
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
