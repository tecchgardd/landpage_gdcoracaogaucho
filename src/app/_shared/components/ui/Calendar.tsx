'use client';

import { useEffect, useRef, type ComponentProps } from 'react';
import { DayPicker, type DayButtonProps } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

const join = (...classes: Array<string | false | undefined>) => classes.filter(Boolean).join(' ');

const navButton = 'inline-flex size-[--cell-size] select-none items-center justify-center rounded-md p-0 text-gaucho-ink hover:bg-gaucho-green/10 hover:text-gaucho-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gaucho-green/40 aria-disabled:pointer-events-none aria-disabled:opacity-40';

// Calendário no visual do shadcn/ui (calendar-01), em Tailwind 3 e com as cores da marca.
// Mesma API do DayPicker (react-day-picker 9); em português por padrão. Sem o style.css da biblioteca.
export function Calendar({ className, classNames, showOutsideDays = true, captionLayout = 'label', components, ...props }: ComponentProps<typeof DayPicker>) {
  return <DayPicker
    locale={ptBR}
    showOutsideDays={showOutsideDays}
    captionLayout={captionLayout}
    className={join('group/calendar w-fit bg-white p-3 text-gaucho-ink [--cell-size:2.75rem]', className)}
    classNames={{
      months: 'relative flex flex-col gap-4 sm:flex-row',
      month: 'flex w-full flex-col gap-4',
      nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
      button_previous: navButton,
      button_next: navButton,
      month_caption: 'flex h-[--cell-size] w-full items-center justify-center px-[--cell-size]',
      caption_label: captionLayout === 'label'
        ? 'select-none text-sm font-semibold capitalize'
        : 'flex h-8 select-none items-center gap-1 rounded-md pl-2 pr-1.5 text-sm font-semibold capitalize [&>svg]:size-3 [&>svg]:text-gaucho-ink/50',
      dropdowns: 'flex h-[--cell-size] w-full items-center justify-center gap-1.5 text-sm font-medium',
      dropdown_root: 'relative rounded-md border border-gaucho-ink/15 shadow-sm has-[:focus]:border-gaucho-green has-[:focus]:ring-2 has-[:focus]:ring-gaucho-green/30',
      dropdown: 'absolute inset-0 w-full cursor-pointer appearance-none bg-white opacity-0',
      month_grid: 'w-full border-collapse',
      weekdays: 'flex',
      weekday: 'flex-1 select-none rounded-md text-[0.8rem] font-normal capitalize text-gaucho-ink/55',
      week: 'mt-2 flex w-full',
      day: 'group/day relative aspect-square h-full w-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md',
      today: 'rounded-md bg-gaucho-green/10 font-semibold text-gaucho-green data-[selected=true]:rounded-none',
      outside: 'text-gaucho-ink/35 aria-selected:text-gaucho-ink/35',
      disabled: 'text-gaucho-ink/35 opacity-50',
      hidden: 'invisible',
      ...classNames,
    }}
    components={{
      Chevron: ({ className: iconClass, orientation }) => <FontAwesomeIcon aria-hidden="true" className={join('size-3.5', iconClass)}
        icon={orientation === 'left' ? faChevronLeft : orientation === 'right' ? faChevronRight : faChevronDown} />,
      DayButton: CalendarDayButton,
      ...components,
    }}
    {...props} />;
}

function CalendarDayButton({ className, day, modifiers, ...props }: DayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (modifiers.focused) ref.current?.focus(); }, [modifiers.focused]);
  const single = modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle;
  return <button ref={ref} type="button" data-day={day.date.toLocaleDateString('pt-BR')}
    data-selected-single={single || undefined} data-range-start={modifiers.range_start || undefined}
    data-range-end={modifiers.range_end || undefined} data-range-middle={modifiers.range_middle || undefined}
    className={join(
      'flex aspect-square w-full min-w-[--cell-size] items-center justify-center rounded-md text-sm font-normal leading-none tabular-nums',
      'hover:bg-gaucho-green/10 hover:text-gaucho-green disabled:pointer-events-none focus-visible:outline-none',
      'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-2 group-data-[focused=true]/day:ring-gaucho-green/40',
      'data-[selected-single=true]:bg-gaucho-green data-[selected-single=true]:font-semibold data-[selected-single=true]:text-white',
      'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-gaucho-green/10 data-[range-middle=true]:text-gaucho-green',
      'data-[range-start=true]:rounded-l-md data-[range-start=true]:bg-gaucho-green data-[range-start=true]:text-white',
      'data-[range-end=true]:rounded-r-md data-[range-end=true]:bg-gaucho-green data-[range-end=true]:text-white',
      className,
    )}
    {...props} />;
}
