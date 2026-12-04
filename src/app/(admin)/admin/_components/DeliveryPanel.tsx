'use client';

import { useState } from 'react';
import { TicketQrCode } from '@/app/(areadoaluno)/(portal)/_components/account/TicketQrCode';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { deliveryCheck, financeOf } from '@/app/_shared/services/local/journey';
import { deliverTickets, generateLot, roles, staffGroups, stockFor } from '@/app/_shared/services/local/workflow';
import type { LocalData } from '@/app/_shared/services/local/types';
import { QrScanner } from './QrScanner';

export function DeliveryPanel({ data }: { data: LocalData }) {
  const canCatalog = Boolean(data.staff && roles[data.staff.role].grants.includes('catalogo'));
  return <div className="grid gap-4">
    <Delivery data={data} />
    {canCatalog && <Lots data={data} />}
  </div>;
}

function Delivery({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const groups = staffGroups(data);
  const [groupId, setGroup] = useState<number>();
  const [studentId, setStudent] = useState('');
  const [codes, setCodes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const group = groups.find(item => item.id === groupId) ?? groups[0];
  if (!group) return <Panel title="Entrega de ingressos"><p>Não há turmas atribuídas ao seu perfil.</p></Panel>;
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const student = students.find(item => item.id === studentId) ?? students[0];
  const check = student && deliveryCheck(data, group, student);
  const list = codes.split(/[\s,;]+/).map(code => code.trim().toUpperCase()).filter(Boolean);
  const stock = stockFor(data, group.rules.eventId);
  return <Panel title="Entrega física de ingressos">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-semibold">Turma<select className={inputStyle} value={group.id} onChange={event => { setGroup(Number(event.target.value)); setStudent(''); }}>
        {groups.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label className="grid gap-1.5 text-sm font-semibold">Aluno<select className={inputStyle} value={student?.id ?? ''} onChange={event => { setStudent(event.target.value); setCodes(''); setConfirmed(false); }}>
        {students.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}</select></label>
    </div>
    {!student ? <p>Sem matrículas ativas nesta turma.</p> : <>
      <div className={`rounded-lg p-4 text-sm ${check!.allowed ? 'bg-green-50 text-gaucho-green' : 'bg-gaucho-gold/20'}`}>
        <b>{check!.allowed ? `Entrega autorizada · faltam ${check!.remaining} de ${group.rules.quotaSize}` : check!.delivered && !check!.remaining ? 'Entrega concluída' : 'Entrega bloqueada'}</b>
        {!check!.allowed && !(check!.delivered && !check!.remaining) && <ul className="mt-1 list-inside list-disc">{check!.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
        <p className="mt-1">Já entregues: {check!.delivered} · Saldo pendente: {brl(financeOf(data, group, student).balance)} · Estoque impresso disponível: {stock.length}</p>
      </div>
      {check!.allowed && <form className="grid gap-3" onSubmit={event => {
        event.preventDefault();
        void action.run(async () => { await deliverTickets(student.id, list); setCodes(''); setConfirmed(false); }, 'Entrega registrada e comunicada ao aluno.');
      }}>
        <QrScanner onCode={code => setCodes(current => current.includes(code) ? current : `${current}\n${code}`.trim())} />
        <label className="grid gap-1.5 text-sm font-semibold">Códigos entregues (um por linha ou leitura do QR)
          <textarea className={`${inputStyle} font-mono`} rows={5} value={codes} onChange={event => setCodes(event.target.value)} /></label>
        <button type="button" className={`${secondary} w-fit`} disabled={!stock.length} onClick={() => setCodes(stock.slice(0, check!.remaining).map(item => item.code).join('\n'))}>Preencher com os próximos {Math.min(check!.remaining, stock.length)} do estoque</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} /> Confirmo que entreguei fisicamente {list.length} ingresso(s) a {student.participant.name}.</label>
        <button className={`${primary} w-fit`} disabled={!confirmed || !list.length || action.busy}>Confirmar entrega</button>
      </form>}
    </>}
    <Feedback {...action} />
  </Panel>;
}

function Lots({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [eventId, setEvent] = useState(data.events[0]?.id ?? 0);
  const [print, setPrint] = useState('');
  const stock = stockFor(data, eventId);
  const lots = [...new Set(data.tickets.filter(item => item.eventId === eventId && item.kind === 'FISICO').map(item => item.lot ?? ''))];
  const printable = stock.filter(item => item.lot === print);
  return <Panel title="Lotes de ingressos impressos">
    <p className="text-sm">Os ingressos impressos compartilham o estoque do evento com a loja. Cada código é único e só pode ser entregue uma vez.</p>
    <form className="grid items-end gap-3 sm:grid-cols-[1fr_120px_1fr_auto]" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      void action.run(() => generateLot(eventId, Number(values.get('quantity')), String(values.get('label'))), 'Lote gerado.');
    }}>
      <label className="grid gap-1.5 text-sm font-semibold">Evento<select className={inputStyle} value={eventId} onChange={event => setEvent(Number(event.target.value))}>
        {data.events.map(item => <option key={item.id} value={item.id}>{item.title} · {brl(item.price)}</option>)}</select></label>
      <Field name="quantity" label="Quantidade" type="number" min={1} max={500} required />
      <Field name="label" label="Identificação do lote" placeholder="Ex.: Formatura 2026 · lote 1" required />
      <button className={primary} disabled={action.busy || !data.events.length}>Gerar lote</button>
    </form>
    <Feedback {...action} />
    <ul className="divide-y text-sm">{lots.map(lot => { const all = data.tickets.filter(item => item.eventId === eventId && item.kind === 'FISICO' && (item.lot ?? '') === lot); return <li key={lot} className="flex flex-wrap items-center justify-between gap-2 py-2">
      <span><b>{lot || 'Sem identificação'}</b> · {all.length} gerados · {all.filter(item => item.finance === 'ESTOQUE').length} em estoque · {all.filter(item => item.finance === 'PAGO').length} liquidados · {all.filter(item => item.access === 'UTILIZADO').length} utilizados</span>
      <button className={secondary} onClick={() => setPrint(print === lot ? '' : lot)}>{print === lot ? 'Fechar impressão' : 'Preparar impressão'}</button>
    </li>; })}</ul>
    {print && <>
      <div className="local-printable grid grid-cols-2 gap-3 sm:grid-cols-4">{printable.map(item => <div key={item.code} className="break-inside-avoid rounded border border-dashed p-2 text-center text-xs">
        <b>{data.events.find(event => event.id === item.eventId)?.title}</b><TicketQrCode value={item.code} /><p className="break-all font-mono">{item.code}</p><p>{brl(item.price)} · {item.lot}</p>
      </div>)}</div>
      <p className="text-xs">{printable.length} ingresso(s) em estoque neste lote · gerado em {printable[0]?.history?.[0] ? localDate(printable[0].history[0].at) : '—'}</p>
      <button className={`${secondary} w-fit`} onClick={() => window.print()}>Imprimir ingressos</button>
    </>}
  </Panel>;
}
