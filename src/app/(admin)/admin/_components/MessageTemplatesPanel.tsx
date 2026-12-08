'use client';

import { useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faFloppyDisk, faRotateLeft, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Feedback, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { fillFields, messageCatalog, messageKeys, templateOf, unknownFields, type MessageKey, type MessageTemplate } from '@/app/_shared/services/local/messages';
import { saveMessageTemplates } from '@/app/_shared/services/local/settings';
import type { LocalData } from '@/app/_shared/services/local/types';
import { card, chip, tones } from './CourseKit';

const sample: Record<string, string> = { nome: 'Maria', turma: 'Danças Gaúchas · Florianópolis', valor: 'R$ 150,00', dias: '3', pedido: 'CG-0042', local: 'CTG Coração Gaúcho', data: '10/03/2027 19:30', faltas: '3', quantidade: '2', vendidos: '10',
  matricula: 'MAT-7F3K2', primeira_aula: '10/03/2027 19:30', como_pagar: 'Pague por Pix (chave contato@exemplo.com) e envie o comprovante por aqui.', validade: '13/03/2027 19:30', itens: '1 × Inscrição Danças Gaúchas · R$ 150,00', total: 'R$ 150,00', forma: 'Pix', pago_em: '08/03/2027 14:12',
  entregues: '10', pagos: '6', abertos: '4', compromisso: '7' };
const groups = [{ key: 'AUTOMATICA', title: 'Automáticas', hint: 'Avisos que o sistema gera na central do aluno.', icon: faBell }, { key: 'EQUIPE', title: 'Envio pela equipe', hint: 'Textos dos botões de WhatsApp e e-mail.', icon: faUsers }] as const;
type Form = Record<MessageKey, MessageTemplate>;

// Configurações › Modelos de mensagem: título e texto de cada aviso e mensagem pronta, com campos e prévia.
export function MessageTemplatesPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const initial = useMemo(() => Object.fromEntries(messageKeys.map(key => [key, templateOf(data, key)])) as Form, [data]);
  const [form, setForm] = useState<Form>(initial);
  const [selected, setSelected] = useState<MessageKey>('inscricao-confirmada');
  const textRef = useRef<HTMLTextAreaElement>(null);
  const definition = messageCatalog[selected];
  const current = form[selected];
  const custom = (key: MessageKey) => form[key].title.trim() !== messageCatalog[key].title || form[key].text.trim() !== messageCatalog[key].text;
  const dirty = messageKeys.filter(key => form[key].title !== initial[key].title || form[key].text !== initial[key].text);
  const wrong = unknownFields(selected, `${current.title} ${current.text}`);
  const set = (patch: Partial<MessageTemplate>) => setForm(value => ({ ...value, [selected]: { ...value[selected], ...patch } }));
  const insert = (field: string) => {
    const area = textRef.current, token = `{${field}}`;
    if (!area) return set({ text: current.text + token });
    const start = area.selectionStart, end = area.selectionEnd;
    set({ text: current.text.slice(0, start) + token + current.text.slice(end) });
    requestAnimationFrame(() => { area.focus(); area.setSelectionRange(start + token.length, start + token.length); });
  };
  const preview = { title: fillFields(current.title, sample), text: fillFields(current.text, sample) };
  return <form className="grid items-start gap-4 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]" onSubmit={event => { event.preventDefault(); void action.run(() => saveMessageTemplates(form), dirty.length ? 'Modelos salvos. Os próximos avisos e mensagens já usam os novos textos.' : 'Nenhuma alteração para salvar.'); }}>
    <nav aria-label="Mensagens" className={`${card} grid gap-4 p-3 xl:sticky xl:top-6`}>
      {groups.map(group => <div key={group.key} className="grid gap-1">
        <p className="flex items-center gap-2 px-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><FontAwesomeIcon icon={group.icon} aria-hidden="true" />{group.title}</p>
        <p className="px-2 pb-1 text-xs text-[var(--muted)]">{group.hint}</p>
        {messageKeys.filter(key => messageCatalog[key].group === group.key).map(key => <button key={key} type="button" aria-current={key === selected ? 'true' : undefined} onClick={() => setSelected(key)} className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${key === selected ? 'bg-gaucho-green/10 font-bold text-gaucho-green' : 'hover:bg-[var(--soft)]'}`}>
          <span className="min-w-0">{messageCatalog[key].label}</span>
          {dirty.includes(key) ? <span className={`${chip} ${tones.warn} shrink-0`}>Não salva</span> : custom(key) && <span className={`${chip} ${tones.ok} shrink-0`}>Personalizada</span>}
        </button>)}
      </div>)}
    </nav>
    <section className={`${card} grid gap-4 p-4 sm:p-6`} aria-labelledby="modelo-titulo">
      <header className="grid gap-1">
        <h2 id="modelo-titulo" className="font-display text-xl font-black">{definition.label}</h2>
        <p className="text-sm text-[var(--muted)]">{definition.description}</p>
      </header>
      <label className="grid gap-1.5 text-sm font-semibold">{definition.group === 'AUTOMATICA' ? 'Título do aviso' : 'Assunto do e-mail'}<input aria-label={definition.group === 'AUTOMATICA' ? 'Título do aviso' : 'Assunto do e-mail'} className={inputStyle} maxLength={120} value={current.title} onChange={event => set({ title: event.target.value })} placeholder={definition.title} /></label>
      <label className="grid gap-1.5 text-sm font-semibold">Texto<textarea ref={textRef} aria-label="Texto" className={inputStyle} rows={definition.group === 'EQUIPE' ? 9 : 4} maxLength={2000} value={current.text} onChange={event => set({ text: event.target.value })} placeholder={definition.text} /></label>
      {Object.keys(definition.fields).length > 0 && <div className="grid gap-2">
        <p className="text-xs font-bold text-[var(--muted)]">Campos (clique para inserir no texto)</p>
        <div className="flex flex-wrap gap-2">{Object.entries(definition.fields).map(([field, label]) => <button key={field} type="button" title={label} onClick={() => insert(field)} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs hover:border-gaucho-green"><code className="font-bold">{`{${field}}`}</code> <span className="text-[var(--muted)]">{label}</span></button>)}</div>
      </div>}
      {wrong.length > 0 && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">Campo desconhecido: {wrong.map(name => `{${name}}`).join(', ')}. Use só os campos listados acima.</p>}
      <div className="grid gap-2 rounded-xl bg-[var(--soft)] p-4" aria-label="Prévia">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Prévia com dados de exemplo</p>
        <div className="max-w-xl rounded-2xl rounded-tl-sm bg-[var(--surface)] p-4 shadow-sm"><p className="font-bold">{preview.title || definition.title}</p><p className="mt-1 whitespace-pre-line text-sm">{preview.text || definition.text}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className={primary} disabled={action.busy || wrong.length > 0}><FontAwesomeIcon icon={faFloppyDisk} className="mr-2" aria-hidden="true" />Salvar modelos{dirty.length ? ` (${dirty.length})` : ''}</button>
        <button type="button" className={secondary} disabled={!custom(selected)} onClick={() => set({ title: definition.title, text: definition.text })}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" aria-hidden="true" />Restaurar padrão</button>
      </div>
      <Feedback {...action} />
    </section>
  </form>;
}
