'use client';

import { useId } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRotate } from '@fortawesome/free-solid-svg-icons';
import { Field, secondary } from '@/app/_shared/components/local/LocalUi';
import { passwordProblem, passwordRules, temporaryPassword } from '@/app/_shared/services/local/password';

type PasswordMode = 'GERADA' | 'MANUAL';
export type PasswordState = { mode: PasswordMode; password: string; mustChange: boolean };

// Senha do acesso: gerada pelo sistema ou digitada pela equipe, com ou sem troca obrigatória no primeiro acesso.
export function PasswordChoice({ state, onChange, required = false }: { state: PasswordState; onChange: (next: PasswordState) => void; required?: boolean }) {
  const choice = useId();
  const problem = state.password ? passwordProblem(state.password) : null;
  const mode = (value: PasswordMode) => onChange({ ...state, mode: value, password: value === 'GERADA' ? temporaryPassword() : '' });
  return <div className="grid gap-3">
    <div role="radiogroup" aria-label="Como definir a senha" className="flex flex-wrap gap-2">{([['GERADA', 'Gerar senha'], ['MANUAL', 'Digitar a senha']] as const).map(([value, label]) => <label key={value} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${state.mode === value ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)]'}`}><input type="radio" name={choice} className="accent-gaucho-green" checked={state.mode === value} onChange={() => mode(value)} />{label}</label>)}</div>
    <span className="flex flex-wrap items-end gap-3"><span className="min-w-0 flex-1 basis-56"><Field label={state.mode === 'GERADA' ? 'Senha gerada' : 'Senha'} required={required} autoComplete="off" spellCheck={false} maxLength={64} placeholder={state.mode === 'MANUAL' ? 'Mínimo de 8 caracteres, com letra e número' : undefined} value={state.password} onChange={event => onChange({ ...state, password: event.target.value })} aria-invalid={Boolean(problem)} /></span>{state.mode === 'GERADA' && <button type="button" className={secondary} onClick={() => onChange({ ...state, password: temporaryPassword() })}><FontAwesomeIcon icon={faRotate} className="mr-2" aria-hidden="true" />Gerar outra</button>}</span>
    <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-[#005b25]" checked={state.mustChange} onChange={event => onChange({ ...state, mustChange: event.target.checked })} />Exigir a troca da senha no primeiro acesso</label>
    <div><ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
      {problem ? <p className="mt-1 text-xs font-bold text-red-700">{problem}</p> : state.password && <p className="mt-1 text-xs font-bold text-gaucho-green">Senha dentro da política.{state.mustChange ? ' No primeiro acesso, a pessoa define a própria senha.' : ''}</p>}</div>
  </div>;
}

