'use client';

import 'react-day-picker/style.css';
import { useEffect, useId, useRef, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons';

const pad = (value: number) => String(value).padStart(2, '0');
const toDate = (value?: string) => { const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? ''); return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined; };
const toValue = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const label = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

// Valor no mesmo formato dos inputs nativos: "AAAA-MM-DD" ou, com withTime, "AAAA-MM-DDTHH:mm".
// Com name, também funciona em formulários não controlados (FormData).
export function DatePicker({ label: text, value, defaultValue = '', onChange, name, required = false, disabled = false, withTime = false, min, max, defaultMonth, placeholder = 'Selecione a data', className = '', labelClassName = '', buttonClassName = '', requiredMark }: {
  label: string; value?: string; defaultValue?: string; onChange?: (value: string) => void; name?: string; required?: boolean; disabled?: boolean; withTime?: boolean;
  min?: Date; max?: Date; defaultMonth?: Date; placeholder?: string; className?: string; labelClassName?: string; buttonClassName?: string; requiredMark?: React.ReactNode;
}) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const selected = toDate(current);
  const time = /T(\d{2}:\d{2})/.exec(current)?.[1] ?? '';
  const today = new Date();
  const set = (next: string) => { if (value === undefined) setInner(next); onChange?.(next); };
  const pick = (date?: Date) => { if (!date) return; set(withTime ? `${toValue(date)}T${time || '20:00'}` : toValue(date)); setOpen(false); button.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent | TouchEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); button.current?.focus(); } };
    document.addEventListener('mousedown', outside); document.addEventListener('touchstart', outside); document.addEventListener('keydown', keyboard, true);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('touchstart', outside); document.removeEventListener('keydown', keyboard, true); };
  }, [open]);

  return <div ref={box} className={`relative grid gap-1.5 ${className}`}>
    <span id={`${id}-rotulo`} className={labelClassName}>{text} {required && requiredMark}</span>
    <div className={withTime ? 'grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2' : ''}>
      <button ref={button} type="button" id={`${id}-botao`} disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-labelledby={`${id}-rotulo ${id}-botao`} onClick={() => setOpen(state => !state)}
        className={`flex w-full items-center justify-between gap-3 text-left disabled:cursor-not-allowed ${buttonClassName}`}>
        <span className={selected ? '' : 'text-black/45'}>{selected ? label.format(selected) : placeholder}</span>
        <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="shrink-0 text-gaucho-green" />
      </button>
      {withTime && <input type="time" aria-label={`${text}: horário`} disabled={disabled || !selected} required={required} value={time} onChange={event => selected && set(`${toValue(selected)}T${event.target.value}`)} className={buttonClassName} />}
    </div>
    {(name || required) && <input tabIndex={-1} aria-hidden="true" name={name} required={required} value={current} onChange={() => undefined} onFocus={() => button.current?.focus()} className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0" />}
    {open && <div role="dialog" aria-label={`Escolher ${text.toLowerCase()}`} className="absolute left-0 top-full z-50 mt-2 rounded-2xl border border-black/10 bg-white p-3 text-black shadow-2xl [--rdp-accent-background-color:#e8f3ec] [--rdp-accent-color:#005b25] [--rdp-day-height:2.6rem] [--rdp-day-width:2.6rem] [--rdp-day_button-height:2.4rem] [--rdp-day_button-width:2.4rem] [--rdp-today-color:#cf1616]">
      <DayPicker mode="single" locale={ptBR} captionLayout="dropdown" autoFocus selected={selected} onSelect={pick}
        defaultMonth={selected ?? defaultMonth} startMonth={min ?? new Date(today.getFullYear() - 120, 0)} endMonth={max ?? new Date(today.getFullYear() + 5, 11)}
        disabled={[...(min ? [{ before: min }] : []), ...(max ? [{ after: max }] : [])]} />
      <div className="flex justify-between border-t border-black/10 px-1 pt-2 text-sm font-bold">
        {!required && current ? <button type="button" onClick={() => { set(''); setOpen(false); }} className="min-h-11 text-black/60 hover:text-gaucho-red">Limpar</button> : <span />}
        <button type="button" onClick={() => { setOpen(false); button.current?.focus(); }} className="min-h-11 px-2 text-gaucho-green">Fechar</button>
      </div>
    </div>}
  </div>;
}
