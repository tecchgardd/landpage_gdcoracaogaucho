'use client';

import { useState } from 'react';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { settleOrder } from '@/app/_shared/services/local/commerce';
import { orderLabel } from '@/app/_shared/services/local/transport';
import { requestExpiry, settleQuotaManually, updateQuotaRequest } from '@/app/_shared/services/local/workflow';
import type { LocalData, LocalOrder, QuotaRequest } from '@/app/_shared/services/local/types';

export function FinancePanel({ data }: { data: LocalData }) {
  return <div className="grid gap-4">
    {!data.orders.length && <Panel title="Nenhum pedido recebido"><p>Pedidos de eventos, loja e turmas aparecem aqui após a reserva.</p></Panel>}
    {data.orders.slice().reverse().map(order => <OrderLine key={order.id} order={order} data={data} />)}
  </div>;
}

function OrderLine({ order, data }: { order: LocalOrder; data: LocalData }) {
  const action = useLocalAction();
  const status = orderStatus(order);
  const buyer = data.accounts.find(account => account.id === order.accountId);
  return <Panel title={`Pedido CG-${String(order.id).padStart(4, '0')} · ${orderLabel(order)}`}>
    <p className="text-sm">{buyer?.profile.name} · {brl(order.total)} · {order.method ?? 'Forma de pagamento a definir'} · {localDate(order.createdAt)}</p>
    <ul className="list-inside list-disc text-sm">{order.items.map(item => <li key={item.key ?? item.name}>{item.quantity} × {item.name}</li>)}</ul>
    {order.participants?.length ? <p className="text-sm">Participantes: {order.participants.map(p => p.name).join(', ')}</p> : null}
    {(status === 'PENDENTE' || status === 'PAGO') && <form key={status} className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const target = values.get('target') as 'PAGO' | 'FALHOU' | 'CANCELADO' | 'ESTORNADO';
      void action.run(() => settleOrder(order.id, target, String(values.get('reason'))), 'Situação do pedido atualizada.');
    }}>
      <Field label={`Referência ou motivo do pedido ${order.id}`} name="reason" placeholder="Ex.: comprovante de teste 01" required />
      <label className="grid gap-1.5 text-sm font-semibold">Operação
        <select name="target" className={inputStyle} defaultValue={status === 'PAGO' ? 'ESTORNADO' : 'PAGO'}>
          {status === 'PENDENTE' ? <><option value="PAGO">Confirmar pagamento simulado</option><option value="FALHOU">Registrar falha</option><option value="CANCELADO">Cancelar reserva</option></>
            : <option value="ESTORNADO">Simular estorno</option>}
        </select>
      </label>
      <button className={`${primary} w-fit`} disabled={action.busy}>Registrar operação</button>
    </form>}
    <Feedback {...action} />
  </Panel>;
}

export function QuotaPanel({ data }: { data: LocalData }) {
  const open = data.enrollments.filter(item => item.quotaIssued);
  return <div className="grid gap-4">
    {data.quotaRequests.length ? data.quotaRequests.slice().reverse().map(item => <RequestLine key={item.id} request={item} data={data} />)
      : <Panel title="Fila de solicitações"><p>Quando o aluno solicitar baixa de ingressos, a solicitação aparece aqui.</p></Panel>}
    {open.length > 0 && <ManualQuota data={data} />}
  </div>;
}

function RequestLine({ request, data }: { request: QuotaRequest; data: LocalData }) {
  const action = useLocalAction();
  const terminal = requestExpiry(request) || ['PAGA', 'REJEITADA', 'EXPIRADA'].includes(request.status);
  const owner = data.enrollments.find(item => item.id === request.enrollmentId);
  return <Panel title={`Baixa de cota · ${owner?.participant.name ?? 'Matrícula'}`}>
    <p className="text-sm">{request.codes.length} ingresso(s) · {brl(request.total)} · {requestExpiry(request) ? 'EXPIRADA' : request.status}</p>
    {request.evidence && <p className="text-sm">Referência: {request.evidence}</p>}
    <details><summary className="cursor-pointer text-sm font-bold">Códigos da cobrança</summary><ul className="break-all pt-2 text-xs">{request.codes.map(code => <li key={code}>{code}</li>)}</ul></details>
    {!terminal && <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(() => updateQuotaRequest(request.id, fields.get('status') as 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA', String(fields.get('evidence'))), 'Solicitação atualizada.');
    }}>
      <Field name="evidence" label="Referência ou justificativa" required={request.status === 'LINK_ENVIADO'} />
      <label className="grid gap-1.5 text-sm font-semibold">Operação
        <select className={inputStyle} name="status" defaultValue={request.status === 'LINK_ENVIADO' ? 'PAGA' : 'LINK_ENVIADO'}>
          {request.status === 'NOVA' && <option value="EM_ANALISE">Colocar em análise</option>}
          {request.status === 'LINK_ENVIADO' ? <option value="PAGA">Simular confirmação</option> : <option value="LINK_ENVIADO">Aprovar cobrança simulada</option>}
          <option value="REJEITADA">Devolver solicitação</option>
        </select>
      </label>
      <button className={`${secondary} w-fit`} disabled={action.busy}>Atualizar solicitação</button>
    </form>}
    <Feedback {...action} />
  </Panel>;
}

function ManualQuota({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [picked, select] = useState('');
  const eligible = data.enrollments.filter(item => item.quotaIssued && item.status === 'ATIVA');
  const id = picked || eligible[0]?.id || '';
  const open = data.tickets.filter(item => item.enrollmentId === id && (item.finance === 'ABERTO' ||
    (item.finance === 'RESERVADO' && data.quotaRequests.some(request => requestExpiry(request) && request.codes.includes(item.code)))));
  return <Panel title="Baixa manual com comprovante">
    <form key={id} className="grid gap-4" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(() => settleQuotaManually(id, fields.getAll('codes').map(String), String(fields.get('evidence'))), 'Baixa manual registrada.');
    }}>
      <label className="grid gap-1.5 text-sm font-semibold">Matrícula<select className={inputStyle} value={id} onChange={event => select(event.target.value)}>
        {eligible.map(item => <option key={item.id} value={item.id}>{item.participant.name}</option>)}
      </select></label>
      {open.length ? <fieldset className="grid gap-2"><legend className="mb-2 font-bold">Ingressos em aberto</legend>
        {open.map(item => <label key={item.code} className="flex items-center gap-2 break-all text-sm">
          <input type="checkbox" name="codes" value={item.code} />{item.code} · {brl(item.price)}
        </label>)}
      </fieldset> : <p>Sem ingressos em aberto.</p>}
      <Field name="evidence" label="Forma de pagamento e referência do comprovante" required />
      <button className={`${primary} w-fit`} disabled={!open.length || action.busy}>Registrar baixa manual</button>
    </form>
    <Feedback {...action} />
  </Panel>;
}
