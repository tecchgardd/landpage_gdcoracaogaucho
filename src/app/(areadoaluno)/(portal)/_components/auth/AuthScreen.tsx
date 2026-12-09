'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { enterDemo, returnPath } from '@/app/_shared/services/local/accounts';
import { browserDataMode, localDataMode, serverDataMode } from '@/app/_shared/services/local/mode';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faApple, faFacebookF, faGoogle, faMicrosoft, type IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { faLock, faUser } from '@fortawesome/free-solid-svg-icons';
import { Header } from '@/app/_shared/components/layout/Header';
import { LoadingOverlay } from '@/app/_shared/components/ui/LoadingOverlay';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { SOCIAL_PROVIDER_NAMES, authService, type SocialProvider } from '@/app/_shared/services/account/authService';
import { findAddressByCep } from '@/app/_shared/services/account/cepService';
import { isValidCpf, isValidEmail, isValidPhone, onlyDigits } from '@/app/_shared/utils/validators';

type Mode = 'login' | 'register';
const formatCpf = (value: string) => onlyDigits(value).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
const formatCep = (value: string) => onlyDigits(value).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
const message = (caught: unknown, fallback: string) => caught instanceof Error ? caught.message : fallback;
// Campos sublinhados sobre o cartão escuro: o rótulo e a linha acendem em dourado no foco.
const inputClass = 'peer mt-1 w-full rounded-none border-0 border-b-2 border-white/20 bg-transparent px-0 pb-2 pt-1.5 text-[15px] font-normal normal-case tracking-normal text-white placeholder:text-white/30 outline-none transition-colors duration-300 focus:border-gaucho-gold focus:ring-0';
const labelClass = 'block text-xs font-bold uppercase tracking-wide text-white/55 transition-colors focus-within:text-gaucho-gold';
const Field = ({ label, icon, className = '', children }: { label: string; icon: IconDefinition; className?: string; children: React.ReactNode }) => <label className={`${labelClass} ${className}`}>{label}<span className="relative block">{children}<FontAwesomeIcon icon={icon} aria-hidden="true" className="pointer-events-none absolute bottom-3 right-0 text-sm text-white/35 transition-colors peer-focus:text-gaucho-gold" /></span></label>;
const ErrorBox = ({ text }: { text: string }) => text ? <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{text}</p> : null;
const Submit = ({ loading, label, busy }: { loading: boolean; label: string; busy: string }) => <button disabled={loading} className="mt-7 w-full rounded-full bg-gradient-to-r from-[#8f1d27] via-gaucho-red to-gaucho-brushred py-3.5 font-black uppercase tracking-wide text-white shadow-[0_10px_30px_rgba(207,22,22,.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(207,22,22,.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gaucho-gold disabled:translate-y-0 disabled:opacity-50">{loading ? busy : label}</button>;
const SOCIAL: { provider: SocialProvider; icon: IconDefinition; color: string }[] = [{ provider: 'google', icon: faGoogle, color: 'text-[#ea4335]' }, { provider: 'apple', icon: faApple, color: 'text-white' }, { provider: 'facebook', icon: faFacebookF, color: 'text-[#1877f2]' }, { provider: 'microsoft', icon: faMicrosoft, color: 'text-[#00a4ef]' }];
// Modo servidor: só os provedores ligados no Neon Auth (AUTH_SOCIAL_PROVIDERS, lidos em GET /api/auth/providers).
let providersRequest: Promise<SocialProvider[]> | undefined;
const loadProviders = () => providersRequest ??= fetch('/api/auth/providers', { credentials: 'same-origin' }).then(response => response.ok ? response.json() : { providers: [] }).then((payload: { providers?: SocialProvider[] }) => payload.providers ?? []).catch(() => { providersRequest = undefined; return []; });
function useSocialProviders() {
  const [providers, setProviders] = useState<SocialProvider[] | null>(serverDataMode ? null : SOCIAL.map(item => item.provider));
  useEffect(() => { if (serverDataMode) void loadProviders().then(setProviders); }, []);
  return providers;
}
const SocialLogin = ({ returnTo, label, onError, divider = 'ou com e-mail' }: { returnTo: string; label: string; onError: (text: string) => void; divider?: string }) => {
  const providers = useSocialProviders();
  const list = SOCIAL.filter(item => providers?.includes(item.provider));
  if (providers === null) return <div className="my-4 h-12" aria-hidden="true" />;
  if (!list.length) return <div className="my-4" />;
  const wide = list.length <= 2;
  return <>
    <div className={`mt-5 grid gap-2.5 ${wide ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-4'}`}>{list.map(({ provider, icon, color }) => <button key={provider} type="button" aria-label={`${label} com ${SOCIAL_PROVIDER_NAMES[provider]}`} title={SOCIAL_PROVIDER_NAMES[provider]} onClick={async () => { onError(''); try { await authService.signInSocial(provider, serverDataMode ? returnTo : `${window.location.origin}${returnTo}`); } catch (caught) { onError(message(caught, `Login com ${SOCIAL_PROVIDER_NAMES[provider]} indisponível.`)); } }} className={`flex h-12 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[.04] text-white transition duration-300 hover:-translate-y-0.5 hover:border-gaucho-gold/60 hover:bg-white/[.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-gold ${wide ? 'text-sm font-bold' : 'text-xl'}`}><FontAwesomeIcon icon={icon} className={`${color} ${wide ? 'text-lg' : ''}`} />{wide && <span>{SOCIAL_PROVIDER_NAMES[provider]}</span>}</button>)}</div>
    <div className="my-5 flex items-center gap-3 text-xs text-white/40"><span className="h-px flex-1 bg-white/10" />{divider}<span className="h-px flex-1 bg-white/10" /></div>
  </>;
};
const Switch = ({ text, label, onClick }: { text: string; label: string; onClick: () => void }) => <p className="mt-6 text-center text-sm text-white/60">{text} <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center px-1 font-bold text-gaucho-gold underline-offset-4 hover:underline">{label}</button></p>;

