'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { Panel, primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { derivedTypes, pendencyLabels, restrictionsOf } from '@/app/_shared/services/local/pendencies';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';

const contactHref = (data: LocalData) => { const phone = mergeCompany(data.company).whatsapp.replace(/\D/g, ''); return phone ? `https://wa.me/${phone}` : ''; };

// Inscrição suspensa: só esta página, sem as funções da matrícula.
export function BlockedEnrollment({ data, enrollment }: { data: LocalData; enrollment: Enrollment }) {
  const info = restrictionsOf(data, enrollment);
  const contact = contactHref(data);
  return <Panel title="Situação cadastral bloqueada">
    <div className="flex items-start gap-4 rounded-xl border border-gaucho-red/30 bg-red-50 p-5 text-red-950">
      <FontAwesomeIcon icon={faLock} className="mt-1 text-2xl text-gaucho-red" aria-hidden="true" />
      <div className="space-y-2"><p className="font-bold">Sua inscrição encontra-se temporariamente bloqueada devido a pendências relacionadas ao curso.</p>
        <p>Para regularizar sua situação, compareça à próxima aula e procure seu professor ou a coordenação do Grupo de Danças Coração Gaúcho.</p>
        <ul className="list-disc pl-5 text-sm">{info.blocking.map(item => <li key={item.id}>{pendencyLabels[item.type]}</li>)}</ul></div>
    </div>
    <div className="flex flex-wrap gap-2">{contact && <a href={contact} target="_blank" rel="noopener noreferrer" className={primary}>Falar com a coordenação</a>}<Link href="/minha-conta/inscricoes" className={secondary}>Voltar às inscrições</Link></div>
  </Panel>;
}

// Pendências que seguram crachá, QR e ingressos, com o caminho de cada regularização.
// compact: nas outras abas da matrícula, uma linha com o resumo e o caminho para a ficha.
export function PendingNotice({ data, enrollment, base, compact = false }: { data: LocalData; enrollment: Enrollment; base: string; compact?: boolean }) {
  const info = restrictionsOf(data, enrollment);
  if (!info.pendencies.length) return null;
  const restrictive = info.blocking.length > 0;
  if (compact) return <Link href={base} className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${restrictive ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-gaucho-ink/15 bg-white'}`}>
    <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" /><span className="flex-1">{info.pendencies.length} {info.pendencies.length === 1 ? 'pendência' : 'pendências'} na inscrição</span><span className="text-gaucho-green underline">Ver</span></Link>;
  const link = 'inline-flex min-h-11 items-center font-bold text-gaucho-green underline';
  const action = (type: string) => type === 'TERMO_NAO_ASSINADO' ? <Link href={`${base}/termo`} className={link}>Assinar o termo</Link>
    : type === 'PAGAMENTO_INSCRICAO_PENDENTE' ? <Link href="/minha-conta/pedidos" className={link}>Ver o pagamento</Link>
    : type === 'PAGAMENTO_EM_ATRASO' || type === 'INGRESSOS_PENDENTES' ? <Link href={`${base}/cota`} className={link}>Acertar os ingressos</Link>
    : type === 'CADASTRO_INCOMPLETO' ? <Link href="/minha-conta/perfil" className={link}>Completar o cadastro</Link> : null;
  return <section aria-label="Pendências da inscrição" className={`rounded-xl border p-4 ${restrictive ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-gaucho-ink/15 bg-white'}`}>
    <h2 className="flex items-center gap-2 font-bold"><FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />{restrictive ? 'Pendências da sua inscrição' : 'Avisos da sua inscrição'}</h2>
    {restrictive && <p className="mt-1 text-sm">Enquanto houver pendência, o QR da matrícula, o crachá e a entrega dos ingressos ficam bloqueados. A presença nas aulas é registrada pelo professor.</p>}
    <ul className="mt-2 grid gap-1.5 text-sm">{info.pendencies.map(item => <li key={item.id} className="flex flex-wrap gap-x-2"><b>{pendencyLabels[item.type]}{derivedTypes.includes(item.type) ? ':' : ''}</b>{derivedTypes.includes(item.type) && <span>{item.description}</span>}{action(item.type)}</li>)}</ul>
  </section>;
}

export const qrAllowed = (data: LocalData, enrollment: Enrollment) => Boolean(enrollment.qr) && restrictionsOf(data, enrollment).regular;
