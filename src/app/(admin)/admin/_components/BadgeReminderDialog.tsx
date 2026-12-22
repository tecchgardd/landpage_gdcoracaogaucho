'use client';

import { useId, useState } from 'react';
import { Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { badgeReminderLabels, resolveBadgeReminder, saveBadgeReminder, type BadgeReminderReason } from '@/app/_shared/services/local/badgeReminders';
import type { Enrollment } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';

export function BadgeReminderDialog({ enrollment, onClose, onSaved }: { enrollment: Enrollment; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const reminder = enrollment.badgeReminder;
  const [reason, setReason] = useState<BadgeReminderReason>(reminder?.reason ?? 'CORRECAO');
  const [note, setNote] = useState(reminder?.note ?? '');
  const save = () => void action.run(async () => {
    await saveBadgeReminder(enrollment.id, { reason, note });
    onSaved('Lembrete salvo.');
  });
  const resolve = () => void action.run(async () => {
    await resolveBadgeReminder(enrollment.id);
    onSaved('Lembrete marcado como resolvido.');
  });
  return <AdminDialog title={reminder ? 'Editar lembrete do crachá' : 'Adicionar lembrete ao crachá'} subtitle={enrollment.participant.name} onClose={onClose} busy={action.busy}
    footer={<>
      {reminder && <button type="button" className={`${secondary} sm:mr-auto`} disabled={action.busy} onClick={resolve}>Marcar como resolvido</button>}
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button>
      <button type="submit" form={formId} className={primary} disabled={action.busy}>{action.busy ? 'Salvando…' : 'Salvar lembrete'}</button>
    </>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); save(); }}>
      <p className="text-sm text-[var(--muted)]">O aviso permanece até ser marcado como resolvido, mesmo após imprimir o crachá.</p>
      <label className="grid gap-1.5 text-sm font-semibold">Motivo
        <select className={inputStyle} value={reason} disabled={action.busy} onChange={event => setReason(event.target.value as BadgeReminderReason)}>
          {Object.entries(badgeReminderLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">Observação (opcional)
        <textarea className={inputStyle} rows={3} maxLength={500} value={note} disabled={action.busy} onChange={event => setNote(event.target.value)} placeholder="Ex.: corrigir o nome antes de imprimir novamente." />
        <span className="text-xs font-normal text-[var(--muted)]">Até 500 caracteres. Visível apenas para a equipe.</span>
      </label>
      {reminder && <p className="text-xs text-[var(--muted)]">Última alteração por {reminder.by} em {localDate(reminder.at)}.</p>}
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}