// Volta do Google/Microsoft com erro (errorCallbackURL do gateway): motivo em português.
function socialError(params: URLSearchParams | null) {
  if (params?.get('erro') !== 'social') return '';
  const name = SOCIAL_PROVIDER_NAMES[params.get('provedor') as SocialProvider] ?? 'a conta social';
  const code = params.get('error') ?? '';
  if (code === 'account_not_linked') return `Já existe uma conta com o e-mail do ${name}. Entre com seu e-mail, CPF ou usuário e a senha.`;
  if (code === 'access_denied') return `O login com ${name} foi cancelado.`;
  return `Não foi possível entrar com ${name}. Tente de novo ou entre com e-mail e senha.`;
}

function LoginForm({ returnTo, onSwitch, initialError = '' }: { returnTo: string; onSwitch: () => void; initialError?: string }) {
  const { signIn, refresh } = useAuth(); const router = useRouter();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(initialError); const [loading, setLoading] = useState(false);
  const enter = async (mail: string, pass: string, target: string) => { setLoading(true); setError(''); try { await signIn(mail, pass); router.replace(target); } catch (caught) { setError(message(caught, 'Não foi possível entrar.')); } finally { setLoading(false); } };
  return (
    <form onSubmit={(event) => { event.preventDefault(); enter(email, password, returnTo); }} className="auth-rise my-auto w-full">
      {loading && <LoadingOverlay label="Entrando na sua conta…" detail="Estamos validando seus dados de acesso." />}
      <span className="font-script text-3xl text-gaucho-gold md:hidden">Coração Gaúcho</span>
      <h2 className="font-display text-4xl font-black text-white">Entrar</h2>
      <p className="mt-1 text-sm text-white/55">Seu carrinho está salvo. Entre para continuar com segurança.</p>
      {serverDataMode ? <SocialLogin returnTo={returnTo} label="Entrar" onError={setError} divider="ou com usuário, e-mail ou CPF" /> : localDataMode ? <p className="my-5 rounded-lg bg-gaucho-gold/10 p-3 text-sm text-gaucho-gold">Demonstração local. Use dados fictícios.</p> : <SocialLogin returnTo={returnTo} label="Entrar" onError={setError} />}
      <Field label={localDataMode || serverDataMode ? 'Usuário, e-mail ou CPF' : 'E-mail'} icon={faUser}><input required type={localDataMode || serverDataMode ? 'text' : 'email'} autoComplete="username" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} pr-7`} /></Field>
      <Field label="Senha" icon={faLock} className="mt-6"><input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} pr-7`} /></Field>
      <ErrorBox text={error} />
      <Submit loading={loading} label="Entrar" busy="Entrando…" />
      {localDataMode && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-gaucho-gold">
        {serverDataMode ? <span /> : <button type="button" disabled={loading} className="inline-flex min-h-11 items-center underline underline-offset-4" onClick={async () => {
          setLoading(true); setError('');
          try { await enterDemo(); await refresh(); router.replace(returnTo); }
          catch (caught) { setError(message(caught, 'Não foi possível abrir a demonstração.')); }
          finally { setLoading(false); }
        }}>Usar conta de demonstração</button>}
        <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={{ pathname: '/recuperar-senha', query: { returnTo } }}>Recuperar senha</Link>
      </div>}
      <Switch text="Ainda não possui conta?" label="Criar conta" onClick={onSwitch} />
    </form>
  );
}

