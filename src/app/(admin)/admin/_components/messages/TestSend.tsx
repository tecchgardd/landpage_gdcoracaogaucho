'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFlask } from '@fortawesome/free-solid-svg-icons';
import { Feedback, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import type { LocalData } from '@/app/_shared/services/local/types';
import { select } from './CommKit';

// Envio de teste: só para os contatos autorizados em Configurações técnicas › Geral (nunca para alunos ou clientes).
export async function postComunicacao<T = unknown>(body: Record<string, unknown>) {
  const response = await fetch('/api/painel/comunicacao', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => null) as { data?: T; message?: string } | null;
  if (!response.ok) throw new Error(payload?.message ?? 'Não foi possível concluir.');
  return payload?.data as T;
}

export function TestSend({ data, title, text }: { data: LocalData; title: string; text: string }) {
  const contacts = data.commSettings?.testContacts ?? [];
  const [to, setTo] = useState(contacts[0] ?? '');
  const action = useLocalAction();
  if (!serverDataMode) return <p className="text-xs text-[var(--muted)]">O envio de teste funciona no modo servidor, com os contatos de teste autorizados.</p>;
  if (!contacts.length) return <p className="text-xs text-[var(--muted)]">Para testar, cadastre um contato de teste em Configurações técnicas › Geral.</p>;
  return <div className="grid gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Contato de teste" className={`${select} !w-auto`} value={to} onChange={event => setTo(event.target.value)}>{contacts.map(item => <option key={item} value={item}>{item}</option>)}</select>
      <button type="button" className={secondary + ' min-h-11 gap-2'} disabled={action.busy || !text.trim()} onClick={() => void action.run(() => postComunicacao({ action: 'testar-mensagem', to, title, text }), 'Teste enviado ao contato autorizado.')}><FontAwesomeIcon icon={faFlask} aria-hidden="true" />Enviar teste</button>
    </div>
    <Feedback {...action} />
  </div>;
}
