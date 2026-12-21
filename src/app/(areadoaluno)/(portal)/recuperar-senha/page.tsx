'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/app/_shared/components/layout/Header';
import { Feedback, Field, Panel, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { requestRecovery, resetPassword, returnPath } from '@/app/_shared/services/local/accounts';
import { localDataMode, LocalError, serverDataMode } from '@/app/_shared/services/local/mode';

export default function RecoveryPage() {
  const params = useSearchParams();
  const destination = params.get('returnTo');
  const loginHref = destination ? { pathname: '/login', query: { returnTo: returnPath(destination) } } : '/login';
  const [sent, setSent] = useState(false);
  const action = useLocalAction();
  return <main className="min-h-screen bg-gaucho-paper"><Header /><div className="mx-auto max-w-lg space-y-5 px-5 pb-20 pt-36">
    <Link href={loginHref} className="inline-flex min-h-11 items-center font-bold text-gaucho-green">Voltar ao login</Link>
    <h1 className="font-display text-4xl font-black">Recuperar senha</h1>
    {!localDataMode ? <p>A recuperação depende da integração com o serviço de autenticação.</p> : !sent ?
      <Panel title="Solicitar código"><form className="grid gap-4" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void action.run(async () => { await requestRecovery(String(values.get('identifier'))); setSent(true); });
      }}><Field name="identifier" label="E-mail ou CPF" required /><button className={primary} disabled={action.busy}>Solicitar código</button></form></Panel> :
      <Panel title="Redefinir senha"><p className="text-sm text-gaucho-ink/70">{serverDataMode ? 'Se houver uma conta com esse e-mail ou CPF, enviamos o código para o e-mail do cadastro. Ele vale por 30 minutos; confira também a caixa de spam. Sem e-mail no cadastro, fale com a equipe pelo WhatsApp.' : 'Se houver uma conta correspondente, o código aparece na caixa de recuperação simulada do suporte.'}</p>
        <button type="button" className="inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green underline" onClick={() => setSent(false)}>Pedir um novo código</button>
        <form className="grid gap-4" onSubmit={event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          void action.run(async () => {
            if (values.get('password') !== values.get('confirm')) throw new LocalError('As senhas não coincidem.');
            await resetPassword(String(values.get('code')), String(values.get('password')));
          }, 'Senha redefinida. Volte ao login para entrar.');
        }}><Field label="Código de recuperação" name="code" required /><Field label="Nova senha" name="password" type="password" minLength={8} required /><Field label="Confirmar senha" name="confirm" type="password" minLength={8} required />
          <button className={primary} disabled={action.busy}>Redefinir senha</button></form>
      </Panel>}
    <Feedback {...action} />
  </div></main>;
}
