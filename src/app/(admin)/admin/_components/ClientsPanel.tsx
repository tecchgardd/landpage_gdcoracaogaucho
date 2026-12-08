'use client';

import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faKey, faPen, faPlus, faRotate, faUserGraduate, faUserPlus, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { findAddressByCep } from '@/app/_shared/services/account/cepService';
import { renderMessage } from '@/app/_shared/services/local/messages';
import { browserDataMode } from '@/app/_shared/services/local/mode';
import { clientHasAccess, resetClientPassword, saveClient, studentOfClient, type ClientInput } from '@/app/_shared/services/local/clients';
import { passwordProblem, passwordRules, temporaryPassword } from '@/app/_shared/services/local/password';
import type { Account, LocalData } from '@/app/_shared/services/local/types';
import { formatCpf, onlyDigits } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { card, chip, Empty, formatCep, formatPhone, masks, maskCpf, plain, Search, SendButtons, small, tones } from './CourseKit';

const blank: ClientInput = { name: '', cpf: '', birthDate: '', gender: '', phone: '', email: '', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '' };
const genders = [['MASCULINO', 'Masculino'], ['FEMININO', 'Feminino'], ['OUTRO', 'Outro'], ['NAO_INFORMADO', 'Prefiro não informar']];
export const suggestUser = (name: string) => { const parts = plain(name).replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean); return parts.length > 1 ? `${parts[0]}.${parts.at(-1)}` : parts[0] ?? ''; };
export const accessLabel = (account: Account) => account.username ?? (account.profile.email.endsWith('.invalid') ? '' : account.profile.email);

type PasswordMode = 'GERADA' | 'MANUAL';
type PasswordState = { mode: PasswordMode; password: string; mustChange: boolean };

