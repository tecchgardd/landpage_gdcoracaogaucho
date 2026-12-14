'use client';

import { useMemo, useState } from 'react';
import { brl, Feedback, Field, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { registerPaperQuota, registerPaperSale } from '@/app/_shared/services/local/course';
import { numberRanges, parseTicketNumbers, usedNumbers } from '@/app/_shared/services/local/tickets';
import type { Enrollment, LocalData, LocalEvent } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { tones } from './CourseKit';

type Target = { kind: 'cota'; enrollment: Enrollment } | { kind: 'avulso' };

// Primeiras faixas de números livres do baile, para a equipe conferir o bloco antes de digitar.
function freeRanges(used: Set<number>, capacity: number, limit = 3) {
  const free: number[] = [];
  for (let value = 1; value <= capacity && free.length < 2000; value += 1) if (!used.has(value)) free.push(value);
  const ranges = numberRanges(free).split(', ').filter(Boolean);
  return ranges.length > limit ? `${ranges.slice(0, limit).join(', ')} …` : ranges.join(', ');
}

// Ingressos em papel (bloco impresso já numerado): a equipe digita os números que foram entregues ou vendidos.
// Cada número existe uma vez no baile; os da plataforma pulam os ocupados. Na portaria entram pelo número.
export function PaperTicketsDialog({ data, event, target, onClose, onDone }: { data: LocalData; event: LocalEvent; target: Target; onClose: () => void; onDone?: (message: string) => void }) {
  const action = useLocalAction();
  const [numbers, setNumbers] = useState('');
  const [price, setPrice] = useState(target.kind === 'cota' ? target.enrollment.quotaPlan?.price ?? event.price : event.price);
  const [holder, setHolder] = useState('');
  const [cpf, setCpf] = useState('');
  const used = useMemo(() => usedNumbers(data, event.id), [data, event.id]);
  const preview = useMemo((): null | { error: string } | { list: number[]; taken: number[]; over: number[] } => {
    if (!numbers.trim()) return null;
    try {
      const list = parseTicketNumbers(numbers);
      return { list, taken: list.filter(value => used.has(value)), over: list.filter(value => value > event.capacity) };
    } catch (caught) { return { error: caught instanceof Error ? caught.message : 'Números inválidos.' }; }
  }, [numbers, used, event.capacity]);
  const ready = preview && 'list' in preview && !preview.taken.length && !preview.over.length && (target.kind === 'cota' || holder.trim().split(/\s+/).length > 1);
  const count = preview && 'list' in preview ? preview.list.length : 0;
  const formId = 'ingressos-papel';
  const submit = () => void action.run(async () => {
    const total = target.kind === 'cota' ? await registerPaperQuota(target.enrollment.id, numbers, price) : await registerPaperSale(event.id, numbers, { holder, holderCpf: cpf, price });
    onDone?.(`${total} ingresso(s) em papel registrado(s): nº ${numberRanges(parseTicketNumbers(numbers))}.`);
    onClose();
  });
  return <AdminDialog title="Ingressos em papel" subtitle={target.kind === 'cota' ? `${target.enrollment.participant.name} · ${event.title}` : event.title} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !ready}>{count ? `Registrar ${count} ingresso(s) · ${brl(count * price)}` : 'Registrar ingressos'}</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={submitEvent => { submitEvent.preventDefault(); if (ready) submit(); }}>
      <p className="text-sm text-[var(--muted)]">{target.kind === 'cota' ? 'Para o bloco impresso entregue ao aluno. Os ingressos ficam com o aluno, em aberto, para a baixa.' : 'Para ingressos impressos vendidos e pagos fora da plataforma.'} Na portaria, o ingresso em papel entra pelo número digitado.</p>
      <div className="grid gap-1.5">
        <Field label="Números dos ingressos" required value={numbers} onChange={change => setNumbers(change.target.value)} placeholder="Ex.: 011-020, 025" inputMode="text" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" autoComplete="off" />
        <p className="text-xs text-[var(--muted)]">Faixas com hífen e números separados por vírgula. Livres neste baile: {freeRanges(used, event.capacity) || 'nenhum'} · capacidade até o nº {String(event.capacity).padStart(3, '0')}.</p>
      </div>
      {preview && ('error' in preview ? <p role="alert" className={`rounded-lg border p-3 text-sm font-semibold ${tones.bad}`}>{preview.error}</p>
        : preview.taken.length ? <p role="alert" className={`rounded-lg border p-3 text-sm font-semibold ${tones.bad}`}>Já registrado(s) neste baile: nº {numberRanges(preview.taken)}.</p>
        : preview.over.length ? <p role="alert" className={`rounded-lg border p-3 text-sm font-semibold ${tones.bad}`}>Acima da capacidade do baile: nº {numberRanges(preview.over)}. Ajuste a capacidade no cadastro do evento.</p>
        : <p role="status" className={`rounded-lg border p-3 text-sm font-semibold ${tones.ok}`}>{preview.list.length} ingresso(s): nº {numberRanges(preview.list)}.</p>)}
      <div className="grid gap-3 sm:max-w-xs">
        <Field label="Valor de cada ingresso (R$)" type="number" min={0} max={10000} step="0.01" required value={price} onChange={change => setPrice(Number(change.target.value))} />
      </div>
      {target.kind === 'avulso' && <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nome de quem ficou com os ingressos" required value={holder} onChange={change => setHolder(change.target.value)} autoComplete="off" />
        <Field label="CPF (opcional)" value={cpf} onChange={change => setCpf(formatCpf(change.target.value))} inputMode="numeric" autoComplete="off" />
      </div>}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}
