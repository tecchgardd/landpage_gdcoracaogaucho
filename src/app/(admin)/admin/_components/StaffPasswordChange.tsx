'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';
import { changeStaffPassword, signOutStaff } from '@/app/_shared/services/local/staffSession';
import { AdminAuthShell, Field, inputClass, submitClass } from './AdminLogin';

// Primeiro acesso com senha temporária: a equipe só usa o painel depois de criar a própria senha.
export function StaffPasswordChange({ name }: { name?: string }) {
  const action = useLocalAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const problem = next ? passwordProblem(next) : null;
  const mismatch = confirm && confirm !== next ? 'As senhas não conferem.' : '';
  const field = (id: string, label: string, value: string, set: (value: string) => void, autoComplete: string, invalid = false) => <Field label={label} icon={faLock} htmlFor={id}>
    <input id={id} type="password" required autoComplete={autoComplete} maxLength={64} value={value} onChange={event => set(event.target.value)} aria-invalid={invalid} className={`${inputClass} pr-7`} />
  </Field>;
  return <AdminAuthShell>
    <form aria-labelledby="troca-senha-titulo" className="cg-login-rise w-full" onSubmit={event => { event.preventDefault(); if (problem || mismatch) return; void action.run(() => changeStaffPassword(current, next), 'Senha alterada.'); }}>
      <span className="font-script text-3xl text-gaucho-gold md:hidden">Coração Gaúcho</span>
      <h1 id="troca-senha-titulo" className="font-display text-4xl font-black text-white">Crie sua senha</h1>
      <p className="mt-1 text-sm text-white/55">{name ? `${name.split(' ')[0]}, você` : 'Você'} entrou com uma senha temporária. Para usar o painel, defina uma senha só sua.</p>
      <div className="mt-8 grid gap-6">
        {field('senha-atual', 'Senha temporária', current, setCurrent, 'current-password')}
        {field('senha-nova', 'Nova senha', next, setNext, 'new-password', Boolean(problem))}
        {field('senha-confirmacao', 'Repita a nova senha', confirm, setConfirm, 'new-password', Boolean(mismatch))}
      </div>
      <ul className="mt-4 grid gap-1 text-xs text-white/45">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
      {(problem || mismatch || action.error) && <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{problem || mismatch || action.error}</p>}
      <button disabled={action.busy || !current || !next || Boolean(problem) || next !== confirm} className={submitClass}>{action.busy ? 'Salvando…' : 'Salvar e entrar no painel'}</button>
      <button type="button" disabled={action.busy} onClick={() => void action.run(signOutStaff)} className="mx-auto mt-4 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-white/55 transition hover:text-gaucho-gold disabled:opacity-50"><FontAwesomeIcon icon={faRightFromBracket} className="size-3.5" aria-hidden="true" />Sair</button>
    </form>
  </AdminAuthShell>;
}
