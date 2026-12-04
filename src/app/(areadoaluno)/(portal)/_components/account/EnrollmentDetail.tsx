'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { brl, Feedback, Field, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { enrollmentView, type EnrollmentView } from '@/app/_shared/services/local/journey';
import { requestExpiry, requestSettlement, saveGraduation, signTerm } from '@/app/_shared/services/local/workflow';
import type { Graduation, LocalData, Ticket } from '@/app/_shared/services/local/types';
import { FinanceCard, longDate, NextLesson, TermCard, Walk } from './JourneyCards';
import { TicketQrCode } from './TicketQrCode';

export const quotaStatus = { NOVA: 'Aguardando análise do professor', EM_ANALISE: 'Em análise', LINK_ENVIADO: 'Cobrança gerada · aguardando pagamento', PAGA: 'Paga', REJEITADA: 'Devolvida', EXPIRADA: 'Expirada' };
const ticketStatus = (ticket: Ticket) => ticket.access === 'UTILIZADO' ? 'Utilizado na entrada' : ticket.finance === 'PAGO' ? 'Liquidado' : ticket.finance === 'RESERVADO' ? 'Em quitação' : ticket.finance === 'CANCELADO' ? 'Cancelado' : 'Atribuído · pendente';
const query = (name: string) => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has(name);

export function EnrollmentDetail({ id, section }: { id: string; section: string }) {
  const { data, error } = useLocalData();
  if (error) return <Feedback error={error} />;
  if (!data) return <p>Carregando matrícula…</p>;
  const enrollment = data.enrollments.find(item => item.id === id && item.accountId === data.session && data.session);
  const view = enrollment && enrollmentView(data, enrollment);
  if (!view) return <Feedback error="Matrícula não encontrada nesta conta." />;
  const base = `/minha-conta/inscricoes/${id}`;
  return <div className="grid gap-5">
    <Link href="/minha-conta" className="text-sm font-bold text-gaucho-green print:hidden">← Voltar à visão geral</Link>
    <nav aria-label="Etapas da matrícula" className="flex flex-wrap gap-2 print:hidden">
      {[['ficha', 'Ficha e caminhada'], ['termo', 'Termo'], ['cota', 'Ingressos e acertos'], ['formatura', 'Formatura']].map(([key, label]) =>
        <Link key={key} aria-current={section === key ? 'page' : undefined} href={key === 'ficha' ? base : `${base}/${key}`} className={section === key ? primary : secondary}>{label}</Link>)}
    </nav>
    {section === 'ficha' && <Ficha view={view} />}
    {section === 'termo' && <TermView view={view} data={data} />}
    {section === 'cota' && <QuotaView key={view.enrollment.id} view={view} data={data} />}
    {section === 'formatura' && <GraduationView key={view.enrollment.id} view={view} base={base} />}
    {section === 'certificado' && <Certificate view={view} base={base} />}
  </div>;
}

function PrintButton({ label }: { label: string }) {
  return <button type="button" className={`${secondary} print:hidden`} onClick={() => window.print()}>{label}</button>;
}

