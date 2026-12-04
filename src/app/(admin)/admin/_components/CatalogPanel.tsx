'use client';

import { useState } from 'react';
import { brl, Feedback, Field, inputStyle, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { saveEvent, saveGroup } from '@/app/_shared/services/local/adminCatalog';
import { eventAvailability, groupAvailability } from '@/app/_shared/services/local/catalog';
import type { Group, LocalData, LocalEvent, Publication } from '@/app/_shared/services/local/types';

const statuses: Record<Publication, string> = { RASCUNHO: 'Rascunho', PUBLICADO: 'Publicado', ENCERRADO: 'Encerrado' };
const toInputDate = (date: string) => date ? new Date(new Date(date).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : '';
const numberOf = (fields: FormData, name: string) => Number(fields.get(name));
const get = (fields: FormData, name: string) => String(fields.get(name) ?? '').trim();

export function CatalogPanel({ data, type }: { data: LocalData; type: 'groups' | 'events' }) {
  const [selected, setSelected] = useState(0);
  const isGroup = type === 'groups';
  const entries = isGroup ? data.groups : data.events;
  const item = entries.find(entry => entry.id === selected);
  const group = isGroup ? item as Group | undefined : undefined;
  return <div className="grid items-start gap-4 xl:grid-cols-[270px_minmax(0,1fr)]">
    <Panel title={isGroup ? 'Turmas cadastradas' : 'Eventos cadastrados'}>
      <button className={selected === 0 ? primary : secondary} onClick={() => setSelected(0)}>{isGroup ? 'Nova turma' : 'Novo evento'}</button>
      <ul className="space-y-2">{entries.map(entry => <li key={entry.id}>
        <button onClick={() => setSelected(entry.id)} aria-pressed={selected === entry.id}
          className={`w-full rounded-lg border p-3 text-left ${selected === entry.id ? 'border-gaucho-green bg-green-50' : 'border-gaucho-ink/10'}`}>
          <b className="block">{entry.title}</b><span className="text-xs">{statuses[entry.status]} · {brl(entry.price)} · {'lessons' in entry ? groupAvailability(data, entry) : eventAvailability(data, entry)} disponíveis</span>
        </button></li>)}</ul>
    </Panel>
    <CatalogForm key={selected} data={data} item={item} group={group} isGroup={isGroup} onSave={setSelected} />
  </div>;
}

function CatalogForm({ data, item, group, isGroup, onSave }: { data: LocalData; item?: Group | LocalEvent; group?: Group; isGroup: boolean; onSave: (value: number) => void }) {
  const action = useLocalAction();
  const date = group ? group.lessons[0]?.date : (item as LocalEvent | undefined)?.date;
  const rules = group?.rules;
  return <Panel title={item ? item.title : isGroup ? 'Cadastrar turma' : 'Cadastrar evento'}>
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(async () => {
        const common = { id: item?.id ?? 0, title: get(fields, 'title'), city: get(fields, 'city'), place: get(fields, 'place'),
          description: get(fields, 'description'), price: numberOf(fields, 'price'), capacity: numberOf(fields, 'capacity'), status: get(fields, 'status') as Publication };
        if (!isGroup) { onSave(await saveEvent({ ...common, date: get(fields, 'date') })); return; }
        onSave(await saveGroup({
          ...common, firstDate: get(fields, 'date'), lessonCount: numberOf(fields, 'lessonCount'),
          rules: {
            eventId: numberOf(fields, 'eventId'), quotaSize: numberOf(fields, 'quotaSize'), quotaLesson: numberOf(fields, 'quotaLesson'),
            graduationLesson: numberOf(fields, 'graduationLesson'), minimumAttendances: numberOf(fields, 'minimumAttendances'),
            requireTerm: fields.has('requireTerm'), absenceAlert: numberOf(fields, 'absenceAlert'),
            minimumCertificateAttendances: numberOf(fields, 'minimumCertificateAttendances'), ceremony: get(fields, 'ceremony'),
            termLesson: numberOf(fields, 'termLesson'), closingCardLesson: numberOf(fields, 'closingCardLesson'), deliveryRequiresAttendance: fields.has('deliveryRequiresAttendance')
          },
          details: { schedule: get(fields, 'schedule'), address: get(fields, 'address'), professor: get(fields, 'professor'), professorEmail: get(fields, 'professorEmail').toLowerCase() },
          closing: { date: get(fields, 'closingDate') ? new Date(`${get(fields, 'closingDate')}:00-03:00`).toISOString() : undefined, place: get(fields, 'closingPlace') || get(fields, 'place'),
            address: get(fields, 'closingAddress'), description: get(fields, 'closingDescription'), guidance: get(fields, 'closingGuidance') }
        }));
      }, isGroup ? 'Turma salva.' : 'Evento salvo.');
    }}>
      <div className="sm:col-span-2"><Field name="title" label="Título" defaultValue={item?.title} required /></div>
      <Field name="city" label="Cidade" defaultValue={item?.city} required />
      <Field name="place" label="Local" defaultValue={item?.place} required />
      <Field name="date" label={isGroup ? 'Primeira aula (horário de Brasília)' : 'Data e hora (horário de Brasília)'} type="datetime-local" defaultValue={toInputDate(date ?? '')} required />
      <label className="grid gap-1.5 text-sm font-semibold">Situação
        <select className={inputStyle} name="status" defaultValue={item?.status ?? 'RASCUNHO'}>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <Field name="price" label="Preço unitário (R$)" type="number" min={0} step="0.01" defaultValue={item?.price ?? 30} required />
      <Field name="capacity" label={isGroup ? 'Vagas' : 'Estoque total'} type="number" min={1} defaultValue={item?.capacity ?? 30} required />
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Descrição
        <textarea className={inputStyle} name="description" rows={3} defaultValue={item?.description} />
      </label>
      {isGroup && <>
        <h3 className="border-t pt-4 font-display text-lg font-bold sm:col-span-2">Calendário, cotas e formatura</h3>
        <Field name="schedule" label="Horário das aulas" placeholder="Ex.: 20h às 21h30" defaultValue={group?.details?.schedule} />
        <Field name="address" label="Endereço completo" defaultValue={group?.details?.address} />
        <Field name="professor" label="Professor responsável" defaultValue={group?.details?.professor} />
        <Field name="professorEmail" label="E-mail de acesso do professor" type="email" defaultValue={group?.details?.professorEmail} />
        <Field name="lessonCount" label="Total de aulas semanais" type="number" min={1} max={52} defaultValue={group?.lessons.length ?? 10} required />
        <label className="grid gap-1.5 text-sm font-semibold">Evento vinculado à cota
          <select className={inputStyle} name="eventId" defaultValue={rules?.eventId ?? data.events[0]?.id ?? 0}>
            <option value="0">Sem evento</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <Field name="quotaSize" label="Ingressos por matrícula" type="number" min={0} max={200} defaultValue={rules?.quotaSize ?? 7} required />
        <Field name="quotaLesson" label="Entrega dos ingressos a partir da aula" type="number" min={1} defaultValue={rules?.quotaLesson ?? 4} required />
        <Field name="termLesson" label="Liberar termo após a aula (0 = na inscrição)" type="number" min={0} defaultValue={rules?.termLesson ?? 1} required />
        <Field name="closingCardLesson" label="Exibir card do coquetel a partir da aula" type="number" min={1} defaultValue={rules?.closingCardLesson ?? 9} required />
        <Field name="minimumAttendances" label="Presenças mínimas para cota" type="number" min={0} defaultValue={rules?.minimumAttendances ?? 0} required />
        <Field name="absenceAlert" label="Avisar após quantas faltas (0 desativa)" type="number" min={0} defaultValue={rules?.absenceAlert ?? 3} required />
        <Field name="graduationLesson" label="Liberar formatura após aula" type="number" min={1} defaultValue={rules?.graduationLesson ?? 4} required />
        <Field name="minimumCertificateAttendances" label="Presenças mínimas para certificado" type="number" min={0} defaultValue={rules?.minimumCertificateAttendances ?? 0} required />
        <div className="sm:col-span-2"><Field name="ceremony" label="Informações da cerimônia" defaultValue={rules?.ceremony} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules?.requireTerm ?? true} /> Exigir termo assinado para a entrega dos ingressos</label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="deliveryRequiresAttendance" defaultChecked={rules?.deliveryRequiresAttendance ?? false} /> Exigir presença do aluno na aula de entrega</label>
        <h3 className="border-t pt-4 font-display text-lg font-bold sm:col-span-2">Coquetel de encerramento</h3>
        <Field name="closingDate" label="Data e hora (padrão: décima aula)" type="datetime-local" defaultValue={toInputDate(group?.closing?.date ?? '')} />
        <Field name="closingPlace" label="Local" defaultValue={group?.closing?.place} />
        <div className="sm:col-span-2"><Field name="closingAddress" label="Endereço" defaultValue={group?.closing?.address} /></div>
        <div className="sm:col-span-2"><Field name="closingDescription" label="Descrição" defaultValue={group?.closing?.description} /></div>
        <div className="sm:col-span-2"><Field name="closingGuidance" label="Orientações" defaultValue={group?.closing?.guidance} /></div>
      </>}
      <div className="sm:col-span-2"><button className={primary} disabled={action.busy}>{isGroup ? 'Salvar turma' : 'Salvar evento'}</button></div>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </form>
  </Panel>;
}