// Senha do acesso: gerada pelo sistema ou digitada pela equipe, com ou sem troca obrigatória no primeiro acesso.
export function PasswordChoice({ state, onChange, required = false }: { state: PasswordState; onChange: (next: PasswordState) => void; required?: boolean }) {
  const problem = state.password ? passwordProblem(state.password) : null;
  const mode = (value: PasswordMode) => onChange({ ...state, mode: value, password: value === 'GERADA' ? temporaryPassword() : '' });
  return <div className="grid gap-3">
    <div role="radiogroup" aria-label="Como definir a senha" className="flex flex-wrap gap-2">{([['GERADA', 'Gerar senha temporária'], ['MANUAL', 'Digitar a senha']] as const).map(([value, label]) => <label key={value} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${state.mode === value ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)]'}`}><input type="radio" className="accent-[#005b25]" checked={state.mode === value} onChange={() => mode(value)} />{label}</label>)}</div>
    <span className="flex flex-wrap items-end gap-3"><span className="min-w-0 flex-1 basis-56"><Field label={state.mode === 'GERADA' ? 'Senha gerada' : 'Senha'} required={required} autoComplete="off" spellCheck={false} maxLength={64} placeholder={state.mode === 'MANUAL' ? 'Mínimo de 8 caracteres, com letra e número' : undefined} value={state.password} onChange={event => onChange({ ...state, password: event.target.value })} aria-invalid={Boolean(problem)} /></span>{state.mode === 'GERADA' && <button type="button" className={secondary} onClick={() => onChange({ ...state, password: temporaryPassword() })}><FontAwesomeIcon icon={faRotate} className="mr-2" aria-hidden="true" />Gerar outra</button>}</span>
    <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-[#005b25]" checked={state.mustChange} onChange={event => onChange({ ...state, mustChange: event.target.checked })} />Exigir a troca da senha no primeiro acesso</label>
    <div><ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">{passwordRules.map(rule => <li key={rule}>• {rule}</li>)}</ul>
      {problem ? <p className="mt-1 text-xs font-bold text-red-700">{problem}</p> : state.password && <p className="mt-1 text-xs font-bold text-gaucho-green">Senha dentro da política.{state.mustChange ? ' No primeiro acesso o cliente cria a própria senha.' : ''}</p>}</div>
  </div>;
}

export function AccessChip({ account }: { account?: Account }) {
  if (!account || !clientHasAccess(account)) return <span className={`${chip} ${tones.off}`}>Sem acesso</span>;
  return <span className="inline-grid max-w-full justify-items-start gap-1"><span className={`${chip} ${account.mustChangePassword ? tones.warn : tones.ok} max-w-full`}><FontAwesomeIcon icon={account.mustChangePassword ? faKey : faCheck} aria-hidden="true" /><span className="min-w-0 truncate">{accessLabel(account) || 'Com acesso'}</span></span>{account.mustChangePassword && <span className="text-[11px] font-bold text-amber-700">Troca de senha pendente</span>}</span>;
}

export function ClientsPanel({ data }: { data: LocalData }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const term = plain(query);
  const clients = data.accounts.filter(item => !term || plain(`${item.profile.name} ${item.profile.email} ${item.username ?? ''}`).includes(term) || (onlyDigits(query).length >= 3 && item.profile.cpf.includes(onlyDigits(query))))
    .sort((a, b) => (a.profile.name || '').localeCompare(b.profile.name || '', 'pt-BR'));
  return <div className="grid gap-4">
    <section className={`${card} flex flex-wrap items-center gap-3 p-3 sm:p-4`}>
      <Search value={query} onChange={setQuery} label="Buscar cliente" placeholder="Nome, CPF, e-mail ou usuário" />
      <span className="text-sm text-[var(--muted)]"><FontAwesomeIcon icon={faUsers} className="mr-1.5" aria-hidden="true" />{data.accounts.length} cliente(s)</span>
      <button type="button" className={`${primary} whitespace-nowrap max-sm:flex-1`} onClick={() => { setNotice(''); setEditing(''); }}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Cadastrar cliente</button>
    </section>
    {notice && <Feedback message={notice} />}
    {clients.length ? <section className={`${card} overflow-x-auto p-3 sm:p-0`}><table aria-label="Clientes" className="cg-mobile-table w-full min-w-[54rem] text-sm">
      <thead className="text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]"><tr className="border-b border-[var(--line)]"><th className="py-3 pl-5">Cliente</th><th className="px-3">Contato</th><th className="px-3">Acesso ao site</th><th className="px-3">Vínculos</th><th className="pr-5 text-right">Ações</th></tr></thead>
      <tbody className="divide-y divide-[var(--line)]">{clients.map(client => { const profile = client.profile; const student = studentOfClient(data, client.id); const orders = data.orders.filter(item => item.accountId === client.id).length; return <tr key={client.id} className="align-middle">
        <td data-label="Cliente" className="py-3 pl-5"><b className="block leading-tight">{profile.name || 'Sem nome'}</b><span className="block text-xs text-[var(--muted)]">CPF {maskCpf(profile.cpf)}{profile.birthDate ? ` · nasc. ${profile.birthDate.split('-').reverse().join('/')}` : ''}{!profile.complete ? ' · cadastro incompleto' : ''}</span></td>
        <td data-label="Contato" className="px-3 text-xs">{profile.phone ? formatPhone(profile.phone) : '—'}<span className="block max-w-[14rem] truncate text-[var(--muted)]" title={profile.email}>{profile.email && !profile.email.endsWith('.invalid') ? profile.email : 'Sem e-mail'}</span></td>
        <td data-label="Acesso ao site" className="px-3"><AccessChip account={client} /></td>
        <td data-label="Vínculos" className="px-3 text-xs">{student ? <span className="block font-semibold"><FontAwesomeIcon icon={faUserGraduate} className="mr-1" aria-hidden="true" />Aluno{student.accountId ? ' · plataforma liberada' : ''}</span> : <span className="block text-[var(--muted)]">Não é aluno</span>}<span className="block text-[var(--muted)]">{orders ? `${orders} pedido(s)` : 'Sem pedidos'}</span></td>
        <td data-label="Ações" className="pr-5"><div className="flex flex-wrap justify-end gap-2 sm:flex-nowrap">
          <button type="button" className={small} onClick={() => { setNotice(''); setEditing(client.id); }}><FontAwesomeIcon icon={faPen} aria-hidden="true" /><span className="max-sm:sr-only">Editar</span></button>
          <SendButtons compact phone={profile.phone} email={profile.email.endsWith('.invalid') ? '' : profile.email} {...renderMessage(data, 'saudacao', { nome: (profile.name || '').split(' ')[0] })} target={{}} />
        </div></td>
      </tr>; })}</tbody>
    </table></section> : <Empty>{term ? 'Nenhum cliente encontrado nessa busca.' : 'Nenhum cliente cadastrado ainda. Cadastre aqui ou pelo site: quem cria a conta no site já aparece nesta lista.'}</Empty>}
    {editing !== null && <ClientDialog data={data} client={data.accounts.find(item => item.id === editing)} onClose={() => setEditing(null)} onSaved={message => { setEditing(null); setNotice(message); }} />}
  </div>;
}

// Modal do cliente: dados pessoais, endereço e o acesso ao site (usuário + senha temporária, trocada no primeiro login).
export function ClientDialog({ data, client, initial, onClose, onSaved }: { data: LocalData; client?: Account; initial?: ClientInput; onClose: () => void; onSaved: (message: string, id: string) => void }) {
  const action = useLocalAction();
  const start = client ? { ...client.profile, email: client.profile.email.endsWith('.invalid') ? '' : client.profile.email } : { ...blank, ...initial };
  const [form, setForm] = useState<ClientInput>(() => ({ ...blank, ...start, cpf: formatCpf(start.cpf ?? ''), phone: formatPhone(start.phone ?? ''), cep: formatCep(start.cep ?? '') }));
  const hasAccess = clientHasAccess(client);
  const [withAccess, setWithAccess] = useState(!client);
  const [access, setAccess] = useState(() => ({ username: suggestUser(start.name ?? ''), password: temporaryPassword(), mode: 'GERADA' as PasswordMode, mustChange: true }));
  const [reset, setReset] = useState<PasswordState>({ mode: 'GERADA', password: temporaryPassword(), mustChange: true });
  const resetProblem = passwordProblem(reset.password);
  const keep = (state: PasswordState) => state.mustChange ? 'Ele troca a senha no primeiro acesso.' : 'A senha vale como definitiva.';
  const set = (key: keyof ClientInput) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const value = masks[key as string]?.(event.target.value) ?? event.target.value; setForm(current => ({ ...current, [key]: value })); };
  // CEP completo e diferente do já consultado: busca no ViaCEP e preenche rua, bairro, cidade e UF (número e complemento ficam com a equipe).
  const cepDigits = onlyDigits(form.cep ?? '');
  const looked = useRef(onlyDigits(start.cep ?? ''));
  const filled = useRef({ address: '', neighborhood: '' });
  const [cepStatus, setCepStatus] = useState<{ text: string; error?: boolean } | null>(null);
  useEffect(() => {
    if (browserDataMode || cepDigits.length !== 8 || cepDigits === looked.current) { if (cepDigits.length < 8) setCepStatus(null); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setCepStatus({ text: 'Buscando endereço…' });
      findAddressByCep(cepDigits, controller.signal).then(found => {
        looked.current = cepDigits;
        if (!found.city) { setCepStatus({ text: 'CEP sem endereço cadastrado. Preencha os campos abaixo.', error: true }); return; }
        // Rua e bairro vindos do CEP anterior são trocados; o que a equipe digitou à mão fica.
        const previous = filled.current;
        const own = (value: string | undefined, auto: string) => Boolean(value) && value !== auto;
        setForm(current => onlyDigits(current.cep ?? '') !== cepDigits ? current : { ...current, address: own(current.address, previous.address) && !found.address ? current.address : found.address, neighborhood: own(current.neighborhood, previous.neighborhood) && !found.neighborhood ? current.neighborhood : found.neighborhood, city: found.city, state: found.state });
        filled.current = { address: found.address, neighborhood: found.neighborhood };
        setCepStatus({ text: found.address ? 'Endereço preenchido pelo CEP. Confira e informe o número.' : 'Cidade preenchida pelo CEP (CEP geral da cidade): informe rua e bairro.' });
        document.getElementById('cliente-numero')?.focus();
      }).catch(caught => { if (!controller.signal.aborted) { looked.current = cepDigits; setCepStatus({ text: `${(caught as Error).message} Preencha o endereço manualmente.`, error: true }); } });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cepDigits]);
  const setName = (event: React.ChangeEvent<HTMLInputElement>) => { const name = event.target.value; setForm(current => ({ ...current, name })); setAccess(current => current.username && current.username !== suggestUser(form.name ?? '') ? current : { ...current, username: suggestUser(name) }); };
  const problem = withAccess && !hasAccess ? passwordProblem(access.password) : null;
  const student = client ? studentOfClient(data, client.id) : undefined;
  const formId = 'cadastro-cliente';
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void action.run(() => saveClient({ ...form, id: client?.id }, withAccess && !hasAccess ? access : null)).then(result => {
      if (!result) return;
      const created = result.access === 'CRIADO' ? ` Acesso criado: usuário ${access.username} e senha ${access.password}. Anote e entregue ao cliente. ${keep(access)}` : '';
      onSaved(`${form.name} ${client ? 'atualizado' : 'cadastrado'}.${created}`, result.id);
    });
  };
  return <AdminDialog wide title={client ? 'Editar cliente' : 'Cadastrar cliente'} subtitle={client ? `${client.profile.name}${student ? ' · também é aluno: os dados do aluno acompanham' : ''}` : 'Dados pessoais e acesso ao site. Depois, em Alunos, o cliente pode virar aluno.'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || Boolean(problem)}><FontAwesomeIcon icon={faUserPlus} className="mr-2" aria-hidden="true" />{client ? 'Salvar alterações' : 'Cadastrar cliente'}</button></>}>
    <form id={formId} onSubmit={submit} className="grid gap-5">
      <fieldset className="grid gap-3 sm:grid-cols-6"><legend className="mb-2 font-display text-lg font-black">Dados pessoais</legend>
        <div className="sm:col-span-4"><Field label="Nome completo" required autoComplete="off" maxLength={100} value={form.name} onChange={setName} /></div>
        <div className="sm:col-span-2"><Field label="Data de nascimento" type="date" value={form.birthDate} onChange={set('birthDate')} max={new Date().toISOString().slice(0, 10)} /></div>
        <div className="sm:col-span-2"><Field label="CPF" required inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={form.cpf} onChange={set('cpf')} /></div>
        <div className="sm:col-span-2"><Field label="WhatsApp" required inputMode="tel" autoComplete="off" placeholder="(48) 99999-9999" value={form.phone} onChange={set('phone')} /></div>
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold sm:col-span-2">Gênero<select aria-label="Gênero" className={inputStyle} value={form.gender} onChange={set('gender')}><option value="">Não informado</option>{genders.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <div className="sm:col-span-6"><Field label="E-mail" type="email" autoComplete="off" maxLength={120} value={form.email} onChange={set('email')} placeholder="Opcional: sem e-mail, o cliente entra pelo usuário ou CPF" /></div>
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-6"><legend className="mb-2 font-display text-lg font-black">Endereço</legend>
        <div className="sm:col-span-2"><Field label="CEP" inputMode="numeric" autoComplete="off" placeholder="00000-000" value={form.cep} onChange={set('cep')} aria-describedby="cliente-cep-status" aria-invalid={cepStatus?.error || undefined} /><p id="cliente-cep-status" role="status" className={`mt-1 min-h-4 text-xs font-semibold ${cepStatus?.error ? 'text-red-700' : 'text-[var(--muted)]'}`}>{cepStatus?.text ?? (browserDataMode ? '' : 'Digite o CEP para preencher o endereço.')}</p></div>
        <div className="sm:col-span-4"><Field label="Rua" autoComplete="off" maxLength={120} value={form.address} onChange={set('address')} /></div>
        <div className="sm:col-span-2"><Field id="cliente-numero" label="Número" autoComplete="off" maxLength={10} value={form.number} onChange={set('number')} /></div>
        <div className="sm:col-span-4"><Field label="Complemento" autoComplete="off" maxLength={60} value={form.complement} onChange={set('complement')} /></div>
        <div className="sm:col-span-3"><Field label="Bairro" autoComplete="off" maxLength={60} value={form.neighborhood} onChange={set('neighborhood')} /></div>
        <div className="sm:col-span-2"><Field label="Cidade" autoComplete="off" maxLength={60} value={form.city} onChange={set('city')} /></div>
        <Field label="UF" autoComplete="off" placeholder="SC" value={form.state} onChange={set('state')} />
      </fieldset>
      <fieldset className="grid gap-3 rounded-xl border border-[var(--line)] p-4"><legend className="px-1 font-display text-lg font-black">Acesso ao site</legend>
        {client && hasAccess ? <div className="grid gap-3">
          <p className="text-sm">Usuário de acesso: <b>{accessLabel(client) || 'login social'}</b>{client.mustChangePassword ? ' · ainda com a senha temporária.' : '.'} Entra com o usuário, o CPF{client.profile.email && !client.profile.email.endsWith('.invalid') ? ' ou o e-mail' : ''} e a senha.</p>
          <p className="text-sm font-bold">Redefinir a senha</p>
          <PasswordChoice state={reset} onChange={setReset} />
          <div><button type="button" className={secondary} disabled={action.busy || Boolean(resetProblem)} onClick={() => void action.run(() => resetClientPassword(client.id, reset.password, reset.mustChange), `Nova senha: ${reset.password}. ${keep(reset)} As outras sessões do cliente foram encerradas.`)}><FontAwesomeIcon icon={faKey} className="mr-2" aria-hidden="true" />Redefinir senha</button></div>
        </div> : <>
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-[#005b25]" checked={withAccess} onChange={event => setWithAccess(event.target.checked)} />Criar usuário e senha para o cliente entrar no site (compras, ingressos e cursos)</label>
          {withAccess && <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Usuário" required autoComplete="off" autoCapitalize="none" spellCheck={false} pattern="[a-z0-9][a-z0-9._\-]{2,29}" value={access.username} onChange={event => setAccess(current => ({ ...current, username: event.target.value.toLowerCase().replace(/\s/g, '') }))} />
            <div className="sm:col-span-2"><PasswordChoice required state={access} onChange={next => setAccess(current => ({ ...current, ...next }))} /></div>
          </div>}
        </>}
      </fieldset>
      <Feedback error={action.error} message={action.message} />
    </form>
  </AdminDialog>;
}
