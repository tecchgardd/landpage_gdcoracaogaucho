'use client';

import 'react-day-picker/style.css';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DayPicker } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons';
import { applyDateEdit, brToIso, dateProblem, dateToIso, isoToBr } from '@/app/_shared/utils/dateInput';

type Limit = Date | string | undefined;
const isoOf = (limit: Limit) => limit instanceof Date ? dateToIso(limit) : limit || undefined;
const dateOf = (iso?: string) => { const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? ''); return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined; };

// Campo de data com digitação contínua (DD/MM/AAAA, teclado numérico) e calendário opcional.
// Valor no mesmo formato dos inputs nativos: "AAAA-MM-DD" ou, com withTime, "AAAA-MM-DDTHH:mm";
// data incompleta, inexistente ou fora do limite vale "". Com name, funciona em formulários não controlados.
export function DatePicker({ label: text, value, defaultValue = '', onChange, name, required = false, disabled = false, withTime = false, min, max, defaultMonth, placeholder = 'DD/MM/AAAA', className = '', labelClassName = '', buttonClassName = '', requiredMark, hint }: {
  label: string; value?: string; defaultValue?: string; onChange?: (value: string) => void; name?: string; required?: boolean; disabled?: boolean; withTime?: boolean;
  min?: Limit; max?: Limit; defaultMonth?: Date; placeholder?: string; className?: string; labelClassName?: string; buttonClassName?: string; requiredMark?: ReactNode; hint?: string;
}) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const day = current.slice(0, 10);
  const time = /T(\d{2}:\d{2})/.exec(current)?.[1] ?? '';
  const [typed, setTyped] = useState(isoToBr(day));
  const [seen, setSeen] = useState(day);
  if (day !== seen) { setSeen(day); if ((brToIso(typed) ?? '') !== day) setTyped(isoToBr(day)); }
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null);
  const id = useId();
  const minIso = isoOf(min), maxIso = isoOf(max);
  const problem = dateProblem(typed, minIso, maxIso) || (touched && typed && typed.length < 10 ? 'Data incompleta. Use DD/MM/AAAA.' : '');
  const selected = dateOf(day);
  const today = new Date();
  const set = (next: string) => { if (value === undefined) setInner(next); if (next !== current) onChange?.(next); };
  const commit = (nextText: string) => { const iso = dateProblem(nextText, minIso, maxIso) ? null : brToIso(nextText); set(iso ? (withTime ? `${iso}T${time || '20:00'}` : iso) : ''); };
  const pick = (date?: Date) => { if (!date) return; const br = isoToBr(dateToIso(date)); setTyped(br); setTouched(false); commit(br); setOpen(false); field.current?.focus(); };

  useLayoutEffect(() => { const input = field.current; if (caret.current !== null && input && input === document.activeElement) { input.setSelectionRange(caret.current, caret.current); caret.current = null; } });
  useEffect(() => { field.current?.setCustomValidity(dateProblem(typed, minIso, maxIso) || (typed && typed.length < 10 ? 'Data incompleta. Use DD/MM/AAAA.' : '')); }, [typed, minIso, maxIso]);
  // O calendário flutua em posição fixa (escapa da rolagem dos modais) e se ajusta para caber na tela.
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const anchor = field.current?.getBoundingClientRect(); const panel = pop.current;
      if (!anchor || !panel) return;
      const width = panel.offsetWidth, height = panel.offsetHeight, margin = 8, gap = 8;
      const below = window.innerHeight - anchor.bottom - gap, above = anchor.top - gap;
      const top = below >= height + margin || below >= above ? Math.min(anchor.bottom + gap, window.innerHeight - height - margin) : Math.max(margin, anchor.top - gap - height);
      const start = anchor.left + width > window.innerWidth - margin ? anchor.right - width : anchor.left;
      const left = Math.max(margin, Math.min(start, window.innerWidth - width - margin));
      setPlace({ top: Math.max(margin, top), left });
    };
    fit();
    window.addEventListener('resize', fit); window.addEventListener('scroll', fit, true);
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('scroll', fit, true); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent | TouchEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); field.current?.focus(); } };
    document.addEventListener('mousedown', outside); document.addEventListener('touchstart', outside); document.addEventListener('keydown', keyboard, true);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('touchstart', outside); document.removeEventListener('keydown', keyboard, true); };
  }, [open]);

  return <div ref={box} className={`relative grid gap-1.5 ${className}`}>
    <label htmlFor={`${id}-campo`} className={labelClassName}>{text} {required && requiredMark}</label>
    <div className={withTime ? 'grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2' : ''}>
      <div className="relative">
        <input ref={field} id={`${id}-campo`} type="text" inputMode="numeric" autoComplete="off" maxLength={10} placeholder={placeholder} disabled={disabled} required={required} value={typed}
          aria-invalid={problem ? true : undefined} aria-describedby={problem || hint ? `${id}-ajuda` : undefined}
          onChange={event => { const edit = applyDateEdit(typed, event.target.value, event.target.selectionStart ?? event.target.value.length); caret.current = edit.caret; setTyped(edit.text); commit(edit.text); }}
          onBlur={() => setTouched(true)} className={`w-full pr-12 tabular-nums ${buttonClassName}`} />
        <button type="button" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-label={`Abrir calendário: ${text}`} onClick={() => setOpen(state => !state)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gaucho-green hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40"><FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" /></button>
      </div>
      {withTime && <input type="time" aria-label={`${text}: horário`} disabled={disabled || !selected} required={required} value={time} onChange={event => selected && set(`${day}T${event.target.value}`)} className={buttonClassName} />}
    </div>
    {(problem || hint) && <span id={`${id}-ajuda`} className={`text-xs ${problem ? 'font-semibold text-gaucho-red' : 'opacity-70'}`}>{problem || hint}</span>}
    {name && <input type="hidden" name={name} value={current} />}
    {open && <div ref={pop} role="dialog" aria-label={`Escolher ${text.toLowerCase()}`} style={place ? { top: place.top, left: place.left } : { top: 0, left: 0, visibility: 'hidden' }} className="fixed z-[80] max-h-[calc(100dvh-1rem)] max-w-[calc(100vw-1rem)] overflow-auto rounded-2xl border border-black/10 bg-white p-3 text-black shadow-2xl [--rdp-accent-background-color:#e8f3ec] [--rdp-accent-color:#005b25] [--rdp-day-height:2.6rem] [--rdp-day-width:2.6rem] [--rdp-day_button-height:2.4rem] [--rdp-day_button-width:2.4rem] [--rdp-today-color:#cf1616]">
      <DayPicker mode="single" locale={ptBR} captionLayout="dropdown" autoFocus selected={selected} onSelect={pick}
        defaultMonth={selected ?? defaultMonth} startMonth={dateOf(minIso) ?? new Date(today.getFullYear() - 120, 0)} endMonth={dateOf(maxIso) ?? new Date(today.getFullYear() + 5, 11)}
        disabled={[...(minIso ? [{ before: dateOf(minIso)! }] : []), ...(maxIso ? [{ after: dateOf(maxIso)! }] : [])]} />
      <div className="flex justify-between border-t border-black/10 px-1 pt-2 text-sm font-bold">
        {!required && current ? <button type="button" onClick={() => { setTyped(''); set(''); setOpen(false); }} className="min-h-11 text-black/60 hover:text-gaucho-red">Limpar</button> : <span />}
        <button type="button" onClick={() => { setOpen(false); field.current?.focus(); }} className="min-h-11 px-2 text-gaucho-green">Fechar</button>
      </div>
    </div>}
  </div>;
}

// Atalho com o visual dos campos do painel (Field de LocalUi).
export function DateField({ label, value, onChange, min, max, required, disabled, hint }: { label: string; value: string; onChange: (value: string) => void; min?: Limit; max?: Limit; required?: boolean; disabled?: boolean; hint?: string }) {
  return <DatePicker label={label} value={value} onChange={onChange} min={min} max={max} required={required} disabled={disabled} hint={hint} className="min-w-0" labelClassName="text-sm font-semibold"
    buttonClassName="min-h-11 min-w-0 max-w-full rounded-lg border border-gaucho-ink/20 bg-white px-3 py-2.5 text-base text-gaucho-ink focus:border-gaucho-green focus:outline-none focus:ring-2 focus:ring-gaucho-green/30 aria-[invalid=true]:border-gaucho-red" />;
}
