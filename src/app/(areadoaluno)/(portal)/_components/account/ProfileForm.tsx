'use client';

import { SOCIAL_PROVIDER_NAMES, type SocialProvider } from '@/app/_shared/services/account/authService';
import { useEffect, useState } from 'react';
import { DatePicker } from '@/app/_shared/components/ui/DatePicker';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { meService, type Profile } from '@/app/_shared/services/account/meService';
import { findAddressByCep } from '@/app/_shared/services/account/cepService';
import { isValidBirthDate, isValidCpf, isValidPhone } from '@/app/_shared/utils/validators';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { browserDataMode, localDataMode } from '@/app/_shared/services/local/mode';
import { returnPath } from '@/app/_shared/services/local/accounts';

const STATES = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'], ['CE', 'Ceará'], ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'], ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'],
  ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins']
] as const;

const formatCpf = (value?: string) => (value ?? '').replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
const formatCep = (value?: string) => (value ?? '').replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');

const emptyProfile = (user: { id: string; name?: string; email?: string }): Profile => ({
  userId: user.id, name: user.name ?? '', email: user.email ?? '', cpf: '', phone: '', birthDate: '', gender: '', cep: '',
  address: '', number: '', complement: '', neighborhood: '', state: '', city: '', complete: false
});

