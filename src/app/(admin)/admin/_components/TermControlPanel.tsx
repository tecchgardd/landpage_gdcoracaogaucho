'use client';

import { DateField } from '@/app/_shared/components/ui/DatePicker';
import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faClockRotateLeft, faCopy, faDownload, faEnvelope, faFileArrowUp, faFileCsv, faFileShield, faGear, faHandshake, faListCheck, faPaperPlane, faSignature, faUserCheck } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { downloadAcceptance } from '@/app/_shared/components/documents/documentFiles';
import { requestTermAcceptance, uploadPhysicalTerm, type RequestOutcome } from '@/app/_shared/services/account/termAcceptanceClient';
import { signedTermDocument } from '@/app/_shared/services/local/documents';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { reportCsv } from '@/app/_shared/services/local/reports';
import { channelLabels, lastRequest, physicalTypes, previewTermRequests, quotaSituation, recordTermDelivery, requestStatus, requestStatusLabels, revokeTermRequest, termIndicators, termRows, validatePhysicalTerm, type QuotaSituation, type TermFilters, type TermRow } from '@/app/_shared/services/local/termAcceptance';
import { deliveryLabels as quotaLabels } from '@/app/_shared/services/local/courseRules';
import { formalized, methodLabels, methodOf, termState, termStateLabels, type TermState } from '@/app/_shared/services/local/termNotices';
import type { Enrollment, LocalData, PhysicalTerm, TermRequestChannel } from '@/app/_shared/services/local/types';
import { currentAcceptance, grantsOf } from '@/app/_shared/services/local/workflow';
import { AdminDialog } from './AdminDialog';
import { SendMessageLink } from './messages/SendMessageLink';
import { card, chip, docHref, Empty, firstName, maskCpf, PrintLink, Search, small, Stat, tones } from './CourseKit';
import { FilterBar, FilterSelect, sortRows, SortSelect, Th, theadClass, theadRow, useSort } from './DataTable';

// Controle dos termos de compromisso: indicadores, filtros, envio em lote do link de aceite (com resumo antes do
// disparo) e a ficha de cada aluno com todas as ações. Ninguém da equipe aceita pelo aluno: a equipe envia, coleta
// presencialmente (o próprio aluno confirma e valida o código) ou anexa o termo físico, que precisa ser validado.
const stateTone: Record<TermState, keyof typeof tones> = { PENDENTE: 'warn', ASSINADO: 'ok', ACEITO: 'ok', FISICO_PENDENTE: 'warn', FISICO_VALIDADO: 'ok', RECUSADO: 'bad' };
const quotaTone: Record<QuotaSituation, keyof typeof tones> = { ENTREGUE: 'ok', LIBERADA: 'ok', BLOQUEADA: 'bad', NAO_RECEBIDOS: 'bad', SEM_RECIBO: 'warn', AGUARDANDO_AULA: 'off', SEM_COTA: 'off' };
const dateTime = (value?: string) => value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : '—';
const download = (text: string, name: string) => { const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); const link = Object.assign(document.createElement('a'), { href: url, download: name }); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };

const sortColumns = [['aluno', 'Aluno'], ['turma', 'Turma'], ['termo', 'Termo'], ['solicitacao', 'Última solicitação'], ['ingressos', 'Ingressos']] as const;
type SortKey = typeof sortColumns[number][0];

