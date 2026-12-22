'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { inputStyle, primary } from '@/app/_shared/components/local/LocalUi';
import { acceptClientInvite, openClientInvite, type InviteView } from '@/app/_shared/services/account/clientInviteClient';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';
import { appHref } from '@/app/_shared/utils/hosts';

// Criar a senha pelo convite: mostra só o primeiro nome e o e-mail mascarado; a senha vai direto ao servidor (hash).
export function InviteFlow({ token }: { token: string }) {
  const [view, setView] = useState<InviteView>();
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { openClientInvite(token).then(setView, (caught: Error) => setError(caught.message)); }, [token]);
  const problem = password ? passwordProblem(password) : null;
  const mismatch = confirm && confirm !== password ? 'As senhas não conferem.' : '';
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !password || problem || mismatch || confirm !== password) return;
    setBusy(true); setError('');
    try { await acceptClientInvite(token, password); setDone(true); }
    catch (caught) { setError((caught as Error).message); }
    finally { setBusy(false); }
  };
  return <main className="min-h-[100dvh] bg-gaucho-paper pb-[max(2rem,env(safe-area-inset-bottom))] text-gaucho-ink">
    <div aria-hidden className="flex h-1.5"><span className="flex-1 bg-gaucho-green" /><span className="flex-1 bg-gaucho-gold" /><span className="flex-1 bg-gaucho-red" /></div>
    <header className="mx-auto flex max-w-xl items-center gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow"><Image src="/assets/logo.jpg" alt="" width={48} height={48} className="h-[86%] w-[86%] object-contain mix-blend-multiply" /></span>
      <div className="min-w-0"><p className="font-label text-xs font-bold uppercase tracking-[.16em] text-gaucho-green">Grupo de Dança Coração Gaúcho</p><p className="font-display text-lg font-black leading-tight">{view?.reset ? 'Criar nova senha' : 'Acesso à plataforma'}</p></div>
    </header>
    <div className="mx-auto max-w-xl px-4 sm:px-6"><section className="rounded-2xl border border-gaucho-ink/10 bg-white p-4 shadow-sm sm:p-6">
      {done ? <div className="grid gap-4"><h1 className="font-display text-2xl font-black">Senha criada</h1><p>Pronto! Agora entre com o seu e-mail ou CPF e a senha que você acabou de criar.</p><Link className={primary} href={appHref('/login?returnTo=/minha-conta')}>Entrar</Link></div>
        : error && !view ? <div className="grid gap-3" role="alert"><h1 className="font-display text-2xl font-black">Link indisponível</h1><p>{error}</p></div>
        : !view ? <p role="status">Conferindo o link…</p>
        : <form onSubmit={submit} className="grid gap-4" noValidate>
          <h1 className="font-display text-2xl font-black">Olá, {view.name}!</h1>
          <p>{view.reset ? 'Crie a sua nova senha' : 'Crie a sua senha'}{view.email ? <> para o acesso <b>{view.email}</b></> : ' (depois, você entra com o seu CPF)'}. O link vale até {new Date(view.expiresAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.</p>
          <label className="grid gap-1.5 text-sm font-semibold">Senha<input type="password" autoComplete="new-password" className={inputStyle} value={password} onChange={event => setPassword(event.target.value)} aria-describedby="senha-regras" aria-invalid={Boolean(problem) || undefined} /></label>
          <ul id="senha-regras" className="grid gap-1 text-xs text-gaucho-ink/70">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
          {problem && <p role="alert" className="text-sm font-bold text-red-700">{problem}</p>}
          <label className="grid gap-1.5 text-sm font-semibold">Repita a senha<input type="password" autoComplete="new-password" className={inputStyle} value={confirm} onChange={event => setConfirm(event.target.value)} aria-invalid={Boolean(mismatch) || undefined} /></label>
          {mismatch && <p role="alert" className="text-sm font-bold text-red-700">{mismatch}</p>}
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">{error}</p>}
          <button className={`${primary} min-h-11`} disabled={busy || !password || Boolean(problem) || confirm !== password}>{busy ? 'Salvando…' : 'Criar senha'}</button>
        </form>}
    </section></div>
  </main>;
}
