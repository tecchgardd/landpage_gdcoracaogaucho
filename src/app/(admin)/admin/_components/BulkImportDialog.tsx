'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faDownload, faFileCsv, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { importClients, importEnrollments, importLimit, importStudents, planImport, rowsFromCsv, templateCsv, type ImportKind, type ImportRow, type RowPlan } from '@/app/_shared/services/local/bulkImport';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import { signupExpired } from '@/app/_shared/services/local/catalog';
import type { StaffEnrollmentPayment } from '@/app/_shared/services/local/commerce';
import { staffPaymentLabels, staffPayments, type LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, maskCpf, tones } from './CourseKit';

const copy: Record<ImportKind, { title: string; what: string; done: string }> = {
  clientes: { title: 'Importar clientes', what: 'Cada linha vira um cliente. CPF já cadastrado é mantido como está.', done: 'clientes cadastrados' },
  alunos: { title: 'Importar alunos', what: 'Cada linha vira um aluno (e o cliente, se ainda não existir). Par e padrinhos vêm das colunas da planilha.', done: 'alunos cadastrados' },
  inscricoes: { title: 'Importar inscrições', what: 'Cada linha vira uma inscrição na turma escolhida (criando o cliente e o aluno, se preciso).', done: 'inscrições feitas' }
};
const statusLabel = { NOVO: ['Será cadastrado', 'ok'], EXISTENTE: ['Já existe', 'off'], ERRO: ['Com erro', 'bad'] } as const;
const download = (name: string, content: string) => { const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url); };
const errorsCsv = (errors: RowPlan[]) => '﻿' + ['Linha;Nome;CPF;Motivo', ...errors.map(item => [item.line, item.name, item.cpf, item.detail].map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(';'))].join('\r\n');

