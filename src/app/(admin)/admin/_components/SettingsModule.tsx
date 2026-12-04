'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faCheck, faImage, faKey, faPen, faPlus, faRotateLeft, faShieldHalved, faTrashCan, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { capabilities, capabilityInfo, createStaffUser, deleteAccessProfile, resetStaffPassword, resetSiteContent, saveAccessProfile, saveCompany, saveSiteContent, updateStaffUser } from '@/app/_shared/services/local/settings';
import { staffDemoEmails } from '@/app/_shared/services/local/staffSession';
import { accessProfiles, roles } from '@/app/_shared/services/local/workflow';
import { staffRoles, type AccessProfile, type Capability, type LocalData, type StaffUser } from '@/app/_shared/services/local/types';
import { formatWhatsapp, isDataImage, mergeCompany, mergeSiteContent, type CompanyProfile, type SiteContent } from '@/app/_shared/services/site/siteContent';

const card = 'rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6';
const area = `${inputStyle} min-h-24 resize-y`;
const randomPassword = () => { const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; return Array.from(crypto.getRandomValues(new Uint32Array(10)), value => chars[value % chars.length]).join(''); };

// Fotos ficam no navegador (modo local): reduzimos antes de salvar para não estourar o armazenamento.
async function imageToDataUrl(file: File, max: number) {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => { const element = new window.Image(); element.onload = () => resolve(element); element.onerror = () => reject(new Error('Não foi possível abrir a imagem.')); element.src = url; });
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.82);
    if (result.length > 1_600_000) throw new Error('A imagem ficou grande demais. Use uma foto menor.');
    return result;
  } finally { URL.revokeObjectURL(url); }
}

function ImageField({ label, value, onChange, max = 1600, hint }: { label: string; value: string; onChange: (value: string) => void; max?: number; hint?: string }) {
  const [error, setError] = useState('');
  return <div className="grid gap-1.5 text-sm font-semibold">{label}
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3">
      <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--surface)] ring-1 ring-[var(--line)]">{value ? <Image src={value} alt="" fill sizes="96px" unoptimized={isDataImage(value)} className="object-cover" /> : <FontAwesomeIcon icon={faImage} className="text-2xl text-[var(--muted)]" />}</span>
      <div className="grid gap-2">
        <label className={`${secondary} cursor-pointer`}><FontAwesomeIcon icon={faImage} className="mr-2" />Trocar imagem<input type="file" accept="image/*" className="sr-only" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setError(''); imageToDataUrl(file, max).then(onChange).catch((caught: Error) => setError(caught.message)); }} /></label>
        {hint && <span className="text-xs font-normal text-[var(--muted)]">{hint}</span>}
        {error && <span role="alert" className="text-xs font-bold text-gaucho-red">{error}</span>}
      </div>
    </div>
  </div>;
}

function Area({ label, value, onChange, rows = 3 }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<textarea className={area} rows={rows} value={value} onChange={event => onChange(event.target.value)} /></label>;
}

/* ───────────── Usuários ───────────── */

