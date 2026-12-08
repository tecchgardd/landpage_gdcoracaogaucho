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
  const [result, setResult] = useState<{ created: number; existing: number; errors: RowPlan[] } | null>(null);
  const groups = data.groups.filter(group => isCurrent(group) && group.status !== 'ENCERRADO' && !signupExpired(group)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const needsGroup = kind === 'inscricoes' && (!groupId || !payment);
  let plans: RowPlan[] = [], planError = '';
  if (rows.length && !needsGroup) { try { plans = planImport(data, kind, rows, { groupId, payment: payment || undefined }); } catch (caught) { planError = (caught as Error).message; } }
  const count = (status: RowPlan['status']) => plans.filter(item => item.status === status).length;
  const read = async (selected?: File) => {
    setResult(null); setProblem(''); setRows([]); setFile(selected?.name ?? '');
    if (!selected) return;
    if (selected.size > 2_000_000) { setProblem('O arquivo passa de 2 MB. Divida a planilha em partes menores.'); return; }
    const bytes = new Uint8Array(await selected.arrayBuffer());
    let content = new TextDecoder('utf-8').decode(bytes);
    if (content.includes('�')) content = new TextDecoder('windows-1252').decode(bytes);
    const parsed = rowsFromCsv(content);
    if (parsed.missing.length) { setProblem(`Faltam as colunas: ${parsed.missing.join(', ')}. Baixe o modelo para ver o formato.`); return; }
    if (!parsed.rows.length) { setProblem('A planilha não tem linhas abaixo do cabeçalho.'); return; }
    if (parsed.rows.length > importLimit) { setProblem(`A planilha tem ${parsed.rows.length} linhas. Importe no máximo ${importLimit} por vez.`); return; }
    setRows(parsed.rows);
    if (parsed.ignored.length) setProblem(`Colunas ignoradas: ${parsed.ignored.join(', ')}.`);
  };
  const run = () => void action.run(async () => {
    const options = { groupId, payment: payment || undefined, welcome };
    const outcome = await (kind === 'clientes' ? importClients(rows, options) : kind === 'alunos' ? importStudents(rows, options) : importEnrollments(rows, options));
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
        <li>2. Salve como CSV (no Excel: “CSV UTF-8” ou “CSV separado por ponto e vírgula”).</li>
        <li>3. Envie o arquivo, confira a prévia e confirme. Até {importLimit} linhas por vez.</li>
      </ol>
      {kind === 'inscricoes' && <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={groupId} onChange={event => setGroupId(Number(event.target.value))}><option value={0}>Escolha a turma</option>{groups.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city}</option>)}</select>
          {!groups.length && <span className="text-xs font-normal text-[var(--muted)]">Nenhuma turma com inscrições abertas.</span>}</label>
        <label className="grid gap-1.5 text-sm font-semibold">Pagamento de todas as linhas<select className={inputStyle} value={payment} onChange={event => setPayment(event.target.value as StaffEnrollmentPayment)}><option value="">Escolha</option>{staffPayments.map(item => <option key={item} value={item}>{staffPaymentLabels[item]} (já recebido)</option>)}<option value="LINK">Link de pagamento (fica aguardando)</option></select></label>
      </div>}
      <label className="grid cursor-pointer justify-items-center gap-2 rounded-xl border-2 border-dashed border-[var(--line)] bg-[var(--surface)] px-4 py-8 text-center text-sm hover:border-gaucho-green has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40">
        <FontAwesomeIcon icon={faFileCsv} className="text-3xl text-[var(--accent)]" aria-hidden="true" />
        <b>{file || 'Escolher arquivo CSV'}</b><span className="text-[var(--muted)]">{rows.length ? `${rows.length} ${rows.length === 1 ? 'linha lida' : 'linhas lidas'}. Clique para trocar.` : 'Separado por ponto e vírgula ou vírgula.'}</span>
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={event => void read(event.target.files?.[0])} />
      </label>
      {problem && <p className={`rounded-lg p-3 text-sm font-semibold ${rows.length ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800'}`}>{problem}</p>}
      {planError && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{planError}</p>}
      {rows.length > 0 && needsGroup && <p className="text-sm text-[var(--muted)]">Escolha a turma e a forma de pagamento para ver a prévia.</p>}
      {plans.length > 0 && <>
        <p role="status" className="flex flex-wrap gap-2 text-sm">{(['NOVO', 'EXISTENTE', 'ERRO'] as const).map(status => <span key={status} className={`${chip} ${tones[statusLabel[status][1]]}`}>{statusLabel[status][0]}: {count(status)}</span>)}</p>
        <div className="max-h-80 overflow-auto rounded-xl border border-[var(--line)]"><table className="w-full min-w-[36rem] text-sm">
          <thead className="sticky top-0 bg-[var(--soft)] text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr><th className="px-3 py-2">Linha</th><th className="px-3">Nome</th><th className="px-3">CPF</th><th className="px-3">Resultado</th></tr></thead>
          <tbody className="divide-y divide-[var(--line)]">{plans.map(item => <tr key={item.line}><td className="px-3 py-2 tabular-nums text-[var(--muted)]">{item.line}</td><td className="px-3 font-semibold">{item.name}</td><td className="px-3 tabular-nums">{maskCpf(item.cpf)}</td><td className="px-3"><span className={`${chip} ${tones[statusLabel[item.status][1]]}`}>{statusLabel[item.status][0]}</span><span className="block text-xs text-[var(--muted)]">{item.detail}</span></td></tr>)}</tbody>
        </table></div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={welcome} onChange={event => setWelcome(event.target.checked)} />Enviar as boas-vindas pelo WhatsApp para quem for cadastrado <span className="text-[var(--muted)]">(com muitas linhas, o número do grupo pode ser bloqueado)</span></label>
      </>}
      <Feedback {...action} />
    </div>}
  </AdminDialog>;
}