export function TermDashboard({ data, onCollect }: { data: LocalData; onCollect: (enrollment: Enrollment) => void }) {
  const [filters, setFilters] = useState<TermFilters>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [batch, setBatch] = useState<TermRequestChannel>();
  const [managing, setManaging] = useState<string>();
  const { sort, sortBy, choose } = useSort<SortKey>('aluno');
  const filtered = useMemo(() => termRows(data, filters), [data, filters]);
  const rows = sortRows(filtered, sort, (row, key) => ({ aluno: row.enrollment.participant.name, turma: row.group, termo: termStateLabels[row.state], solicitacao: row.request ? Date.parse(row.request.createdAt) : null, ingressos: quotaLabels[row.quota] })[key], (a, b) => a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR'));
  const view = termIndicators(filtered);
  const groups = [...new Map(data.groups.map(group => [group.id, group])).values()].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const cities = [...new Set(data.groups.map(group => group.city).filter(Boolean))].sort();
  const teachers = [...new Set(data.groups.map(group => group.details?.teacher ?? '').filter(Boolean))].sort();
  const set = (patch: Partial<TermFilters>) => { setFilters(value => ({ ...value, ...patch })); setSelected([]); };
  const pickable = rows.filter(row => !formalized(row.state));
  const all = pickable.length > 0 && pickable.every(row => selected.includes(row.enrollment.id));
  const toggle = (id: string) => setSelected(value => value.includes(id) ? value.filter(item => item !== id) : [...value, id]);
  const resendable = rows.filter(row => row.state === 'PENDENTE' && row.request).map(row => row.enrollment.id);
  const exportCsv = () => {
    const chosen = selected.length ? rows.filter(row => selected.includes(row.enrollment.id)) : rows;
    download(reportCsv({ kind: 'termos', title: 'Termos', filters: '', columns: ['Aluno', 'CPF', 'Turma', 'Unidade', 'Inscrição', 'Status do termo', 'Modalidade', 'Última solicitação', 'Formalizado em', 'Protocolo', 'Ingressos'],
      rows: chosen.map(row => [row.enrollment.participant.name, maskCpf(row.enrollment.participant.cpf ?? ''), row.group, row.city, localDate(row.enrollment.joinedAt), termStateLabels[row.state], row.method ? methodLabels[row.method as keyof typeof methodLabels] : '',
        row.request ? `${channelLabels[row.request.channel]} · ${requestStatusLabels[row.requestState!]} · ${dateTime(row.request.createdAt)}` : '', row.formalizedAt ? localDate(row.formalizedAt) : '', row.protocol ?? '', quotaLabels[row.quota]]) }), `termos-${new Date().toISOString().slice(0, 10)}.csv`);
  };
  const managed = data.enrollments.find(item => item.id === managing);
  return <section className={`${card} grid gap-4 p-4 sm:p-6`} aria-labelledby="controle-termos">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="controle-termos" className="font-display text-lg font-black">Controle dos termos</h2><button type="button" className={small} onClick={exportCsv}><FontAwesomeIcon icon={faFileCsv} aria-hidden="true" />Exportar {selected.length ? `${selected.length} selecionado(s)` : 'relatório'}</button></div>
    <dl aria-label="Indicadores dos termos" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <Stat label="Total de termos" value={view.total} /><Stat label="Pendentes" value={view.pending} tone={view.pending ? 'warn' : undefined} /><Stat label="Solicitações enviadas" value={view.sent} /><Stat label="Visualizados" value={view.viewed} />
      <Stat label="Assinados manualmente" value={view.signed} tone="ok" /><Stat label="Aceitos eletronicamente" value={view.accepted} tone="ok" /><Stat label="Físicos aguardando validação" value={view.physicalPending} tone={view.physicalPending ? 'warn' : undefined} />
      <Stat label="Físicos validados" value={view.physicalValidated} tone="ok" /><Stat label="Recusados" value={view.refused} tone={view.refused ? 'bad' : undefined} />
    </dl>
    <div className="grid gap-3">
      <FilterBar>
        <Search value={filters.query ?? ''} onChange={value => set({ query: value })} label="Buscar aluno" placeholder="Nome ou CPF do aluno" />
        <FilterSelect label="Turma" value={filters.groupId ?? ''} onChange={value => set({ groupId: Number(value) || undefined })}><option value="">Todas as turmas</option>{groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}</option>)}</FilterSelect>
        <FilterSelect label="Unidade" value={filters.city ?? ''} onChange={value => set({ city: value || undefined })}><option value="">Todas as unidades</option>{cities.map(city => <option key={city} value={city}>{city}</option>)}</FilterSelect>
        <FilterSelect label="Professor" value={filters.teacher ?? ''} onChange={value => set({ teacher: value || undefined })}><option value="">Todos os professores</option>{teachers.map(name => <option key={name} value={name}>{name}</option>)}</FilterSelect>
        <FilterSelect label="Status do termo" value={filters.state ?? ''} onChange={value => set({ state: (value || undefined) as TermState })}><option value="">Todos os status</option>{Object.entries(termStateLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <FilterSelect label="Modalidade" value={filters.method ?? ''} onChange={value => set({ method: value || undefined })}><option value="">Todas as modalidades</option>{Object.entries(methodLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <FilterSelect label="Situação dos ingressos" value={filters.quota ?? ''} onChange={value => set({ quota: (value || undefined) as QuotaSituation })}><option value="">Todos os ingressos</option>{Object.entries(quotaLabels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</FilterSelect>
        <SortSelect columns={sortColumns} sort={sort} onChange={choose} />
      </FilterBar>
      <details className="text-sm" open={Boolean(filters.from || filters.to)}><summary className="cursor-pointer font-bold">Período da inscrição</summary>
        <div className="mt-3 grid max-w-xl gap-3 sm:grid-cols-2">
          <DateField label="Inscritos de" value={filters.from ?? ''} max={filters.to} onChange={from => set({ from: from || undefined })} />
          <DateField label="até" value={filters.to ?? ''} min={filters.from} onChange={to => set({ to: to || undefined })} />
        </div></details>
    </div>
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--surface-2,#f6f1e7)] p-2" role="group" aria-label="Ações em lote">
      <span className="px-1 text-sm font-bold">{selected.length} selecionado(s)</span>
      <button type="button" className={small} disabled={!selected.length} onClick={() => setBatch('WHATSAPP')}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />WhatsApp</button>
      <button type="button" className={small} disabled={!selected.length} onClick={() => setBatch('EMAIL')}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />E-mail</button>
      <button type="button" className={small} disabled={!resendable.length} onClick={() => { setSelected(resendable); setBatch('WHATSAPP'); }}><FontAwesomeIcon icon={faClockRotateLeft} aria-hidden="true" />Reenviar pendentes ({resendable.length})</button>
      <button type="button" className={small} onClick={() => set({ state: 'PENDENTE' })}><FontAwesomeIcon icon={faListCheck} aria-hidden="true" />Pendências{filters.groupId ? ' da turma' : ''}</button>
      <SendMessageLink data={data} category="TERMOS" reason="Termo pendente" ids={(selected.length ? selected : rows.map(row => row.enrollment.id)).map(id => `i:${id}`)} />
      {selected.length > 0 && <button type="button" className={small} onClick={() => setSelected([])}>Limpar seleção</button>}
    </div>
    {rows.length ? <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-0"><table aria-label="Termos por aluno" className="cg-mobile-table w-full min-w-[56rem] text-sm">
      <thead className={theadClass}><tr className={theadRow}>
        <th scope="col" className="w-10 py-3 pl-3"><input type="checkbox" aria-label="Selecionar todos os pendentes" checked={all} onChange={() => setSelected(all ? [] : pickable.map(row => row.enrollment.id))} className="h-5 w-5" /></th>
        {sortColumns.map(([key, label]) => <Th key={key} label={label} sortKey={key} sort={sort} onSort={sortBy} />)}<th scope="col" className="pr-3"><span className="sr-only">Ações</span></th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{rows.map(row => <tr key={row.enrollment.id} className="align-middle">
        <td data-label="Selecionar" className="py-3 pl-3"><input type="checkbox" aria-label={`Selecionar ${row.enrollment.participant.name}`} disabled={formalized(row.state)} checked={selected.includes(row.enrollment.id)} onChange={() => toggle(row.enrollment.id)} className="h-5 w-5" /></td>
        <td data-label="Aluno" className="px-3 py-3"><b>{row.enrollment.participant.name}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(row.enrollment.participant.cpf ?? '')} · inscrito em {localDate(row.enrollment.joinedAt)}</span></td>
        <td data-label="Turma" className="px-3 text-xs">{row.group}<span className="block text-[var(--muted)]">{row.city}</span></td>
        <td data-label="Termo" className="px-3"><span className={`${chip} ${tones[stateTone[row.state]]}`}>{termStateLabels[row.state]}</span>{row.formalizedAt && <span className="mt-1 block text-xs text-[var(--muted)]">{methodLabels[row.method as keyof typeof methodLabels]} · {localDate(row.formalizedAt)}</span>}</td>
        <td data-label="Última solicitação" className="px-3 text-xs">{row.request ? <>{channelLabels[row.request.channel]} · <b>{requestStatusLabels[row.requestState!]}</b><span className="block text-[var(--muted)]">{dateTime(row.request.createdAt)}</span></> : '—'}</td>
        <td data-label="Ingressos" className="px-3"><span className={`${chip} ${tones[quotaTone[row.quota]]}`}>{quotaLabels[row.quota]}</span></td>
        <td data-label="Ações" className="pr-3 text-right"><button type="button" className={small} onClick={() => setManaging(row.enrollment.id)}><FontAwesomeIcon icon={faGear} aria-hidden="true" />Gerenciar</button></td>
      </tr>)}</tbody>
    </table></div> : <Empty>Nenhum aluno com esses filtros.</Empty>}
    {batch && <BatchDialog data={data} ids={selected} channel={batch} onClose={() => setBatch(undefined)} onDone={() => setSelected([])} />}
    {managed && <TermStudentDialog data={data} enrollment={managed} onClose={() => setManaging(undefined)} onCollect={() => { setManaging(undefined); onCollect(managed); }} />}
  </section>;
}

// Disparo em lote: resumo (quem recebe, quem fica de fora e por quê) e confirmação antes de enviar.
function BatchDialog({ data, ids, channel, onClose, onDone }: { data: LocalData; ids: string[]; channel: TermRequestChannel; onClose: () => void; onDone: () => void }) {
  const action = useLocalAction();
  const [outcome, setOutcome] = useState<RequestOutcome>();
  const plan = useMemo(() => previewTermRequests(data, ids, channel), [data, ids, channel]);
  const send = () => void action.run(async () => { const result = await requestTermAcceptance(plan.ready, channel); setOutcome(result); onDone(); });
  return <AdminDialog wide title={`Enviar link de aceite por ${channelLabels[channel]}`} subtitle={`${ids.length} aluno(s) selecionado(s)`} busy={action.busy} onClose={onClose}
    footer={outcome ? <button type="button" className={primary} onClick={onClose}>Concluir</button> : <><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={primary} disabled={action.busy || !plan.ready.length} onClick={send}><FontAwesomeIcon icon={faPaperPlane} className="mr-2" aria-hidden="true" />{action.busy ? 'Enviando…' : `Confirmar envio para ${plan.ready.length}`}</button></>}>
    <div className="grid gap-3 text-sm">
      {!outcome && <>
        <p><b>{plan.ready.length}</b> aluno(s) vão receber um link individual (válido por 72 horas). O link anterior de cada um deixa de valer. Quem já regularizou o termo não recebe nada.</p>
        {plan.skipped.length > 0 && <details open className="rounded-xl border border-amber-300/60 bg-amber-50 p-3"><summary className="cursor-pointer font-bold text-amber-900">{plan.skipped.length} ficam de fora</summary><ul className="mt-2 grid gap-1">{plan.skipped.map(item => <li key={item.enrollmentId}><b>{item.name || 'Inscrição'}</b>: {item.reason}</li>)}</ul></details>}
      </>}
      {outcome && <ManualSends outcome={outcome} />}
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

// Resultado do envio: o que saiu pela API e, do que não saiu (canal não configurado, falha, link copiado), os links para
// a equipe enviar à mão e registrar o envio.
function ManualSends({ outcome }: { outcome: RequestOutcome }) {
  const action = useLocalAction();
  const [done, setDone] = useState<string[]>([]);
  const sent = outcome.created.filter(item => item.delivered).length, manual = outcome.created.filter(item => !item.delivered && item.link);
  const mark = (item: RequestOutcome['created'][number]) => void action.run(async () => { await recordTermDelivery([{ requestId: item.requestId, enrollmentId: item.enrollmentId, ok: true }]); setDone(value => [...value, item.requestId]); });
  const copy = (link: string) => void action.run(() => navigator.clipboard.writeText(link), 'Link copiado.');
  return <div className="grid gap-3">
    {sent > 0 && <p className="rounded-lg bg-green-50 p-3 font-semibold text-gaucho-green">{sent} solicitação(ões) enviada(s) automaticamente.</p>}
    {outcome.skipped.length > 0 && <p className="text-[var(--muted)]">{outcome.skipped.length} ficaram de fora: {outcome.skipped.map(item => `${item.name} (${item.reason})`).join('; ')}</p>}
    {manual.length > 0 && <><p className="font-semibold">{serverDataMode ? 'Abra o link ou a mensagem, envie pelo aplicativo e registre o envio. O aluno precisa de e-mail para receber o código.' : 'Demonstração: abra o WhatsApp ou o e-mail com a mensagem pronta e registre o envio.'}</p>
      <ul className="grid gap-2">{manual.map(item => <li key={item.requestId} className="grid gap-2 rounded-xl border border-[var(--line)] p-3">
        <span><b>{item.name}</b>{item.error && <span className="block text-xs text-red-700">{item.error}</span>}</span>
        <input readOnly aria-label={`Link de ${item.name}`} className={`${inputStyle} font-mono text-xs`} value={item.link} onFocus={event => event.target.select()} />
        <span className="flex flex-wrap gap-2">
          {item.phone && item.channel !== 'EMAIL' && <a className={small} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${item.phone}?text=${encodeURIComponent(item.message?.text ?? item.link ?? '')}`}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />Abrir WhatsApp</a>}
          {item.email && item.channel === 'EMAIL' && <a className={small} href={`mailto:${item.email}?subject=${encodeURIComponent(item.message?.title ?? '')}&body=${encodeURIComponent(item.message?.text ?? '')}`}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />Abrir e-mail</a>}
          {item.channel === 'PRESENCIAL' && <a className={small} target="_blank" rel="noopener noreferrer" href={item.link}><FontAwesomeIcon icon={faHandshake} aria-hidden="true" />Abrir página de aceite</a>}
          <button type="button" className={small} onClick={() => copy(item.link!)}><FontAwesomeIcon icon={faCopy} aria-hidden="true" />Copiar link</button>
          {item.channel !== 'PRESENCIAL' && <button type="button" className={small} disabled={action.busy || done.includes(item.requestId)} onClick={() => mark(item)}><FontAwesomeIcon icon={faUserCheck} aria-hidden="true" />{done.includes(item.requestId) ? 'Envio registrado' : 'Registrar envio'}</button>}
        </span>
      </li>)}</ul></>}
    <Feedback error={action.error} message={action.message} />
  </div>;
}

function fileHref(physical: PhysicalTerm) {
  if (serverDataMode) return `/api/termos/fisico/${physical.id}`;
  if (!physical.file.dataUrl) return '';
  const [head, body] = physical.file.dataUrl.split(',');
  return URL.createObjectURL(new Blob([Uint8Array.from(atob(body ?? ''), char => char.charCodeAt(0))], { type: head.slice(5).split(';')[0] }));
}

// Ficha do termo do aluno: dados, situação, ações (conforme a permissão) e histórico completo.
export function TermStudentDialog({ data, enrollment, onClose, onCollect }: { data: LocalData; enrollment: Enrollment; onClose: () => void; onCollect: () => void }) {
  const action = useLocalAction();
  const [outcome, setOutcome] = useState<RequestOutcome>();
  const [attach, setAttach] = useState(false);
  const [file, setFile] = useState<File>();
  const [signedOn, setSignedOn] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [decision, setDecision] = useState('');
  const canManage = grantsOf(data).includes('termos');
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const term = data.terms.at(-1);
  const state = termState(data, enrollment), acceptance = currentAcceptance(data, enrollment), request = lastRequest(enrollment);
  const pending = enrollment.physicalTerms?.find(item => item.status === 'AGUARDANDO' && item.version === term?.version);
  const live = (enrollment.termRequests ?? []).filter(item => ['CRIADA', 'ENVIADA', 'VISUALIZADA', 'FALHOU'].includes(requestStatus(item)));
  const done = formalized(state);
  const ask = (channel: TermRequestChannel) => void action.run(async () => {
    const result = await requestTermAcceptance([enrollment.id], channel);
    setOutcome(result);
    if (channel === 'LINK' && result.created[0]?.link) await navigator.clipboard.writeText(result.created[0].link).catch(() => undefined);
    if (result.skipped.length) throw new Error(result.skipped[0].reason);
  }, channel === 'LINK' ? 'Link criado e copiado.' : channel === 'PRESENCIAL' ? 'Página de aceite pronta: abra no aparelho e entregue ao aluno.' : 'Solicitação criada.');
  const upload = () => void action.run(async () => { if (!file) throw new Error('Escolha o arquivo do termo assinado.'); await uploadPhysicalTerm({ enrollmentId: enrollment.id, signedOn, note, file }); setAttach(false); setFile(undefined); setNote(''); }, 'Termo físico anexado. Ele libera os ingressos só depois de validado.');
  const decide = (approve: boolean) => pending && void action.run(() => validatePhysicalTerm(enrollment.id, pending.id, approve, decision), approve ? 'Termo físico validado.' : 'Termo físico recusado.');
  const history = [
    ...(enrollment.termRequests ?? []).map(item => ({ at: item.createdAt, text: `Solicitação por ${channelLabels[item.channel]}${item.to ? ` (${item.to})` : ''} por ${item.createdBy} · ${requestStatusLabels[requestStatus(item)]}${item.sentAt ? ` · enviada ${dateTime(item.sentAt)}` : ''}${item.viewedAt ? ` · vista ${dateTime(item.viewedAt)}` : ''}${item.completedAt ? ` · ${item.outcome === 'RECUSADO' ? 'recusada' : 'concluída'} ${dateTime(item.completedAt)}` : ''}${item.revokedAt ? ` · revogada (${item.reason})` : ''}${item.failure ? ` · ${item.failure}` : ''}` })),
    ...(enrollment.physicalTerms ?? []).map(item => ({ at: item.uploadedAt, text: `Termo físico (assinado em ${localDate(`${item.signedOn}T12:00:00`)}) anexado por ${item.uploadedBy} · ${item.status === 'AGUARDANDO' ? 'aguardando validação' : `${item.status === 'VALIDADO' ? 'validado' : 'recusado'} por ${item.validatedBy}${item.decision ? ` (${item.decision})` : ''}`}` })),
    ...enrollment.terms.map(item => ({ at: item.signedAt, text: `Versão ${item.version}: ${methodLabels[methodOf(item)]}${item.document?.code ? ` · ${item.document.code}` : ''}${item.registeredBy ? ` · ${item.registeredBy}` : ''}` })),
    ...(enrollment.termRefusal ? [{ at: enrollment.termRefusal.at, text: `Recusou a versão ${enrollment.termRefusal.version}${enrollment.termRefusal.reason ? `: ${enrollment.termRefusal.reason}` : ''}` }] : []),
    ...(data.audit ?? []).filter(item => item.target === enrollment.id && /termo|aceite|código|solicitação/i.test(item.action)).map(item => ({ at: item.at, text: `${item.action}${item.after ? ` · ${item.after}` : ''}` }))
  ].sort((a, b) => b.at.localeCompare(a.at));
  const info: Array<[string, string]> = [['Aluno', enrollment.participant.name], ['CPF', canManage ? enrollment.participant.cpf ?? '—' : maskCpf(enrollment.participant.cpf ?? '')], ['Telefone', enrollment.participant.phone || '—'], ['E-mail', enrollment.participant.email || '—'],
    ['Turma', group ? `${group.title} · ${group.city}` : '—'], ['Inscrição', localDate(enrollment.joinedAt)], ['Versão do termo', term ? String(term.version) : '—'], ['Status', termStateLabels[state]],
    ['Modalidade', acceptance ? methodLabels[methodOf(acceptance)] : '—'], ['Última solicitação', request ? `${channelLabels[request.channel]} · ${requestStatusLabels[requestStatus(request)]} · ${dateTime(request.createdAt)}` : '—'],
    ['Formalizado em', acceptance ? dateTime(acceptance.signedAt) : '—'], ['Ingressos', quotaLabels[quotaSituation(data, enrollment)]]];
  return <AdminDialog wide title="Termo de compromisso" subtitle={enrollment.participant.name} busy={action.busy} onClose={onClose} footer={<button type="button" className={secondary} onClick={onClose}>Fechar</button>}>
    <div className="grid gap-4 text-sm">
      <dl className="grid gap-x-4 gap-y-2 rounded-xl bg-[var(--surface-2,#f6f1e7)] p-3 sm:grid-cols-2">{info.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{label}</dt><dd className="break-words font-semibold">{value}</dd></div>)}</dl>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Ações do termo">
        <PrintLink compact href={docHref('termo', { id: enrollment.id })} label="Visualizar termo" />
        {acceptance && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => downloadAcceptance(acceptance, signedTermDocument(acceptance), enrollment.physicalTerms?.find(item => item.id === acceptance.document?.physicalId)))}><FontAwesomeIcon icon={faDownload} aria-hidden="true" />Baixar documento</button>}
        {!done && term && enrollment.status === 'ATIVA' && <>
          <button type="button" className={small} onClick={onCollect}><FontAwesomeIcon icon={faSignature} aria-hidden="true" />Abrir assinatura manual</button>
          <button type="button" className={small} disabled={action.busy || !!pending} onClick={() => ask('PRESENCIAL')}><FontAwesomeIcon icon={faHandshake} aria-hidden="true" />Coletar aceite presencial</button>
          <button type="button" className={small} disabled={action.busy || !!pending} onClick={() => ask('WHATSAPP')}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />{request ? 'Reenviar' : 'Enviar'} por WhatsApp</button>
          <button type="button" className={small} disabled={action.busy || !!pending} onClick={() => ask('EMAIL')}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />{request ? 'Reenviar' : 'Enviar'} por e-mail</button>
          <button type="button" className={small} disabled={action.busy || !!pending} onClick={() => ask('LINK')}><FontAwesomeIcon icon={faCopy} aria-hidden="true" />Copiar link individual</button>
          {!pending && <button type="button" className={small} aria-expanded={attach} onClick={() => setAttach(value => !value)}><FontAwesomeIcon icon={faFileArrowUp} aria-hidden="true" />Anexar termo físico</button>}
        </>}
        {live.map(item => <button key={item.id} type="button" className={small} disabled={action.busy} onClick={() => { const reason = window.prompt('Revogar o link pendente? Informe o motivo (opcional):'); if (reason !== null) void action.run(() => revokeTermRequest(enrollment.id, item.id, reason), 'Solicitação revogada.'); }}><FontAwesomeIcon icon={faBan} aria-hidden="true" />Revogar {channelLabels[item.channel].toLowerCase()}</button>)}
      </div>
      <p className="text-xs text-[var(--muted)]">A equipe não aceita pelo aluno: na coleta presencial, o próprio aluno lê, marca as declarações e digita o código enviado ao contato dele.</p>
      {attach && <div className="grid gap-2 rounded-xl border border-[var(--line)] p-3">
        <p className="font-bold">Anexar termo assinado no papel</p>
        <label className="grid gap-1 font-semibold">Arquivo (PDF, JPG ou PNG, até 5 MB)<input type="file" accept={Object.keys(physicalTypes).join(',')} onChange={event => setFile(event.target.files?.[0])} className="text-sm" /></label>
        <DateField label="Data da assinatura" value={signedOn} max={new Date()} onChange={setSignedOn} />
        <label className="grid gap-1 font-semibold">Observações<input className={inputStyle} maxLength={300} value={note} onChange={event => setNote(event.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy || !file} onClick={upload}>Anexar</button><button type="button" className={secondary} onClick={() => setAttach(false)}>Cancelar</button></div>
        <p className="text-xs text-[var(--muted)]">O arquivo original fica guardado sem alterações. Os ingressos só são liberados depois da validação por quem tem a permissão Termos.</p>
      </div>}
      {pending && <div className="grid gap-2 rounded-xl border border-amber-300/60 bg-amber-50 p-3">
        <p className="font-bold text-amber-900">Termo físico aguardando validação</p>
        <p>Enviado por {pending.uploadedBy} em {dateTime(pending.uploadedAt)} · assinado em {localDate(`${pending.signedOn}T12:00:00`)} · {pending.file.name} ({Math.ceil(pending.file.size / 1024)} KB){pending.note ? ` · ${pending.note}` : ''}</p>
        <p className="break-all font-mono text-xs">SHA-256 {pending.file.sha256}</p>
        {canManage ? <>
          <a className={small} target="_blank" rel="noopener noreferrer" href={fileHref(pending)}><FontAwesomeIcon icon={faFileShield} aria-hidden="true" />Abrir arquivo original</a>
          <label className="grid gap-1 font-semibold">Observação da validação (obrigatória para recusar)<input className={inputStyle} maxLength={300} value={decision} onChange={event => setDecision(event.target.value)} /></label>
          <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={action.busy} onClick={() => decide(true)}>Validar termo físico</button><button type="button" className={secondary} disabled={action.busy} onClick={() => decide(false)}>Recusar</button></div>
        </> : <p className="text-xs">A validação é feita por quem tem a permissão Termos.</p>}
      </div>}
      {outcome && <ManualSends outcome={outcome} />}
      <Feedback error={action.error} message={action.message} />
      <details className="rounded-xl border border-[var(--line)] p-3"><summary className="cursor-pointer font-bold">Histórico ({history.length})</summary>
        {history.length ? <ol className="mt-2 grid gap-1.5">{history.map((item, index) => <li key={index} className="grid gap-0.5 sm:grid-cols-[9rem_1fr]"><span className="text-xs text-[var(--muted)]">{dateTime(item.at)}</span><span>{item.text}</span></li>)}</ol> : <p className="mt-2 text-[var(--muted)]">Sem registros.</p>}
      </details>
    </div>
  </AdminDialog>;
}

export type { TermRow };
