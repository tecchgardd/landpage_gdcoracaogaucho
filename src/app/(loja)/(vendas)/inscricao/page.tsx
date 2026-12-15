'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { SiteDialog } from '@/app/_shared/components/ui/SiteDialog';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { currentAccount, normalizeParticipant, uid, validateParticipant } from '@/app/_shared/services/local/accounts';
import { deadlineLabel, groupAvailability, signupExpired, signupLesson, signupOpen } from '@/app/_shared/services/local/catalog';
import { createEnrollmentOrder } from '@/app/_shared/services/local/commerce';
import { localDataMode, LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import type { Participant } from '@/app/_shared/services/local/types';
import { maskPhoneInput, phoneLabel } from '@/app/_shared/utils/validators';
import { rememberCheckoutOrder } from '../_services/checkoutRecovery';

export default function EnrollmentPage() {
  return <main className="min-h-screen bg-gaucho-paper text-gaucho-ink"><Header />
    <div className="mx-auto max-w-5xl space-y-6 px-5 pb-20 pt-36">
      <Link href={appHref('/loja?categoria=cursos-presenciais')} className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green">Voltar às turmas</Link>
      <h1 className="font-display text-4xl font-black sm:text-5xl">Inscrição na turma</h1>
      {localDataMode ? <Suspense fallback={<p>Carregando inscrição…</p>}><EnrollmentByQuery /></Suspense> : <p>Confira as inscrições disponíveis na loja.</p>}
    </div>
  </main>;
}

const personFields: Array<[keyof Participant, string, boolean]> = [
  ['name', 'Nome completo', true], ['cpf', 'CPF', true], ['phone', 'WhatsApp com DDD', true], ['email', 'E-mail (opcional)', false],
  ['cep', 'CEP', true], ['address', 'Rua', true], ['number', 'Número', true], ['complement', 'Complemento', false],
  ['neighborhood', 'Bairro', true], ['city', 'Cidade', true], ['state', 'UF', true],
  ['partner', 'Nome do par', false], ['sponsorOne', 'Primeiro padrinho ou madrinha', false], ['sponsorTwo', 'Segundo padrinho ou madrinha', false]
];

function EnrollmentByQuery() {
  const requested = useSearchParams().get('turma');
  return <EnrollmentForm key={requested} initialGroupId={requested ? Number(requested) : undefined} />;
}

function EnrollmentForm({ initialGroupId }: { initialGroupId?: number }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { data, error } = useLocalData();
  const action = useLocalAction();
  const key = useRef('');
  const [groupId, select] = useState(initialGroupId);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [review, setReview] = useState<number | null>(null);
  const [accept, setAccept] = useState(false);
  if (error) return <Feedback error={error} />;
  if (!data || loading) return <p>Carregando inscrição…</p>;
  const groups = data.groups.filter(signupOpen);
  const late = groupId === undefined ? undefined : data.groups.find(item => item.id === groupId && item.status === 'PUBLICADO' && signupExpired(item));
  const group = groupId === undefined ? groups.find(item => groupAvailability(data, item) > 0) ?? groups[0] : groups.find(item => item.id === groupId);
  const account = currentAccount(data);
  if (!group && late) return <Panel title="Inscrições encerradas"><p>As inscrições de {late.title} foram até a {signupLesson(late)}ª aula, em {deadlineLabel(late)}. Para entrar fora do prazo, fale com a equipe do grupo.</p><Link href={appHref('/loja?categoria=cursos-presenciais')} className={primary}>Ver outras turmas</Link></Panel>;
  if (!group) return <Panel title="Turma indisponível"><p>Confira outras turmas com inscrições abertas na Loja.</p><Link href={appHref('/loja?categoria=cursos-presenciais')} className={primary}>Ver turmas</Link></Panel>;
  const available = groupAvailability(data, group);
  const edit = () => { setReview(null); setAccept(false); key.current = ''; };
  const returnTo = `/inscricao?turma=${group.id}`;
  const term = data.terms.at(-1);

  function reserve() {
    if (!group || review === null || !accept) return;
    const price = review;
    const id = group.id;
    void action.run(async () => {
      const order = await createEnrollmentOrder(id, participants, price, key.current);
      rememberCheckoutOrder(order);
      router.push(`/checkout/local/${order}`);
    });
  }

  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
    <div className="space-y-5">
      <Panel title="Turma">
        <label className="grid gap-2 text-sm font-semibold">Local e horário
          <select className={inputStyle} value={group.id} onChange={event => { select(Number(event.target.value)); edit(); }}>
            {groups.map(item => <option key={item.id} value={item.id}>{item.title} · {item.lessons[0] ? localDate(item.lessons[0].date) : 'Data a confirmar'}</option>)}
          </select>
        </label>
        {group.description && <p className="whitespace-pre-line text-sm">{group.description}</p>}
        {group.program && <details className="border-t border-gaucho-ink/15 pt-3 text-sm">
          <summary className="cursor-pointer py-3 font-bold text-gaucho-green">O que você vai aprender</summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{group.program}</p>
        </details>}
      </Panel>
      {!available && !participants.length ? <Panel title="Turma sem vagas"><p>Escolha outra turma para continuar com a inscrição.</p></Panel> : !user || !account ? <Panel title="Entre para inscrever os participantes"><p>Você pode se inscrever, inscrever outras pessoas ou fazer as duas coisas no mesmo pedido.</p>
        <Link href={`/login?returnTo=${encodeURIComponent(returnTo)}`} className={primary}>Entrar para continuar</Link></Panel> :
        <Panel title="Participantes">
          <form className="grid gap-5" onSubmit={event => {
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
                type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'} inputMode={['cpf', 'cep'].includes(field) ? 'numeric' : field === 'phone' ? 'tel' : undefined} autoComplete={field === 'phone' ? 'tel-national' : undefined} placeholder={field === 'phone' ? '(51) 99999-9999' : undefined}
                value={field === 'phone' ? maskPhoneInput(person.phone) : person[field]} onChange={event => setParticipants(entries => entries.map((entry, index) => index === position ? { ...entry, [field]: field === 'phone' ? maskPhoneInput(event.target.value) : event.target.value } : entry))} />)}
              <button type="button" className="w-fit text-sm font-bold text-gaucho-red" onClick={() => setParticipants(entries => entries.filter((_, index) => index !== position))}>Remover participante {position + 1}</button>
            </fieldset>)}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondary} disabled={!available || participants.length >= Math.min(available, 20) || participants.some(person => person.cpf === account.profile.cpf)}
                onClick={() => setParticipants(entries => [...entries, normalizeParticipant(account.profile)])}>Usar meus dados</button>
              <button type="button" className={secondary} disabled={participants.length >= Math.min(available, 20)}
                onClick={() => setParticipants(entries => [...entries, normalizeParticipant({})])}>Adicionar outra pessoa</button>
            <button type="submit" aria-haspopup="dialog" className={primary} disabled={action.busy || !participants.length || participants.length > available}>Revisar inscrições</button>
            </div>
          </form>
          {review === null && <Feedback {...action} />}
        </Panel>}
    </div>
    <SiteDialog open={review !== null} title="Revisar inscrições" onClose={edit} busy={action.busy} footer={review !== null && (
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
        <button type="button" className={secondary} disabled={action.busy} onClick={edit}>Editar participantes</button>
        <button type="button" className={primary} disabled={action.busy || !accept} onClick={reserve}>{action.busy ? 'Reservando vagas…' : 'Reservar vagas e seguir ao pagamento'}</button>
      </div>
    )}>
      {review !== null && <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gaucho-green/20 bg-gaucho-green/5 p-4">
          <div><h3 className="font-display text-lg font-extrabold">{group.title}</h3><p className="mt-1 text-sm text-gaucho-ink/80">{participants.length} {participants.length === 1 ? 'participante' : 'participantes'} · {brl(review)} por pessoa</p></div>
          <p className="font-display text-xl font-extrabold">Total {brl(review * participants.length)}</p>
        </div>
        <p className="rounded-xl bg-gaucho-gold/15 px-4 py-3 text-sm">Confira o WhatsApp de cada participante: é por ele que enviamos as boas-vindas, o termo de compromisso e os avisos da turma.</p>
        <ul className="divide-y divide-gaucho-ink/10 rounded-xl border border-gaucho-ink/15 bg-white px-4">{participants.map(person => <li key={person.cpf} className="py-3">
          <details><summary className="cursor-pointer font-bold">{person.name} <span className="text-sm font-normal text-gaucho-ink/70">{person.city}/{person.state}</span></summary>
            <div className="mt-2 grid gap-1 break-words text-sm">
              <p>CPF {person.cpf} · WhatsApp <b>{phoneLabel(person.phone)}</b>{person.email ? ` · ${person.email}` : ' · sem e-mail'}</p>
              <p>{person.address}, {person.number}{person.complement && ` · ${person.complement}`} · {person.neighborhood} · CEP {person.cep}</p>
              {(person.partner || person.sponsorOne || person.sponsorTwo) && <p>Par e padrinhos: {[person.partner, person.sponsorOne, person.sponsorTwo].filter(Boolean).join(', ')}.</p>}
            </div>
          </details>
        </li>)}</ul>
        <p className="text-sm">Cada participante recebe a própria matrícula e QR code após a confirmação. A turma prevê a distribuição de ingressos vinculados à matrícula.</p>
        {term && <details className="rounded-lg border border-gaucho-ink/15 p-3 text-sm"><summary className="cursor-pointer font-bold">Ler as condições da turma</summary><p className="mt-2 whitespace-pre-wrap">{term.text}</p></details>}
        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-gaucho-green/20 bg-white px-3 py-2 text-sm font-semibold">
          <input type="checkbox" className="size-4 shrink-0 accent-gaucho-green" checked={accept} disabled={action.busy} onChange={event => setAccept(event.target.checked)} />Revisei os participantes, o valor e as informações da turma.
        </label>
        <Feedback {...action} />
      </div>}
    </SiteDialog>
    <Panel title="Resumo da turma">
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between gap-4"><dt>Vagas disponíveis</dt><dd className="font-bold">{available}</dd></div>
        <div className="flex justify-between gap-4"><dt>Valor por pessoa</dt><dd className="font-bold">{brl(group.price)}</dd></div>
        <div className="flex justify-between gap-4"><dt>Participantes</dt><dd className="font-bold">{participants.length}</dd></div>
        <div className="flex justify-between gap-4 border-t pt-3 text-lg font-bold"><dt>Total</dt><dd>{brl(group.price * participants.length)}</dd></div>
      </dl>
      {!serverDataMode && <p className="text-sm text-gaucho-ink/65">Preços e condições de demonstração. Use dados fictícios.</p>}
    </Panel>
  </div>;
}
