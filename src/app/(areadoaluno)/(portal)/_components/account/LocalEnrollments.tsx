'use client';

import Link from 'next/link';
import { Feedback, localDate, Panel, primary, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { situationOf } from '@/app/_shared/services/local/adminPeople';
import { restrictionsOf } from '@/app/_shared/services/local/pendencies';
import type { Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';

// Mesma situação que a equipe vê no painel (cancelada, bloqueada, desistente, transferido, formado).
function statusOf(data: LocalData, enrollment: Enrollment, group?: Group) {
  if (enrollment.status === 'CANCELADA') return { label: 'Inscrição cancelada', tone: 'text-gaucho-ink/60' };
  if (restrictionsOf(data, enrollment).suspended) return { label: 'Inscrição bloqueada', tone: 'text-gaucho-red' };
  const situation = situationOf(enrollment, group);
  if (situation === 'FORMADO') return { label: 'Curso concluído', tone: 'text-gaucho-green' };
  if (situation === 'TRANSFERIDO') return { label: 'Transferido de turma', tone: 'text-gaucho-ink/60' };
  if (situation === 'DESISTENTE') return { label: 'Desistente', tone: 'text-gaucho-ink/60' };
  return { label: 'Inscrição confirmada', tone: 'text-gaucho-green' };
}

export function LocalEnrollments() {
  const { data, error } = useLocalData();
  if (error) return <Feedback error={error} />;
  if (!data) return <p>Carregando suas inscrições…</p>;
  const items = data.enrollments.filter(item => item.accountId === data.session && data.session);
  return <div className="grid gap-5">
    {items.length ? <div className="grid gap-3 sm:grid-cols-2">{items.map(item => {
      const group = data.groups.find(group => item.groupId === group.id);
      const status = statusOf(data, item, group);
      return <Link key={item.id} href={`/minha-conta/inscricoes/${item.id}`} className="rounded-xl border border-gaucho-ink/10 bg-white p-5 hover:border-gaucho-green">
        <span className={`text-sm font-bold ${status.tone}`}>{status.label}</span>
        <h2 className="mt-2 font-display text-xl font-bold">{group?.title}</h2>
        <p className="mt-1 text-sm">{item.participant.name} • {localDate(item.joinedAt)}</p>
        <p className="mt-3 text-sm font-bold text-gaucho-green">Abrir matrícula</p>
      </Link>;
    })}</div> : <Panel title="Suas inscrições aparecem aqui"><p>Depois da confirmação do pedido, você poderá abrir a ficha e acompanhar a frequência. Se a inscrição foi feita pela equipe, ela aparece aqui quando a equipe liberar o seu acesso à plataforma.</p><Link href="/inscricao" className={primary}>Escolher uma turma</Link></Panel>}
  </div>;
}
