'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import { useEffect, useId, useMemo, useState } from 'react';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faCheck, faKey, faPen, faPlus, faRotateLeft, faShieldHalved, faTrashCan, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { capabilities, capabilityInfo, createStaffUser, deleteAccessProfile, resetStaffPassword, restoreAccessProfile, resetSiteContent, saveAccessProfile, saveCompany, saveSiteContent, updateStaffUser } from '@/app/_shared/services/local/settings';
import { staffDemoEmails } from '@/app/_shared/services/local/staffSession';
import { accessProfiles, profileOf, removedProfiles, roles } from '@/app/_shared/services/local/workflow';
import { clientPermissions, messagePermissions, staffRoles, type AccessProfile, type Capability, type ClientPermission, type LocalData, type MessagePermission, type StaffUser } from '@/app/_shared/services/local/types';
import { defaultMessagePermissions, messagePermissionInfo } from '@/app/_shared/services/local/messaging';
import { clientPermissionInfo, defaultClientPermissions } from '@/app/_shared/services/local/clients';
import { AdminDialog } from './AdminDialog';
import { SettingsCard } from './SettingsCard';
import { LandingPreview } from './LandingPreview';
import { ImageField } from './ImageField';
import { PasswordChoice, type PasswordState } from './PasswordChoice';
import { MediaField } from '@/app/_shared/components/media/MediaField';
import { MediaForm } from '@/app/_shared/components/media/MediaForm';
import { MediaUsage } from '@/app/_shared/components/media/MediaUsage';
import { formatWhatsapp, mergeCompany, mergeSiteContent, type CompanyProfile, type SiteContent } from '@/app/_shared/services/site/siteContent';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { passwordProblem, temporaryPassword } from '@/app/_shared/services/local/password';
import { formatCpf } from '@/app/_shared/utils/validators';

import { accountAdminSections, adminMenuLabels, adminSectionKeys, adminSections, canAccessAdminSection, canManageAccessProfile, type AdminMenu, type AdminSection, type AdminSectionKey } from '@/app/_shared/services/local/adminSections';

const area = `${inputStyle} min-h-24 resize-y`;


function Area({ label, value, onChange, rows = 3 }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<textarea className={area} rows={rows} value={value} onChange={event => onChange(event.target.value)} /></label>;
}

/* ───────────── Usuários ───────────── */


export function UsersPanel({ data }: { data: LocalData }) {
  const profiles = accessProfiles(data);
  const actor = profileOf(data);
  const assignable = profiles.filter(profile => canManageAccessProfile(actor, profile));
  const users = (data.staffUsers ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const [dialog, setDialog] = useState<{ kind: 'create' } | { kind: 'edit' | 'password'; userId: string } | null>(null);
  const [notice, setNotice] = useState('');
  const selected = dialog && dialog.kind !== 'create' ? users.find(user => user.id === dialog.userId) : undefined;
  const self = Boolean(selected && data.staff?.userId === selected.id);
  const close = () => setDialog(null);
  const open = (target: NonNullable<typeof dialog>) => { setNotice(''); setDialog(target); };

  return <div className="grid gap-4">
    <Feedback message={notice} />
    <section aria-label="Usuários da equipe" className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="min-w-0"><h2 className="font-display text-lg font-black">Usuários da equipe</h2><p className="mt-0.5 text-sm text-[var(--muted)]">{users.length} {users.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}</p></div>
        <button type="button" aria-haspopup="dialog" onClick={() => open({ kind: 'create' })} className={primary + ' min-h-11 gap-2'}><FontAwesomeIcon icon={faUserPlus} aria-hidden="true" />Novo usuário</button>
      </div>
      {users.length ? <>
        <div aria-hidden="true" className={userColumns + ' hidden border-y border-[var(--line)] bg-[var(--soft)] px-6 py-2.5 text-xs font-bold text-[var(--muted)] lg:grid'}><span>Usuário</span><span>Perfil e situação</span><span>Último acesso</span><span>Ações</span></div>
        <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)] lg:border-t-0">{users.map(user => {
          const profile = profiles.find(item => item.id === user.profileId);
          return <UserRow key={user.id} user={user} profile={profile?.label} manageable={!profile || assignable.includes(profile)}
            self={data.staff?.userId === user.id} onEdit={() => open({ kind: 'edit', userId: user.id })} onPassword={() => open({ kind: 'password', userId: user.id })} />;
        })}</ul>
      </> : <p className="border-t border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)] sm:px-6">Nenhum usuário cadastrado. Use “Novo usuário” para liberar o acesso de alguém da equipe.</p>}
    </section>
    {!serverDataMode && <details className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 sm:px-6">
      <summary className="cursor-pointer py-3 text-sm font-bold">Acessos de demonstração</summary>
      <ul className="grid gap-2 pb-4 sm:grid-cols-2">{staffRoles.map(role => <li key={role} className="min-w-0 rounded-lg bg-[var(--soft)] px-3 py-2 text-sm"><b className="block">{profiles.find(item => item.id === role)?.label ?? roles[role].label}</b><span className="break-all text-xs text-[var(--muted)]">{staffDemoEmails[role]}</span></li>)}</ul>
    </details>}
    {dialog?.kind === 'create' && <UserCredentialsDialog profiles={assignable} onClose={close} />}
    {dialog?.kind === 'edit' && selected && <EditUserDialog user={selected} profiles={assignable} groups={data.groups} self={self} onClose={close} onSave={() => { setNotice('Usuário atualizado.'); close(); }} />}
    {dialog?.kind === 'password' && selected && <UserCredentialsDialog profiles={assignable} user={selected} onClose={close} />}
  </div>;
}

const userColumns = 'lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,.8fr)_15.5rem] lg:items-center lg:gap-4';
const userAction = secondary + ' min-h-11 gap-2 !px-2.5';