function Ficha({ view }: { view: EnrollmentView }) {
  const { enrollment, group, details } = view;
  const person = enrollment.participant;
  useEffect(() => { if (query('imprimir')) setTimeout(() => window.print(), 400); }, []);
  const rows: Array<[string, string]> = [
    ['Matrícula', view.number], ['Curso', group.title], ['Turma', `${group.city} · ${group.place}`], ['Professor', details.professor || 'A confirmar'],
    ['Início', view.first ? longDate(view.first.date) : 'A confirmar'], ['Horário', details.schedule || (view.first ? new Date(view.first.date).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) : '')],
    ['Local', [group.place, details.address].filter(Boolean).join(' — ')], ['Par de dança', person.partner || 'Sem par informado'],
    ['Padrinho', person.sponsorOne || '—'], ['Madrinha', person.sponsorTwo || '—']
  ];
  return <>
    <section className="local-printable rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5 sm:p-8">
      <div className="flex items-center gap-4 border-b border-gaucho-green/20 pb-4">
        <Image src="/assets/logo.jpg" alt="Coração Gaúcho" width={64} height={64} className="rounded-full" />
        <div><p className="font-script text-2xl text-gaucho-green">Coração Gaúcho</p><h2 className="font-display text-xl font-black">Ficha de inscrição</h2></div>
        <span className={`ml-auto rounded-full px-3 py-1 text-xs font-black ${enrollment.status === 'ATIVA' ? 'bg-gaucho-green text-white' : 'bg-gaucho-red text-white'}`}>{enrollment.status === 'ATIVA' ? 'Confirmada' : 'Cancelada'}</span>
      </div>
      <div className="mt-5 grid items-start gap-6 sm:grid-cols-[1fr_auto]">
        <div><h3 className="font-display text-2xl font-black">{person.name}</h3>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">{rows.map(([name, value]) => <div key={name}><dt className="text-black/55">{name}</dt><dd className="font-semibold">{value}</dd></div>)}</dl></div>
        {enrollment.status === 'ATIVA' && <div className="mx-auto max-w-52 text-center"><TicketQrCode value={enrollment.qr} /><p className="mt-2 text-xs text-black/55">Apresente este QR Code em todas as aulas.</p></div>}
      </div>
      <p className="mt-5 text-xs text-black/50">Inscrição confirmada em {localDate(enrollment.joinedAt)}. Documento pessoal e intransferível.</p>
    </section>
    <div className="flex flex-wrap gap-2 print:hidden"><PrintButton label="Baixar ficha em PDF" /></div>
    <div className="grid gap-4 md:grid-cols-2 print:hidden"><NextLesson view={view} /><TermCard view={view} /></div>
    <div className="print:hidden"><Walk view={view} /></div>
    <Panel title="Calendário da turma"><ul className="divide-y divide-gaucho-ink/10">{view.walk.steps.map(step => <li key={step.lesson.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 text-sm">
      <span>Aula {step.number} · {localDate(step.lesson.date)}</span>
      <b>{step.state === 'CANCELADA' ? `Cancelada${step.lesson.cancelReason ? ` · ${step.lesson.cancelReason}` : ''}` : step.state === 'PRESENTE' ? 'Presente' : step.state === 'AUSENTE' ? 'Ausente' : step.state === 'JUSTIFICADA' ? 'Falta justificada' : step.lesson.status === 'ABERTA' ? 'Em andamento' : 'Aguardando'}</b>
    </li>)}</ul></Panel>
  </>;
}

function TermView({ view, data }: { view: EnrollmentView; data: LocalData }) {
  const [checked, setChecked] = useState(false);
  const [read, setRead] = useState(false);
  const action = useLocalAction();
  const term = data.terms.at(-1);
  const signed = view.enrollment.terms.find(item => item.version === term?.version);
  const previous = view.enrollment.terms.filter(item => item.version !== term?.version);
  return <>
    <TermCard view={view} />
    {view.term !== 'AGUARDANDO_DISPONIBILIZACAO' && term && <Panel title={`Termo de compromisso · versão ${signed?.version ?? term.version}`}>
      <article onScroll={event => { const box = event.currentTarget; if (box.scrollTop + box.clientHeight >= box.scrollHeight - 8) setRead(true); }}
        className="local-printable max-h-[60vh] space-y-3 overflow-y-auto whitespace-pre-wrap rounded-lg bg-gaucho-paper/60 p-5 leading-relaxed print:max-h-none">
        <b>Coração Gaúcho · Termo de compromisso · versão {(signed ?? term).version}</b>
        <p>Participante: {view.enrollment.participant.name} · Matrícula {view.number} · {view.group.title}</p>
        <p>{(signed ?? term).text}</p>
        {signed && <p className="text-sm">Assinado eletronicamente por {signed.signer} em {localDate(signed.signedAt)}.{signed.evidence && ` Impressão do documento: ${signed.evidence.digest.slice(0, 16)}…`}</p>}
      </article>
      {signed ? <PrintButton label="Baixar termo assinado (PDF)" /> : <div className="space-y-3">
        {!read && <p className="text-sm text-black/60">Role o texto até o final para habilitar a assinatura.</p>}
        <label className="flex gap-2"><input type="checkbox" disabled={!read} checked={checked} onChange={event => setChecked(event.target.checked)} /> Li integralmente e concordo com esta versão do termo.</label>
        <button className={primary} disabled={!checked || action.busy} onClick={() => void action.run(() => signTerm(view.enrollment.id, term.version), 'Termo assinado. Obrigado!')}>Assinar eletronicamente</button>
      </div>}
      <Feedback {...action} />
    </Panel>}
    {previous.length > 0 && <Panel title="Versões assinadas anteriormente">{previous.map(item => <details key={item.version} className="rounded-lg border p-4">
      <summary className="cursor-pointer font-bold">Versão {item.version} · {localDate(item.signedAt)}</summary><p className="mt-2 whitespace-pre-wrap text-sm">{item.text}</p></details>)}</Panel>}
  </>;
}

