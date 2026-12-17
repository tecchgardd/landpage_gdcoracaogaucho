'use client';

import { useState } from 'react';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { legacyAbsenceBlocks, reviewAbsenceBlocks, ticketLinkAudit, unlinkTickets } from '@/app/_shared/services/local/courseRules';
import type { LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, tones } from './CourseKit';

const muted = 'text-xs text-[var(--muted)]';
const box = 'size-5 shrink-0 accent-[#005b25]';

// Auditoria dos vínculos de ingressos sem prova de entrega. Prévia completa, nada marcado; só os elegíveis (sem
// pagamento, análise, uso ou recibo) podem ser escolhidos, e a desvinculação pede justificativa e fica na auditoria.
export function LinkAuditDialog({ data, groupId, onClose, onDone, onExport }: { data: LocalData; groupId?: number; onClose: () => void; onDone: (text: string) => void; onExport?: () => void }) {
  const action = useLocalAction();
  const rows = ticketLinkAudit(data, groupId).filter(row => row.evidence !== 'Recebimento assinado');
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [confirming, setConfirming] = useState(false);
  const toggle = (id: string) => setSelected(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  const chosen = rows.filter(row => selected.includes(row.enrollmentId));
  const run = () => void action.run(async () => { const result = await unlinkTickets(selected, note); onDone(`${result.tickets} ingresso(s) de ${result.students} aluno(s) desvinculados. Os códigos ficaram registrados como cancelados.`); });
  return <AdminDialog title="Auditoria dos ingressos vinculados" subtitle="Vínculos sem recebimento assinado. Nada é alterado sem a sua confirmação." busy={action.busy} onClose={onClose} wide
    footer={confirming ? <><button type="button" className={secondary} disabled={action.busy} onClick={() => setConfirming(false)}>Voltar</button><button type="button" className={primary} disabled={action.busy || note.trim().length < 10} onClick={run}>Confirmar desvinculação</button></>
      : <><button type="button" className={secondary} onClick={onClose}>Fechar</button>{onExport && <button type="button" className={secondary} onClick={onExport}>Exportar ingressos</button>}<button type="button" className={primary} disabled={!selected.length} onClick={() => setConfirming(true)}>Revisar desvinculação ({selected.length})</button></>}>
    <div className="grid gap-3 text-sm">
      {confirming ? <>
        <p>Serão desvinculados os ingressos em aberto de <b>{chosen.length} aluno(s)</b> ({chosen.reduce((sum, row) => sum + row.open, 0)} ingresso(s)). Os códigos e números não são apagados: ficam cancelados no histórico, e a inscrição volta a aguardar a entrega com assinatura.</p>
        <ul className="grid gap-1">{chosen.map(row => <li key={row.enrollmentId}>{row.name} · {row.group} · {row.open} ingresso(s)</li>)}</ul>
        <label className="grid gap-1.5 font-semibold">Justificativa<textarea className={`${inputStyle} min-h-20`} value={note} maxLength={600} onChange={event => setNote(event.target.value)} placeholder="Ex.: confirmado com o professor que os ingressos não foram entregues" /></label>
        <p className={muted}>Faça a desvinculação em produção só depois do backup e da aprovação da administração.</p>
      </> : rows.length ? <ul className="grid gap-2">{rows.map(row => <li key={row.enrollmentId} className="flex gap-3 rounded-xl border border-[var(--line)] p-3">
        <input type="checkbox" className={box} disabled={!row.unlinkable} checked={selected.includes(row.enrollmentId)} onChange={() => toggle(row.enrollmentId)} aria-label={`Selecionar ${row.name}`} />
        <div className="grid min-w-0 gap-1"><b>{row.name}</b><span className={muted}>{row.group} · {row.tickets} ingresso(s) · {row.finance} · {row.usage}</span>
          <span><span className={`${chip} ${row.unlinkable ? tones.warn : tones.off}`}>{row.evidence}</span></span><span className={muted}>{row.recommendation}</span></div>
      </li>)}</ul> : <p>Nenhum vínculo sem recebimento assinado.</p>}
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}

// Bloqueios antigos por faltas seguidas (regra eliminada): prévia, escolha individual e justificativa. Sem desbloqueio em massa automático.
export function LegacyAbsenceDialog({ data, onClose, onDone }: { data: LocalData; onClose: () => void; onDone: (text: string) => void }) {
  const action = useLocalAction();
  const rows = legacyAbsenceBlocks(data);
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const toggle = (id: string) => setSelected(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  return <AdminDialog title="Reavaliar bloqueios por faltas" subtitle="A regra de bloqueio por faltas seguidas foi eliminada. Os outros bloqueios continuam." busy={action.busy} onClose={onClose} wide
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Fechar</button><button type="button" className={primary} disabled={action.busy || !selected.length || note.trim().length < 10} onClick={() => void action.run(async () => { const count = await reviewAbsenceBlocks(selected, note); onDone(`${count} bloqueio(s) por faltas reavaliado(s).`); })}>Reavaliar selecionados ({selected.length})</button></>}>
    <div className="grid gap-3 text-sm">
      {rows.length ? <ul className="grid gap-2">{rows.map(row => <li key={row.pendencyId} className="flex gap-3 rounded-xl border border-[var(--line)] p-3">
        <input type="checkbox" className={box} checked={selected.includes(row.pendencyId)} onChange={() => toggle(row.pendencyId)} aria-label={`Selecionar ${row.name}`} />
        <div className="grid min-w-0 gap-1"><b>{row.name}</b><span className={muted}>{row.group} · desde {localDate(row.openedAt)}</span><span>{row.description}</span>
          {row.others.length > 0 && <span className="text-red-800">Continua bloqueado por: {row.others.join(', ')}</span>}</div>
      </li>)}</ul> : <p>Nenhum bloqueio por faltas em aberto.</p>}
      {rows.length > 0 && <label className="grid gap-1.5 font-semibold">Justificativa<textarea className={`${inputStyle} min-h-20`} value={note} maxLength={600} onChange={event => setNote(event.target.value)} placeholder="Ex.: regra de bloqueio por faltas eliminada; aluno sem outra restrição" /></label>}
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
