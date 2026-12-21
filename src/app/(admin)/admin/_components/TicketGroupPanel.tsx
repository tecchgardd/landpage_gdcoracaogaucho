'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faFileCsv, faGift, faPen, faSliders, faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { dealSummary, settlementDeadline } from '@/app/_shared/services/local/courseRules';
import { currentAcceptance, grantsOf } from '@/app/_shared/services/local/workflow';
import { enrollmentMatches, ticketMatches } from '@/app/_shared/services/local/search';
import { numberRanges } from '@/app/_shared/services/local/tickets';
import type { Group, LocalData } from '@/app/_shared/services/local/types';
import { card, chip, Empty, maskCpf, Search, small, tones } from './CourseKit';
import { TicketEditorDialog, ticketSituation, type TicketSection } from './TicketEditorDialog';
import { TicketDealDialog } from './TicketDealPanel';
import { TicketExportDialog } from './TicketExportDialog';
import { CourtesyChip } from './CourtesyDialog';

const situations = ['Aguardando entrega', 'Não recebidos', 'Aguardando acerto', 'Acerto parcial', 'Acerto em análise', 'Prazo vencido', 'Isento (cortesia)', 'Acertado'];
const columns = [['nome', 'Nome'], ['cpf', 'CPF'], ['termo', 'Termo'], ['entrega', 'Entrega'], ['numeros', 'Nº dos ingressos'], ['situacao', 'Situação'], ['acertados', 'Acertados']] as const;
type SortKey = typeof columns[number][0];
// Assinatura do recebimento dos ingressos (recibo da entrega), separada do termo: sem ingressos, assinada, parcial ou pendente.
const deliveryOf = (summary: { linked: number; received: number }) => !summary.linked ? { key: 'sem', label: 'Sem entrega', tone: 'off' as const, rank: 0 }
  : summary.received >= summary.linked ? { key: 'assinada', label: 'Assinada', tone: 'ok' as const, rank: 3 }
  : summary.received ? { key: 'parcial', label: `Parcial ${summary.received}/${summary.linked}`, tone: 'warn' as const, rank: 2 } : { key: 'pendente', label: 'Não assinada', tone: 'warn' as const, rank: 1 };
const firstNumber = (tickets: LocalData['tickets']) => Math.min(...tickets.map(item => item.number ?? Infinity));

