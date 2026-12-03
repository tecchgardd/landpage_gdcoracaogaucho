'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Feedback, Field, localDate, Panel, primary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { claimEnrollment } from '@/app/_shared/services/local/workflow';

export function LocalEnrollments() {
  const router = useRouter();
  const { data, error } = useLocalData();
  const action = useLocalAction();
  if (error) return <Feedback error={error} />;
  if (!data) return <p>Carregando suas inscrições…</p>;
  const items = data.enrollments.filter(item => item.accountId === data.session && data.session);
  return <div className="grid gap-5">
    {items.length ? <div className="grid gap-3 sm:grid-cols-2">{items.map(item => {
      const group = data.groups.find(group => item.groupId === group.id);
      return <Link key={item.id} href={`/minha-conta/inscricoes/${item.id}`} className="rounded-xl border border-gaucho-ink/10 bg-white p-5 hover:border-gaucho-green">
        <span className="text-sm font-bold text-gaucho-green">{item.status === 'ATIVA' ? 'Inscrição confirmada' : 'Inscrição cancelada'}</span>
        <h2 className="mt-2 font-display text-xl font-bold">{group?.title}</h2>
        <p className="mt-1 text-sm">{item.participant.name} • {localDate(item.joinedAt)}</p>
        <p className="mt-3 text-sm font-bold text-gaucho-green">Abrir matrícula</p>
      </Link>;
    })}</div> : <Panel title="Suas inscrições aparecem aqui"><p>Depois da confirmação do pedido, você poderá abrir a ficha e acompanhar a frequência.</p><Link href="/inscricao" className={primary}>Escolher uma turma</Link></Panel>}
    <Panel title="Vincular inscrição feita por outra pessoa">
      <form className="grid items-end gap-3 sm:grid-cols-[1fr_auto]" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void action.run(async () => { const id = await claimEnrollment(String(values.get('code'))); router.push(`/minha-conta/inscricoes/${id}`); });
      }}>
        <Field name="code" label="Código de vínculo fornecido pelo suporte" required />
        <button className={primary} disabled={action.busy}>Vincular matrícula</button>
      </form>
      <Feedback {...action} />
    </Panel>
  </div>;
}