export function UsersPanel({ data }: { data: LocalData }) {
  const profiles = accessProfiles(data);
  const users = (data.staffUsers ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return <div className="grid items-start gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
    <NewUser profiles={profiles} />
    <div className="grid gap-4">
      <section className={card}>
        <h2 className="mb-3 font-display text-lg font-black">Usuários da equipe <span className="text-[var(--muted)]">({users.length})</span></h2>
        {users.length ? <ul className="divide-y divide-[var(--line)]">{users.map(user => <UserRow key={user.id} user={user} profiles={profiles} self={data.staff?.userId === user.id} />)}</ul>
          : <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">Nenhum usuário criado ainda. Cadastre cada pessoa da equipe com o próprio e-mail e senha.</p>}
      </section>
      <section className={card}>
        <h2 className="font-display text-lg font-black">Acessos de demonstração</h2>
        <p className="mb-3 text-sm text-[var(--muted)]">Logins fixos da demonstração, um por perfil padrão. Use os usuários acima para a equipe real.</p>
        <ul className="grid gap-2 sm:grid-cols-2">{staffRoles.map(role => <li key={role} className="rounded-lg bg-[var(--soft)] px-3 py-2 text-sm"><b className="block">{profiles.find(item => item.id === role)?.label ?? roles[role].label}</b><span className="font-mono text-xs text-[var(--muted)]">{staffDemoEmails[role]}</span></li>)}</ul>
      </section>
    </div>
  </div>;
}

function NewUser({ profiles }: { profiles: AccessProfile[] }) {
  const action = useLocalAction();
  const [form, setForm] = useState({ name: '', email: '', profileId: profiles[0]?.id ?? 'admin', password: '' });
  const [shown, setShown] = useState('');
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const id = await action.run(() => createStaffUser(form), `${form.name.trim()} já pode entrar no painel.`);
    if (id) { setShown(`${form.email.trim().toLowerCase()} · senha ${form.password}`); setForm(value => ({ ...value, name: '', email: '', password: '' })); }
  };
  return <section className={card}>
    <h2 className="font-display text-lg font-black">Novo usuário</h2>
    <p className="mb-4 text-sm text-[var(--muted)]">A pessoa entra em /admin com este e-mail e a senha inicial.</p>
    <form onSubmit={event => void submit(event)} className="grid gap-3">
      <Field label="Nome completo" required autoComplete="off" value={form.name} onChange={event => setForm(value => ({ ...value, name: event.target.value }))} />
      <Field label="E-mail" type="email" required autoComplete="off" value={form.email} onChange={event => setForm(value => ({ ...value, email: event.target.value }))} />
      <label className="grid gap-1.5 text-sm font-semibold">Perfil de acesso<select className={inputStyle} value={form.profileId} onChange={event => setForm(value => ({ ...value, profileId: event.target.value }))}>{profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.label}</option>)}</select></label>
      <div className="flex items-end gap-2"><div className="flex-1"><Field label="Senha inicial" required minLength={8} autoComplete="new-password" value={form.password} onChange={event => setForm(value => ({ ...value, password: event.target.value }))} /></div><button type="button" onClick={() => setForm(value => ({ ...value, password: randomPassword() }))} className={secondary}>Gerar</button></div>
      <button className={primary} disabled={action.busy}><FontAwesomeIcon icon={faUserPlus} className="mr-2" />Criar usuário</button>
      <Feedback {...action} />
      {shown && !action.error && <p className="rounded-lg bg-[var(--soft)] p-3 font-mono text-xs">{shown}<span className="mt-1 block font-sans text-[var(--muted)]">Anote e entregue para a pessoa. A senha não aparece de novo.</span></p>}
    </form>
  </section>;
}