function UserRow({ user, profile, self, manageable, onEdit, onPassword }: { user: StaffUser; profile?: string; self: boolean; manageable: boolean; onEdit: () => void; onPassword: () => void }) {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return <li className={userColumns + ' grid min-w-0 gap-3 px-4 py-4 sm:px-6'}>
    <div className="flex min-w-0 items-center gap-3">
      <span aria-hidden="true" className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[image:var(--grad)] font-display font-black text-white">{user.photo ? <Image src={user.photo} alt="" fill sizes="80px" className="object-cover object-[50%_22%]" unoptimized /> : initials}</span>
      <div className="min-w-0"><p className="break-words font-bold">{user.name}{self && <span className="ml-2 text-xs text-[var(--muted)]">(você)</span>}</p><p className="break-all text-sm text-[var(--muted)]">{user.email}</p>{user.username && <p className="break-all text-xs text-[var(--muted)]">@{user.username}</p>}</div>
    </div>
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"><span className="min-w-0 break-words text-sm font-semibold">{profile ?? 'Perfil excluído'}</span>
      <span className={'rounded-full px-2.5 py-0.5 text-xs font-bold ' + (user.active ? 'bg-green-50 text-gaucho-green' : 'bg-[var(--soft)] text-[var(--muted)]')}>{user.active ? 'Ativo' : 'Desativado'}</span>
    </div>
    <p className="min-w-0 break-words text-sm text-[var(--muted)]"><span className="lg:sr-only">Último acesso · </span>{user.lastLoginAt ? <time dateTime={user.lastLoginAt}>{localDate(user.lastLoginAt)}</time> : 'Nunca entrou'}</p>
    {manageable && <div className="flex min-w-0 flex-wrap gap-2">
      <button type="button" aria-haspopup="dialog" aria-label={'Editar ' + user.name} onClick={onEdit} className={userAction}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar</button>
      <button type="button" aria-haspopup="dialog" aria-label={'Redefinir senha de ' + user.name} onClick={onPassword} className={userAction}><FontAwesomeIcon icon={faKey} aria-hidden="true" />Redefinir senha</button>
    </div>}
  </li>;
}

function UserProfileField({ profiles, value, onChange }: { profiles: AccessProfile[]; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return <div className="grid min-w-0 gap-1.5"><label htmlFor={id} className="text-sm font-semibold">Perfil de acesso</label><select id={id} required className={inputStyle} value={value} onChange={event => onChange(event.target.value)}>
    {!profiles.some(profile => profile.id === value) && <option value="">Selecione um perfil</option>}
    {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.label}</option>)}
  </select></div>;
}

type StaffDetails = { cpf: string; username: string; photo: string };
function StaffDetailsFields({ cpf, username, photo, onChange }: StaffDetails & { onChange: (field: keyof StaffDetails, value: string) => void }) {
  return <>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="CPF" inputMode="numeric" autoComplete="off" value={formatCpf(cpf)} onChange={event => onChange('cpf', formatCpf(event.target.value))} />
      <Field label="Nome de usuário" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30} value={username} onChange={event => onChange('username', event.target.value.toLowerCase())} />
    </div>
    <MediaField label="Foto do colaborador" purpose="equipe" value={photo} onChange={value => onChange('photo', value)} removable />
  </>;
}

function UserCredentialsDialog({ user, profiles, onClose }: { user?: StaffUser; profiles: AccessProfile[]; onClose: () => void }) {
  const action = useLocalAction();
  const formId = useId();
  const [form, setForm] = useState({ name: '', email: '', cpf: '', username: '', photo: '', profileId: profiles[0]?.id ?? '' });
  const [password, setPassword] = useState<PasswordState>(() => ({ mode: 'GERADA', password: temporaryPassword(), mustChange: true }));
  const [credentials, setCredentials] = useState<{ email: string; username?: string; password: string; mustChange: boolean } | null>(null);
  const problem = passwordProblem(password.password);
  const set = (field: keyof typeof form, value: string) => setForm(current => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (problem || credentials) return;
    const saved = await action.run<string | boolean>(() => user ? resetStaffPassword(user.id, password.password, password.mustChange) : createStaffUser({ ...form, password: password.password, mustChange: password.mustChange }), user ? 'Senha redefinida.' : 'Usuário criado.');
    if (saved) setCredentials({ email: user?.email ?? form.email.trim().toLowerCase(), username: user ? user.username : form.username.trim(), password: password.password, mustChange: password.mustChange });
  };
  const submitLabel = user ? 'Redefinir senha' : 'Criar usuário';
  return <AdminDialog title={user ? 'Redefinir senha' : 'Novo usuário'} subtitle={user?.name} busy={action.busy} onClose={onClose} wide={!user}
    footer={credentials ? <button type="button" className={primary + ' min-h-11'} onClick={onClose}>Concluir</button> : <>
      <button type="button" className={secondary + ' min-h-11'} onClick={onClose} disabled={action.busy}>Cancelar</button>
      <button type="submit" form={formId} className={primary + ' min-h-11'} disabled={action.busy || Boolean(problem)}>{submitLabel}</button>
    </>}>
    {credentials ? <div className="grid gap-4">
      <Feedback message={action.message} />
      <dl className="grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-4 text-sm">
        <div className="min-w-0"><dt className="font-bold">E-mail de acesso</dt><dd className="break-all select-all text-[var(--muted)]">{credentials.email}</dd></div>
        {credentials.username && <div className="min-w-0"><dt className="font-bold">Nome de usuário</dt><dd className="break-all select-all">{credentials.username}</dd></div>}
        <div className="min-w-0"><dt className="font-bold">{credentials.mustChange ? 'Senha temporária' : 'Senha de acesso'}</dt><dd className="break-all select-all">{credentials.password}</dd></div>
      </dl>
      <p className="text-sm text-[var(--muted)]">Entregue os dados à pessoa antes de fechar. {credentials.mustChange ? 'Ela precisará trocar a senha no primeiro acesso.' : 'A senha já está pronta para uso.'}</p>
    </div> : <MediaForm id={formId} onSubmit={submit} className="grid gap-4">
      <fieldset disabled={action.busy} className="grid min-w-0 gap-4">
        {!user && <>
          <p className="text-sm text-[var(--muted)]">O colaborador pode entrar com e-mail, CPF ou nome de usuário.</p>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Nome completo" required autoComplete="off" value={form.name} onChange={event => set('name', event.target.value)} />
            <Field label="E-mail" type="email" required autoComplete="off" value={form.email} onChange={event => set('email', event.target.value)} /></div>
          <StaffDetailsFields {...form} onChange={set} />
          <UserProfileField profiles={profiles} value={form.profileId} onChange={value => set('profileId', value)} />
        </>}
        <fieldset className="min-w-0 space-y-2 border-t border-[var(--line)] pt-3"><legend className="pr-2 text-sm font-bold">Senha de acesso</legend>
          <PasswordChoice state={password} onChange={setPassword} required />
        </fieldset>
      </fieldset>
      <Feedback {...action} />
    </MediaForm>}
  </AdminDialog>;
}