export function QuotaGroup({ data, group, groups, onPick }: { data: LocalData; group: Group; groups: Group[]; onPick: (id: number) => void }) {
  const [editing, setEditing] = useState<{ id: string; section?: TicketSection } | null>(null);
  const finance = grantsOf(data).includes('financeiro');
  const [editingDeal, setEditingDeal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [query, setQuery] = useState('');
  const [situation, setSituation] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [deliveryFilter, setDeliveryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'nome', desc: false });
  const [notice, setNotice] = useState('');
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  const all = students.map(enrollment => {
    const tickets = data.tickets.filter(item => item.enrollmentId === enrollment.id && item.kind !== 'CORTESIA' && item.finance !== 'CANCELADO');
    const summary = dealSummary(data, enrollment);
    return { enrollment, tickets, summary, paid: tickets.filter(item => item.finance === 'PAGO').length, open: tickets.filter(item => item.finance === 'ABERTO').length, review: tickets.filter(item => item.finance === 'RESERVADO').length, courtesy: tickets.filter(item => item.kind === 'CORTESIA' && item.finance === 'PAGO').length, signed: Boolean(currentAcceptance(data, enrollment)), delivery: deliveryOf(summary), situation: ticketSituation(summary, tickets) };
  });
  const sortValue = (row: typeof all[number]): string | number => ({ nome: row.enrollment.participant.name, cpf: row.enrollment.participant.cpf ?? '', termo: row.signed ? 1 : 0, entrega: row.delivery.rank, numeros: firstNumber(row.tickets),
    situacao: situations.indexOf(row.situation[0]), acertados: row.paid / Math.max(1, row.tickets.length || row.summary.expected) })[sort.key];
  const compare = (a: typeof all[number], b: typeof all[number]) => { const x = sortValue(a), y = sortValue(b); return typeof x === 'string' || typeof y === 'string' ? String(x).localeCompare(String(y), 'pt-BR') : x === y ? 0 : x < y ? -1 : 1; };
  // Sem nº de ingresso fica sempre no fim; empate desempata pelo nome.
  const rows = all.filter(row => (!situation || row.situation[0] === situation) && (!termFilter || (termFilter === 'assinado' ? row.signed : !row.signed)) && (!deliveryFilter || row.delivery.key === deliveryFilter || (deliveryFilter === 'pendente' && row.delivery.key === 'parcial')) && (enrollmentMatches(query, row.enrollment) || row.tickets.some(ticket => ticketMatches(query, data, ticket))))
    .sort((a, b) => (sort.key === 'numeros' && (firstNumber(a.tickets) === Infinity) !== (firstNumber(b.tickets) === Infinity) ? (firstNumber(a.tickets) === Infinity ? 1 : -1) : (sort.desc ? -1 : 1) * compare(a, b)) || a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR'));
  const sortBy = (key: SortKey) => { setSort(current => ({ key, desc: current.key === key && !current.desc })); setPage(1); };
  const event = data.events.find(item => item.id === group.rules.eventId);
  const dueAt = settlementDeadline(data, group);
  const completed = all.filter(row => row.enrollment.courtesy?.tickets || (row.tickets.length > 0 && row.paid === row.tickets.length)).length;
  const pages = Math.max(1, Math.ceil(rows.length / 20));
  const currentPage = Math.min(page, pages);
  const visible = rows.slice((currentPage - 1) * 20, currentPage * 20);
  const target = data.enrollments.find(item => item.id === editing?.id);
  return <section className={`${card} grid gap-5 p-4 sm:p-6`}>
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.id} onChange={event => onPick(Number(event.target.value))}>{groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}</select></label>
      <button type="button" className={`${secondary} min-h-11 gap-2 max-sm:flex-1`} aria-haspopup="dialog" onClick={() => setEditingDeal(true)}><FontAwesomeIcon icon={faSliders} aria-hidden="true" />Regras da turma</button>
      <button type="button" className={`${primary} min-h-11 gap-2 max-sm:flex-1`} aria-haspopup="dialog" onClick={() => setExporting(true)}><FontAwesomeIcon icon={faFileCsv} aria-hidden="true" />Exportar lista</button>
    </div>
    <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3 text-sm"><b>{event?.title ?? 'Baile não definido'}</b><span>{group.details?.initialTickets ?? 10} por aluno</span><span>Compromisso de venda: <b>{group.rules.quotaSize}</b></span><span>Acerto até <b>{dueAt ? localDate(dueAt) : 'data a definir'}</b></span></div>
    <dl className="grid grid-cols-1 divide-y divide-[var(--line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">{[['Alunos', all.length], ['Com acerto pendente', all.length - completed], ['Acerto concluído ou isento', completed]].map(([label, count]) => <div key={label} className="flex items-center gap-3 px-3 py-3"><dt className="order-2 text-sm text-[var(--muted)]">{label}</dt><dd className="order-1 font-display text-3xl font-black tabular-nums">{count}</dd></div>)}</dl>
    <Feedback message={notice} />
    <div className="flex flex-wrap gap-3"><Search value={query} onChange={value => { setQuery(value); setPage(1); }} label="Buscar ingressos" placeholder="Buscar por nome, CPF ou nº do ingresso" />
      <label className="min-w-0 flex-1 basis-44 sm:max-w-60"><span className="sr-only">Situação dos ingressos</span><select className={inputStyle} value={situation} onChange={event => { setSituation(event.target.value); setPage(1); }}><option value="">Todas as situações</option>{situations.map(label => <option key={label}>{label}</option>)}</select></label>
      <label className="min-w-0 flex-1 basis-40 sm:max-w-52"><span className="sr-only">Situação do termo</span><select className={inputStyle} value={termFilter} onChange={event => { setTermFilter(event.target.value); setPage(1); }}><option value="">Todos os termos</option><option value="assinado">Assinado</option><option value="pendente">Não assinado</option></select></label>
      <label className="min-w-0 flex-1 basis-40 sm:max-w-56"><span className="sr-only">Assinatura da entrega</span><select className={inputStyle} value={deliveryFilter} onChange={event => { setDeliveryFilter(event.target.value); setPage(1); }}><option value="">Todas as entregas</option><option value="assinada">Entrega assinada</option><option value="pendente">Entrega não assinada</option><option value="sem">Sem entrega</option></select></label>
      <label className="min-w-0 flex-1 basis-44 sm:hidden"><span className="sr-only">Ordenar por</span><select className={inputStyle} value={`${sort.key}:${sort.desc ? 'desc' : 'asc'}`} onChange={event => { const [key, order] = event.target.value.split(':'); setSort({ key: key as SortKey, desc: order === 'desc' }); setPage(1); }}>
        {columns.flatMap(([key, label]) => [<option key={`${key}:asc`} value={`${key}:asc`}>Ordenar: {label} ↑</option>, <option key={`${key}:desc`} value={`${key}:desc`}>Ordenar: {label} ↓</option>])}</select></label>
    </div>
    {rows.length ? <><div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-0"><table aria-label="Ingressos por aluno" className="cg-mobile-table w-full min-w-[62rem] text-sm">
      <thead className="text-left text-xs font-bold text-[var(--muted)]"><tr className="border-y border-[var(--line)] bg-[var(--soft)]">{columns.map(([key, label], index) => <th key={key} scope="col" aria-sort={sort.key === key ? (sort.desc ? 'descending' : 'ascending') : 'none'} className={index ? 'px-1' : 'pl-3'}>
        <button type="button" onClick={() => sortBy(key)} title={`Ordenar por ${label}`} className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-2 hover:bg-[var(--line)]/40 hover:text-[var(--ink)] ${sort.key === key ? 'text-[var(--ink)]' : ''}`}>{label}<FontAwesomeIcon icon={sort.key !== key ? faSort : sort.desc ? faSortDown : faSortUp} className={sort.key === key ? '' : 'opacity-40'} aria-hidden="true" /></button></th>)}<th className="pr-5 text-right"><span className="sr-only">Editar</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{visible.map(row => {
        const total = row.tickets.length || row.summary.expected;
        const [label, tone] = row.situation;
        const numbers = row.tickets.flatMap(item => item.number ? [item.number] : []).sort((a, b) => a - b);
        return <tr key={row.enrollment.id} className="align-middle">
          <td data-label="Nome" className="py-4 pl-5 font-bold">{row.enrollment.participant.name}{row.enrollment.courtesy && <CourtesyChip courtesy={row.enrollment.courtesy} className="mt-1 flex w-fit font-normal" />}</td>
          <td data-label="CPF" className="whitespace-nowrap px-3 tabular-nums text-[var(--muted)]">{maskCpf(row.enrollment.participant.cpf)}</td>
          <td data-label="Termo" className="px-3"><span className={`${chip} ${tones[row.signed ? 'ok' : 'warn']}`}>{row.signed ? 'Assinado' : 'Não assinado'}</span></td>
          <td data-label="Entrega" className="px-3"><span className={`${chip} ${tones[row.delivery.tone]}`} title="Assinatura do recebimento dos ingressos">{row.delivery.label}</span></td>
          <td data-label="Nº dos ingressos" className="px-3 tabular-nums">{numbers.length ? numberRanges(numbers) : '—'}</td>
          <td data-label="Situação" className="px-3"><span className={`${chip} ${tones[tone]}`}>{label}</span></td>
          <td data-label="Acertados" className="px-3"><span className="grid w-20 gap-1.5"><b className="tabular-nums">{row.paid}/{total}</b><span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[var(--line)]"><span className="block h-full rounded-full bg-gaucho-green" style={{ width: `${total ? Math.min(100, row.paid / total * 100) : 0}%` }} /></span>{(row.open > 0 || row.review > 0 || row.courtesy > 0) && <span className="whitespace-nowrap text-xs text-[var(--muted)]">{[row.open ? `${row.open} sem baixa` : '', row.review ? `${row.review} em análise` : '', row.courtesy ? `${row.courtesy} cortesia` : ''].filter(Boolean).join(' · ')}</span>}</span></td>
          <td data-label="Ações" className="pr-5 text-right"><span className="inline-flex flex-wrap justify-end gap-2">{finance && row.open > 0 && <button type="button" className={`${small} min-h-11`} aria-label={`Dar baixa nos ingressos de ${row.enrollment.participant.name}`} aria-haspopup="dialog" onClick={() => setEditing({ id: row.enrollment.id, section: 'acerto' })}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Dar baixa</button>}{finance && <button type="button" className={`${small} min-h-11`} aria-label={`Lançar cortesia de ingressos para ${row.enrollment.participant.name}`} aria-haspopup="dialog" onClick={() => setEditing({ id: row.enrollment.id, section: 'cortesia' })}><FontAwesomeIcon icon={faGift} aria-hidden="true" />Cortesia</button>}<button type="button" className={`${small} min-h-11 border-gaucho-green text-gaucho-green`} aria-label={`Editar ingressos de ${row.enrollment.participant.name}`} aria-haspopup="dialog" onClick={() => setEditing({ id: row.enrollment.id })}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar</button></span></td>
        </tr>;
      })}</tbody>
    </table></div><div className="flex flex-wrap items-center justify-between gap-3 text-sm"><p role="status" className="text-[var(--muted)]">Mostrando {(currentPage - 1) * 20 + 1}–{Math.min(currentPage * 20, rows.length)} de {rows.length} alunos</p><nav aria-label="Páginas de ingressos" className="flex items-center gap-3"><button type="button" className={small} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Anterior</button><span>{currentPage} de {pages}</span><button type="button" className={small} disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Próxima</button></nav></div></> : <Empty>{all.length ? 'Nenhum aluno com essa busca ou situação.' : 'Nenhum aluno inscrito nesta turma.'}</Empty>}
    <p className="text-xs text-[var(--muted)]">Acertados = ingressos com baixa / ingressos atribuídos ao aluno; abaixo, os que estão sem baixa ou em análise. Antes da entrega, o total mostra a quantidade prevista. O compromisso mínimo de venda permanece separado.</p>
    {target && <TicketEditorDialog key={target.id} data={data} enrollment={target} group={group} initial={editing?.section} onClose={() => setEditing(null)} />}
    {editingDeal && <TicketDealDialog data={data} group={group} onClose={() => setEditingDeal(false)} onSaved={message => { setNotice(message); setEditingDeal(false); }} />}
    {exporting && <TicketExportDialog data={data} groupId={group.id} eventId={event?.id} onClose={() => setExporting(false)} />}
  </section>;
}