function RegisterForm({ returnTo, onSwitch }: { returnTo: string; onSwitch: () => void }) {
  const { signUp } = useAuth(); const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', cpf: '', phone: '', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '', password: '', confirm: '' });
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const [cepStatus, setCepStatus] = useState({ loading: false, message: '', error: false });
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => {
    const cep = onlyDigits(form.cep);
    if (browserDataMode || cep.length !== 8) { setCepStatus({ loading: false, message: '', error: false }); return; }
    const controller = new AbortController();
    // CEP encontrado preenche o que estiver vazio; só "CEP não encontrado" impede o cadastro (ViaCEP fora do ar, não).
    const timer = setTimeout(() => { setCepStatus({ loading: true, message: 'Buscando endereço…', error: false }); findAddressByCep(cep, controller.signal).then((found) => { setCepStatus({ loading: false, message: 'CEP encontrado: confira o endereço.', error: false }); setForm((current) => onlyDigits(current.cep) !== cep ? current : { ...current, address: current.address || found.address, neighborhood: current.neighborhood || found.neighborhood, city: current.city || found.city, state: current.state || found.state }); }).catch((caught) => { if (caught instanceof DOMException && caught.name === 'AbortError') return; setCepStatus({ loading: false, message: message(caught, 'Não foi possível verificar o CEP.'), error: caught instanceof Error && caught.message === 'CEP não encontrado.' }); }); }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [form.cep]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.name.trim().split(/\s+/).length < 2) return setError('Informe seu nome completo.');
    if (!isValidCpf(form.cpf)) return setError('Informe um CPF válido.');
    if (!isValidPhone(form.phone)) return setError('Informe um telefone válido com DDD (ex: (48) 99221-0952).');
    if (!isValidEmail(form.email)) return setError('Informe um e-mail válido.');
    if (onlyDigits(form.cep).length !== 8) return setError('Informe um CEP válido.');
    if (cepStatus.error) return setError('Não encontramos esse CEP. Confira o número informado.');
    if (cepStatus.loading) return setError('Aguarde a verificação do CEP terminar.');
    if (form.password !== form.confirm) return setError('As senhas não coincidem.');
    setLoading(true); setError('');
    try {
      const localAddress = localDataMode ? { number: form.number, complement: form.complement, neighborhood: form.neighborhood, city: form.city, state: form.state } : {};
      await signUp({ name: form.name.trim(), email: form.email.trim(), cpf: onlyDigits(form.cpf), phone: onlyDigits(form.phone), cep: onlyDigits(form.cep),
        address: form.address.trim(), password: form.password, ...localAddress });
      router.replace(returnTo);
    }
    catch (caught) { setError(message(caught, 'Não foi possível criar a conta.')); }
    finally { setLoading(false); }
  };
  return (
    <form onSubmit={submit} className="auth-rise my-auto w-full">
      {loading && <LoadingOverlay label="Criando sua conta…" detail="Estamos salvando seu cadastro com segurança." />}
      <span className="font-script text-3xl text-gaucho-gold md:hidden">Coração Gaúcho</span>
      <h2 className="font-display text-4xl font-black text-white">Criar conta</h2>
      {!localDataMode && <p className="mt-1 text-sm text-white/55">Nascimento, gênero e detalhes do endereço você completa depois em &ldquo;Meus dados&rdquo;.</p>}
      {serverDataMode ? <SocialLogin returnTo={returnTo} label="Criar conta" onError={setError} divider="ou preencha seus dados" /> : localDataMode ? <p className="my-4 text-sm font-semibold text-gaucho-gold">Use dados fictícios neste ambiente local.</p> : <SocialLogin returnTo={returnTo} label="Criar conta" onError={setError} />}
      <div className="grid items-start gap-x-6 gap-y-5 sm:grid-cols-2">
        <label className={`${labelClass} sm:col-span-2`}>Nome completo<input required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} /></label>
        <label className={labelClass}>CPF<input required inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={form.cpf} onChange={(e) => set('cpf', formatCpf(e.target.value))} className={inputClass} /></label>
        <label className={labelClass}>Celular / WhatsApp<input required type="tel" inputMode="numeric" autoComplete="tel" placeholder="(00) 00000-0000" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputClass} /></label>
        <label className={labelClass}>E-mail<input required type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} /></label>
        <label className={labelClass}>CEP<input required inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={form.cep} onChange={(e) => set('cep', formatCep(e.target.value))} className={inputClass} />{cepStatus.message && <span className={`mt-1 block normal-case tracking-normal ${cepStatus.error ? 'text-red-300' : 'text-gaucho-gold'}`}>{cepStatus.loading ? '⌛ ' : cepStatus.error ? '⚠ ' : '✓ '}{cepStatus.message}</span>}</label>
        <label className={`${labelClass} sm:col-span-2`}>{localDataMode ? 'Rua' : 'Endereço'}<input required autoComplete="street-address" placeholder={localDataMode ? 'Rua ou avenida' : 'Rua, número, bairro e complemento'} value={form.address} onChange={(e) => set('address', e.target.value)} className={inputClass} /></label>
        {localDataMode && ([['number', 'Número'], ['complement', 'Complemento'], ['neighborhood', 'Bairro'], ['city', 'Cidade'], ['state', 'UF']] as const)
          .map(([key, label]) => <label key={key} className={labelClass}>{label}<input required={key !== 'complement'} maxLength={key === 'state' ? 2 : 100} value={form[key]} onChange={event => set(key, event.target.value)} className={inputClass} /></label>)}
        <label className={labelClass}>Senha<input required minLength={8} type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" value={form.password} onChange={(e) => set('password', e.target.value)} className={inputClass} /></label>
        <label className={labelClass}>Confirmar senha<input required minLength={8} type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} className={inputClass} /></label>
      </div>
      <ErrorBox text={error} />
      <Submit loading={loading} label="Criar conta" busy="Criando…" />
      <p className="mt-4 text-center text-xs text-white/45">Ao criar a conta você concorda com os <a href="/termos" target="_blank" className="font-bold underline">Termos de Uso</a> e a <a href="/privacidade" target="_blank" className="font-bold underline">Política de Privacidade</a>.</p>
      <Switch text="Já tem conta?" label="Entrar" onClick={onSwitch} />
    </form>
  );
}

