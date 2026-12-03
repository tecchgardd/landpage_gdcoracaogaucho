'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { currentAccount, normalizeParticipant, uid, validateParticipant } from '@/app/_shared/services/local/accounts';
import { groupAvailability } from '@/app/_shared/services/local/catalog';
import { createEnrollmentOrder } from '@/app/_shared/services/local/commerce';
import { localDataMode, LocalError } from '@/app/_shared/services/local/mode';
import type { Participant } from '@/app/_shared/services/local/types';
import { rememberCheckoutOrder } from '../_services/checkoutRecovery';

export default function EnrollmentPage() {
  return <main className="min-h-screen bg-gaucho-paper text-gaucho-ink"><Header />
    <div className="mx-auto max-w-5xl space-y-6 px-5 pb-20 pt-36">
      <Link href="/loja?categoria=cursos-presenciais" className="text-sm font-bold text-gaucho-green">Voltar às turmas</Link>
      <h1 className="font-display text-4xl font-black sm:text-5xl">Inscrição na turma</h1>
      {localDataMode ? <Suspense fallback={<p>Carregando inscrição…</p>}><EnrollmentForm /></Suspense> : <p>Confira as inscrições disponíveis na loja.</p>}
    </div>
  </main>;
}

const personFields: Array<[keyof Participant, string, boolean]> = [
  ['name', 'Nome completo', true], ['cpf', 'CPF', true], ['phone', 'Telefone', true], ['email', 'E-mail', true],
  ['cep', 'CEP', true], ['address', 'Rua', true], ['number', 'Número', true], ['complement', 'Complemento', false],
  ['neighborhood', 'Bairro', true], ['city', 'Cidade', true], ['state', 'UF', true],
  ['partner', 'Nome do par', false], ['sponsorOne', 'Primeiro padrinho ou madrinha', false], ['sponsorTwo', 'Segundo padrinho ou madrinha', false]
];

function EnrollmentForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const { data, error } = useLocalData();
  const action = useLocalAction();
  const key = useRef('');
  const [groupId, select] = useState(Number(params.get('turma')));
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [review, setReview] = useState<number | null>(null);
  const [accept, setAccept] = useState(false);
  if (error) return <Feedback error={error} />;
  if (!data || loading) return <p>Carregando inscrição…</p>;
  const groups = data.groups.filter(item => item.status === 'PUBLICADO');
  const group = groups.find(item => item.id === groupId) ?? groups[0];
  const account = currentAccount(data);
  if (!group) return <p>Nenhuma turma aberta para inscrições.</p>;
  const available = groupAvailability(data, group);
  const edit = () => { setReview(null); setAccept(false); key.current = ''; };
  const returnTo = `/inscricao?turma=${group.id}`;
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
    <div className="space-y-5">
      <Panel title="Turma">
        <label className="grid gap-2 text-sm font-semibold">Local e horário
          <select className={inputStyle} value={group.id} onChange={event => { select(Number(event.target.value)); edit(); }}>
            {groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.lessons[0] ? localDate(item.lessons[0].date) : 'Data a confirmar'}</option>)}
          </select>
        </label>
        <p className="text-sm">{group.description}</p>
      </Panel>
      {!user || !account ? <Panel title="Entre para inscrever os participantes"><p>Você pode se inscrever, inscrever outras pessoas ou fazer as duas coisas no mesmo pedido.</p>
        <Link href={`/login?returnTo=${encodeURIComponent(returnTo)}`} className={primary}>Entrar para continuar</Link></Panel> :
        <Panel title={review !== null ? 'Revisão das inscrições' : 'Participantes'}>
          {review === null ? <form className="grid gap-5" onSubmit={event => {
            event.preventDefault();
            void action.run(async () => {
              if (!participants.length || participants.length > available) throw new LocalError('Confira a quantidade de vagas disponíveis.');
              const normalized = participants.map(normalizeParticipant);
              normalized.forEach(person => validateParticipant(person));
              if (new Set(normalized.map(person => person.cpf)).size !== normalized.length) throw new LocalError('Cada participante precisa de um CPF diferente.');
              setParticipants(normalized);
              setReview(group.price);
              key.current = uid();
            });
          }}>
            {participants.map((person, position) => <fieldset key={position} className="grid gap-4 border-t border-gaucho-ink/10 pt-4 sm:grid-cols-2">
              <legend className="pr-3 font-bold">Participante {position + 1}</legend>
              {personFields.map(([field, label, required]) => <Field key={field} label={label} required={required}
                type={field === 'email' ? 'email' : 'text'} inputMode={['cpf', 'cep', 'phone'].includes(field) ? 'numeric' : undefined}
                value={person[field]} onChange={event => setParticipants(entries => entries.map((entry, index) => index === position ? { ...entry, [field]: event.target.value } : entry))} />)}
              <button type="button" className="w-fit text-sm font-bold text-gaucho-red" onClick={() => setParticipants(entries => entries.filter((_, index) => index !== position))}>Remover participante {position + 1}</button>
            </fieldset>)}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondary} disabled={!available || participants.length >= Math.min(available, 20) || participants.some(person => person.cpf === account.profile.cpf)}
                onClick={() => setParticipants(entries => [...entries, normalizeParticipant(account.profile)])}>Usar meus dados</button>
              <button type="button" className={secondary} disabled={participants.length >= Math.min(available, 20)}
                onClick={() => setParticipants(entries => [...entries, normalizeParticipant({})])}>Adicionar outra pessoa</button>
              <button type="submit" className={primary} disabled={action.busy || !participants.length || participants.length > available}>Revisar inscrições</button>
            </div>
          </form> : <>
            <ul className="divide-y divide-gaucho-ink/10">{participants.map(person => <li key={person.cpf} className="py-3">
              <details><summary className="cursor-pointer font-bold">{person.name} <span className="text-sm font-normal text-gaucho-ink/65">{person.city}/{person.state}</span></summary>
                <div className="mt-2 grid gap-1 text-sm">
                  <p>CPF {person.cpf} · {person.phone} · {person.email}</p>
                  <p>{person.address}, {person.number}{person.complement && ` · ${person.complement}`} · {person.neighborhood} · CEP {person.cep}</p>
                  {(person.partner || person.sponsorOne || person.sponsorTwo) && <p>Par e padrinhos: {[person.partner, person.sponsorOne, person.sponsorTwo].filter(Boolean).join(', ')}.</p>}
                </div>
              </details>
            </li>)}</ul>
            <p className="text-sm">Cada pessoa recebe uma matrícula e um QR próprios após a confirmação. A turma prevê a distribuição de ingressos vinculados à matrícula.</p>
            {data.terms.at(-1) && <details className="rounded-lg border border-gaucho-ink/15 p-3 text-sm"><summary className="cursor-pointer font-bold">Ler as condições da turma</summary>
              <p className="mt-2 whitespace-pre-wrap">{data.terms.at(-1)?.text}</p>
            </details>}
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 accent-gaucho-green" checked={accept} onChange={event => setAccept(event.target.checked)} /> Revisei os participantes, o valor e as informações da turma.</label>
            <div className="flex flex-wrap gap-2"><button className={secondary} onClick={edit}>Editar participantes</button>
              <button className={primary} disabled={action.busy || !accept} onClick={() => void action.run(async () => {
                const id = await createEnrollmentOrder(group.id, participants, review, key.current);
                rememberCheckoutOrder(id);
                router.push(`/checkout/local/${id}`);
              })}>Reservar vagas e seguir ao pagamento</button></div>
          </>}
          <Feedback {...action} />
        </Panel>}
    </div>
    <Panel title="Resumo da turma">
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between gap-4"><dt>Vagas disponíveis</dt><dd className="font-bold">{available}</dd></div>
        <div className="flex justify-between gap-4"><dt>Valor por pessoa</dt><dd className="font-bold">{brl(group.price)}</dd></div>
        <div className="flex justify-between gap-4"><dt>Participantes</dt><dd className="font-bold">{participants.length}</dd></div>
        <div className="flex justify-between gap-4 border-t pt-3 text-lg font-bold"><dt>Total</dt><dd>{brl(group.price * participants.length)}</dd></div>
      </dl>
      <p className="text-sm text-gaucho-ink/65">Preços e condições de demonstração. Use dados fictícios.</p>
    </Panel>
  </div>;
}
