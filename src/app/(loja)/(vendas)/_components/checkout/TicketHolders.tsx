'use client';
import { useState } from 'react';
import type { CartItem } from '@/app/_shared/components/providers/CartProvider';
import type { TicketHolder } from '@/app/_shared/services/store/types';
import { formatCpf, isValidCpf, onlyDigits } from '@/app/_shared/utils/validators';

export const needsHolders = (item: Pick<CartItem, 'kind' | 'snapshot'>) => item.kind === 'EVENT' && item.snapshot.type !== 'CURSO';
export const fillHolders = (quantity: number, holders?: TicketHolder[]) => Array.from({ length: quantity }, (_, index) => ({ name: holders?.[index]?.name ?? '', cpf: formatCpf(holders?.[index]?.cpf) }));

export function holderErrors(holders: TicketHolder[]) {
  return holders.map((holder, index) => ({
    name: holder.name.trim().split(/\s+/).filter(Boolean).length < 2 ? 'Informe nome e sobrenome.' : '',
    cpf: !isValidCpf(holder.cpf) ? 'CPF inválido.' : holders.some((other, position) => position < index && onlyDigits(other.cpf) === onlyDigits(holder.cpf)) ? 'CPF repetido em outro ingresso.' : ''
  }));
}
export const cleanHolders = (holders: TicketHolder[]) => holders.map(holder => ({ name: holder.name.trim().replace(/\s+/g, ' '), cpf: onlyDigits(holder.cpf) }));
export const holdersComplete = (holders: TicketHolder[]) => holderErrors(holders).every(error => !error.name && !error.cpf);

export function TicketHolderFields({ holders, onChange, onCommit, dark = false, showErrors = false, idPrefix }: {
  holders: TicketHolder[]; onChange: (holders: TicketHolder[]) => void; onCommit?: (holders: TicketHolder[]) => void; dark?: boolean; showErrors?: boolean; idPrefix: string;
}) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const errors = holderErrors(holders);
  const update = (index: number, field: keyof TicketHolder, value: string) => onChange(holders.map((holder, position) => position === index ? { ...holder, [field]: field === 'cpf' ? formatCpf(value) : value } : holder));
  const leave = (id: string) => { setTouched(current => ({ ...current, [id]: true })); onCommit?.(cleanHolders(holders)); };
  const input = `w-full rounded-lg border px-3 py-2.5 text-sm font-normal outline-none focus:ring-2 ${dark ? 'border-transparent bg-white text-black focus:ring-gaucho-gold/50' : 'border-black/15 bg-white text-black focus:border-gaucho-green focus:ring-gaucho-green/15'}`;
  return <div className="grid gap-3">{holders.map((holder, index) => {
    const nameId = `${idPrefix}-${index}-nome`; const cpfId = `${idPrefix}-${index}-cpf`;
    const nameError = (showErrors || touched[nameId]) && errors[index].name; const cpfError = (showErrors || touched[cpfId]) && errors[index].cpf;
    const done = !errors[index].name && !errors[index].cpf;
    return <div key={index} className={`grid gap-3 rounded-xl border p-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] ${dark ? 'border-white/10' : done ? 'border-gaucho-green/30 bg-gaucho-green/[.04]' : 'border-black/10 bg-white'}`}>
      <p className={`text-xs font-black uppercase tracking-wider sm:col-span-2 ${dark ? 'text-white/60' : 'text-black/50'}`}>Ingresso {index + 1}{done && <span className={`ml-2 normal-case tracking-normal ${dark ? 'text-gaucho-gold' : 'text-gaucho-green'}`}>✓ preenchido</span>}</p>
      <label htmlFor={nameId} className="grid gap-1 text-xs font-bold">Nome completo<input id={nameId} value={holder.name} autoComplete="off" maxLength={100} aria-invalid={Boolean(nameError)} aria-describedby={nameError ? `${nameId}-erro` : undefined} onChange={event => update(index, 'name', event.target.value)} onBlur={() => leave(nameId)} className={`${input} ${nameError ? '!border-red-500' : ''}`} placeholder="Nome e sobrenome" />{nameError && <span id={`${nameId}-erro`} className={dark ? 'text-red-200' : 'text-red-700'}>{nameError}</span>}</label>
      <label htmlFor={cpfId} className="grid gap-1 text-xs font-bold">CPF<input id={cpfId} value={holder.cpf} autoComplete="off" inputMode="numeric" maxLength={14} aria-invalid={Boolean(cpfError)} aria-describedby={cpfError ? `${cpfId}-erro` : undefined} onChange={event => update(index, 'cpf', event.target.value)} onBlur={() => leave(cpfId)} className={`${input} ${cpfError ? '!border-red-500' : ''}`} placeholder="000.000.000-00" />{cpfError && <span id={`${cpfId}-erro`} className={dark ? 'text-red-200' : 'text-red-700'}>{cpfError}</span>}</label>
    </div>;
  })}</div>;
}
