'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCopy, faHourglassHalf, faLink, faUserPlus, faUsers } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, Field, inputStyle, localDate, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { groupAvailability, orderStatus } from '@/app/_shared/services/local/catalog';
import { enrollByStaff, type StaffPayment } from '@/app/_shared/services/local/commerce';
import { isCurrent } from '@/app/_shared/services/local/adminPeople';
import type { LocalData, OrderStatus } from '@/app/_shared/services/local/types';
import { useAdminScope } from './AdminScope';

const card = 'rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6';
const labels: Record<OrderStatus, string> = { PAGO: 'Confirmada', PENDENTE: 'Aguardando pagamento', EXPIRADO: 'Expirada', FALHOU: 'Pagamento falhou', CANCELADO: 'Cancelada', ESTORNADO: 'Estornada' };
const tones: Record<OrderStatus, string> = { PAGO: 'bg-gaucho-green/10 text-gaucho-green', PENDENTE: 'bg-gaucho-gold/25 text-gaucho-ink', EXPIRADO: 'bg-[var(--soft)] text-[var(--muted)]', FALHOU: 'bg-gaucho-red/10 text-gaucho-red', CANCELADO: 'bg-[var(--soft)] text-[var(--muted)]', ESTORNADO: 'bg-gaucho-red/10 text-gaucho-red' };
const payments: Array<[StaffPayment, string]> = [['PIX', 'Pix'], ['CARTAO', 'Cartão'], ['DINHEIRO', 'Dinheiro'], ['CORTESIA', 'Cortesia']];
const filters: Array<[OrderStatus | '', string]> = [['', 'Todas'], ['PAGO', 'Confirmadas'], ['PENDENTE', 'Aguardando'], ['EXPIRADO', 'Expiradas'], ['CANCELADO', 'Canceladas']];
const zone = 'America/Sao_Paulo';
const monthKey = (value: Date) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit' }).format(value);

export function EnrollmentsPanel({ data }: { data: LocalData }) {
  const scope = useAdminScope();
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const groups = data.groups.filter(group => scope.inScope(group));
  const open = groups.filter(group => isCurrent(group));
  const ids = new Set(groups.map(group => group.id));
  const orders = data.orders.filter(order => order.participants && order.items[0]?.itemType === 'DANCE' && ids.has(order.items[0].eventId ?? -1)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const shown = orders.filter(order => !filter || orderStatus(order) === filter);
  const thisMonth = monthKey(new Date());
  const people = (status: OrderStatus, month?: boolean) => orders.filter(order => orderStatus(order) === status && (!month || monthKey(new Date(order.paidAt ?? order.createdAt)) === thisMonth)).reduce((total, order) => total + (order.participants?.length ?? 0), 0);
  const free = open.reduce((total, group) => total + groupAvailability(data, group), 0);
  const stats = [
    { label: 'Inscrições no mês', value: people('PAGO', true), icon: faUserPlus },
    { label: 'Aguardando pagamento', value: people('PENDENTE'), icon: faHourglassHalf },
    { label: 'Vagas livres', value: free, icon: faUsers },
    { label: 'Turmas com inscrição aberta', value: open.filter(group => group.status === 'PUBLICADO').length, icon: faLink }
  ];

  return <div className="grid gap-4">
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(item => <div key={item.label} className={`${card} flex items-center gap-4 !p-5`}>
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[image:var(--grad)] text-white"><FontAwesomeIcon icon={item.icon} /></span>
      <div><dt className="text-sm text-[var(--muted)]">{item.label}</dt><dd className="font-display text-2xl font-black tabular-nums">{item.value}</dd></div>
    </div>)}</dl>

    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <NewEnrollment data={data} groups={open} />
      <section className={card}>
        <h2 className="font-display text-lg font-black">Links de inscrição</h2>
        <p className="mb-3 text-sm text-[var(--muted)]">Envie o link para o aluno se inscrever e pagar pelo site.</p>
        {open.length ? <ul className="divide-y divide-[var(--line)]">{open.map(group => <li key={group.id} className="flex items-center justify-between gap-3 py-3">
          <span className="min-w-0"><b className="block truncate text-sm">{group.title}</b><span className="text-xs text-[var(--muted)]">{group.status === 'PUBLICADO' ? `${groupAvailability(data, group)} vagas livres · ${brl(group.price)}` : 'Inscrições fechadas'}</span></span>
          {group.status === 'PUBLICADO' ? <CopyLink id={group.id} /> : <Link href="/admin/turmas" className="text-xs font-bold text-[var(--accent)] hover:underline">Abrir turma</Link>}
        </li>)}</ul> : <p className="text-sm text-[var(--muted)]">Nenhuma turma em andamento.</p>}
      </section>
    </div>

    <section className={card}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-black">Inscrições <span className="text-[var(--muted)]">({orders.length})</span></h2>
        <div role="group" aria-label="Filtrar inscrições" className="flex flex-wrap gap-1.5">{filters.map(([key, label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`rounded-full border px-3 py-1 text-xs font-bold ${filter === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>{label} · {key ? orders.filter(order => orderStatus(order) === key).length : orders.length}</button>)}</div>
      </div>
      {shown.length ? <div className="-mx-5 overflow-x-auto sm:-mx-6"><table className="w-full min-w-[44rem] text-sm">
        <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-2.5 pl-5 sm:pl-6">Aluno</th><th className="px-3">Turma</th><th className="px-3">Data</th><th className="px-3">Origem</th><th className="px-3">Situação</th><th className="pr-5 text-right sm:pr-6">Valor</th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{shown.map(order => { const status = orderStatus(order); const group = data.groups.find(item => item.id === order.items[0].eventId); const enrollments = data.enrollments.filter(item => item.orderId === order.id); return <tr key={order.id}>
          <td className="py-3 pl-5 sm:pl-6">{order.participants!.map((person, index) => { const enrollment = enrollments.find(item => item.participant.cpf === person.cpf); return <span key={index} className="block">{enrollment ? <Link href={`/admin/alunos/${enrollment.id}`} className="font-bold text-[var(--accent)] hover:underline">{person.name}</Link> : <b>{person.name}</b>}</span>; })}<span className="text-xs text-[var(--muted)]">Pedido #{order.id}</span></td>
          <td className="px-3">{group?.title ?? '—'}<span className="block text-xs text-[var(--muted)]">{group?.city}</span></td>
          <td className="px-3 text-xs">{localDate(order.createdAt)}</td>
          <td className="px-3 text-xs">{order.accountId.startsWith('equipe:') ? 'Equipe' : 'Site'}</td>
          <td className="px-3"><span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[status]}`}>{labels[status]}</span></td>
          <td className="pr-5 text-right font-bold tabular-nums sm:pr-6">{brl(order.total)}</td>
        </tr>; })}</tbody>
      </table></div> : <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">{orders.length ? 'Nenhuma inscrição com este filtro.' : 'Nenhuma inscrição ainda. As feitas pelo site e pela equipe aparecem aqui.'}</p>}
    </section>
  </div>;
}

