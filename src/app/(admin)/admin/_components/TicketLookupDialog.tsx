'use client';

import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightArrowLeft, faMagnifyingGlass, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { accessLabels, categoryLabels, dateTime, deliveryLabels, financeLabels, linkLabels } from '@/app/_shared/services/local/ticketExport';
import { lookupTickets, rescueBlock, rescueTicket, transferBlock, transferTicket } from '@/app/_shared/services/local/ticketRescue';
import { ticketLabel } from '@/app/_shared/services/local/tickets';
import { grantsOf } from '@/app/_shared/services/local/workflow';
import type { LocalData, LocalEvent } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, maskCpf, small, tones } from './CourseKit';

type Mode = { kind: 'RESGATAR' | 'TRANSFERIR'; code: string } | null;
const plain = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Verificar a situação de qualquer ingresso do baile pelo número ou código, e resgatar (número livre para nova
// entrega) ou transferir (mesmo número direto para outro aluno do baile).
export function TicketLookupDialog({ data, event, initial = '', onClose }: { data: LocalData; event: LocalEvent; initial?: string; onClose: () => void }) {
  const [query, setQuery] = useState(initial);
  const [searched, setSearched] = useState(initial);
  const [mode, setMode] = useState<Mode>(null);
  const [reason, setReason] = useState('');
  const [who, setWho] = useState('');
  const [target, setTarget] = useState('');
  const action = useLocalAction();
  const canChange = grantsOf(data).includes('financeiro');
  const records = useMemo(() => lookupTickets(data, event.id, searched), [data, event.id, searched]);
  // Alunos ativos de turmas deste baile, para a transferência.
  const students = useMemo(() => {
    const groups = new Map(data.groups.map(group => [group.id, group]));
    return data.enrollments.filter(item => item.status === 'ATIVA' && (item.conditions?.eventId ?? groups.get(item.groupId)?.rules.eventId) === event.id)
      .map(item => ({ id: item.id, name: item.participant.name, cpf: item.participant.cpf, group: groups.get(item.groupId)?.title ?? '' }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [data, event.id]);
  const term = plain(who.trim()), digits = who.replace(/\D/g, '');
  const options = term.length >= 2 ? students.filter(item => plain(item.name).includes(term) || (digits.length >= 3 && item.cpf.includes(digits))).slice(0, 8) : [];
  const chosen = students.find(item => item.id === target);

  const open = (kind: 'RESGATAR' | 'TRANSFERIR', code: string) => { setMode({ kind, code }); setReason(''); setWho(''); setTarget(''); };
  const confirm = () => {
    if (!mode) return;
    const done = mode.kind === 'RESGATAR'
      ? action.run(() => rescueTicket(mode.code, reason), 'Ingresso resgatado. O número está livre para uma nova entrega.')
      : action.run(() => transferTicket(mode.code, target, reason), `Ingresso transferido para ${chosen?.name ?? 'o aluno'}.`);
    void done.then(value => { if (value) setMode(null); });
  };

  return <AdminDialog title="Consultar ingresso" subtitle={event.title} wide busy={action.busy} onClose={onClose}>
    <form className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={submit => { submit.preventDefault(); setSearched(query); setMode(null); }}>
      <Field label="Número ou código do ingresso" placeholder="Ex.: 615 ou o código do QR" value={query} onChange={e => setQuery(e.target.value)} autoFocus />
      <button className={`${secondary} min-h-11 gap-2`}><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />Verificar</button>
    </form>
    <div className="mt-4 grid gap-4">
      <Feedback error={action.error} message={action.message} />
      {searched.trim() && !records.length && <p role="status" className="text-sm text-[var(--muted)]">Nenhum ingresso com “{searched.trim()}” neste baile. Se for um número, ele está livre para entrega.</p>}
      {records.map(record => {
        const { ticket } = record;
        const live = ticket.finance !== 'CANCELADO' && ticket.access !== 'UTILIZADO';
        const owner = record.enrollment ? record.enrollment.participant.name : ticket.holder ?? (ticket.orderId ? `Pedido #${ticket.orderId}` : 'Sem vínculo');
        const blockRescue = rescueBlock(ticket), blockTransfer = transferBlock(ticket);
        const tone = record.access === 'UTILIZADO' ? tones.off : live ? tones.ok : tones.bad;
        return <article key={ticket.code} className="grid gap-3 rounded-xl border border-[var(--line)] p-4 text-sm">
          <header className="flex flex-wrap items-center gap-2">
            <strong className="text-lg tabular-nums text-[var(--accent)]">{ticketLabel(ticket)}</strong>
            <span className={`${chip} ${tone}`}>{record.access === 'UTILIZADO' ? accessLabels.UTILIZADO : live ? 'Válido' : linkLabels[record.link]}</span>
            {ticket.origin === 'PAPEL' && <span className={`${chip} ${tones.off}`}>Papel</span>}
            {!live && ticket.closed && <span className="text-xs text-[var(--muted)]">em {localDate(ticket.closed.at)}</span>}
          </header>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div><dt className="text-xs text-[var(--muted)]">Com quem está</dt><dd className="font-semibold">{owner}{record.group ? <span className="font-normal text-[var(--muted)]"> · {record.group.title}</span> : null}{ticket.holderCpf ? <span className="font-normal text-[var(--muted)]"> · CPF {maskCpf(ticket.holderCpf)}</span> : null}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Tipo</dt><dd>{categoryLabels[record.category]} · {record.origin}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Financeiro</dt><dd>{financeLabels[record.finance]}{record.paidAt ? ` em ${localDate(record.paidAt)}` : ''}{ticket.price ? ` · R$ ${ticket.price.toFixed(2).replace('.', ',')}` : ''}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Entrega</dt><dd>{deliveryLabels[record.delivery]}{record.receipt ? ` (${record.receipt.signer}, ${localDate(record.receipt.at)})` : ''}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Portaria</dt><dd>{accessLabels[record.access]}{ticket.usedAt ? ` em ${dateTime(ticket.usedAt)}` : ''}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Emissão</dt><dd>{ticket.issuedAt ? dateTime(ticket.issuedAt) : 'Não registrada'}{ticket.origin !== 'PAPEL' ? <span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{ticket.code}</span> : null}</dd></div>
            {ticket.transfer && <div className="sm:col-span-2"><dt className="text-xs text-[var(--muted)]">Transferência</dt><dd>Recebido de {ticket.transfer.fromName} em {localDate(ticket.transfer.at)}{canChange ? ` · ${ticket.transfer.reason}` : ''}</dd></div>}
            {ticket.closed && <div className="sm:col-span-2"><dt className="text-xs text-[var(--muted)]">Saída</dt><dd>{ticket.closed.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado'} em {dateTime(ticket.closed.at)}{canChange && ticket.closed.reason ? ` · ${ticket.closed.reason}` : ''}</dd></div>}
          </dl>
          {record.divergences.length > 0 && <p className="rounded-lg bg-amber-50 p-3 text-amber-900">Atenção: {record.divergences.join(' · ')}</p>}
          {canChange && record.history.length > 0 && <details><summary className="cursor-pointer text-xs font-bold text-[var(--muted)]">Histórico ({record.history.length})</summary>
            <ul className="mt-2 grid gap-1 text-xs">{record.history.slice(0, 15).map(item => <li key={item.id}><span className="tabular-nums text-[var(--muted)]">{dateTime(item.at)}</span> · <b>{item.action}</b>{item.after ? ` · ${item.after}` : ''}{item.reason ? ` · ${item.reason}` : ''}{item.by ? ` · ${item.by}` : ''}</li>)}</ul>
          </details>}
          {canChange && live && mode?.code !== ticket.code && <div className="flex flex-wrap gap-2">
            <button type="button" className={small} disabled={action.busy || Boolean(blockRescue)} title={blockRescue || undefined} onClick={() => open('RESGATAR', ticket.code)}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Resgatar</button>
            <button type="button" className={small} disabled={action.busy || Boolean(blockTransfer)} title={blockTransfer || undefined} onClick={() => open('TRANSFERIR', ticket.code)}><FontAwesomeIcon icon={faArrowRightArrowLeft} aria-hidden="true" />Transferir</button>
            {(blockRescue || blockTransfer) && <p className="basis-full text-xs text-[var(--muted)]">{blockRescue || blockTransfer}</p>}
          </div>}
          {mode?.code === ticket.code && <form className="grid gap-3 rounded-lg border border-[var(--line)] bg-[var(--soft)] p-3" onSubmit={submit => { submit.preventDefault(); confirm(); }}>
            <p className="font-semibold">{mode.kind === 'RESGATAR'
              ? `Resgatar ${ticketLabel(ticket)} de ${owner}? Ele sai do saldo e o número fica livre para uma nova entrega.${ticket.finance !== 'PAGO' || !ticket.price ? '' : ticket.enrollmentId ? ' Está pago: entra como estorno no financeiro.' : ' Está pago: a devolução do dinheiro ao comprador precisa ser lançada em Financeiro › Lançamentos.'}`
              : `Transferir ${ticketLabel(ticket)} de ${owner} para outro aluno deste baile? Ele recebe o mesmo número como ingresso adicional, em aberto e com código novo. A cota dele não muda.`}</p>
            {mode.kind === 'TRANSFERIR' && <div className="grid gap-2">
              <Field label="Aluno que recebe" placeholder="Nome ou CPF" value={who} onChange={e => { setWho(e.target.value); setTarget(''); }} />
              {chosen ? <p className="text-sm">Vai para <b>{chosen.name}</b>{chosen.group ? ` · ${chosen.group}` : ''} <button type="button" className="ml-2 underline" onClick={() => setTarget('')}>trocar</button></p>
                : options.some(item => item.id !== ticket.enrollmentId) ? <ul className="grid gap-1" aria-label="Alunos encontrados">{options.filter(item => item.id !== ticket.enrollmentId).map(item => <li key={item.id}><button type="button" className={`${small} w-full justify-start`} onClick={() => setTarget(item.id)}>{item.name}<span className="font-normal text-[var(--muted)]">{item.group}</span></button></li>)}</ul>
                : term.length >= 2 && <p className="text-xs text-[var(--muted)]">Nenhum aluno ativo deste baile com esse nome ou CPF.</p>}
            </div>}
            <label className="grid gap-1.5 text-sm font-semibold">Motivo<textarea className={inputStyle} rows={2} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} placeholder={mode.kind === 'RESGATAR' ? 'Ex.: entregue por engano, aluno devolveu' : 'Ex.: aluno passou o ingresso para a colega'} /></label>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={secondary} disabled={action.busy} onClick={() => setMode(null)}>Voltar</button>
              <button className={primary} disabled={action.busy || reason.trim().length < 5 || (mode.kind === 'TRANSFERIR' && !target)}>{mode.kind === 'RESGATAR' ? 'Confirmar resgate' : 'Confirmar transferência'}</button>
            </div>
          </form>}
        </article>;
      })}
    </div>
  </AdminDialog>;
}