export function BulkImportDialog({ data, kind, onClose, onDone }: { data: LocalData; kind: ImportKind; onClose: () => void; onDone: (message: string) => void }) {
  const action = useLocalAction();
  const [file, setFile] = useState('');
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [problem, setProblem] = useState('');
  const [groupId, setGroupId] = useState(0);
  const [payment, setPayment] = useState<StaffEnrollmentPayment | ''>('');
  const [welcome, setWelcome] = useState(false);
  const [unpaid, setUnpaid] = useState<StaffEnrollmentPayment>('LINK');
  const [pasted, setPasted] = useState('');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [edited, setEdited] = useState<number[]>([]);
  const [result, setResult] = useState<{ created: number; existing: number; errors: RowPlan[] } | null>(null);
  const groups = data.groups.filter(group => isCurrent(group) && group.status !== 'ENCERRADO' && !signupExpired(group)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const needsGroup = kind === 'inscricoes' && (!groupId || !payment);
  const hasPaid = kind === 'inscricoes' && rows.some(row => row.paid !== undefined);
  const options = { groupId, payment: payment || undefined, unpaid: hasPaid ? unpaid : undefined };
  const edit = (line: number, field: 'name' | 'cpf' | 'phone', value: string) => { setEdited(list => list.includes(line) ? list : [...list, line]); setRows(list => list.map(row => row.line === line ? { ...row, [field]: value } : row)); };
  const rowOf = (line: number) => rows.find(row => row.line === line);
  let plans: RowPlan[] = [], planError = '';
  if (rows.length && !needsGroup) { try { plans = planImport(data, kind, rows, options); } catch (caught) { planError = (caught as Error).message; } }
  const count = (status: RowPlan['status']) => plans.filter(item => item.status === status).length;
  const read = async (selected?: File) => {
    setResult(null); setProblem(''); setRows([]); setFile(selected?.name ?? '');
    if (!selected) return;
    if (selected.size > 2_000_000) { setProblem('O arquivo passa de 2 MB. Divida a planilha em partes menores.'); return; }
    const bytes = new Uint8Array(await selected.arrayBuffer());
    let content = new TextDecoder('utf-8').decode(bytes);
    if (content.includes('�')) content = new TextDecoder('windows-1252').decode(bytes);
    load(content);
  };
  const load = (content: string) => {
    setProblem(''); setRows([]); setEdited([]);
    const parsed = rowsFromCsv(content);
    if (parsed.missing.length) { setProblem(`Faltam as colunas: ${parsed.missing.join(', ')}. Baixe o modelo para ver o formato.`); return; }
    if (!parsed.rows.length) { setProblem('A planilha não tem linhas abaixo do cabeçalho.'); return; }
    if (parsed.rows.length > importLimit) { setProblem(`A planilha tem ${parsed.rows.length} linhas. Importe no máximo ${importLimit} por vez.`); return; }
    setRows(parsed.rows);
    setProblem([parsed.assumedName && `A primeira coluna (“${parsed.assumedName}”) foi lida como o nome.`, parsed.ignored.length && `Colunas ignoradas: ${parsed.ignored.join(', ')}.`, kind !== 'inscricoes' && parsed.rows.some(row => row.paid !== undefined) && 'A coluna de pagamento só é usada na importação de inscrições.'].filter(Boolean).join(' '));
  };
  const run = () => void action.run(async () => {
    const outcome = await (kind === 'clientes' ? importClients(rows, { ...options, welcome }) : kind === 'alunos' ? importStudents(rows, { ...options, welcome }) : importEnrollments(rows, { ...options, welcome }));
    setResult(outcome);
    return outcome;
  });
  const ready = count('NOVO');
  return <AdminDialog wide title={copy[kind].title} subtitle={copy[kind].what} busy={action.busy} onClose={onClose}
    footer={result ? <button type="button" className={primary} onClick={() => onDone(`${result.created} ${copy[kind].done} pela planilha.`)}>Concluir</button> : <>
      <button type="button" className={`${secondary} sm:mr-auto`} onClick={() => download('modelo-importacao-coracao-gaucho.csv', templateCsv())}><FontAwesomeIcon icon={faDownload} className="mr-2" aria-hidden="true" />Baixar modelo</button>
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button>
      <button type="button" className={primary} disabled={action.busy || !ready || Boolean(planError)} onClick={run}>{ready ? `Importar ${ready} ${ready === 1 ? 'linha' : 'linhas'}` : 'Importar'}</button>
    </>}>
    {result ? <div className="grid gap-4">
      <p className="flex items-start gap-2 text-base font-bold text-gaucho-green"><FontAwesomeIcon icon={faCircleCheck} className="mt-1" aria-hidden="true" />{result.created} {copy[kind].done}. {result.existing ? `${result.existing} já existiam e ficaram como estavam.` : ''}</p>
      {result.errors.length > 0 && <div className="grid gap-2 rounded-xl border border-red-300/60 bg-red-50 p-4 text-sm text-red-900">
        <p className="font-bold"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" aria-hidden="true" />{result.errors.length} {result.errors.length === 1 ? 'linha ficou' : 'linhas ficaram'} de fora.</p>
        <button type="button" className={`${secondary} w-fit`} onClick={() => download('linhas-com-erro.csv', errorsCsv(result.errors))}><FontAwesomeIcon icon={faDownload} className="mr-2" aria-hidden="true" />Baixar as linhas com erro</button>
      </div>}
    </div> : <div className="grid gap-4">
      <ol className="grid gap-1 rounded-xl bg-[var(--soft)] p-4 text-sm text-[var(--ink-2)]">
        <li>1. Baixe o modelo e preencha uma pessoa por linha. Obrigatórios: <b>Nome completo, CPF e Telefone com DDD</b>.</li>
        <li>2. Salve como CSV (no Excel: “CSV UTF-8” ou “CSV separado por ponto e vírgula”) ou copie as linhas da planilha e cole abaixo. A coluna PAG (“OK” = pago) e a coluna PAR são lidas.</li>
        <li>3. Envie o arquivo, confira a prévia e confirme. Até {importLimit} linhas por vez.</li>
      </ol>
      {kind === 'inscricoes' && <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={groupId} onChange={event => setGroupId(Number(event.target.value))}><option value={0}>Escolha a turma</option>{groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}</option>)}</select>
          {!groups.length && <span className="text-xs font-normal text-[var(--muted)]">Nenhuma turma com inscrições abertas.</span>}</label>
        <label className="grid gap-1.5 text-sm font-semibold">{hasPaid ? 'Pagamento de quem está “OK” na planilha' : 'Pagamento de todas as linhas'}<select className={inputStyle} value={payment} onChange={event => setPayment(event.target.value as StaffEnrollmentPayment)}><option value="">Escolha</option>{staffPayments.map(item => <option key={item} value={item}>{staffPaymentLabels[item]} (já recebido)</option>)}<option value="LINK">Link de pagamento (fica aguardando)</option></select></label>
        {hasPaid && <label className="grid gap-1.5 text-sm font-semibold sm:col-start-2">Quem não está “OK” na coluna de pagamento<select className={inputStyle} value={unpaid} onChange={event => setUnpaid(event.target.value as StaffEnrollmentPayment)}><option value="LINK">Link de pagamento (fica aguardando)</option>{staffPayments.map(item => <option key={item} value={item}>{staffPaymentLabels[item]} (já recebido)</option>)}</select>
          <span className="text-xs font-normal text-[var(--muted)]">O que estiver escrito na coluna (ex.: INDICACAO) fica anotado na inscrição.</span></label>}
      </div>}
      <label className="grid cursor-pointer justify-items-center gap-2 rounded-xl border-2 border-dashed border-[var(--line)] bg-[var(--surface)] px-4 py-8 text-center text-sm hover:border-gaucho-green has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40">
        <FontAwesomeIcon icon={faFileCsv} className="text-3xl text-[var(--accent)]" aria-hidden="true" />
        <b>{file || 'Escolher arquivo CSV'}</b><span className="text-[var(--muted)]">{rows.length ? `${rows.length} ${rows.length === 1 ? 'linha lida' : 'linhas lidas'}. Clique para trocar.` : 'CSV separado por ponto e vírgula, vírgula ou tabulação.'}</span>
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={event => void read(event.target.files?.[0])} />
      </label>
      <details open={pasteOpen} onToggle={event => setPasteOpen(event.currentTarget.open)} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm"><summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">Ou cole as linhas copiadas da planilha (Excel ou Google Planilhas)</summary>
        <div className="grid gap-2 border-t border-[var(--line)] p-4"><textarea className={`${inputStyle} min-h-32 font-mono text-xs`} value={pasted} onChange={event => setPasted(event.target.value)} placeholder="Copie a planilha com o cabeçalho (Nome, CPF, Telefone…) e cole aqui." aria-label="Linhas coladas da planilha" />
          <button type="button" className={`${secondary} w-fit`} disabled={!pasted.trim()} onClick={() => { setResult(null); setFile('Linhas coladas'); setPasteOpen(false); load(pasted); }}>Ler as linhas coladas</button></div>
      </details>
      {problem && <p className={`rounded-lg p-3 text-sm font-semibold ${rows.length ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800'}`}>{problem}</p>}
      {planError && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{planError}</p>}
      {rows.length > 0 && needsGroup && <p className="text-sm text-[var(--muted)]">Escolha a turma e a forma de pagamento para ver a prévia.</p>}
      {plans.length > 0 && <>
        <p role="status" className="flex flex-wrap gap-2 text-sm">{(['NOVO', 'EXISTENTE', 'ERRO'] as const).map(status => <span key={status} className={`${chip} ${tones[statusLabel[status][1]]}`}>{statusLabel[status][0]}: {count(status)}</span>)}</p>
        <div className="max-h-80 overflow-auto rounded-xl border border-[var(--line)]"><table className="w-full min-w-[46rem] text-sm">
          <thead className="sticky top-0 bg-[var(--soft)] text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr><th className="px-3 py-2">Linha</th><th className="px-3">Nome</th><th className="px-3">CPF</th><th className="px-3">Telefone</th><th className="px-3">Par</th><th className="px-3">Resultado</th></tr></thead>
          <tbody className="divide-y divide-[var(--line)]">{plans.map(item => { const row = rowOf(item.line); const fix = item.status === 'ERRO' || edited.includes(item.line); const cell = (field: 'name' | 'cpf' | 'phone', label: string) => <input className={`${inputStyle} min-h-9 w-full min-w-0 px-2 py-1 text-sm`} aria-label={`${label} da linha ${item.line}`} value={row?.[field] ?? ''} onChange={event => edit(item.line, field, event.target.value)} />; return <tr key={item.line} className={fix ? 'bg-red-50/40' : ''}><td className="px-3 py-2 tabular-nums text-[var(--muted)]">{item.line}</td><td className="px-3 font-semibold">{fix ? cell('name', 'Nome') : item.name}</td><td className="px-3 tabular-nums">{fix ? cell('cpf', 'CPF') : maskCpf(item.cpf)}</td><td className="px-3 tabular-nums">{fix ? cell('phone', 'Telefone') : row?.phone}</td><td className="px-3 text-[var(--muted)]">{item.partner}</td><td className="px-3"><span className={`${chip} ${tones[statusLabel[item.status][1]]}`}>{statusLabel[item.status][0]}</span><span className="block text-xs text-[var(--muted)]">{item.detail}</span></td></tr>; })}</tbody>
        </table></div>
        {count('ERRO') > 0 && <p className="text-xs text-[var(--muted)]">Corrija nome, CPF ou telefone direto nas linhas com erro: a prévia se atualiza na hora. Quem continuar com erro fica de fora da importação.</p>}
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={welcome} onChange={event => setWelcome(event.target.checked)} />Enviar as boas-vindas pelo WhatsApp para quem for cadastrado <span className="text-[var(--muted)]">(com muitas linhas, o número do grupo pode ser bloqueado)</span></label>
      </>}
      <Feedback {...action} />
    </div>}
  </AdminDialog>;
}
