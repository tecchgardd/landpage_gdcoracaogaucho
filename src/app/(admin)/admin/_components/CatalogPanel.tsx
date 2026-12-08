'use client';

import { MediaForm } from '@/app/_shared/components/media/MediaForm';

import { brl, Feedback, Field, inputStyle, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { useState } from 'react';
import { ImageField } from './ImageField';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import { saveEvent, saveGroup } from '@/app/_shared/services/local/adminCatalog';
import { eventAvailability, groupAvailability } from '@/app/_shared/services/local/catalog';
import type { Group, LocalData, LocalEvent, Publication } from '@/app/_shared/services/local/types';

const statuses: Record<Publication, string> = { RASCUNHO: 'Rascunho', PUBLICADO: 'Publicado', ENCERRADO: 'Encerrado' };
const toInputDate = (date: string) => date ? new Date(new Date(date).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : '';
const numberOf = (fields: FormData, name: string) => Number(fields.get(name));
const get = (fields: FormData, name: string) => String(fields.get(name) ?? '').trim();

export function CatalogPanel({ data, type, selected, onSelect }: { data: LocalData; type: 'groups' | 'events'; selected: number; onSelect: (value: number) => void }) {
  const isGroup = type === 'groups';
  const entries = isGroup ? data.groups : data.events;
  const item = entries.find(entry => entry.id === selected);
  const group = isGroup ? item as Group | undefined : undefined;
  return <div className="grid items-start gap-4 xl:grid-cols-[270px_minmax(0,1fr)]">
    <Panel title={isGroup ? 'Turmas cadastradas' : 'Eventos cadastrados'}>
      <button type="button" className={selected === 0 ? primary : secondary} onClick={() => onSelect(0)}>{isGroup ? 'Nova turma' : 'Novo evento'}</button>
      {!entries.length && <p className="text-sm text-[var(--muted)]">Nenhum cadastro ainda.</p>}
      <ul className="space-y-2">{entries.map(entry => <li key={entry.id}>
        <button type="button" onClick={() => onSelect(entry.id)} aria-pressed={selected === entry.id}
          className={`w-full rounded-lg border p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${selected === entry.id ? 'border-[var(--accent)] bg-green-50' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>
          <b className="block break-words">{entry.title}</b><span className="text-xs text-[var(--muted)]">{!('lessons' in entry) && `${entry.type === 'EVENTO' ? 'Evento' : 'Baile'} · `}{statuses[entry.status]} · {brl(entry.price)} · {'lessons' in entry ? groupAvailability(data, entry) : eventAvailability(data, entry)} disponíveis</span>
        </button></li>)}</ul>
    </Panel>
    <CatalogForm key={selected} data={data} item={item} group={group} isGroup={isGroup} onSave={onSelect} />
  </div>;
}

function CatalogForm({ data, item, group, isGroup, onSave }: { data: LocalData; item?: Group | LocalEvent; group?: Group; isGroup: boolean; onSave: (value: number) => void }) {
  const action = useLocalAction();
  const date = group ? group.lessons[0]?.date : (item as LocalEvent | undefined)?.date;
  const rules = group?.rules;
  const [image, setImage] = useState(item?.image ?? '');
  return <Panel title={item ? item.title : isGroup ? 'Cadastrar turma' : 'Cadastrar evento'}>
    <MediaForm className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void action.run(async () => {
        const common = { id: item?.id ?? 0, title: get(fields, 'title'), city: get(fields, 'city'), place: get(fields, 'place'),
          description: get(fields, 'description'), program: get(fields, 'program'), image, price: numberOf(fields, 'price'), capacity: numberOf(fields, 'capacity'), status: get(fields, 'status') as Publication };
        if (!isGroup) { onSave(await saveEvent({ ...common, date: get(fields, 'date'), type: get(fields, 'type') as LocalEvent['type'] })); return; }
        onSave(await saveGroup({
          ...common, firstDate: get(fields, 'date'), lessonCount: numberOf(fields, 'lessonCount'),
          rules: {
            eventId: numberOf(fields, 'eventId'), quotaSize: numberOf(fields, 'quotaSize'), quotaLesson: numberOf(fields, 'quotaLesson'),
            graduationLesson: numberOf(fields, 'graduationLesson'), minimumAttendances: numberOf(fields, 'minimumAttendances'),
            requireTerm: fields.has('requireTerm'), absenceAlert: numberOf(fields, 'absenceAlert'),
            minimumCertificateAttendances: numberOf(fields, 'minimumCertificateAttendances'), ceremony: get(fields, 'ceremony')
          }
        }));
      }, isGroup ? 'Turma salva.' : 'Evento salvo.');
    }}>
      <div className="sm:col-span-2"><Field name="title" label="Título" defaultValue={item?.title} required /></div>
      <Field name="city" label="Cidade" defaultValue={item?.city} required />
      <Field name="place" label="Local" defaultValue={item?.place} required />
      {!isGroup && <label className="grid gap-1.5 text-sm font-semibold">Tipo
        <select className={inputStyle} name="type" defaultValue={(item as LocalEvent | undefined)?.type ?? 'BAILE'}>
          <option value="BAILE">Baile</option><option value="EVENTO">Evento</option>
        </select>
      </label>}
      <DatePicker key={item?.id ?? 'novo'} name="date" withTime label={isGroup ? 'Primeira aula (horário de Brasília)' : 'Data e hora (horário de Brasília)'} defaultValue={toInputDate(date ?? '')} min={new Date(new Date().getFullYear() - 1, 0)} required labelClassName="text-sm font-semibold" buttonClassName={inputStyle} />
      <label className="grid gap-1.5 text-sm font-semibold">Situação
        <select className={inputStyle} name="status" defaultValue={item?.status ?? 'RASCUNHO'}>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <Field name="price" label="Preço unitário (R$)" type="number" min={0} step="0.01" defaultValue={item?.price ?? 30} required />
      <Field name="capacity" label={isGroup ? 'Vagas' : 'Estoque total'} type="number" min={1} defaultValue={item?.capacity ?? 30} required />
      <div className="sm:col-span-2"><ImageField label="Flyer" value={image} onChange={setImage} purpose="catalogo" removable tall /></div>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">{isGroup ? 'Sobre o curso' : 'Sobre o evento'}
        <textarea className={inputStyle} name="description" rows={3} defaultValue={item?.description} placeholder={isGroup ? 'Para quem é a turma e como são as aulas?' : 'O que vai acontecer neste encontro?'} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">{isGroup ? 'O que a turma vai aprender' : 'Programação do evento'}
        <textarea className={inputStyle} name="program" rows={3} defaultValue={item?.program} placeholder={isGroup ? 'Descreva os ritmos e as atividades das aulas.' : 'Informe as atrações e os horários já confirmados.'} />
      </label>
      {isGroup && <>
        <h3 className="border-t pt-4 font-display text-lg font-bold sm:col-span-2">Calendário, cotas e formatura</h3>
        <Field name="lessonCount" label="Total de aulas semanais" type="number" min={1} max={52} defaultValue={group?.lessons.length ?? 10} required />
        <label className="grid gap-1.5 text-sm font-semibold">Evento vinculado à cota
          <select className={inputStyle} name="eventId" defaultValue={rules?.eventId ?? data.events[0]?.id ?? 0}>
            <option value="0">Sem evento</option>{data.events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <Field name="quotaSize" label="Ingressos por matrícula" type="number" min={0} max={200} defaultValue={rules?.quotaSize ?? 7} required />
        <Field name="quotaLesson" label="Liberar cota após aula" type="number" min={1} defaultValue={rules?.quotaLesson ?? 4} required />
        <Field name="minimumAttendances" label="Presenças mínimas para cota" type="number" min={0} defaultValue={rules?.minimumAttendances ?? 0} required />
        <Field name="absenceAlert" label="Avisar após quantas faltas (0 desativa)" type="number" min={0} defaultValue={rules?.absenceAlert ?? 3} required />
        <Field name="graduationLesson" label="Liberar formatura após aula" type="number" min={1} defaultValue={rules?.graduationLesson ?? 4} required />
        <Field name="minimumCertificateAttendances" label="Presenças mínimas para certificado" type="number" min={0} defaultValue={rules?.minimumCertificateAttendances ?? 0} required />
        <div className="sm:col-span-2"><Field name="ceremony" label="Informações da cerimônia" defaultValue={rules?.ceremony} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="requireTerm" defaultChecked={rules?.requireTerm ?? true} /> Exigir termo vigente para liberar a cota</label>
      </>}
      <div className="sm:col-span-2"><button className={primary} disabled={action.busy}>{isGroup ? 'Salvar turma' : 'Salvar evento'}</button></div>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </MediaForm>
  </Panel>;
}
