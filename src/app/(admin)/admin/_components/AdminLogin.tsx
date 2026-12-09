'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faEye, faEyeSlash, faKey, faLock, faUser, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { adminDemoCredentials, isDemoAdminUsername, signInStaff, staffDemoEmails, staffDemoPassword } from '@/app/_shared/services/local/staffSession';
import { staffRoles, type Role } from '@/app/_shared/services/local/types';
import { roles } from '@/app/_shared/services/local/workflow';

// Login do painel no padrão do login da loja (cartão escuro, faixa vermelha em diagonal, campos sublinhados),
// só com usuário, CPF ou e-mail e senha: sem login social e sem criar conta.
export const inputClass = 'peer mt-1 w-full rounded-none border-0 border-b-2 border-white/20 bg-transparent px-0 pb-2 pt-1.5 text-[15px] font-normal normal-case tracking-normal text-white placeholder:text-white/30 outline-none transition-colors duration-300 focus:border-gaucho-gold focus:ring-0 aria-[invalid=true]:border-red-400/70';
const labelClass = 'block text-xs font-bold uppercase tracking-wide text-white/55 transition-colors focus-within:text-gaucho-gold';
export const Field = ({ label, icon, htmlFor, className = '', children, trailing }: { label: string; icon: IconDefinition; htmlFor: string; className?: string; children: React.ReactNode; trailing?: React.ReactNode }) =>
  <div className={`${labelClass} ${className}`}><label htmlFor={htmlFor}>{label}</label><span className="relative block">{children}{trailing ?? <FontAwesomeIcon icon={icon} aria-hidden="true" className="pointer-events-none absolute bottom-3 right-0 text-sm text-white/35 transition-colors peer-focus:text-gaucho-gold" />}</span></div>;

// Cartão do acesso da equipe: fundo escuro, faixa vermelha em diagonal e apresentação do painel; usado no login e na troca da senha temporária.
export function AdminAuthShell({ children }: { children: React.ReactNode }) {
  return <main className="relative min-h-svh overflow-hidden bg-gaucho-night text-white">
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgba(0,91,37,.35),transparent),radial-gradient(50%_45%_at_85%_90%,rgba(207,22,22,.22),transparent)]" />
    <section className="relative flex min-h-svh items-center justify-center px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="cg-login-card relative z-[1] w-full max-w-[980px] overflow-hidden rounded-[22px] border border-gaucho-gold/25 bg-[#0b1a11] md:min-h-[600px]">
        <div aria-hidden="true" className="cg-login-slant absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-br from-gaucho-brushred via-gaucho-red to-[#7a1a22] md:block">
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_80%_20%,rgba(246,197,69,.28),transparent)]" />
        </div>
        <div aria-hidden="true" className="absolute inset-y-0 right-0 z-[2] hidden w-[36%] flex-col items-end justify-center gap-4 pr-12 text-right md:flex">
          <span className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg"><Image src="/assets/logo.jpg" alt="" width={60} height={60} /></span>
          <span className="font-script text-3xl text-gaucho-gold drop-shadow">Coração Gaúcho</span>
          <h2 className="font-display text-4xl font-black uppercase leading-[1.05] drop-shadow">Painel da equipe</h2>
          <p className="max-w-[15rem] text-sm leading-relaxed text-white/85">Turmas, inscrições, ingressos, financeiro e a loja do grupo em um só lugar.</p>
          <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white/90"><span className="size-2 rounded-full bg-gaucho-gold" />{serverDataMode ? 'Acesso restrito à equipe' : 'Ambiente de demonstração'}</span>
        </div>

        <div className="relative z-[3] flex flex-col px-6 py-10 sm:px-12 md:min-h-[600px] md:w-1/2 md:justify-center md:px-14">
          {children}
        </div>
      </div>
    </section>
  </main>;
}

export const submitClass = 'mt-7 w-full rounded-full bg-gradient-to-r from-[#8f1d27] via-gaucho-red to-gaucho-brushred py-3.5 font-black uppercase tracking-wide text-white shadow-[0_10px_30px_rgba(207,22,22,.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(207,22,22,.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gaucho-gold disabled:translate-y-0 disabled:opacity-50';