function UserRow({ user, profiles, self }: { user: StaffUser; profiles: AccessProfile[]; self: boolean }) {
  const action = useLocalAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: user.name, profileId: user.profileId, active: user.active });
  const [password, setPassword] = useState('');
  const profile = profiles.find(item => item.id === user.profileId);
  return <li className="py-3">
    <div className="flex flex-wrap items-center gap-3">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[image:var(--grad)] font-display font-black text-white">{user.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()}</span>
      <span className="min-w-0 flex-1"><b className="block truncate">{user.name}{self && <span className="ml-2 text-xs font-bold text-[var(--muted)]">(você)</span>}</b><span className="block truncate text-xs text-[var(--muted)]">{user.email} · {user.lastLoginAt ? `último acesso ${localDate(user.lastLoginAt)}` : 'nunca entrou'}</span></span>
      <span className="rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-xs font-bold ring-1 ring-[var(--line)]">{profile?.label ?? 'Perfil excluído'}</span>
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${user.active ? 'bg-gaucho-green/10 text-gaucho-green' : 'bg-gaucho-red/10 text-gaucho-red'}`}>{user.active ? 'Ativo' : 'Desativado'}</span>
      <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={`Editar ${user.name}`} className="flex size-9 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faPen} /></button>
    </div>
    {open && <div className="mt-3 grid gap-3 rounded-xl bg-[var(--soft)] p-4 sm:grid-cols-2">
      <Field label="Nome" value={form.name} onChange={event => setForm(value => ({ ...value, name: event.target.value }))} />
      <label className="grid gap-1.5 text-sm font-semibold">Perfil<select className={inputStyle} value={form.profileId} onChange={event => setForm(value => ({ ...value, profileId: event.target.value }))}>{profiles.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={form.active} onChange={event => setForm(value => ({ ...value, active: event.target.checked }))} className="size-4 accent-gaucho-green" />Pode entrar no painel</label>
      <div className="flex flex-wrap gap-2 sm:col-span-2"><button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => updateStaffUser(user.id, form), 'Usuário atualizado.')}>Salvar</button></div>
      <form className="flex items-end gap-2 border-t border-[var(--line)] pt-3 sm:col-span-2" onSubmit={event => { event.preventDefault(); void action.run(() => resetStaffPassword(user.id, password), 'Senha redefinida.').then(() => setPassword('')); }}>
        <div className="flex-1"><Field label="Nova senha" minLength={8} required autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></div>
        <button type="button" onClick={() => setPassword(randomPassword())} className={secondary}>Gerar</button>
        <button className={secondary} disabled={action.busy}><FontAwesomeIcon icon={faKey} className="mr-2" />Redefinir</button>
      </form>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </div>}
  </li>;
}

/* ───────────── Perfis de acesso ───────────── */

export function ProfilesPanel({ data }: { data: LocalData }) {
  const profiles = accessProfiles(data);
  const [selected, setSelected] = useState<string>(profiles[0].id);
  const current = selected === 'novo' ? undefined : profiles.find(item => item.id === selected) ?? profiles[0];
  const usersOf = (id: string) => (data.staffUsers ?? []).filter(user => user.profileId === id).length;
  return <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
    <section className={card}>
      <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-black">Perfis</h2><button type="button" onClick={() => setSelected('novo')} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faPlus} />Novo perfil</button></div>
      <ul className="grid gap-1.5">{profiles.map(profile => <li key={profile.id}><button type="button" onClick={() => setSelected(profile.id)} aria-current={current?.id === profile.id} className={`w-full rounded-xl border p-3 text-left transition ${current?.id === profile.id ? 'border-gaucho-green bg-gaucho-green/10' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`}>
        <b className="flex items-center gap-2 text-sm">{profile.builtIn && <FontAwesomeIcon icon={faShieldHalved} className="text-xs text-[var(--muted)]" aria-label="Perfil padrão" />}{profile.label}</b>
        <span className="block text-xs text-[var(--muted)]">{profile.grants.length} permiss{profile.grants.length === 1 ? 'ão' : 'ões'} · {usersOf(profile.id)} usuário{usersOf(profile.id) === 1 ? '' : 's'}</span>
      </button></li>)}</ul>
    </section>
    <ProfileEditor key={current?.id ?? 'novo'} profile={current} users={current ? usersOf(current.id) : 0} onSaved={setSelected} />
  </div>;
}

function ProfileEditor({ profile, users, onSaved }: { profile?: AccessProfile; users: number; onSaved: (id: string) => void }) {
  const action = useLocalAction();
  const [label, setLabel] = useState(profile?.label ?? '');
  const [description, setDescription] = useState(profile?.description ?? '');
  const [grants, setGrants] = useState<Capability[]>(profile?.grants ?? []);
  const locked = (item: Capability) => profile?.id === 'admin' && item === 'configuracoes';
  const toggle = (item: Capability) => setGrants(value => value.includes(item) ? value.filter(entry => entry !== item) : [...value, item]);
  return <section className={card}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-lg font-black">{profile ? `Editar ${profile.label}` : 'Novo perfil'}</h2><p className="text-sm text-[var(--muted)]">{profile?.builtIn ? 'Perfil padrão: dá para renomear e ajustar as permissões, mas não excluir.' : 'Escolha exatamente o que este perfil pode ver e fazer.'}</p></div>
      {profile && !profile.builtIn && <button type="button" disabled={action.busy} onClick={() => void action.run(() => deleteAccessProfile(profile.id), 'Perfil excluído.').then(() => onSaved('admin'))} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-gaucho-red hover:bg-gaucho-red/10"><FontAwesomeIcon icon={faTrashCan} />Excluir</button>}
    </div>
    <form className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => saveAccessProfile({ id: profile?.id, label, description, grants }), 'Perfil salvo. Vale na hora para quem já está no painel.').then(id => { if (id) onSaved(id); }); }}>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Nome do perfil" required value={label} onChange={event => setLabel(event.target.value)} placeholder="Ex.: Coordenação de eventos" /><Field label="Descrição" value={description} onChange={event => setDescription(event.target.value)} placeholder="Para que serve este perfil" /></div>
      <fieldset><legend className="mb-2 text-sm font-semibold">Permissões</legend>
        <ul className="grid gap-2 md:grid-cols-2">{capabilities.map(item => <li key={item}><label className={`flex h-full cursor-pointer items-start gap-3 rounded-xl border p-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${grants.includes(item) ? 'border-gaucho-green bg-gaucho-green/[.06]' : 'border-[var(--line)] hover:bg-[var(--soft)]'} ${locked(item) ? 'cursor-not-allowed opacity-70' : ''}`}>
          <input type="checkbox" checked={grants.includes(item)} disabled={locked(item)} onChange={() => toggle(item)} className="mt-0.5 size-4 accent-gaucho-green" />
          <span><b className="block text-sm">{capabilityInfo[item].label}</b><span className="text-xs text-[var(--muted)]">{locked(item) ? 'Sempre ativa na Administração.' : capabilityInfo[item].text}</span></span>
        </label></li>)}</ul>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3"><button className={primary} disabled={action.busy}><FontAwesomeIcon icon={faCheck} className="mr-2" />Salvar perfil</button>{profile && <span className="text-xs text-[var(--muted)]">{users} usuário{users === 1 ? '' : 's'} com este perfil</span>}</div>
      <Feedback {...action} />
    </form>
  </section>;
}

/* ───────────── Perfil da empresa ───────────── */

export function CompanyPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [form, setForm] = useState<CompanyProfile>(() => mergeCompany(data.company));
  const set = (key: keyof CompanyProfile) => (event: React.ChangeEvent<HTMLInputElement>) => setForm(value => ({ ...value, [key]: event.target.value }));
  const group = (title: string, text: string, children: React.ReactNode) => <section className={card}><h2 className="font-display text-lg font-black">{title}</h2><p className="mb-4 text-sm text-[var(--muted)]">{text}</p><div className="grid gap-3 sm:grid-cols-2">{children}</div></section>;
  return <form className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => saveCompany(form), 'Dados da empresa salvos. O site já usa os novos contatos.'); }}>
    <div className="grid items-start gap-4 xl:grid-cols-2">
      {group('Identidade', 'Nome que aparece no site e nos documentos.', <>
        <div className="sm:col-span-2"><Field label="Nome do grupo" required value={form.name} onChange={set('name')} /></div>
        <Field label="Razão social" value={form.legalName} onChange={set('legalName')} />
        <Field label="CNPJ" inputMode="numeric" value={form.cnpj} onChange={set('cnpj')} placeholder="00.000.000/0000-00" />
        <div className="sm:col-span-2"><ImageField label="Logo" value={form.logo} max={600} hint="Aparece no rodapé, no selo da abertura e no WhatsApp do site." onChange={logo => setForm(value => ({ ...value, logo }))} /></div>
      </>)}
      {group('Atendimento', 'Contatos mostrados no rodapé e nos botões de WhatsApp.', <>
        <Field label="WhatsApp" inputMode="tel" required value={form.whatsapp} onChange={set('whatsapp')} placeholder="(48) 99221-0952" />
        <Field label="E-mail" type="email" value={form.email} onChange={set('email')} />
        <div className="sm:col-span-2"><Field label="Horário de atendimento" value={form.hours} onChange={set('hours')} /></div>
        <p className="text-xs text-[var(--muted)] sm:col-span-2">No site: <b>{formatWhatsapp(form.whatsapp.replace(/\D/g, '').length <= 11 ? `55${form.whatsapp.replace(/\D/g, '')}` : form.whatsapp)}</b></p>
      </>)}
      {group('Endereço', 'Sede ou local principal das aulas.', <>
        <div className="sm:col-span-2"><Field label="Endereço" value={form.address} onChange={set('address')} /></div>
        <Field label="Cidade" value={form.city} onChange={set('city')} />
        <Field label="UF" maxLength={2} value={form.state} onChange={event => setForm(value => ({ ...value, state: event.target.value.toUpperCase() }))} />
      </>)}
      {group('Redes sociais e Pix', 'Links da seção “siga o fandango” e chave para recebimentos.', <>
        <Field label="Instagram (link)" type="url" value={form.instagramUrl} onChange={set('instagramUrl')} />
        <Field label="Instagram (@)" value={form.instagramHandle} onChange={set('instagramHandle')} />
        <Field label="YouTube (link)" type="url" value={form.youtubeUrl} onChange={set('youtubeUrl')} />
        <Field label="YouTube (nome do canal)" value={form.youtubeHandle} onChange={set('youtubeHandle')} />
        <div className="sm:col-span-2"><Field label="Chave Pix" value={form.pixKey} onChange={set('pixKey')} placeholder="CNPJ, e-mail, telefone ou chave aleatória" /></div>
      </>)}
    </div>
    <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow)]"><button className={primary} disabled={action.busy}><FontAwesomeIcon icon={faCheck} className="mr-2" />Salvar dados da empresa</button><div className="flex-1"><Feedback {...action} /></div></div>
  </form>;
}

/* ───────────── Configuração do site ───────────── */

const sectionsInfo: Array<{ key: keyof SiteContent; label: string; anchor: string }> = [
  { key: 'hero', label: 'Abertura', anchor: '#inicio' }, { key: 'experiences', label: 'O que viver', anchor: '#viver' }, { key: 'journey', label: 'Jornada do curso', anchor: '#turmas' },
  { key: 'founders', label: 'Professores', anchor: '#historia' }, { key: 'graduations', label: 'Formaturas', anchor: '#historia' }, { key: 'contact', label: 'WhatsApp', anchor: '#contato' },
  { key: 'social', label: 'Redes sociais', anchor: '#contato' }, { key: 'footer', label: 'Rodapé', anchor: '' }
];

export function SiteContentPanel({ data }: { data: LocalData }) {
  const [tab, setTab] = useState<keyof SiteContent>('hero');
  const info = sectionsInfo.find(item => item.key === tab)!;
  const saved = Boolean(data.siteContent?.[tab]);
  return <div className="grid items-start gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
    <nav aria-label="Seções do site" className={`${card} !p-3`}><ul className="grid gap-1">{sectionsInfo.map(item => <li key={item.key}><button type="button" onClick={() => setTab(item.key)} aria-current={tab === item.key} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-bold transition ${tab === item.key ? 'bg-gaucho-green text-white' : 'hover:bg-[var(--soft)]'}`}>{item.label}{data.siteContent?.[item.key] && <span className={`size-2 rounded-full ${tab === item.key ? 'bg-white' : 'bg-gaucho-gold'}`} aria-label="editado" />}</button></li>)}</ul></nav>
    <SectionEditor key={`${tab}:${saved ? 1 : 0}`} section={tab} label={info.label} anchor={info.anchor} initial={mergeSiteContent(data.siteContent)[tab]} edited={saved} />
  </div>;
}

