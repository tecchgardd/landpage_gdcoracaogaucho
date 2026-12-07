'use client';

import { useState } from 'react';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { changePassword } from '@/app/_shared/services/local/accounts';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';

const input = 'min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-base outline-none focus:border-gaucho-green focus:ring-2 focus:ring-gaucho-green/20 aria-[invalid=true]:border-red-500';

// Acesso criado pela equipe: no primeiro login o aluno troca a senha temporária antes de ver a conta.
export function PasswordChange({ name }: { name?: string }) {
  const { refresh } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const problem = form.next ? passwordProblem(form.next) : null;
  const mismatch = form.confirm && form.confirm !== form.next ? 'As senhas não conferem.' : '';
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm(value => ({ ...value, [key]: event.target.value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (problem || mismatch || busy) return;
    setBusy(true); setError('');
    try { await changePassword(form.current, form.next); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível trocar a senha.'); }
    finally { setBusy(false); }
  };
  return <section className="mx-auto max-w-lg rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(40,30,15,.1)] sm:p-9">
    <p className="eyebrow text-gaucho-green">Primeiro acesso</p>
    <h1 className="mt-2 font-display text-3xl font-black">Crie sua senha</h1>
    <p className="mt-2 text-sm text-black/65">{name ? `${name.split(' ')[0]}, a` : 'A'} equipe criou seu acesso com uma senha temporária. Defina uma senha só sua para continuar.</p>
    <form onSubmit={event => void submit(event)} className="mt-6 grid gap-4">
      <label className="grid gap-1.5 text-sm font-bold">Senha temporária<input className={input} type="password" required autoComplete="current-password" value={form.current} onChange={set('current')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">Nova senha<input className={input} type="password" required maxLength={64} autoComplete="new-password" value={form.next} onChange={set('next')} aria-invalid={Boolean(problem)} /></label>
      <label className="grid gap-1.5 text-sm font-bold">Repita a nova senha<input className={input} type="password" required maxLength={64} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} aria-invalid={Boolean(mismatch)} /></label>
      <ul className="grid gap-1 text-xs text-black/60">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
      {(problem || mismatch || error) && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">{error || problem || mismatch}</p>}
      <button className="min-h-12 rounded-xl bg-gaucho-green px-6 font-black text-white disabled:opacity-50" disabled={busy || !form.current || !form.next || Boolean(problem) || form.next !== form.confirm}>{busy ? 'Salvando…' : 'Salvar nova senha'}</button>
    </form>
  </section>;
}