export function AdminLogin() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [demoRole, setDemoRole] = useState<Role>('admin');
  const submit = useRef<HTMLButtonElement>(null);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const action = useLocalAction();
  const { refresh } = useAuth();
  const invalid = Boolean(action.error);

  return <AdminAuthShell>
          <form aria-label="Acesso administrativo" className="cg-login-rise w-full" onSubmit={event => {
            event.preventDefault();
            void action.run(async () => {
              await signInStaff(identifier, password);
              if (isDemoAdminUsername(identifier)) await refresh();
              const back = new URLSearchParams(window.location.search).get('returnTo');
              if (back && /^\/admin\/[\w\-/?=&%.]*$/.test(back)) { window.location.assign(appHref(back)); return; }
            });
          }}>
            <span className="font-script text-3xl text-gaucho-gold md:hidden">Coração Gaúcho</span>
            <h1 className="font-display text-4xl font-black text-white">Entrar no painel</h1>
            <p className="mt-1 text-sm text-white/55">Acesso da equipe do Coração Gaúcho.</p>
            <div className="mt-8 grid gap-6">
              <Field label="Usuário, CPF ou e-mail" icon={faUser} htmlFor="admin-identifier">
                <input id="admin-identifier" name="username" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={identifier} onChange={event => setIdentifier(event.target.value)}
                  className={`${inputClass} pr-7`} aria-invalid={invalid} aria-describedby={invalid ? 'admin-login-error' : undefined} />
              </Field>
              <Field label="Senha" icon={faLock} htmlFor="admin-password" trailing={<button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-controls="admin-password"
                className="absolute bottom-1 right-[-.5rem] flex size-9 items-center justify-center rounded-full text-white/45 transition hover:text-gaucho-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-gold"><FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="size-4" aria-hidden="true" /></button>}>
                <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)}
                  className={`${inputClass} pr-9`} aria-invalid={invalid} aria-describedby={invalid ? 'admin-login-error' : undefined} />
              </Field>
            </div>
            {action.error && <p id="admin-login-error" role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{action.error}</p>}
            <button ref={submit} disabled={action.busy} className={submitClass}>{action.busy ? 'Entrando…' : 'Entrar no painel'}</button>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-white/45 md:hidden"><span className="size-2 rounded-full bg-gaucho-gold" />{serverDataMode ? 'Acesso restrito à equipe' : 'Ambiente de demonstração'}</p>

            {!serverDataMode && <details ref={disclosure} className="group mt-6 rounded-xl border border-white/10 bg-white/[.03] text-sm">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 font-bold text-gaucho-gold"><FontAwesomeIcon icon={faKey} className="size-3.5" aria-hidden="true" /><span className="flex-1">Credenciais de demonstração</span><FontAwesomeIcon icon={faChevronDown} className="size-3 transition group-open:rotate-180" aria-hidden="true" /></summary>
              <div className="grid gap-2 border-t border-white/10 p-4">
                <label htmlFor="admin-demo-role" className="text-xs font-bold uppercase tracking-wide text-white/55">Perfil de teste</label>
                <div className="flex flex-wrap gap-2">
                  <select id="admin-demo-role" value={demoRole} onChange={event => setDemoRole(event.target.value as Role)} className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/15 bg-[#0b1a11] px-3 text-white">
                    {staffRoles.map(role => <option key={role} value={role}>{roles[role].label}</option>)}
                  </select>
                  <button type="button" disabled={action.busy} className="min-h-11 rounded-lg border border-gaucho-gold/50 px-4 font-bold text-gaucho-gold transition hover:bg-gaucho-gold/10 disabled:opacity-50" onClick={() => {
                    setIdentifier(demoRole === 'admin' ? adminDemoCredentials.username : staffDemoEmails[demoRole]);
                    setPassword(demoRole === 'admin' ? adminDemoCredentials.password : staffDemoPassword);
                    setShowPassword(false);
                    if (disclosure.current) disclosure.current.open = false;
                    submit.current?.focus();
                  }}>Preencher acesso</button>
                </div>
              </div>
            </details>}
          </form>
  </AdminAuthShell>;
}