export function ProfileForm() {
  const { user } = useAuth();
  const params = useSearchParams();
  const requestedReturn = params?.get('returnTo');
  const returnTo = returnPath(requestedReturn ?? null, '');
  // Primeiro acesso pelo Google/Microsoft: a conta já existe, faltam os dados pedidos no cadastro.
  const social = SOCIAL_PROVIDER_NAMES[params?.get('social') as SocialProvider];
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [cpfLocked, setCpfLocked] = useState(false);
  const [cepStatus, setCepStatus] = useState<{ loading: boolean; message: string; error: boolean }>({ loading: false, message: '', error: false });

  useEffect(() => {
    if (!user) return;
    setProfile(emptyProfile(user));
    meService.profile().then((data) => { setProfile(data); setCpfLocked((data.cpf ?? '').replace(/\D/g, '').length === 11); setError(''); }).catch((caught) => setError(caught instanceof Error ? caught.message : 'Não foi possível carregar seus dados salvos.'));
  }, [user]);

  useEffect(() => {
    const cep = profile?.cep?.replace(/\D/g, '') ?? '';
    if (browserDataMode || cep.length !== 8) {
      setCepStatus({ loading: false, message: '', error: false });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setCepStatus({ loading: true, message: 'Buscando endereço…', error: false });
      findAddressByCep(cep, controller.signal)
        .then((result) => {
          setProfile((current) => current && (current.cep ?? '').replace(/\D/g, '') === cep ? {
            ...current,
            cep: result.cep,
            address: result.address || current.address,
            neighborhood: result.neighborhood || current.neighborhood,
            city: result.city || current.city,
            state: result.state || current.state,
            complete: current.complete
          } : current);
          setCepStatus({ loading: false, message: 'Endereço preenchido automaticamente.', error: false });
        })
        .catch((caught) => {
          if (caught instanceof DOMException && caught.name === 'AbortError') return;
          setCepStatus({ loading: false, message: caught instanceof Error ? caught.message : 'Não foi possível consultar o CEP.', error: true });
        });
    }, 350);

    return () => { clearTimeout(timer); controller.abort(); };
  }, [profile?.cep]);

  if (!profile) return <div className="h-96 animate-pulse rounded-xl bg-black/10" />;

  const update = (field: keyof Profile, value: string) => setProfile({ ...profile, [field]: value, complete: false });
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(''); setError('');
    if (!cpfLocked && !isValidCpf(profile.cpf)) return setError('Informe um CPF válido.');
    if (!isValidPhone(profile.phone)) return setError('Informe um telefone válido com DDD (ex: (48) 99221-0952).');
    if (!isValidBirthDate(profile.birthDate)) return setError('Informe uma data de nascimento válida.');
    if ((profile.cep ?? '').replace(/\D/g, '').length !== 8) return setError('Informe um CEP válido.');
    if (cepStatus.error) return setError('Não encontramos esse CEP. Confira o número informado.');
    if (cepStatus.loading) return setError('Aguarde a verificação do CEP terminar.');
    setSaving(true);
    try {
      const saved = await meService.updateProfile(profile);
      setProfile(saved);
      setCpfLocked(true);
      setMessage('Dados completos e salvos com sucesso. Você já pode finalizar suas compras.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Falha ao salvar os dados.');
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="overflow-hidden rounded-2xl bg-white shadow-lg">
      {social && !profile.complete && <div role="status" className="border-b border-gaucho-green/20 bg-gaucho-green/10 px-6 py-4 text-sm text-gaucho-green"><b className="block text-base">Conta criada com {social}! Bem-vindo(a) ao Coração Gaúcho.</b>Complete seu CPF, telefone e endereço para comprar ingressos e se inscrever nas turmas.</div>}
      {!profile.complete && <div className="border-b border-amber-200 bg-amber-50 px-6 py-4 text-sm font-bold text-amber-900">Complete todos os campos obrigatórios para poder finalizar pedidos no checkout.</div>}
      <div className="p-6 md:p-8">
        <Step number="1" title="Dados pessoais">
          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField label="Nome completo" value={profile.name} disabled={Boolean(profile.name)} onChange={(value) => update('name', value)} autoComplete="name" className="sm:col-span-2" required />
            <ProfileField label="E-mail" value={profile.email} disabled autoComplete="email" className="sm:col-span-2" required />
            <ProfileField label="CPF" value={formatCpf(profile.cpf)} disabled={cpfLocked} onChange={(value) => update('cpf', formatCpf(value))} autoComplete="off" inputMode="numeric" placeholder="000.000.000-00" required />
            <DatePicker label="Data de nascimento" value={profile.birthDate} onChange={(value) => update('birthDate', value)} max={new Date()} defaultMonth={new Date(new Date().getFullYear() - 25, 0)} required requiredMark={<Required />} labelClassName="text-sm font-bold text-black/75" buttonClassName={inputClass} />
            <fieldset className="sm:col-span-2">
              <legend className="mb-3 text-sm font-bold text-black/75">Sexo <Required /></legend>
              <div className="flex flex-wrap gap-6">
                {[['MASCULINO', 'Masculino'], ['FEMININO', 'Feminino'], ['OUTRO', 'Outro'], ['NAO_INFORMADO', 'Prefiro não informar']].map(([value, label]) => <label key={value} className="flex min-h-11 items-center gap-2.5 text-sm font-bold"><input required type="radio" name="gender" value={value} checked={profile.gender === value} onChange={() => update('gender', value)} className="size-5 accent-gaucho-green" />{label}</label>)}
              </div>
            </fieldset>
            <ProfileField label="Celular / Telefone" type="tel" value={profile.phone} onChange={(value) => update('phone', value)} autoComplete="tel" placeholder="Informe seu telefone principal" className="sm:col-span-2" required />
          </div>
        </Step>

        <Step number="2" title="Endereço">
          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField label="CEP" value={formatCep(profile.cep)} onChange={(value) => update('cep', formatCep(value))} autoComplete="postal-code" inputMode="numeric" placeholder="00000-000" hint={cepStatus.message ? <span className={cepStatus.error ? 'text-red-600' : 'text-gaucho-green'}>{cepStatus.loading ? '⌛ ' : cepStatus.error ? '⚠ ' : '✓ '}{cepStatus.message}</span> : undefined} required />
            <ProfileField label="Endereço" value={profile.address} onChange={(value) => update('address', value)} autoComplete="address-line1" className="sm:col-span-2" required />
            <ProfileField label="Número" value={profile.number} onChange={(value) => update('number', value)} autoComplete="address-line2" required />
            <ProfileField label="Complemento" value={profile.complement} onChange={(value) => update('complement', value)} autoComplete="address-line2" placeholder="Opcional" />
            <ProfileField label="Bairro" value={profile.neighborhood} onChange={(value) => update('neighborhood', value)} autoComplete="address-level3" className="sm:col-span-2" required />
            <label className="grid gap-1.5 text-sm font-bold text-black/75"><span>Estado <Required /></span><select required value={profile.state} onChange={(event) => update('state', event.target.value)} autoComplete="address-level1" className={inputClass}><option value="">Selecione o estado</option>{STATES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <ProfileField label="Cidade" value={profile.city} onChange={(value) => update('city', value)} autoComplete="address-level2" required />
          </div>
        </Step>

        {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm font-bold text-gaucho-green">{message}</p>}
        <div className="mt-7 flex flex-wrap items-center gap-4"><button disabled={saving} className="w-full rounded-lg bg-gaucho-green px-6 py-4 font-black text-white disabled:opacity-50 md:max-w-sm">{saving ? 'Salvando…' : 'Salvar dados'}</button>{profile.complete && returnTo && <Link href={returnTo} className="font-bold text-gaucho-green">{returnTo.startsWith('/checkout') ? 'Voltar ao checkout →' : 'Continuar →'}</Link>}</div>
      </div>
    </form>
  );
}

const inputClass = 'rounded-lg border border-black/15 bg-white p-3 font-normal text-black outline-none transition focus:border-gaucho-green focus:ring-2 focus:ring-gaucho-green/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-black/60';

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <section className="relative border-l border-black/10 pb-10 pl-8 last:pb-0"><span className="absolute -left-4 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-sm text-black/35">{number}</span><h2 className="mb-6 text-xl font-black">{title}</h2>{children}</section>;
}

function Required() { return <span className="text-gaucho-red">*</span>; }

function ProfileField({ label, value, onChange, disabled = false, autoComplete, type = 'text', inputMode, placeholder, hint, className = '', required = false }: { label: string; value: string; onChange?: (value: string) => void; disabled?: boolean; autoComplete: string; type?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; placeholder?: string; hint?: React.ReactNode; className?: string; required?: boolean }) {
  return <label className={`grid gap-1.5 text-sm font-bold text-black/75 ${className}`}><span>{label} {required && <Required />}</span><input required={required} type={type} inputMode={inputMode} value={value} onChange={(event) => onChange?.(event.target.value)} disabled={disabled} autoComplete={autoComplete} placeholder={placeholder} className={inputClass} />{hint && <span className="text-xs font-bold">{hint}</span>}</label>;
}