function SectionEditor({ section, label, anchor, initial, edited }: { section: keyof SiteContent; label: string; anchor: string; initial: SiteContent[keyof SiteContent]; edited: boolean }) {
  const action = useLocalAction();
  const [draft, setDraft] = useState(initial as Record<string, unknown>);
  const get = (key: string) => String(draft[key] ?? '');
  const set = (key: string) => (value: string) => setDraft(current => ({ ...current, [key]: value }));
  const text = (key: string, title: string) => <Field label={title} value={get(key)} onChange={event => set(key)(event.target.value)} />;
  const long = (key: string, title: string, rows = 3) => <Area label={title} value={get(key)} onChange={set(key)} rows={rows} />;
  const list = <T,>(key: string) => draft[key] as T[];
  const setItem = (key: string, index: number, patch: object) => setDraft(current => ({ ...current, [key]: (current[key] as object[]).map((item, at) => at === index ? (typeof item === 'string' ? (patch as { value: string }).value : { ...item, ...patch }) : item) }));
  const fields: Record<keyof SiteContent, React.ReactNode> = {
    hero: <>{text('eyebrow', 'Frase acima do título')}{text('title', 'Título grande')}{text('script', 'Frase manuscrita')}{long('text', 'Texto de apresentação')}{long('highlight', 'Frase em destaque')}<ImageField label="Imagem de capa do vídeo" value={get('poster')} onChange={set('poster')} hint="Aparece enquanto o vídeo carrega." />{text('video', 'Endereço do vídeo (MP4)')}</>,
    experiences: <>{text('script', 'Frase manuscrita')}{text('title', 'Título')}{long('dance', 'Texto da aba “Dançar”')}{long('learn', 'Texto da aba “Aprender”')}{long('wear', 'Texto da aba “Vestir”')}</>,
    journey: <>{text('script', 'Frase manuscrita')}{long('title', 'Título (Enter quebra a linha)', 2)}
      <fieldset className="grid gap-3"><legend className="mb-1 text-sm font-semibold">As quatro etapas</legend>{list<{ title: string; text: string }>('steps').map((step, index) => <div key={index} className="grid gap-2 rounded-xl bg-[var(--soft)] p-3 sm:grid-cols-[12rem_minmax(0,1fr)]"><Field label={`Etapa ${index + 1}`} value={step.title} onChange={event => setItem('steps', index, { title: event.target.value })} /><Field label="Descrição" value={step.text} onChange={event => setItem('steps', index, { text: event.target.value })} /></div>)}</fieldset>
      {text('note', 'Chamada para as aulas online')}</>,
    founders: <>{text('eyebrow', 'Frase acima do título')}<div className="grid gap-3 sm:grid-cols-2">{text('title', 'Título')}{text('highlight', 'Palavra em destaque')}</div>{long('text', 'Texto sobre os professores', 4)}<ImageField label="Foto" value={get('photo')} onChange={set('photo')} />{text('photoAlt', 'Descrição da foto (para leitores de tela)')}{text('signature', 'Assinatura sobre a foto')}
      <fieldset className="grid gap-3"><legend className="mb-1 text-sm font-semibold">Números</legend><div className="grid gap-2 sm:grid-cols-2">{list<{ value: number; suffix: string; label: string }>('stats').map((stat, index) => <div key={index} className="grid grid-cols-[5rem_3.5rem_minmax(0,1fr)] gap-2 rounded-xl bg-[var(--soft)] p-3"><Field label="Número" inputMode="numeric" value={String(stat.value)} onChange={event => setItem('stats', index, { value: Number(event.target.value.replace(/\D/g, '')) || 0 })} /><Field label="Sufixo" value={stat.suffix} onChange={event => setItem('stats', index, { suffix: event.target.value })} /><Field label="Legenda" value={stat.label} onChange={event => setItem('stats', index, { label: event.target.value })} /></div>)}</div></fieldset></>,
    graduations: <>{text('script', 'Frase manuscrita')}{long('title', 'Título (Enter quebra a linha)', 2)}<p className="text-xs text-[var(--muted)]">As fotos das formaturas vêm dos álbuns publicados.</p></>,
    contact: <>{text('script', 'Frase manuscrita')}{text('title', 'Título')}{long('text', 'Texto')}
      <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Conversa de exemplo</legend>{list<string>('chat').map((message, index) => <Area key={index} label={index % 2 ? 'Mensagem do visitante' : 'Resposta do grupo'} value={message} rows={2} onChange={value => setItem('chat', index, { value })} />)}</fieldset></>,
    social: <>{text('script', 'Frase manuscrita')}{text('instagramText', 'Texto do Instagram')}{text('youtubeText', 'Texto do YouTube')}<p className="text-xs text-[var(--muted)]">Os links e os nomes dos perfis ficam em Configurações › Perfil da empresa.</p></>,
    footer: <>{long('about', 'Frase do rodapé')}<p className="text-xs text-[var(--muted)]">Telefone, e-mail e horário vêm do Perfil da empresa.</p></>
  };
  return <section className={card}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-lg font-black">{label}</h2><p className="text-sm text-[var(--muted)]">{edited ? 'Esta seção está com texto personalizado.' : 'Esta seção está com o texto original do site.'}</p></div>
      <a href={`/${anchor}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm font-bold hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-xs" />Ver no site</a>
    </div>
    <form className="grid gap-3" onSubmit={event => { event.preventDefault(); void action.run(() => saveSiteContent(section, draft as never), 'Seção salva. Atualize o site para ver.'); }}>
      {fields[section]}
      <div className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-4">
        <button className={primary} disabled={action.busy}><FontAwesomeIcon icon={faCheck} className="mr-2" />Salvar seção</button>
        {edited && <button type="button" disabled={action.busy} onClick={() => void action.run(() => resetSiteContent(section), 'Texto original restaurado.')} className={secondary}><FontAwesomeIcon icon={faRotateLeft} className="mr-2" />Voltar ao original</button>}
      </div>
      <Feedback {...action} />
    </form>
  </section>;
}
