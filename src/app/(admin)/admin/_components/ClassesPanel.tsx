'use client';

import Image from 'next/image';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { brl, Feedback, Field, inputStyle, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import { saveGroup } from '@/app/_shared/services/local/adminCatalog';
import { archiveGroup, groupDetails, isCurrent, lessonsDone } from '@/app/_shared/services/local/adminPeople';
import { currentAcceptance } from '@/app/_shared/services/local/workflow';
import type { Group, LocalData, Publication } from '@/app/_shared/services/local/types';
import { citiesOf, useAdminScope } from './AdminScope';

const phases: Record<Publication, string> = { RASCUNHO: 'Em preparação', PUBLICADO: 'Inscrições abertas', ENCERRADO: 'Encerrada' };
const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
const toInputDate = (date: string) => date ? new Date(new Date(date).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : '';
const num = (fields: FormData, name: string) => Number(fields.get(name));
const get = (fields: FormData, name: string) => String(fields.get(name) ?? '').trim();

export function ClassesPanel({ data }: { data: LocalData }) {
  const scope = useAdminScope();
  const [selected, setSelected] = useState(scope.groupId || 0);
  const [tab, setTab] = useState<'atuais' | 'anteriores'>('atuais');
  const groups = data.groups.filter(group => (!scope.city || group.city === scope.city) && (tab === 'atuais' ? isCurrent(group) : !isCurrent(group)));
  const cities = Array.from(new Set(groups.map(group => group.city))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const group = data.groups.find(item => item.id === selected);
  return <div className="grid items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
    <Panel title="Turmas">
      <div className="flex gap-2"><button className={selected === 0 ? primary : secondary} onClick={() => setSelected(0)}>Nova turma</button></div>
      <div role="tablist" aria-label="Período" className="grid grid-cols-2 rounded-lg bg-gaucho-paper p-1 text-sm font-bold">
        {(['atuais', 'anteriores'] as const).map(item => <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-md py-2 ${tab === item ? 'bg-white shadow-sm' : 'text-gaucho-ink/60'}`}>{item === 'atuais' ? 'Atuais' : 'Anteriores'}</button>)}
      </div>
      {!groups.length && <p className="text-sm text-gaucho-ink/60">Nenhuma turma {tab === 'atuais' ? 'atual' : 'anterior'}{scope.city ? ` em ${scope.city}` : ''}.</p>}
      {cities.map(city => <div key={city} className="space-y-2"><h3 className="text-xs font-black uppercase tracking-wider text-gaucho-ink/50">{city}</h3>
        <ul className="space-y-2">{groups.filter(item => item.city === city).map(item => <li key={item.id}><GroupCard data={data} group={item} active={selected === item.id} onSelect={() => setSelected(item.id)} /></li>)}</ul>
      </div>)}
    </Panel>
    <div className="grid gap-4">
      <GroupForm key={selected} data={data} group={group} onSave={setSelected} />
      {group && <SignupLink group={group} />}
    </div>
  </div>;
}

function GroupCard({ data, group, active, onSelect }: { data: LocalData; group: Group; active: boolean; onSelect: () => void }) {
  const details = groupDetails(group);
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const signed = students.filter(item => currentAcceptance(data, item)).length;
  return <button onClick={onSelect} aria-pressed={active} className={`w-full rounded-lg border p-3 text-left ${active ? 'border-gaucho-green bg-green-50' : 'border-gaucho-ink/10 hover:border-gaucho-green/40'}`}>
    <b className="block">{group.title}</b>
    <span className="block text-xs text-gaucho-ink/70">{[details.weekday, details.time].filter(Boolean).join(' · ') || localDate(group.lessons[0]?.date ?? '')} · {phases[group.status]}{details.archived ? ' · Arquivada' : ''}</span>
    <span className="mt-2 flex flex-wrap gap-x-3 text-xs font-bold text-gaucho-green"><span>Aula {lessonsDone(group)}/{group.lessons.length}</span><span>{students.length} alunos</span><span>{signed}/{students.length} termos</span></span>
  </button>;
}

function GroupForm({ data, group, onSave }: { data: LocalData; group?: Group; onSave: (id: number) => void }) {
  const action = useLocalAction();
  const details = group ? groupDetails(group) : undefined;
  const rules = group?.rules;
  const locked = Boolean(group?.lessons.some(lesson => lesson.status !== 'AGENDADA'));
  return <Panel title={group ? group.title : 'Cadastrar turma'}>
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(async () => onSave(await saveGroup({
        id: group?.id ?? 0, title: get(fields, 'title'), city: get(fields, 'city'), place: get(fields, 'place'), description: get(fields, 'description'), program: get(fields, 'program'), image: get(fields, 'image'),
        price: num(fields, 'price'), capacity: num(fields, 'capacity'), status: get(fields, 'status') as Publication, firstDate: get(fields, 'date'), lessonCount: num(fields, 'lessonCount'),
        details: { teacher: get(fields, 'teacher'), address: get(fields, 'address'), weekday: get(fields, 'weekday'), time: get(fields, 'date').slice(11, 16) || '20:00', initialTickets: num(fields, 'initialTickets'), ticketPrice: num(fields, 'ticketPrice'), courtesyEvery: num(fields, 'courtesyEvery'), tableLimit: num(fields, 'tableLimit'), graduationDate: get(fields, 'graduationDate'), graduationPlace: get(fields, 'graduationPlace'), archived: details?.archived },
        rules: { eventId: num(fields, 'eventId'), quotaSize: num(fields, 'quotaSize'), quotaLesson: num(fields, 'quotaLesson'), graduationLesson: num(fields, 'graduationLesson'), minimumAttendances: num(fields, 'minimumAttendances'), requireTerm: fields.has('requireTerm'), absenceAlert: num(fields, 'absenceAlert'), minimumCertificateAttendances: num(fields, 'minimumCertificateAttendances'), ceremony: get(fields, 'ceremony') }
      })), group ? 'Turma atualizada.' : 'Turma cadastrada.');
    }}>
      <Section title="Local e equipe" />
      <div className="sm:col-span-2"><Field name="title" label="Nome da turma" defaultValue={group?.title} placeholder="Dança gaúcha em Imbituba" required /></div>
      <label className="grid gap-1.5 text-sm font-semibold">Cidade / localidade<input className={inputStyle} name="city" list="cidades" defaultValue={group?.city} required /><datalist id="cidades">{citiesOf(data).map(city => <option key={city} value={city} />)}</datalist></label>
      <Field name="place" label="Salão" defaultValue={group?.place} required />
      <div className="sm:col-span-2"><Field name="address" label="Endereço do salão" defaultValue={details?.address} /></div>
      <Field name="teacher" label="Professor(a)" defaultValue={details?.teacher} />
      <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} name="status" defaultValue={group?.status ?? 'RASCUNHO'}>{Object.entries(phases).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>

      <Section title="Calendário" hint={locked ? 'A primeira aula já foi aberta: data e quantidade de aulas ficam protegidas.' : 'As aulas são semanais a partir da primeira data.'} />
      <DatePicker key={group?.id ?? 'novo'} name="date" withTime label="Primeira aula (horário de Brasília)" defaultValue={toInputDate(group?.lessons[0]?.date ?? '')} min={new Date(new Date().getFullYear() - 1, 0)} required disabled={locked} labelClassName="text-sm font-semibold" buttonClassName={inputStyle} />
      <label className="grid gap-1.5 text-sm font-semibold">Dia da semana<select className={inputStyle} name="weekday" defaultValue={details?.weekday ?? ''}><option value="">Selecione</option>{weekdays.map(day => <option key={day}>{day}</option>)}</select></label>
      <Field name="lessonCount" label="Número de aulas" type="number" min={1} max={52} defaultValue={group?.lessons.length ?? 10} required disabled={locked} />
      <Field name="capacity" label="Vagas" type="number" min={1} defaultValue={group?.capacity ?? 30} required />
      {locked && <input type="hidden" name="lessonCount" value={group?.lessons.length} />}

      <Section title="Inscrição e ingressos" hint="Sem mensalidades. A inscrição é separada dos ingressos." />
      <Field name="price" label="Inscrição (R$)" type="number" min={0} step="0.01" defaultValue={group?.price ?? 30} required />
      <Field name="ticketPrice" label="Preço do ingresso (R$)" type="number" min={0} step="0.01" defaultValue={details?.ticketPrice ?? 40} required />
      <Field name="initialTickets" label="Entrega inicial de ingressos" type="number" min={0} max={200} defaultValue={details?.initialTickets ?? 10} required />
      <Field name="quotaSize" label="Compromisso de ingressos" type="number" min={0} max={200} defaultValue={rules?.quotaSize ?? 7} required />
      <Field name="courtesyEvery" label="Uma cortesia a cada (ingressos pagos)" type="number" min={0} max={200} defaultValue={details?.courtesyEvery ?? 10} required />
      <Field name="tableLimit" label="Limite de mesas por aluno" type="number" min={0} max={200} defaultValue={details?.tableLimit ?? 2} required />

      <Section title="Formatura" hint="Data e local podem ficar para depois." />
      <Field name="graduationDate" label="Data da formatura" type="date" defaultValue={details?.graduationDate} />
      <Field name="graduationPlace" label="Local da formatura" defaultValue={details?.graduationPlace} />
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Evento da formatura (estoque de ingressos)<select className={inputStyle} name="eventId" defaultValue={rules?.eventId ?? data.events[0]?.id ?? 0}><option value="0">Ainda não definido</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>

      <details className="rounded-lg border border-gaucho-ink/10 p-4 sm:col-span-2"><summary className="cursor-pointer font-bold">Liberações por aula e regras avançadas</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field name="quotaLesson" label="Liberar “Meus ingressos” após a aula" type="number" min={1} defaultValue={rules?.quotaLesson ?? 4} required />
          <Field name="graduationLesson" label="Liberar “Minha formatura” após a aula" type="number" min={1} defaultValue={rules?.graduationLesson ?? 4} required />
          <Field name="absenceAlert" label="Avisar a equipe após quantas faltas (0 desativa)" type="number" min={0} defaultValue={rules?.absenceAlert ?? 3} required />
          <Field name="minimumAttendances" label="Presenças mínimas para ingressos" type="number" min={0} defaultValue={rules?.minimumAttendances ?? 0} required />
          <Field name="minimumCertificateAttendances" label="Presenças mínimas para certificado" type="number" min={0} defaultValue={rules?.minimumCertificateAttendances ?? 0} required />
          <Field name="ceremony" label="Orientações da cerimônia" defaultValue={rules?.ceremony} />
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules?.requireTerm ?? true} /> Exigir termo assinado para entregar ingressos</label>
        </div>
      </details>

      <Section title="Página no site" />
      <div className="sm:col-span-2"><Field name="image" label="Flyer (opcional)" placeholder="/assets/flyer.jpg ou URL HTTPS do Cloudinary" defaultValue={group?.image} maxLength={2048} /></div>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Sobre a turma<textarea className={inputStyle} name="description" rows={3} defaultValue={group?.description} /></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">O que a turma vai aprender<textarea className={inputStyle} name="program" rows={3} defaultValue={group?.program} /></label>

      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button className={primary} disabled={action.busy}>{group ? 'Salvar turma' : 'Cadastrar turma'}</button>
        {group && <button type="button" className={secondary} disabled={action.busy} onClick={() => { if (details?.archived || window.confirm('Arquivar esta turma? Ela vai para “Anteriores” e as mensagens automáticas param.')) void action.run(() => archiveGroup(group.id, !details?.archived), details?.archived ? 'Turma reativada.' : 'Turma arquivada. As automações foram interrompidas.'); }}>{details?.archived ? 'Reativar turma' : 'Arquivar turma'}</button>}
      </div>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </form>
  </Panel>;
}

function Section({ title, hint }: { title: string; hint?: string }) {
  return <div className="border-t border-gaucho-ink/10 pt-4 first:border-0 first:pt-0 sm:col-span-2"><h3 className="font-display text-lg font-bold">{title}</h3>{hint && <p className="text-sm text-gaucho-ink/60">{hint}</p>}</div>;
}

function SignupLink({ group }: { group: Group }) {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => { const link = `${window.location.origin}/inscricao?turma=${group.id}`; setUrl(link); QRCode.toDataURL(link, { width: 240, margin: 1 }).then(setQr).catch(() => setQr('')); }, [group.id]);
  return <Panel title="Link e QR de inscrição">
    {group.status !== 'PUBLICADO' && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">A turma está {phases[group.status].toLowerCase()}. O link só recebe inscrições com “Inscrições abertas”.</p>}
    <div className="flex flex-wrap items-center gap-5">
      {qr ? <Image src={qr} alt={`QR de inscrição da turma ${group.title}`} width={160} height={160} unoptimized className="rounded-lg border border-gaucho-ink/10" /> : <div className="size-40 animate-pulse rounded-lg bg-gaucho-ink/10" />}
      <div className="min-w-0 flex-1 space-y-3">
        <p className="break-all rounded-lg bg-gaucho-paper p-3 font-mono text-sm">{url}</p>
        <p className="text-sm text-gaucho-ink/70">Inscrição de {brl(group.price)} · {group.lessons.length} aulas</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} onClick={() => void navigator.clipboard.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); })}>{copied ? 'Link copiado!' : 'Copiar link'}</button>
          {qr && <a className={secondary} href={qr} download={`inscricao-${group.slug}.png`}>Baixar QR</a>}
        </div>
      </div>
    </div>
  </Panel>;
}
