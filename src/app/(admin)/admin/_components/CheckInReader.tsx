'use client';

import { useState } from 'react';
import { Feedback, Field, Panel, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import type { Group, Lesson, LocalData, LocalEvent } from '@/app/_shared/services/local/types';
import { checkIn, registerAttendance } from '@/app/_shared/services/local/workflow';
import { QrScanner } from './QrScanner';

type CheckInScope = { mode: 'ingressos'; event: LocalEvent } | { mode: 'inscricoes'; group: Group; lesson: Lesson };

export function CheckInReader({ scope, enrollments = [] }: { scope: CheckInScope; enrollments?: LocalData['enrollments'] }) {
  const action = useLocalAction();
  const [source, setSource] = useState<'camera' | 'manual'>('manual');
  const [person, setPerson] = useState('');
  const isTicket = scope.mode === 'ingressos';
  const confirmLabel = isTicket ? 'Entrada confirmada.' : 'Presença registrada.';
  const result = <Feedback error={action.error} message={action.message && [action.message, person].filter(Boolean).join(' ')} />;

  function submit(raw: string, origin: typeof source) {
    const code = raw.trim().toUpperCase();
    if (!code) return;
    void action.run(async () => {
      setSource(origin);
      setPerson('');
      if (scope.mode === 'ingressos') {
        setPerson(await checkIn(scope.event.id, code) ?? '');
        return;
      }
      const saved = await registerAttendance(scope.group.id, scope.lesson.id, code, 'PRESENTE');
      if (!saved) throw new Error('Esta presença já foi registrada nesta aula.');
      const enrollment = enrollments.find(item => item.groupId === scope.group.id && item.qr === code);
      setPerson(enrollment?.participant.name ?? '');
    }, confirmLabel);
  }

  return <div className="grid items-start gap-4 md:grid-cols-2">
    <QrScanner busy={action.busy} onScan={code => submit(code, 'camera')}>
      {source === 'camera' && result}
    </QrScanner>
    <Panel title={isTicket ? 'Digitar código ou número' : 'Digitar código'}>
      <p className="text-sm text-[var(--muted)]">{isTicket ? 'Ingresso da plataforma: cole o código do QR ou use um leitor USB que envia Enter. Ingresso em papel: digite o número impresso (ex.: 015).' : 'Cole o código abaixo ou use um leitor USB que envia Enter.'}</p>
      <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        const input = event.currentTarget.elements.namedItem('code');
        if (!(input instanceof HTMLInputElement) || !input.value.trim() || action.busy) return;
        submit(input.value, 'manual');
        input.value = '';
        input.focus();
      }}>
        <Field name="code" label={isTicket ? 'Código do QR ou nº do ingresso em papel' : 'Código da matrícula'} className="text-base sm:text-sm" required maxLength={160} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
        <button type="submit" className={primary} disabled={action.busy}>{action.busy ? 'Registrando…' : isTicket ? 'Validar entrada' : 'Registrar presença'}</button>
      </form>
      {source === 'manual' && result}
    </Panel>
  </div>;
}