function EditUserDialog({ user, profiles, groups, self, onClose, onSave }: { user: StaffUser; profiles: AccessProfile[]; groups: LocalData['groups']; self: boolean; onClose: () => void; onSave: () => void }) {
  const action = useLocalAction();
  const formId = useId();
  const [form, setForm] = useState({ name: user.name, cpf: user.cpf ?? '', username: user.username ?? '', photo: user.photo ?? '', profileId: user.profileId, active: user.active, groupIds: user.groupIds ?? [] });
  const ownProfile = profiles.find(profile => profile.id === user.profileId);
  const availableProfiles = self ? profiles.filter(profile => profile.grants.includes('configuracoes') &&
    accountAdminSections.every(key => !canAccessAdminSection(ownProfile, key) || canAccessAdminSection(profile, key))) : profiles;
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await action.run(() => updateStaffUser(user.id, form).then(() => true));
    if (saved) onSave();
  };
  return <AdminDialog title="Editar usuário" subtitle={user.email} busy={action.busy} onClose={onClose} wide footer={<>
    <button type="button" className={secondary + ' min-h-11'} onClick={onClose} disabled={action.busy}>Cancelar</button>
    <button type="submit" form={formId} className={primary + ' min-h-11'} disabled={action.busy}>Salvar alterações</button>
  </>}>
    <MediaForm id={formId} onSubmit={submit} className="grid gap-4">
      <fieldset disabled={action.busy} className="grid min-w-0 gap-4">
        <Field label="Nome completo" required value={form.name} onChange={event => setForm(value => ({ ...value, name: event.target.value }))} />
        <StaffDetailsFields {...form} onChange={(field, value) => setForm(current => ({ ...current, [field]: value }))} />
        <UserProfileField profiles={availableProfiles} value={form.profileId} onChange={profileId => setForm(value => ({ ...value, profileId }))} />
        <div className="rounded-lg border border-[var(--line)] px-3 py-2"><label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.active} disabled={self} onChange={event => setForm(value => ({ ...value, active: event.target.checked }))} className="size-4 shrink-0 accent-gaucho-green" />Pode entrar no painel</label>
          {self && <p className="pb-2 text-xs text-[var(--muted)]">Sua conta precisa manter o acesso às configurações.</p>}</div>
        {groups.length > 0 && <div className="grid gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2"><p className="text-sm font-semibold">Turmas sob responsabilidade</p><p className="text-xs text-[var(--muted)]">Limita Regularização, Pendências e Crachás às turmas marcadas. Nenhuma marcada: todas as turmas.</p>
          <div className="grid gap-1 sm:grid-cols-2">{groups.filter(group => !group.details?.archived || form.groupIds.includes(group.id)).map(group => <label key={group.id} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 shrink-0 accent-gaucho-green" checked={form.groupIds.includes(group.id)} onChange={event => setForm(value => ({ ...value, groupIds: event.target.checked ? [...value.groupIds, group.id] : value.groupIds.filter(id => id !== group.id) }))} />{group.title} · {group.city}</label>)}</div></div>}
      </fieldset>
      <Feedback {...action} />
    </MediaForm>
  </AdminDialog>;
}


/* ───────────── Perfis de acesso ───────────── */

export function ProfilesPanel({ data }: { data: LocalData }) {
  const profiles = accessProfiles(data);
  const actor = profileOf(data);
  const action = useLocalAction();
  const [selected, setSelected] = useState<string | null>(null);
  const [removing, setRemoving] = useState<AccessProfile | null>(null);
  const [notice, setNotice] = useState('');
  const current = profiles.find(item => item.id === selected);
  const removed = removedProfiles(data);
  const usersOf = (id: string) => (data.staffUsers ?? []).filter(user => user.profileId === id).length;
  const open = (id: string) => { setNotice(''); setSelected(id); };
  const ask = (profile: AccessProfile) => { setNotice(''); setRemoving(profile); };
  const restore = async (id: string, label: string) => { setNotice(''); if (await action.run(() => restoreAccessProfile(id))) setNotice(`Perfil ${label} restaurado com as permissões originais.`); };

  return <div className="grid min-w-0 gap-4">
    <Feedback message={notice} />
    {!removing && <Feedback error={action.error} />}
    <section aria-label="Perfis da equipe" className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="min-w-0"><h2 className="font-display text-lg font-black">Perfis da equipe</h2><p className="mt-0.5 text-sm text-[var(--muted)]">{profiles.length} {profiles.length === 1 ? 'perfil cadastrado' : 'perfis cadastrados'}</p></div>
        <button type="button" aria-haspopup="dialog" className={primary + ' min-h-11 gap-2'} onClick={() => open('novo')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" />Novo perfil</button>
      </div>
      <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">{profiles.map(profile => {
        const people = usersOf(profile.id), pages = adminSectionKeys(profile).length;
        return <li key={profile.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--accent)]"><FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" /></span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><b className="min-w-0 break-words">{profile.label}</b>{profile.builtIn && <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--muted)]">Padrão</span>}</div>
              {profile.description && <p className="mt-0.5 break-words text-sm text-[var(--muted)]">{profile.description}</p>}
              <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{pages} {pages === 1 ? 'página liberada' : 'páginas liberadas'} · {people} {people === 1 ? 'usuário' : 'usuários'}</p>
            </div>
          </div>
          {canManageAccessProfile(actor, profile) && <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" aria-haspopup="dialog" aria-label={'Editar perfil ' + profile.label} className={userAction} onClick={() => open(profile.id)}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar</button>
            {profile.id !== 'admin' && <button type="button" aria-haspopup="dialog" aria-label={'Excluir perfil ' + profile.label} className={userAction + ' text-red-800 hover:!border-gaucho-red'} disabled={action.busy} onClick={() => ask(profile)}><FontAwesomeIcon icon={faTrashCan} aria-hidden="true" /><span className="max-sm:sr-only">Excluir</span></button>}
          </div>}
        </li>;
      })}</ul>
    </section>
    {removed.length > 0 && <SettingsCard title="Perfis padrão excluídos" subtitle="Restaure um perfil para ele voltar com as permissões originais.">
      <ul className="flex flex-wrap gap-2">{removed.map(item => <li key={item.id}><button type="button" className={userAction} disabled={action.busy} onClick={() => void restore(item.id, item.label)}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Restaurar {item.label}</button></li>)}</ul>
    </SettingsCard>}
    {removing && <RemoveProfileDialog profile={removing} users={usersOf(removing.id)} self={actor?.id === removing.id} onClose={() => setRemoving(null)} onRemoved={() => { setNotice(`Perfil ${removing.label} excluído.`); setRemoving(null); }} />}
    {selected && (selected === 'novo' || current) && <ProfileDialog key={selected} profile={current} actor={actor} users={current ? usersOf(current.id) : 0}
      onClose={() => setSelected(null)} onSaved={message => { setNotice(message); setSelected(null); }} />}
  </div>;
}