// Painel diagonal (vermelho da bandeira) que desliza entre os lados ao trocar entre entrar e criar conta.
function Hero({ active, side, title, text, buttonLabel, onSwitch }: { active: boolean; side: 'left' | 'right'; title: string; text: string; buttonLabel: string; onSwitch: () => void }) {
  return (
    <div aria-hidden={!active} data-active={active} className={`auth-hero absolute inset-y-0 z-[3] hidden w-[36%] flex-col justify-center gap-4 text-white md:flex ${side === 'right' ? 'right-0 items-end pr-12 text-right' : 'left-0 items-start pl-12'}`}>
      <span className="font-script text-3xl text-gaucho-gold drop-shadow">Coração Gaúcho</span>
      <h2 className="font-display text-4xl font-black uppercase leading-[1.05] drop-shadow">{title}</h2>
      <p className="max-w-[15rem] text-sm leading-relaxed text-white/85">{text}</p>
      <button type="button" tabIndex={active ? 0 : -1} onClick={onSwitch} className="mt-2 rounded-full border-2 border-white/80 px-9 py-2.5 text-sm font-black uppercase tracking-wide transition duration-300 hover:bg-white hover:text-gaucho-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gaucho-gold">{buttonLabel}</button>
    </div>
  );
}

export function AuthScreen({ initialMode }: { initialMode: Mode }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(initialMode);
  const isRegister = mode === 'register';
  const requestedReturn = params?.get('returnTo');
  const returnTo = returnPath(requestedReturn ?? null);
  const switchTo = (next: Mode) => { setMode(next); window.history.replaceState(null, '', `${next === 'register' ? '/cadastro' : '/login'}${window.location.search}`); };
  return (
    <main className="relative min-h-screen overflow-hidden bg-gaucho-night">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgba(0,91,37,.35),transparent),radial-gradient(50%_45%_at_85%_90%,rgba(207,22,22,.22),transparent)]" />
      <Header />
      <section className="relative flex min-h-screen items-center justify-center px-4 pb-16 pt-32">
        <h1 className="sr-only">{isRegister ? 'Criar conta' : 'Entrar na sua conta'}</h1>
        <div data-mode={mode} className="auth-card relative z-[1] w-full max-w-[980px] overflow-hidden rounded-[22px] border border-gaucho-gold/25 bg-[#0b1a11] md:h-[640px]">
          <div aria-hidden="true" className="auth-slant absolute inset-y-0 left-1/2 z-[2] hidden w-1/2 bg-gradient-to-br from-gaucho-brushred via-gaucho-red to-[#7a1a22] md:block">
            <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_80%_20%,rgba(246,197,69,.28),transparent)]" />
          </div>
          <Hero active={isRegister} side="left" title="Bem-vindo de volta!" text="Já tem conta? Entre para ver seus ingressos, pedidos e cursos online." buttonLabel="Entrar" onSwitch={() => switchTo('login')} />
          <Hero active={!isRegister} side="right" title="Olá, prenda e peão!" text="Crie sua conta para comprar ingressos, se inscrever nas turmas e assistir às aulas." buttonLabel="Criar conta" onSwitch={() => switchTo('register')} />
          <div data-active={!isRegister} className={`auth-pane flex flex-col px-6 py-10 sm:px-12 md:absolute md:left-0 md:top-0 md:h-full md:w-1/2 md:overflow-y-auto md:px-14 ${isRegister ? 'max-md:hidden md:pointer-events-none md:invisible md:opacity-0' : ''}`}>
            <LoginForm returnTo={returnTo} onSwitch={() => switchTo('register')} initialError={socialError(params)} />
          </div>
          <div data-active={isRegister} className={`auth-pane flex flex-col px-6 py-10 sm:px-12 md:absolute md:right-0 md:top-0 md:h-full md:w-1/2 md:overflow-y-auto md:px-10 ${!isRegister ? 'max-md:hidden md:pointer-events-none md:invisible md:opacity-0' : ''}`}>
            <RegisterForm returnTo={returnTo} onSwitch={() => switchTo('login')} />
          </div>
        </div>
      </section>
    </main>
  );
}
