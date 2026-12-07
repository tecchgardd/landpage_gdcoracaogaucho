'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faLock, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { Feedback, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';
import { changeStaffPassword, signOutStaff } from '@/app/_shared/services/local/staffSession';

// Primeiro acesso com senha temporária: a equipe só usa o painel depois de criar a própria senha.
export function StaffPasswordChange({ name }: { name?: string }) {
  const action = useLocalAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const problem = next ? passwordProblem(next) : null;
  const mismatch = confirm && confirm !== next ? 'As senhas não conferem.' : '';
  const field = (id: string, label: string, value: string, set: (value: string) => void, autoComplete: string, invalid = false) => <div className="cg-admin-login__field"><label htmlFor={id}>{label}</label><div className={`cg-admin-login__input ${invalid ? 'cg-admin-login__input--error' : ''}`}><FontAwesomeIcon icon={faLock} className="size-4" aria-hidden="true" /><input id={id} type="password" required autoComplete={autoComplete} maxLength={64} value={value} onChange={event => set(event.target.value)} aria-invalid={invalid} /></div></div>;
  return <main className="cg-admin-login">
    <figure className="cg-admin-login__portrait"><Image src="/assets/Foto_sobre_1.jpg" alt="" fill priority sizes="(min-width: 900px) 45vw, 1px" className="cg-admin-login__photo" /></figure>
    <div className="cg-admin-login__body">
      <section className="cg-admin-login__content" aria-labelledby="troca-senha-titulo">
        <div className="cg-admin-login__mark" aria-hidden="true"><Image src="/assets/logo.jpg" alt="" width={64} height={64} /></div>
        <h1 id="troca-senha-titulo">Crie sua senha</h1>
        <p className="cg-admin-login__lead">{name ? `${name.split(' ')[0]}, você` : 'Você'} entrou com uma senha temporária. Para usar o painel, defina uma senha só sua.</p>
        <form className="cg-admin-login__form" onSubmit={event => { event.preventDefault(); if (problem || mismatch) return; void action.run(() => changeStaffPassword(current, next), 'Senha alterada.'); }}>
          {field('senha-atual', 'Senha temporária', current, setCurrent, 'current-password')}
          {field('senha-nova', 'Nova senha', next, setNext, 'new-password', Boolean(problem))}
          {field('senha-confirmacao', 'Repita a nova senha', confirm, setConfirm, 'new-password', Boolean(mismatch))}
          <ul className="grid gap-1 text-xs text-[var(--muted,#6b6459)]">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
          {(problem || mismatch) && <p role="alert" className="text-sm font-bold text-gaucho-red">{problem || mismatch}</p>}
          <Feedback error={action.error} />
          <button className="cg-admin-login__submit" disabled={action.busy || !current || !next || Boolean(problem) || next !== confirm}><span>{action.busy ? 'Salvando…' : 'Salvar e entrar no painel'}</span><FontAwesomeIcon icon={faArrowRight} className="size-4" aria-hidden="true" /></button>
          <button type="button" className="cg-admin-login__back mx-auto" disabled={action.busy} onClick={() => void action.run(signOutStaff)}><FontAwesomeIcon icon={faRightFromBracket} className="size-3.5" aria-hidden="true" />Sair</button>
        </form>
      </section>
    </div>
  </main>;
}
