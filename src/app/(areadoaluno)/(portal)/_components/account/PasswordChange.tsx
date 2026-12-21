'use client';

import { useState } from 'react';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { changePassword } from '@/app/_shared/services/local/accounts';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';

const input = 'min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-base outline-none focus:border-gaucho-green focus:ring-2 focus:ring-gaucho-green/20 aria-[invalid=true]:border-red-500';

// Acesso criado pela equipe: no primeiro login o aluno troca a senha temporária antes de ver a conta.
// change: troca comum, em Meus dados (confere a senha atual e mantém a sessão).
export function PasswordChange({ name, change = false }: { name?: string; change?: boolean }) {
  const { refresh } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const problem = form.next ? passwordProblem(form.next) : null;
  const mismatch = form.confirm && form.confirm !== form.next ? 'As senhas não conferem.' : '';
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm(value => ({ ...value, [key]: event.target.value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (problem || mismatch || busy) return;
    setBusy(true); setError(''); setDone(false);
    try {
      await changePassword(form.current, form.next);
      if (change) { setForm({ current: '', next: '', confirm: '' }); setDone(true); } else await refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível trocar a senha.'); }
    finally { setBusy(false); }
  };
  return <section aria-labelledby={change ? 'trocar-senha' : undefined} className={change ? 'rounded-xl border border-gaucho-ink/10 bg-white p-4 sm:p-6' : 'mx-auto max-w-lg rounded-3xl bg-white p-6 shadow-[0_18px_50px_rgba(40,30,15,.1)] sm:p-9'}>
    {change ? <><h2 id="trocar-senha" className="font-display text-xl font-bold">Trocar senha</h2><p className="mt-1 text-sm text-black/60">Confirme a senha atual e escolha uma nova. Esqueceu a atual? Saia e use “Esqueci minha senha” no login.</p></>
      : <><p className="eyebrow text-gaucho-green">Primeiro acesso</p>
        <h1 className="mt-2 font-display text-3xl font-black">Crie sua senha</h1>
        <p className="mt-2 text-sm text-black/65">{name ? `${name.split(' ')[0]}, a` : 'A'} equipe criou seu acesso com uma senha temporária. Defina uma senha só sua para continuar.</p></>}
    <form onSubmit={event => void submit(event)} className={`${change ? 'mt-4 max-w-lg' : 'mt-6'} grid gap-4`}>
      <label className="grid gap-1.5 text-sm font-bold">{change ? 'Senha atual' : 'Senha temporária'}<input className={input} type="password" required autoComplete="current-password" value={form.current} onChange={set('current')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">Nova senha<input className={input} type="password" required maxLength={64} autoComplete="new-password" value={form.next} onChange={set('next')} aria-invalid={Boolean(problem)} /></label>
      <label className="grid gap-1.5 text-sm font-bold">Repita a nova senha<input className={input} type="password" required maxLength={64} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} aria-invalid={Boolean(mismatch)} /></label>
      <ul className="grid gap-1 text-xs text-black/60">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
      {done && <p role="status" className="rounded-lg bg-gaucho-green/10 px-4 py-3 text-sm font-semibold text-gaucho-green">Senha trocada. Use a nova senha no próximo login.</p>}
      {(problem || mismatch || error) && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">{error || problem || mismatch}</p>}
      <button className="min-h-12 rounded-xl bg-gaucho-green px-6 font-black text-white disabled:opacity-50" disabled={busy || !form.current || !form.next || Boolean(problem) || form.next !== form.confirm}>{busy ? 'Salvando…' : change ? 'Trocar senha' : 'Salvar nova senha'}</button>
    </form>
  </section>;
}