const selectablePages = adminSections.filter(section => section.key !== '');
const pageGroups = [
  { label: 'Menu principal', pages: selectablePages.filter(section => !('menu' in section)) },
  ...(Object.keys(adminMenuLabels) as AdminMenu[]).map(menu => ({ label: adminMenuLabels[menu], pages: selectablePages.filter(section => 'menu' in section && section.menu === menu) }))
];

function ProfileDialog({ profile, actor, users, onClose, onSaved }: { profile?: AccessProfile; actor?: AccessProfile; users: number; onClose: () => void; onSaved: (message: string) => void }) {
  const action = useLocalAction();
  const formId = useId();
  const [label, setLabel] = useState(profile?.label ?? '');
  const [description, setDescription] = useState(profile?.description ?? '');
  const [access, setAccess] = useState(() => ({ grants: profile?.grants ?? [], sections: adminSectionKeys(profile) }));
  const [removing, setRemoving] = useState(false);
  const [clientOps, setClientOps] = useState<ClientPermission[]>(() => profile?.clientPermissions ?? defaultClientPermissions(profile?.grants ?? []));
  const [messageOps, setMessageOps] = useState<MessagePermission[]>(() => profile?.messagePermissions ?? defaultMessagePermissions(profile?.grants ?? []));
  const messaging = access.grants.some(grant => grant === 'automacoes' || grant === 'configuracoes');
  const limited = actor?.sections !== undefined && actor.id !== 'admin';
  const selectableGrants = limited ? capabilities.filter(grant => actor.grants.includes(grant)) : capabilities;
  const admin = profile?.id === 'admin';
  const self = Boolean(profile && actor?.id === profile.id);
  const pageLocked = (key: AdminSectionKey) => accountAdminSections.some(section => section === key) &&
    (admin || (self && canAccessAdminSection(actor, key)));
  const grantLocked = (grant: Capability) => (grant === 'configuracoes' && (admin || self)) || (grant === 'clientes' && admin);
  const groups = pageGroups.map(group => ({ ...group, pages: group.pages.filter(page => !limited || canAccessAdminSection(actor, page.key)) })).filter(group => group.pages.length);

  const togglePages = (pages: readonly AdminSection[]) => setAccess(current => {
    const editable = pages.filter(page => !pageLocked(page.key));
    const keys = editable.map(page => page.key);
    if (keys.every(key => current.sections.includes(key))) return { ...current, sections: current.sections.filter(key => !keys.includes(key)) };
    const grants = new Set(current.grants);
    for (const page of editable) {
      const required: readonly Capability[] = page.grants;
      if (!required.some(grant => grants.has(grant))) {
        const preferred = (page.key === 'configuracoes/termo' ? ['termos', ...required] as Capability[] : required).find(grant => selectableGrants.includes(grant));
        if (preferred) grants.add(preferred);
      }
    }
    return { grants: [...grants], sections: [...new Set([...current.sections, ...keys])] };
  });

  const toggleGrant = (grant: Capability) => setAccess(current => {
    const grants = current.grants.includes(grant) ? current.grants.filter(item => item !== grant) : [...current.grants, grant];
    const sections = current.sections.filter(key => {
      const page = selectablePages.find(item => item.key === key);
      return page?.grants.some(item => grants.includes(item));
    });
    return { grants, sections };
  });

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = await action.run(() => saveAccessProfile({ id: profile?.id, label, description, ...access, ...(access.grants.some(grant => grant === 'clientes' || grant === 'alunos') ? { clientPermissions: admin ? [...clientPermissions] : clientOps } : {}), ...(messaging ? { messagePermissions: admin ? [...messagePermissions] : messageOps } : {}) }));
    if (id) onSaved(profile ? 'Perfil atualizado.' : 'Perfil criado.');
  };
  const remove = async () => {
    if (profile && await action.run(() => deleteAccessProfile(profile.id))) onSaved('Perfil excluído.');
  };
  const canRemove = Boolean(profile && profile.id !== 'admin' && !self);
  return <AdminDialog title={removing ? 'Excluir perfil' : profile ? 'Editar perfil' : 'Novo perfil'} subtitle={profile?.label} busy={action.busy} onClose={onClose} wide={!removing}
    footer={removing ? <>
      <button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={() => setRemoving(false)}>Voltar</button>
      <button type="button" className={dangerButton} disabled={action.busy || users > 0} onClick={() => void remove()}>Excluir perfil</button>
    </> : <>
      {canRemove && <button type="button" disabled={action.busy} onClick={() => setRemoving(true)} className="mr-auto inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold text-red-800 hover:bg-red-50"><FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />Excluir</button>}
      <button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={onClose}>Cancelar</button>
      <button type="submit" form={formId} className={primary + ' min-h-11'} disabled={action.busy || !access.sections.length || !access.grants.length}>{profile ? 'Salvar perfil' : 'Criar perfil'}</button>
    </>}>
    {removing ? <RemoveProfileText profile={profile!} users={users} /> : <form id={formId} onSubmit={submit}>
      <fieldset disabled={action.busy} className="grid min-w-0 gap-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nome do perfil" required minLength={3} value={label} onChange={event => setLabel(event.target.value)} />
          <Field label="Descrição" value={description} onChange={event => setDescription(event.target.value)} />
        </div>
        <section aria-label="Menus e submenus" className="grid gap-3">
          <div><h3 className="font-display text-lg font-black">Menus e submenus</h3><p className="text-sm text-[var(--muted)]">Marque um menu inteiro ou escolha as páginas uma a uma. A Visão geral está sempre disponível.</p></div>
          <div className="grid items-start gap-3 sm:grid-cols-2">{groups.map(group => {
            const editable = group.pages.filter(page => !pageLocked(page.key));
            const checked = group.pages.filter(page => access.sections.includes(page.key)).length;
            return <fieldset key={group.label} aria-label={group.label} className="min-w-0 overflow-hidden rounded-xl border border-[var(--line)]">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 bg-[var(--soft)] px-3 py-2 text-sm font-bold">
                <input type="checkbox" className="size-4 shrink-0 accent-gaucho-green" aria-label={'Selecionar todas as páginas de ' + group.label}
                  checked={checked === group.pages.length} disabled={!editable.length} ref={input => { if (input) input.indeterminate = checked > 0 && checked < group.pages.length; }} onChange={() => togglePages(group.pages)} />
                <span className="min-w-0 flex-1 break-words">{group.label}</span><span className="shrink-0 text-xs tabular-nums text-[var(--muted)]">{checked}/{group.pages.length}</span>
              </label>
              <div className="divide-y divide-[var(--line)]">{group.pages.map(page => <label key={page.key} className="flex min-h-11 items-center gap-2.5 px-3 py-2 text-sm has-[:enabled]:cursor-pointer hover:bg-[var(--soft)]">
                <input type="checkbox" checked={access.sections.includes(page.key)} disabled={pageLocked(page.key)} onChange={() => togglePages([page])} className="size-4 shrink-0 accent-gaucho-green" />
                <span className="min-w-0 break-words">{page.title}{pageLocked(page.key) && <span className="mt-0.5 block text-xs text-[var(--muted)]">Acesso obrigatório</span>}</span>
              </label>)}</div>
            </fieldset>;
          })}</div>
        </section>
        <details className="rounded-xl border border-[var(--line)] px-3">
          <summary className="cursor-pointer py-3 text-sm font-bold">Permissões de operação</summary>
          <p className="pb-2 text-sm text-[var(--muted)]">As páginas liberadas sugerem permissões. Em Check-in, “Presenças” libera a chamada e “Portaria” libera a validação de ingressos.</p>
          <div className="grid gap-x-3 pb-3 sm:grid-cols-2">{selectableGrants.map(grant => <label key={grant} className="flex min-h-11 items-center gap-2 px-1 py-2 text-sm">
            <input type="checkbox" checked={access.grants.includes(grant)} disabled={grantLocked(grant)} onChange={() => toggleGrant(grant)} className="size-4 shrink-0 accent-gaucho-green" />{capabilityInfo[grant].label}
          </label>)}</div>
        </details>
        {access.grants.some(grant => grant === 'clientes' || grant === 'alunos') && <details className="rounded-xl border border-[var(--line)] px-3">
          <summary className="cursor-pointer py-3 text-sm font-bold">Operações de clientes</summary>
          <p className="pb-2 text-sm text-[var(--muted)]">Conferidas no servidor em cada operação do cadastro central.{admin ? ' A Administração tem todas.' : ''}</p>
          <div className="grid gap-x-3 pb-3 sm:grid-cols-2">{clientPermissions.map(item => <label key={item} className="flex min-h-11 items-start gap-2 px-1 py-2 text-sm">
            <input type="checkbox" checked={admin || clientOps.includes(item)} disabled={admin} onChange={() => setClientOps(current => current.includes(item) ? current.filter(entry => entry !== item) : [...current, item])} className="mt-0.5 size-4 shrink-0 accent-gaucho-green" /><span>{clientPermissionInfo[item].label}<span className="block text-xs text-[var(--muted)]">{clientPermissionInfo[item].text}</span></span>
          </label>)}</div>
        </details>}
        {messaging && <details className="rounded-xl border border-[var(--line)] px-3">
          <summary className="cursor-pointer py-3 text-sm font-bold">Operações de mensagens</summary>
          <p className="pb-2 text-sm text-[var(--muted)]">Atendimento, disparos, automações e integrações, conferidas no servidor. Professores só alcançam os alunos das suas turmas.{admin ? ' A Administração tem todas.' : ''}</p>
          <div className="grid gap-x-3 pb-3 sm:grid-cols-2">{messagePermissions.map(item => <label key={item} className="flex min-h-11 items-start gap-2 px-1 py-2 text-sm">
            <input type="checkbox" checked={admin || messageOps.includes(item)} disabled={admin} onChange={() => setMessageOps(current => current.includes(item) ? current.filter(entry => entry !== item) : [...current, item])} className="mt-0.5 size-4 shrink-0 accent-gaucho-green" /><span>{messagePermissionInfo[item].label}<span className="block text-xs text-[var(--muted)]">{messagePermissionInfo[item].text}</span></span>
          </label>)}</div>
        </details>}
        {profile && users > 0 && <p className="text-sm text-[var(--muted)]">As alterações valem para {users} {users === 1 ? 'usuário' : 'usuários'} com este perfil.</p>}
      </fieldset>
    </form>}
    <div className={action.error ? 'mt-4' : ''}><Feedback {...action} /></div>
  </AdminDialog>;
}


