'use client';

import { useId, useState } from 'react';
import { Feedback, Field, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { MediaField } from '@/app/_shared/components/media/MediaField';
import { MediaForm } from '@/app/_shared/components/media/MediaForm';
import { updateOwnStaffProfile } from '@/app/_shared/services/local/settings';
import { changeStaffPassword } from '@/app/_shared/services/local/staffSession';
import { passwordProblem, passwordRules } from '@/app/_shared/services/local/password';
import type { StaffUser } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';

// "Meu perfil" do menu da conta: o colaborador edita os próprios dados de acesso, a foto e a senha.
export function StaffProfileDialog({ user, profileLabel, onClose }: { user: StaffUser; profileLabel?: string; onClose: () => void }) {
  const action = useLocalAction();
  const formId = useId();
  const [tab, setTab] = useState<'dados' | 'senha'>('dados');
  const [form, setForm] = useState({ name: user.name, cpf: user.cpf ?? '', username: user.username ?? '', photo: user.photo ?? '' });
  const [pass, setPass] = useState({ current: '', next: '', confirm: '' });
  const problem = pass.next ? passwordProblem(pass.next) : null;
  const mismatch = pass.confirm && pass.confirm !== pass.next ? 'As senhas não conferem.' : '';
  const set = (field: keyof typeof form, value: string) => setForm(current => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (tab === 'dados') { await action.run(() => updateOwnStaffProfile(form), 'Perfil atualizado.'); return; }
    if (problem || mismatch) return;
    const saved = await action.run(() => changeStaffPassword(pass.current, pass.next), 'Senha alterada.');
    if (saved) setPass({ current: '', next: '', confirm: '' });
  };
  const tabButton = (key: typeof tab, label: string) => <button type="button" role="tab" aria-selected={tab === key} onClick={() => { setTab(key); }} className={`min-h-10 flex-1 rounded-lg px-3 text-sm font-bold ${tab === key ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'}`}>{label}</button>;
  return <AdminDialog title="Meu perfil" subtitle={profileLabel ? `${user.email} · ${profileLabel}` : user.email} busy={action.busy} onClose={onClose} footer={<>
    <button type="button" className={secondary + ' min-h-11'} onClick={onClose} disabled={action.busy}>Fechar</button>
    <button type="submit" form={formId} className={primary + ' min-h-11'} disabled={action.busy || (tab === 'senha' && (!pass.current || !pass.next || Boolean(problem) || pass.next !== pass.confirm))}>{tab === 'dados' ? 'Salvar perfil' : 'Trocar senha'}</button>
  </>}>
    <div role="tablist" aria-label="Seções do perfil" className="mb-4 flex gap-1 rounded-xl bg-[var(--soft)] p-1">{tabButton('dados', 'Dados de acesso')}{tabButton('senha', 'Senha')}</div>
    <MediaForm id={formId} onSubmit={submit} className="grid gap-4">
      {tab === 'dados' ? <fieldset disabled={action.busy} className="grid min-w-0 gap-4">
        <MediaField label="Sua foto" purpose="equipe" value={form.photo} onChange={value => set('photo', value)} removable hint="Aparece no menu do painel e na lista de usuários." />
        <Field label="Nome completo" required autoComplete="name" value={form.name} onChange={event => set('name', event.target.value)} />
        <div className="grid min-w-0 gap-1.5"><span className="text-sm font-semibold">E-mail de acesso</span><p className="break-all rounded-lg border border-[var(--line)] bg-[var(--soft)] px-3 py-2.5 text-sm text-[var(--muted)]">{user.email}</p><span className="text-xs text-[var(--muted)]">Para trocar o e-mail, peça a quem gerencia os usuários.</span></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="CPF" inputMode="numeric" autoComplete="off" value={formatCpf(form.cpf)} onChange={event => set('cpf', formatCpf(event.target.value))} />
          <Field label="Nome de usuário" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={30} value={form.username} onChange={event => set('username', event.target.value.toLowerCase())} />
        </div>
        <p className="text-xs text-[var(--muted)]">Você pode entrar no painel com o e-mail, o CPF ou o nome de usuário.</p>
      </fieldset> : <fieldset disabled={action.busy} className="grid min-w-0 gap-4">
        <Field label="Senha atual" type="password" required autoComplete="current-password" maxLength={64} value={pass.current} onChange={event => setPass(value => ({ ...value, current: event.target.value }))} />
        <Field label="Nova senha" type="password" required autoComplete="new-password" maxLength={64} value={pass.next} onChange={event => setPass(value => ({ ...value, next: event.target.value }))} />
        <Field label="Repita a nova senha" type="password" required autoComplete="new-password" maxLength={64} value={pass.confirm} onChange={event => setPass(value => ({ ...value, confirm: event.target.value }))} />
        <ul className="grid gap-1 text-xs text-[var(--muted)]">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
        {(problem || mismatch) && <p role="alert" className="text-sm font-bold text-gaucho-red">{problem || mismatch}</p>}
        <p className="text-xs text-[var(--muted)]">Ao trocar a senha, os outros aparelhos conectados saem da conta.</p>
      </fieldset>}
      <Feedback {...action} />
    </MediaForm>
  </AdminDialog>;
}
