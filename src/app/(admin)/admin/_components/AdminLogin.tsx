'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight, faChevronDown, faEnvelope, faEye, faEyeSlash, faKey, faLock } from '@fortawesome/free-solid-svg-icons';
import { Feedback, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { adminDemoCredentials, isDemoAdminUsername, signInStaff, staffDemoEmails, staffDemoPassword } from '@/app/_shared/services/local/staffSession';
import { staffRoles, type Role } from '@/app/_shared/services/local/types';
import { roles } from '@/app/_shared/services/local/workflow';

export function AdminLogin({ onSignIn }: { onSignIn: (role: Role) => void }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [demoRole, setDemoRole] = useState<Role>('admin');
  const submit = useRef<HTMLButtonElement>(null);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const action = useLocalAction();
  const { refresh } = useAuth();

  return <main className="cg-admin-login">
    <figure className="cg-admin-login__portrait">
      <Image src="/assets/Foto_sobre_1.jpg" alt="" fill priority sizes="(min-width: 900px) 45vw, 1px" className="cg-admin-login__photo" />
      <figcaption className="cg-admin-login__caption">
        <span>Grupo de Danças</span>
        <p>Coração<br />Gaúcho<span aria-hidden="true">.</span></p>
      </figcaption>
    </figure>

    <div className="cg-admin-login__body">
      <header className="cg-admin-login__top">
        <Link href="/" className="cg-admin-login__back">
          <FontAwesomeIcon icon={faArrowLeft} className="size-3.5" aria-hidden="true" />
          Voltar ao site
        </Link>
      </header>

      <section className="cg-admin-login__content" aria-labelledby="admin-login-title">
        <div className="cg-admin-login__mark" aria-hidden="true">
          <Image src="/assets/logo.jpg" alt="" width={64} height={64} />
        </div>
        <h1 id="admin-login-title">Entrar no painel</h1>
        <p className="cg-admin-login__lead">Acesso da equipe do Coração Gaúcho.</p>

        <form className="cg-admin-login__form" aria-label="Acesso administrativo" onSubmit={event => {
          event.preventDefault();
          void action.run(async () => {
            const role = await signInStaff(identifier, password);
            if (isDemoAdminUsername(identifier)) await refresh();
            const back = new URLSearchParams(window.location.search).get('returnTo');
            if (back && /^\/admin\/[\w\-/?=&%.]*$/.test(back)) { window.location.assign(back); return; }
            onSignIn(role);
          });
        }}>
          <div className="cg-admin-login__field">
            <label htmlFor="admin-identifier">Usuário ou e-mail</label>
            <div className={`cg-admin-login__input ${action.error ? 'cg-admin-login__input--error' : ''}`}>
              <FontAwesomeIcon icon={faEnvelope} className="size-4" aria-hidden="true" />
              <input id="admin-identifier" name="username" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required
                value={identifier} onChange={event => setIdentifier(event.target.value)} placeholder="Digite seu usuário ou e-mail"
                aria-invalid={Boolean(action.error)} aria-describedby={action.error ? 'admin-login-error' : undefined} />
            </div>
          </div>
          <div className="cg-admin-login__field">
            <label htmlFor="admin-password">Senha</label>
            <div className={`cg-admin-login__input ${action.error ? 'cg-admin-login__input--error' : ''}`}>
              <FontAwesomeIcon icon={faLock} className="size-4" aria-hidden="true" />
              <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
                value={password} onChange={event => setPassword(event.target.value)} placeholder="Digite sua senha"
                aria-invalid={Boolean(action.error)} aria-describedby={action.error ? 'admin-login-error' : undefined} />
              <button type="button" onClick={() => setShowPassword(value => !value)} className="cg-admin-login__visibility"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-controls="admin-password">
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          {action.error && <div id="admin-login-error"><Feedback error={action.error} /></div>}
          <button ref={submit} className="cg-admin-login__submit" disabled={action.busy}>
            <span>{action.busy ? 'Entrando…' : 'Entrar no painel'}</span>
            <FontAwesomeIcon icon={faArrowRight} className="size-4" aria-hidden="true" />
          </button>
        </form>

        {!serverDataMode && <details ref={disclosure} className="cg-admin-login__demo">
          <summary>
            <FontAwesomeIcon icon={faKey} className="size-3.5" aria-hidden="true" />
            <span>Credenciais de demonstração</span>
            <FontAwesomeIcon icon={faChevronDown} className="cg-admin-login__chevron size-3" aria-hidden="true" />
          </summary>
          <div className="cg-admin-login__demo-body">
            <label htmlFor="admin-demo-role">Perfil de teste</label>
            <div className="cg-admin-login__demo-controls">
              <select id="admin-demo-role" value={demoRole} onChange={event => setDemoRole(event.target.value as Role)}>
                {staffRoles.map(role => <option key={role} value={role}>{roles[role].label}</option>)}
              </select>
              <button type="button" disabled={action.busy} onClick={() => {
                setIdentifier(demoRole === 'admin' ? adminDemoCredentials.username : staffDemoEmails[demoRole]);
                setPassword(demoRole === 'admin' ? adminDemoCredentials.password : staffDemoPassword);
                setShowPassword(false);
                if (disclosure.current) disclosure.current.open = false;
                submit.current?.focus();
              }}>Preencher acesso</button>
            </div>
          </div>
        </details>}
      </section>

      <footer className="cg-admin-login__foot">
        <span aria-hidden="true" />
        {serverDataMode ? 'Acesso restrito à equipe' : 'Ambiente de demonstração'}
      </footer>
    </div>
  </main>;
}