const dangerButton = 'min-h-11 rounded-lg bg-gaucho-red px-4 py-2.5 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-45';

function RemoveProfileText({ profile, users }: { profile: AccessProfile; users: number }) {
  return <div className="grid gap-3 text-sm">
    {users > 0 ? <p role="alert" className="rounded-lg bg-red-50 p-3 font-semibold text-red-800">{users} {users === 1 ? 'usuário usa' : 'usuários usam'} este perfil. Troque o perfil {users === 1 ? 'dele' : 'deles'} em Usuários antes de excluir.</p>
      : <p>O perfil <b>{profile.label}</b> sai da lista e não pode mais ser escolhido para novos usuários.</p>}
    {profile.builtIn && <p className="text-[var(--muted)]">É um perfil padrão: se precisar, ele pode ser restaurado depois com as permissões originais.</p>}
  </div>;
}

function RemoveProfileDialog({ profile, users, self, onClose, onRemoved }: { profile: AccessProfile; users: number; self: boolean; onClose: () => void; onRemoved: () => void }) {
  const action = useLocalAction();
  const remove = async () => { if (await action.run(() => deleteAccessProfile(profile.id))) onRemoved(); };
  return <AdminDialog title="Excluir perfil" subtitle={profile.label} busy={action.busy} onClose={onClose} footer={<>
    <button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={onClose}>Cancelar</button>
    <button type="button" className={dangerButton} disabled={action.busy || users > 0 || self} onClick={() => void remove()}>Excluir perfil</button>
  </>}>
    {self ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">Você está usando este perfil e não pode excluí-lo.</p> : <RemoveProfileText profile={profile} users={users} />}
    <div className={action.error ? 'mt-4' : ''}><Feedback {...action} /></div>
  </AdminDialog>;
}

/* ───────────── Perfil da empresa ───────────── */

const phoneMask = (value: string) => {
  const digits = value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
  if (digits.length < 3) return digits && `(${digits}`;
  const rest = digits.slice(2), cut = digits.length === 11 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${rest.length > cut ? `${rest.slice(0, cut)}-${rest.slice(cut)}` : rest}`;
};
const cnpjMask = (value: string) => value.replace(/\D/g, '').slice(0, 14).replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2}\.\d{3})(\d)/, '$1.$2').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
const companyForm = (data: LocalData): CompanyProfile => { const company = mergeCompany(data.company); return { ...company, whatsapp: phoneMask(company.whatsapp), cnpj: cnpjMask(company.cnpj) }; };

export function CompanyPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [saved, setSaved] = useState<CompanyProfile>(() => companyForm(data));
  const [form, setForm] = useState<CompanyProfile>(saved);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const digits = form.whatsapp.replace(/\D/g, '');
  const update = (patch: Partial<CompanyProfile>) => setForm(value => ({ ...value, ...patch }));
  const set = (key: keyof CompanyProfile) => (event: React.ChangeEvent<HTMLInputElement>) => update({ [key]: event.target.value });
  const group = (title: string, text: string, children: React.ReactNode) => <SettingsCard title={title} subtitle={text} bodyClassName="grid items-start gap-4 sm:grid-cols-2">{children}</SettingsCard>;
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (await action.run(() => saveCompany(form).then(() => true), 'Dados da empresa salvos. O site já usa os novos contatos.')) setSaved(form);
  };
  return <MediaForm className="grid gap-4" onSubmit={submit}>
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="grid min-w-0 gap-4">
        {group('Identidade', 'Nome que aparece no site e nos documentos.', <>
          <div className="sm:col-span-2"><Field label="Nome do grupo" required value={form.name} onChange={set('name')} /></div>
          <Field label="Razão social" value={form.legalName} onChange={set('legalName')} />
          <Field label="CNPJ" inputMode="numeric" value={form.cnpj} onChange={event => update({ cnpj: cnpjMask(event.target.value) })} placeholder="00.000.000/0000-00" />
          <div className="sm:col-span-2"><ImageField label="Logo" value={form.logo} hint="Aparece no rodapé, no selo da abertura e no WhatsApp do site." onChange={logo => update({ logo })} /></div>
        </>)}
        {group('Endereço', 'Sede ou local principal das aulas.', <>
          <div className="sm:col-span-2"><Field label="Endereço" value={form.address} onChange={set('address')} placeholder="Rua, número e bairro" /></div>
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_6rem]"><Field label="Cidade" value={form.city} onChange={set('city')} />
            <Field label="UF" maxLength={2} value={form.state} onChange={event => update({ state: event.target.value.toUpperCase() })} /></div>
        </>)}
      </div>
      <div className="grid min-w-0 gap-4">
        {group('Atendimento', 'Contatos mostrados no rodapé e nos botões de WhatsApp.', <>
          <div><Field label="WhatsApp" inputMode="tel" required value={form.whatsapp} onChange={event => update({ whatsapp: phoneMask(event.target.value) })} placeholder="(48) 99221-0952" />
            <p className="mt-1.5 text-xs text-[var(--muted)]">{digits.length >= 10 ? <>No site: <b>{formatWhatsapp(`55${digits}`)}</b></> : 'Informe o número com DDD.'}</p></div>
          <Field label="E-mail" type="email" value={form.email} onChange={set('email')} />
          <div className="sm:col-span-2"><Field label="Horário de atendimento" value={form.hours} onChange={set('hours')} placeholder="Seg. a sex., 13h30–22h" /></div>
        </>)}
        {group('Redes sociais e Pix', 'Links da seção “siga o fandango” e chave para recebimentos.', <>
          <Field label="Instagram (link)" type="url" value={form.instagramUrl} onChange={set('instagramUrl')} placeholder="https://instagram.com/..." />
          <Field label="Instagram (@)" value={form.instagramHandle} onChange={set('instagramHandle')} />
          <Field label="YouTube (link)" type="url" value={form.youtubeUrl} onChange={set('youtubeUrl')} placeholder="https://youtube.com/@..." />
          <Field label="YouTube (nome do canal)" value={form.youtubeHandle} onChange={set('youtubeHandle')} />
          <div className="sm:col-span-2"><Field label="Chave Pix" value={form.pixKey} onChange={set('pixKey')} placeholder="CNPJ, e-mail, telefone ou chave aleatória" /></div>
        </>)}
      </div>
    </div>
    <div className={`z-10 flex flex-wrap items-center gap-3 rounded-2xl border bg-[var(--surface)] px-4 py-3 sm:px-5 ${dirty ? 'sticky bottom-24 border-gaucho-gold/60 shadow-[var(--shadow)] sm:bottom-4' : 'border-[var(--line)]'}`}>
      <p className="min-w-0 flex-1 basis-48 text-sm font-semibold">{dirty ? <span className="text-amber-900">Você tem alterações não salvas.</span> : <span className="text-[var(--muted)]">Todos os dados estão salvos.</span>}</p>
      {dirty && <button type="button" className={secondary + ' min-h-11'} disabled={action.busy} onClick={() => setForm(saved)}>Descartar</button>}
      <button className={primary + ' min-h-11 gap-2'} disabled={action.busy || !dirty}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Salvar dados da empresa</button>
      {(action.error || action.message) && <div className="min-w-0 basis-full"><Feedback {...action} /></div>}
    </div>
  </MediaForm>;
}

/* ───────────── Configuração do site ───────────── */

const sectionsInfo: Array<{ key: keyof SiteContent; label: string; anchor: string }> = [
  { key: 'hero', label: 'Abertura', anchor: '#inicio' }, { key: 'experiences', label: 'O que viver', anchor: '#viver' }, { key: 'journey', label: 'Jornada do curso', anchor: '#turmas' },
  { key: 'founders', label: 'Professores', anchor: '#historia' }, { key: 'graduations', label: 'Formaturas', anchor: '#formaturas' }, { key: 'contact', label: 'WhatsApp', anchor: '#contato' },
  { key: 'social', label: 'Redes sociais', anchor: '#redes' }, { key: 'footer', label: 'Rodapé', anchor: '#rodape' }
];

export function SiteContentPanel({ data }: { data: LocalData }) {
  const [tab, setTab] = useState<keyof SiteContent>('hero');
  const [dirty, setDirty] = useState(false);
  const info = sectionsInfo.find(item => item.key === tab)!;
  const saved = Boolean(data.siteContent?.[tab]);
  const choose = (key: keyof SiteContent) => { if (key === tab || (dirty && !window.confirm('Há alterações não salvas nesta seção. Trocar de seção e descartar?'))) return; setDirty(false); setTab(key); };
  return <div className="grid min-w-0 gap-4"><MediaUsage />
    <nav aria-label="Seções do site, na ordem da página" className="no-scrollbar -mx-1 overflow-x-auto px-1"><ol className="flex w-max gap-2">{sectionsInfo.map((item, index) => <li key={item.key}><button type="button" onClick={() => choose(item.key)} aria-current={tab === item.key ? 'true' : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${tab === item.key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] bg-[var(--surface)] hover:border-gaucho-green'}`}>
      <span className={`text-xs tabular-nums ${tab === item.key ? 'text-white/70' : 'text-[var(--muted)]'}`}>{index + 1}</span>{item.label}{data.siteContent?.[item.key] && <span className={`size-2 rounded-full ${tab === item.key ? 'bg-white' : 'bg-gaucho-gold'}`} role="img" aria-label="personalizada" />}</button></li>)}</ol></nav>
    <SectionEditor key={tab} section={tab} label={info.label} anchor={info.anchor} content={mergeSiteContent(data.siteContent)} company={mergeCompany(data.company)} edited={saved} onDirty={setDirty} />
  </div>;
}