function NewEnrollment({ data, groups }: { data: LocalData; groups: LocalData['groups'] }) {
  const action = useLocalAction();
  const empty = { name: '', cpf: '', phone: '', email: '', partner: '', city: '' };
  const [form, setForm] = useState(empty);
  const [groupId, setGroupId] = useState(0);
  const [payment, setPayment] = useState<StaffPayment>('PIX');
  const [reference, setReference] = useState('');
  const [created, setCreated] = useState('');
  const withSeats = groups.filter(group => groupAvailability(data, group) > 0);
  const chosen = groups.find(group => group.id === groupId) ?? withSeats[0];
  const set = (key: keyof typeof empty) => (event: React.ChangeEvent<HTMLInputElement>) => setForm(value => ({ ...value, [key]: event.target.value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!chosen) return;
    const id = await action.run(() => enrollByStaff(chosen.id, form, payment, reference), `${form.name.trim()} foi inscrito em ${chosen.title}.`);
    if (id) { setCreated(id); setForm(empty); setReference(''); }
  };
  return <section id="nova" className={card}>
    <h2 className="font-display text-lg font-black">Nova inscrição</h2>
    <p className="mb-4 text-sm text-[var(--muted)]">Para quem se inscreve na aula ou na secretaria. A matrícula já sai confirmada; o aluno completa o endereço depois.</p>
    {withSeats.length ? <form onSubmit={event => void submit(event)} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Turma<select className={inputStyle} value={chosen?.id ?? ''} onChange={event => setGroupId(Number(event.target.value))}>{withSeats.map(group => <option key={group.id} value={group.id}>{group.title} · {group.city} · {groupAvailability(data, group)} vagas</option>)}</select></label>
      <div className="sm:col-span-2"><Field label="Nome completo" required autoComplete="off" value={form.name} onChange={set('name')} /></div>
      <Field label="CPF" required inputMode="numeric" autoComplete="off" value={form.cpf} onChange={set('cpf')} placeholder="000.000.000-00" />
      <Field label="WhatsApp" required inputMode="tel" autoComplete="off" value={form.phone} onChange={set('phone')} placeholder="(48) 99999-9999" />
      <Field label="E-mail (opcional)" type="email" autoComplete="off" value={form.email} onChange={set('email')} />
      <Field label="Par de dança (opcional)" autoComplete="off" value={form.partner} onChange={set('partner')} />
      <fieldset className="grid gap-1.5 text-sm font-semibold sm:col-span-2"><legend className="mb-1.5">Pagamento {chosen && <span className="font-normal text-[var(--muted)]">· {brl(chosen.price)}</span>}</legend>
        <div className="flex flex-wrap gap-2">{payments.map(([key, label]) => <label key={key} className={`cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)]'}`}><input type="radio" name="pagamento" value={key} checked={payment === key} onChange={() => setPayment(key)} className="sr-only" />{label}</label>)}</div>
      </fieldset>
      {payment !== 'CORTESIA' && <div className="sm:col-span-2"><Field label="Como foi recebido" required value={reference} onChange={event => setReference(event.target.value)} placeholder={payment === 'DINHEIRO' ? 'Ex.: recebido na aula por Ana' : 'Ex.: comprovante do Pix de 04/12'} /></div>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button className={primary} disabled={action.busy}><FontAwesomeIcon icon={faUserPlus} className="mr-2" />Inscrever aluno</button>{created && !action.error && <Link href={`/admin/alunos/${created}`} className="text-sm font-bold text-[var(--accent)] hover:underline">Abrir ficha do aluno →</Link>}</div>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </form> : <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">Nenhuma turma com vagas livres. Abra vagas ou crie uma turma em <Link href="/admin/turmas" className="font-bold text-[var(--accent)]">Turmas</Link>.</p>}
  </section>;
}

function CopyLink({ id }: { id: number }) {
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(`${window.location.origin}/inscricao?turma=${id}`), [id]);
  return <button type="button" onClick={() => void navigator.clipboard.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); })} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--soft)]"><FontAwesomeIcon icon={copied ? faCheck : faCopy} aria-hidden="true" />{copied ? 'Copiado' : 'Copiar link'}</button>;
}