function QuotaView({ view, data }: { view: EnrollmentView; data: LocalData }) {
  const action = useLocalAction();
  const [confirming, setConfirming] = useState(false);
  useEffect(() => { if (query('quitar')) setConfirming(true); }, []);
  const { finance } = view;
  const requests = data.quotaRequests.filter(item => item.enrollmentId === view.enrollment.id).slice().reverse();
  if (!finance.received) return <Panel title="Ingressos da formatura">
    <p>Os ingressos impressos são entregues pelo professor a partir da {view.group.rules.quotaLesson}ª aula. A assinatura do termo de compromisso é obrigatória para a entrega.</p>
    {view.delivery.reasons.length > 0 && <ul className="list-inside list-disc text-sm text-black/65">{view.delivery.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
  </Panel>;
  return <>
    <FinanceCard view={view} actions={false} />
    {confirming && view.features.settlement && !finance.activeRequest && <Panel title="Confirmar solicitação de quitação">
      <p>Você vai solicitar a quitação de <b>{finance.pending}</b> ingresso(s) pendente(s), no total de <b>{brl(finance.balance)}</b>. O professor analisa a solicitação e, após a aprovação, o link de pagamento fica disponível aqui.</p>
      <div className="flex flex-wrap gap-2">
        <button className={primary} disabled={action.busy} onClick={() => void action.run(async () => { await requestSettlement(view.enrollment.id); setConfirming(false); }, 'Solicitação enviada ao professor.')}>Confirmar solicitação</button>
        <button className={secondary} onClick={() => setConfirming(false)}>Cancelar</button>
      </div>
    </Panel>}
    <Feedback {...action} />
    {!confirming && view.features.settlement && !finance.activeRequest && <button className={`${primary} w-fit`} onClick={() => setConfirming(true)}>Solicitar quitação do saldo</button>}
    {requests.length > 0 && <Panel title="Solicitações de quitação"><ul className="grid gap-3">{requests.map(item => <li key={item.id} className="border-b pb-2 text-sm">
      <div className="flex flex-wrap justify-between gap-2"><span>{localDate(item.createdAt)} · {item.codes.length} ingresso(s)</span><b>{requestExpiry(item) ? 'Expirada' : quotaStatus[item.status]} · {brl(item.total)}</b></div>
      {item.status === 'LINK_ENVIADO' && !requestExpiry(item) && <p className="mt-1 rounded bg-gaucho-gold/20 px-2 py-1">Link de pagamento: disponível quando a cobrança Asaas estiver integrada (ambiente de demonstração).</p>}
    </li>)}</ul></Panel>}
    <Panel title="Meus ingressos para venda">
      <p className="text-sm text-black/60">A baixa financeira é feita pelo professor ou automaticamente pela confirmação da cobrança. Dar baixa não significa que o ingresso foi utilizado.</p>
      <ul className="divide-y divide-gaucho-ink/10">{finance.tickets.map(ticket => <li key={ticket.code} className="py-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2"><b className="break-all font-mono">{ticket.code}</b><span className={`rounded-full px-2 py-0.5 text-xs font-black ${ticket.finance === 'PAGO' ? 'bg-gaucho-green/10 text-gaucho-green' : 'bg-gaucho-gold/25'}`}>{ticketStatus(ticket)}</span></div>
        <p className="mt-1 text-black/60">{brl(ticket.price)}{ticket.lot && ` · ${ticket.lot}`}{ticket.deliveredAt && ` · entregue em ${localDate(ticket.deliveredAt)}`}</p>
        {ticket.history?.length ? <details className="mt-1"><summary className="cursor-pointer text-xs font-bold">Histórico</summary><ul className="mt-1 text-xs text-black/60">{ticket.history.map((move, index) => <li key={index}>{localDate(move.at)} · {move.action}{move.note && ` · ${move.note}`}</li>)}</ul></details> : null}
      </li>)}</ul>
    </Panel>
  </>;
}

function GraduationView({ view, base }: { view: EnrollmentView; base: string }) {
  const action = useLocalAction();
  const { enrollment, group } = view;
  const defaults: Graduation = enrollment.graduation ?? { certificateName: enrollment.participant.name, partner: enrollment.participant.partner,
    sponsorOne: enrollment.participant.sponsorOne, sponsorTwo: enrollment.participant.sponsorTwo };
  return <Panel title="Minha formatura">
    {!view.features.graduation ? <p>As informações da formatura são liberadas após a aula {group.rules.graduationLesson}.</p> : <>
      {view.event && <p className="rounded-lg bg-gaucho-cream p-3 text-sm"><b>{view.event.title}</b> · <span>{longDate(view.event.date)}</span> · {view.event.place}, {view.event.city}</p>}
      <p className="text-sm">{group.rules.ceremony || 'As orientações da cerimônia serão divulgadas pela escola.'}</p>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(() => saveGraduation(enrollment.id, Object.fromEntries(fields) as Graduation), 'Dados da formatura salvos.');
      }}>
        {([['certificateName', 'Nome completo no certificado'], ['partner', 'Nome do par'], ['sponsorOne', 'Nome do padrinho'], ['sponsorTwo', 'Nome da madrinha']] as const)
          .map(([field, label]) => <Field key={field} label={label} name={field} defaultValue={defaults[field]} disabled={Boolean(enrollment.certificate)} required={field === 'certificateName'} />)}
        {!enrollment.certificate && <button className={`${primary} w-fit`} disabled={action.busy}>Salvar dados da formatura</button>}
      </form>
      <Feedback {...action} />
      {(enrollment.graduation || enrollment.certificate) && <Link href={`${base}/certificado`} className={secondary}>{enrollment.certificate ? 'Abrir certificado' : 'Ver prévia do certificado'}</Link>}
    </>}
  </Panel>;
}