function SectionEditor({ section, label, anchor, content, company, edited, onDirty }: { section: keyof SiteContent; label: string; anchor: string; content: SiteContent; company: CompanyProfile; edited: boolean; onDirty: (dirty: boolean) => void }) {
  const action = useLocalAction();
  const initial = content[section];
  const [draft, setDraft] = useState(initial as Record<string, unknown>);
  const [savedDraft, setSavedDraft] = useState(JSON.stringify(initial));
  const dirty = JSON.stringify(draft) !== savedDraft;
  const preview = useMemo(() => ({ ...content, [section]: draft }) as SiteContent, [content, section, draft]);
  useEffect(() => { onDirty(dirty); }, [dirty, onDirty]);
  const get = (key: string) => String(draft[key] ?? '');
  const set = (key: string) => (value: string) => setDraft(current => ({ ...current, [key]: value }));
  const text = (key: string, title: string) => <Field label={title} value={get(key)} onChange={event => set(key)(event.target.value)} />;
  const long = (key: string, title: string, rows = 3) => <Area label={title} value={get(key)} onChange={set(key)} rows={rows} />;
  const list = <T,>(key: string) => draft[key] as T[];
  const setItem = (key: string, index: number, patch: object) => setDraft(current => ({ ...current, [key]: (current[key] as object[]).map((item, at) => at === index ? (typeof item === 'string' ? (patch as { value: string }).value : { ...item, ...patch }) : item) }));
  const fields: Record<keyof SiteContent, () => React.ReactNode> = {
    hero: () => <>{text('eyebrow', 'Frase acima do título')}{text('title', 'Título grande')}{text('script', 'Frase manuscrita')}{long('text', 'Texto de apresentação')}{long('highlight', 'Frase em destaque')}<ImageField label="Imagem de capa do vídeo" value={get('poster')} onChange={set('poster')} hint="Aparece enquanto o vídeo carrega." /><MediaField label="Vídeo de abertura" kind="video" purpose="site" value={get('video')} onChange={set('video')} hint="Vídeo curto para a abertura da página." /></>,
    experiences: () => <>{text('script', 'Frase manuscrita')}{text('title', 'Título')}{long('dance', 'Texto da aba “Dançar”')}{long('learn', 'Texto da aba “Aprender”')}{long('wear', 'Texto da aba “Vestir”')}</>,
    journey: () => <>{text('script', 'Frase manuscrita')}{long('title', 'Título (Enter quebra a linha)', 2)}
      <fieldset className="grid gap-3"><legend className="mb-1 text-sm font-semibold">As quatro etapas</legend>{list<{ title: string; text: string }>('steps').map((step, index) => <div key={index} className="grid gap-2 rounded-xl bg-[var(--soft)] p-3 sm:grid-cols-[12rem_minmax(0,1fr)]"><Field label={`Etapa ${index + 1}`} value={step.title} onChange={event => setItem('steps', index, { title: event.target.value })} /><Field label="Descrição" value={step.text} onChange={event => setItem('steps', index, { text: event.target.value })} /></div>)}</fieldset>
      {text('note', 'Chamada para as aulas online')}</>,
    founders: () => <>{text('eyebrow', 'Frase acima do título')}<div className="grid gap-3 sm:grid-cols-2">{text('title', 'Título')}{text('highlight', 'Palavra em destaque')}</div>{long('text', 'Texto sobre os professores', 4)}<ImageField label="Foto" value={get('photo')} onChange={set('photo')} />{text('photoAlt', 'Descrição da foto (para leitores de tela)')}{text('signature', 'Assinatura sobre a foto')}
      <fieldset className="grid gap-3"><legend className="mb-1 text-sm font-semibold">Números</legend><div className="grid gap-2 sm:grid-cols-2">{list<{ value: number; suffix: string; label: string }>('stats').map((stat, index) => <div key={index} className="grid grid-cols-[5rem_3.5rem_minmax(0,1fr)] gap-2 rounded-xl bg-[var(--soft)] p-3"><Field label="Número" inputMode="numeric" value={String(stat.value)} onChange={event => setItem('stats', index, { value: Number(event.target.value.replace(/\D/g, '')) || 0 })} /><Field label="Sufixo" value={stat.suffix} onChange={event => setItem('stats', index, { suffix: event.target.value })} /><Field label="Legenda" value={stat.label} onChange={event => setItem('stats', index, { label: event.target.value })} /></div>)}</div></fieldset></>,
    graduations: () => <>{text('script', 'Frase manuscrita')}{long('title', 'Título (Enter quebra a linha)', 2)}<p className="text-xs text-[var(--muted)]">As fotos das formaturas vêm dos álbuns publicados.</p></>,
    contact: () => <>{text('script', 'Frase manuscrita')}{text('title', 'Título')}{long('text', 'Texto')}
      <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Conversa de exemplo</legend>{list<string>('chat').map((message, index) => <Area key={index} label={index % 2 ? 'Mensagem do visitante' : 'Resposta do grupo'} value={message} rows={2} onChange={value => setItem('chat', index, { value })} />)}</fieldset></>,
    social: () => <>{text('script', 'Frase manuscrita')}{text('instagramText', 'Texto do Instagram')}{text('youtubeText', 'Texto do YouTube')}<p className="text-xs text-[var(--muted)]">Os links e os nomes dos perfis ficam em Configurações › Perfil da empresa.</p></>,
    footer: () => <>{long('about', 'Frase do rodapé')}<p className="text-xs text-[var(--muted)]">Telefone, e-mail e horário vêm do Perfil da empresa.</p></>
  };
  const formId = useId();
  return <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
  <SettingsCard title={label} subtitle={dirty ? 'Alterações não salvas: confira na prévia e salve.' : edited ? 'Esta seção está com texto personalizado.' : 'Esta seção está com o texto original do site.'}
    actions={<a href={appHref(`/${anchor}`, 'site')} target="_blank" rel="noopener noreferrer" className={secondary + ' min-h-11 gap-2'}><FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-xs" aria-hidden="true" /><span className="sr-only">Abrir </span>No site</a>}
    footer={<>
      <button form={formId} className={primary + ' min-h-11 gap-2'} disabled={action.busy || !dirty}><FontAwesomeIcon icon={faCheck} aria-hidden="true" />Salvar seção</button>
      {edited && <button type="button" disabled={action.busy} onClick={() => void action.run(() => resetSiteContent(section), 'Texto original restaurado.').then(restored => { if (restored) { const original = mergeSiteContent()[section] as Record<string, unknown>; setDraft(original); setSavedDraft(JSON.stringify(original)); } })} className={secondary + ' min-h-11 gap-2'}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Voltar ao original</button>}
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback {...action} /></div>
    </>}>
    <MediaForm id={formId} className="grid gap-3" onSubmit={event => { event.preventDefault(); void action.run(() => saveSiteContent(section, draft as never).then(() => true), 'Seção salva. O site já mostra o novo conteúdo.').then(ok => { if (ok) setSavedDraft(JSON.stringify(draft)); }); }}>
      {fields[section]()}
    </MediaForm>
  </SettingsCard>
  <div className="min-w-0 xl:sticky xl:top-6"><LandingPreview content={preview} company={company} anchor={anchor} dirty={dirty} /></div>
  </div>;
}
