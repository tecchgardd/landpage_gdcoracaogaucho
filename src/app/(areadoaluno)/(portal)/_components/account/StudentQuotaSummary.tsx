import Link from 'next/link';
import { brl, Panel, primary } from '@/app/_shared/components/local/LocalUi';
import { quotaSummary } from '@/app/_shared/services/local/studentTickets';
import type { Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { quotaGlossary } from '@/app/(admin)/admin/_components/quotaRows';

export function StudentQuotaSummary({ data, group, enrollment }: { data: LocalData; group: Group; enrollment: Enrollment }) {
  // Mesmos números do painel da equipe: entregues e pagos sem cortesias.
  const summary = quotaSummary(data, enrollment, group);
  const event = data.events.find(item => item.id === group.rules.eventId);
  return <Panel title="Ingressos">
    <div><h3 className="font-bold">{group.title}</h3><p className="text-sm text-gaucho-ink/70">Aluno: {enrollment.participant.name}{event ? ` · ${event.title}` : ''}</p></div>
    {enrollment.quotaIssued ? <><dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{[[summary.paid.length + summary.pending.length, `${quotaGlossary.ENTREGUE}s`], [summary.paid.length, `${quotaGlossary.PAGO}s`], [summary.pending.length, `${quotaGlossary.ABERTO} ou aguardando`], [brl(summary.balance), 'Valor a pagar']].map(([value, label]) => <div key={label}><dt className="text-gaucho-ink/70">{label}</dt><dd className="text-lg font-bold tabular-nums">{value}</dd></div>)}</dl><p className="text-sm">Compromisso: <b>{summary.commitment} ingresso(s)</b> · Faltam <b>{summary.remaining}</b> pagamento(s) para cumprir.</p></> : <p className="text-sm">Ingressos aguardando liberação pela equipe. A entrega segue as regras da turma.</p>}
    <Link href={`/minha-conta/inscricoes/${enrollment.id}/cota`} className={primary}>Acompanhar ingressos e baixas</Link>
  </Panel>;
}