function Certificate({ view, base }: { view: EnrollmentView; base: string }) {
  const { enrollment } = view;
  const value = enrollment.certificate ?? enrollment.graduation;
  return <Panel title={enrollment.certificate ? 'Certificado emitido' : 'Prévia do certificado'}>
    {!value ? <p>Preencha os dados da formatura para abrir a prévia.</p> : <article className="local-printable rounded-lg border-2 border-gaucho-green/35 bg-gaucho-snow p-8 text-center">
      <p className="font-script text-3xl text-gaucho-green">Coração Gaúcho</p>
      <h3 className="my-5 font-display text-4xl font-black">{value.certificateName}</h3>
      {enrollment.certificate ? <div className="space-y-2"><p>{enrollment.certificate.course}</p>
        <p>Emissão em {localDate(enrollment.certificate.issuedAt)}</p><p className="break-all text-sm">{enrollment.certificate.code}</p></div>
        : <p>Prévia para conferência. A versão definitiva depende da autorização da equipe.</p>}
      <p className="mt-3 text-sm">Ambiente de demonstração</p>
    </article>}
    {enrollment.certificate && <PrintButton label="Imprimir certificado / salvar PDF" />}
    <Link href={`${base}/formatura`} className={secondary}>Voltar à formatura</Link>
  </Panel>;
}
