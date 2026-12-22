'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation, faClockRotateLeft, faTriangleExclamation, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { findAddressByCep } from '@/app/_shared/services/account/cepService';
import { sendClientInvite } from '@/app/_shared/services/account/clientInviteClient';
import { accessStatus, accessStatusLabels, canClient, clientStatus, clientStatusLabels, findDuplicates, internalEmail, pendingFields, pendingLabels, saveClient, studentOfClient, type ClientInput, type ClientSaveOptions, type ClientSaveResult } from '@/app/_shared/services/local/clients';
import { clearDraft, loadDraft, saveDraft, type Draft } from '@/app/_shared/services/local/drafts';
import { browserDataMode } from '@/app/_shared/services/local/mode';
import type { Account, LocalData } from '@/app/_shared/services/local/types';
import { birthDateFromBr, birthDateToBr, formatCpf, isGenericPhone, isValidCpf, isValidEmail, maskBirthDate, onlyDigits } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';
import { formatCep, formatPhone, masks } from './CourseKit';

// Formulário único do cadastro da pessoa (RN01.06). O contexto muda o título e os padrões: na inscrição, "Novo aluno" com
// o perfil de aluno marcado. Pagamento e turma são da inscrição e nunca entram aqui. Rascunho por operador e contexto.
export type ClientFormContext = 'cliente' | 'inscricao' | 'aluno' | 'regularizacao';
type Form = { name: string; cpf: string; birth: string; gender: string; phone: string; email: string; cep: string; address: string; number: string; complement: string; neighborhood: string; city: string; state: string; notes: string; provisional: boolean; provisionalReason: string; access: boolean; student: boolean; partner: string; sponsorOne: string; sponsorTwo: string };
const genders = [['MASCULINO', 'Masculino'], ['FEMININO', 'Feminino'], ['OUTRO', 'Outro'], ['NAO_INFORMADO', 'Prefiro não informar']];
const titles: Record<ClientFormContext, string> = { cliente: 'Cadastrar cliente', inscricao: 'Novo aluno', aluno: 'Novo aluno', regularizacao: 'Regularizar cadastro' };
const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

function startForm(data: LocalData, client: Account | undefined, initial: ClientInput | undefined, context: ClientFormContext): Form {
  const source = client ? { ...client.profile, email: internalEmail(client.profile.email) ? '' : client.profile.email, notes: client.notes ?? '' } : { ...initial };
  const status = client ? accessStatus(client) : 'SEM_ACESSO';
  return {
    name: source.name ?? '', cpf: formatCpf(source.cpf ?? ''), birth: birthDateToBr(source.birthDate), gender: source.gender ?? '', phone: formatPhone(source.phone ?? ''), email: source.email ?? '',
    cep: formatCep(source.cep ?? ''), address: source.address ?? '', number: source.number ?? '', complement: source.complement ?? '', neighborhood: source.neighborhood ?? '', city: source.city ?? '', state: source.state ?? '',
    notes: (source as { notes?: string }).notes ?? '', provisional: Boolean(client?.provisional), provisionalReason: client?.provisional?.reason ?? '',
    access: status === 'ATIVO' || status === 'CONVITE_PENDENTE', student: client ? Boolean(studentOfClient(data, client.id)) : context === 'inscricao' || context === 'aluno',
    partner: '', sponsorOne: '', sponsorTwo: ''
  };
}

// Problemas por campo, iguais aos do servidor (que confere de novo).
function problemsOf(form: Form, editingCpf: boolean) {
  const out: Partial<Record<keyof Form, string>> = {};
  const cpf = onlyDigits(form.cpf), phone = onlyDigits(form.phone);
  if (form.name.trim().split(/\s+/).filter(Boolean).length < 2) out.name = 'Informe nome e sobrenome.';
  if (editingCpf && (cpf || !form.provisional) && !isValidCpf(cpf)) out.cpf = cpf ? 'CPF inválido: confira os dígitos.' : 'Informe o CPF (ou marque cadastro provisório).';
  if (phone || !form.provisional) { if (phone.length < 10) out.phone = 'Informe o WhatsApp com DDD.'; else if (isGenericPhone(phone)) out.phone = 'Número de preenchimento: informe o WhatsApp real.'; }
  if (form.email && !isValidEmail(form.email)) out.email = 'E-mail inválido.';
  if (form.access && !form.email) out.email = 'Obrigatório para liberar o acesso à plataforma.';
  if (form.birth && birthDateFromBr(form.birth) === '') out.birth = 'Use DD/MM/AAAA.';
  if (form.birth && birthDateFromBr(form.birth) === 'invalida') out.birth = 'Data inexistente.';
  if (form.provisional && form.provisionalReason.trim().length < 5) out.provisionalReason = 'Explique o motivo (ex.: importação antiga sem CPF).';
  return out;
}

export function ClientDialog({ data, client, initial, context = 'cliente', onClose, onSaved, onExisting }: {
  data: LocalData; client?: Account; initial?: ClientInput; context?: ClientFormContext;
  onClose: () => void; onSaved: (message: string, id: string, result?: ClientSaveResult) => void; onExisting?: (id: string) => void;
}) {
  const action = useLocalAction();
  const [form, setForm] = useState<Form>(() => startForm(data, client, initial, context));
  const [tried, setTried] = useState(false);
  const status = client ? accessStatus(client) : 'SEM_ACESSO';
  const student = client ? studentOfClient(data, client.id) : undefined;
  const can = { cpf: !client?.profile.cpf || canClient(data, 'cpf'), access: canClient(data, 'acesso'), student: canClient(data, 'aluno'), provisional: canClient(data, 'provisorio') };
  const set = (key: keyof Form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = key === 'birth' ? maskBirthDate(event.target.value) : masks[key as string]?.(event.target.value) ?? event.target.value;
    setForm(current => ({ ...current, [key]: value }));
  };
  const toggle = (key: 'provisional' | 'access' | 'student') => (event: React.ChangeEvent<HTMLInputElement>) => setForm(current => ({ ...current, [key]: event.target.checked }));
  const problems = problemsOf(form, can.cpf);
  const shown = tried ? problems : {};
  const duplicates = useMemo(() => findDuplicates(data, { id: client?.id, cpf: form.cpf, phone: form.phone, email: form.email, name: form.name }), [data, client?.id, form.cpf, form.phone, form.email, form.name]);
  const blockedByCpf = Boolean(duplicates.cpf);

  // Rascunho: isolado por operador e contexto; nada é criado até salvar.
  const operator = data.staff?.userId ?? data.staff?.role ?? 'equipe';
  const draftKey = client ? `cliente-${client.id}` : `cliente-novo-${context}`;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [savedAt, setSavedAt] = useState('');
  const start = useRef(JSON.stringify(form));
  const resolved = useRef(false);
  useEffect(() => {
    let alive = true;
    void loadDraft(operator, draftKey).then(found => { if (!alive) return; if (found && JSON.stringify(found.data) !== start.current) setDraft(found); else resolved.current = true; });
    return () => { alive = false; };
  }, [operator, draftKey]);
  useEffect(() => {
    if (!resolved.current || draft || JSON.stringify(form) === start.current) return;
    const timer = setTimeout(() => { void saveDraft(operator, draftKey, form).then(() => setSavedAt(new Date().toISOString())); }, 1200);
    return () => clearTimeout(timer);
  }, [form, draft, operator, draftKey]);
  const resume = () => { if (draft) setForm(current => ({ ...current, ...draft.data } as Form)); setDraft(null); resolved.current = true; };
  const discard = () => { void clearDraft(operator, draftKey); setDraft(null); resolved.current = true; };
  const fresh = () => { void clearDraft(operator, draftKey); setForm(startForm(data, client, initial, context)); setSavedAt(''); setTried(false); };

  // CEP completo: busca no ViaCEP e preenche rua, bairro, cidade e UF (o que a equipe digitou à mão fica).
  const cepDigits = onlyDigits(form.cep);
  const looked = useRef(onlyDigits(form.cep));
  const [cepStatus, setCepStatus] = useState<{ text: string; error?: boolean } | null>(null);
  useEffect(() => {
    if (browserDataMode || cepDigits.length !== 8 || cepDigits === looked.current) { if (cepDigits.length < 8) setCepStatus(null); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setCepStatus({ text: 'Buscando endereço…' });
      findAddressByCep(cepDigits, controller.signal).then(found => {
        looked.current = cepDigits;
        if (!found.city) { setCepStatus({ text: 'CEP sem endereço cadastrado. Preencha os campos abaixo.', error: true }); return; }
        setForm(current => onlyDigits(current.cep) !== cepDigits ? current : { ...current, address: found.address || current.address, neighborhood: found.neighborhood || current.neighborhood, city: found.city, state: found.state });
        setCepStatus({ text: found.address ? 'Endereço preenchido pelo CEP. Confira e informe o número.' : 'Cidade preenchida pelo CEP: informe rua e bairro.' });
      }).catch(caught => { if (!controller.signal.aborted) { looked.current = cepDigits; setCepStatus({ text: `${(caught as Error).message} Preencha manualmente.`, error: true }); } });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cepDigits]);

  const needsInvite = form.access && status !== 'ATIVO' && status !== 'CONVITE_PENDENTE' && status !== 'DESATIVADO';
  const formId = 'cadastro-cliente';
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.keys(problems).length || blockedByCpf) return;
    const birthDate = form.birth ? birthDateFromBr(form.birth) : '';
    const input: ClientInput = { id: client?.id, name: form.name, cpf: form.cpf, birthDate, gender: form.gender, phone: form.phone, email: form.email, cep: form.cep, address: form.address, number: form.number, complement: form.complement, neighborhood: form.neighborhood, city: form.city, state: form.state, notes: form.notes, provisional: form.provisional, provisionalReason: form.provisionalReason };
    const options: ClientSaveOptions = { access: needsInvite, student: form.student && !student, ...(form.student && !student ? { studentExtra: { partner: form.partner, sponsorOne: form.sponsorOne, sponsorTwo: form.sponsorTwo } } : {}), context: context === 'inscricao' ? 'inscricao' : context === 'aluno' ? 'aluno' : context === 'regularizacao' ? 'regularizacao' : 'cliente' };
    void action.run(async () => {
      const result = await saveClient(input, options);
      let invite = '';
      if (result.invite) {
        // O cadastro já está salvo: se o e-mail falhar, a equipe reenvia em Acesso à plataforma.
        try { const sent = await sendClientInvite(result.id); invite = sent.delivered ? ` Convite enviado para ${sent.email}.` : ` O convite não saiu (${sent.error ?? 'falha no envio'}): reenvie em Gerenciar acesso.${sent.link ? ` Link: ${sent.link}` : ''}`; }
        catch (caught) { invite = ` O convite não saiu (${(caught as Error).message}): reenvie em Gerenciar acesso.`; }
      }
      return { result, invite };
    }).then(outcome => {
      if (!outcome) return;
      void clearDraft(operator, draftKey);
      const { result, invite } = outcome;
      const studentText = result.studentId && !student && form.student ? ' Perfil de aluno criado: já aparece na busca da inscrição.' : '';
      onSaved(`${form.name} ${client ? 'atualizado' : 'cadastrado'}.${studentText}${invite}${result.warnings.length ? ` Atenção: ${result.warnings.join(' ')}` : ''}`, result.id, result);
    });
  };

  const situation = client ? clientStatus(client) : null;
  const error = (key: keyof Form) => shown[key] ? <span id={`cliente-${key}-erro`} role="alert" className="text-xs font-bold text-red-700">{shown[key]}</span> : null;
  const invalid = (key: keyof Form) => shown[key] ? { 'aria-invalid': true, 'aria-describedby': `cliente-${key}-erro` } : {};
  const subtitle = client
    ? `${client.profile.name} · ${clientStatusLabels[situation!]}${student ? ' · também é aluno: os dados do aluno e das inscrições acompanham' : ''}`
    : context === 'inscricao' ? 'Cadastro central da pessoa, já como aluno. Turma e pagamento ficam na inscrição.' : 'Cadastro central da pessoa. Não gera inscrição, cobrança, ingresso nem termo.';
  return <AdminDialog wide title={client ? (context === 'regularizacao' || client.provisional ? 'Regularizar cadastro' : 'Editar cliente') : titles[context]} subtitle={subtitle} busy={action.busy} onClose={onClose}
    footer={<><span className="mr-auto text-xs text-[var(--muted)]" aria-live="polite">{savedAt ? `Rascunho salvo às ${new Date(savedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}</span>
      <button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Fechar</button>
      <button form={formId} className={primary} disabled={action.busy || blockedByCpf}><FontAwesomeIcon icon={faUserPlus} className="mr-2" aria-hidden="true" />{action.busy ? 'Salvando…' : client ? 'Salvar alterações' : context === 'inscricao' || context === 'aluno' ? 'Cadastrar aluno' : 'Cadastrar cliente'}</button></>}>
    <form id={formId} onSubmit={submit} noValidate className="grid gap-5">
      {draft && <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
        <FontAwesomeIcon icon={faClockRotateLeft} aria-hidden="true" /><span className="min-w-0 flex-1">Há um rascunho deste cadastro de {when(draft.at)}.</span>
        <button type="button" className={secondary} onClick={resume}>Continuar rascunho</button><button type="button" className={secondary} onClick={discard}>Descartar</button>
      </div>}
      {client?.provisional && <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><b>Cadastro provisório</b> ({client.provisional.reason}). Pendente: {pendingFields(client.profile).map(item => pendingLabels[item]).join(', ') || 'nada: desmarque "provisório" para regularizar'}.</p>}
      <fieldset className="grid gap-3 sm:grid-cols-6"><legend className="mb-2 font-display text-lg font-black">Dados pessoais</legend>
        <div className="grid gap-1 sm:col-span-4"><Field label="Nome completo *" autoComplete="off" maxLength={100} value={form.name} onChange={set('name')} {...invalid('name')} />{error('name')}</div>
        <div className="grid gap-1 sm:col-span-2"><Field label="Data de nascimento" inputMode="numeric" autoComplete="off" placeholder="DD/MM/AAAA" maxLength={10} value={form.birth} onChange={set('birth')} {...invalid('birth')} />{error('birth')}</div>
        <div className="grid gap-1 sm:col-span-2"><Field label={form.provisional ? 'CPF' : 'CPF *'} inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={form.cpf} onChange={set('cpf')} disabled={!can.cpf} title={!can.cpf ? 'Seu perfil não pode alterar o CPF.' : undefined} {...invalid('cpf')} />{error('cpf')}</div>
        <div className="grid gap-1 sm:col-span-2"><Field label={form.provisional ? 'WhatsApp' : 'WhatsApp *'} inputMode="tel" autoComplete="off" placeholder="(48) 99999-0000" value={form.phone} onChange={set('phone')} {...invalid('phone')} />{error('phone')}</div>
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold sm:col-span-2">Gênero<select className={inputStyle} value={form.gender} onChange={set('gender')}><option value="">Não informado</option>{genders.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <div className="grid gap-1 sm:col-span-6"><Field label={form.access ? 'E-mail *' : 'E-mail'} type="email" autoComplete="off" maxLength={120} value={form.email} onChange={set('email')} placeholder={form.access ? 'Obrigatório para o acesso à plataforma' : 'Opcional sem acesso à plataforma'} {...invalid('email')} />{error('email')}</div>
      </fieldset>
      {duplicates.cpf && <div role="alert" className="grid gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">
        <p><FontAwesomeIcon icon={faCircleExclamation} className="mr-2" aria-hidden="true" /><b>CPF já cadastrado:</b> {duplicates.cpf.profile.name} · {clientStatusLabels[clientStatus(duplicates.cpf)]} · {accessStatusLabels[accessStatus(duplicates.cpf)]}{studentOfClient(data, duplicates.cpf.id) ? ' · aluno' : ''}. Use o cadastro existente.</p>
        {onExisting && <div><button type="button" className={secondary} onClick={() => onExisting(duplicates.cpf!.id)}>{context === 'inscricao' || context === 'aluno' ? 'Usar este cadastro' : 'Ver e editar o cadastro existente'}</button></div>}
      </div>}
      {duplicates.phone.length > 0 && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" aria-hidden="true" />Este WhatsApp também está em: {duplicates.phone.map(item => item.profile.name).join(', ')}. Pode ser da família ou do casal: os cadastros continuam separados.</p>}
      {!duplicates.cpf && duplicates.names.length > 0 && <p role="status" className="rounded-xl border border-[var(--line)] bg-[var(--soft)] p-3 text-sm">Nomes parecidos já cadastrados: {duplicates.names.map(item => `${item.profile.name}${item.profile.cpf ? ` (CPF final ${item.profile.cpf.slice(-2)})` : ''}`).join('; ')}. Confira se não é a mesma pessoa.</p>}
      {duplicates.email && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">Este e-mail já é de {duplicates.email.profile.name}. Cada conta de acesso precisa de um e-mail próprio.</p>}
      {duplicates.staffEmail && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">Este e-mail é de um usuário da equipe.</p>}
      <details className="rounded-xl border border-[var(--line)] p-4" open={Boolean(client?.profile.cep || initial?.cep)}>
        <summary className="cursor-pointer font-display text-lg font-black">Endereço <span className="text-sm font-normal text-[var(--muted)]">(opcional)</span></summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2"><Field label="CEP" inputMode="numeric" autoComplete="off" placeholder="00000-000" value={form.cep} onChange={set('cep')} aria-describedby="cliente-cep-status" /><p id="cliente-cep-status" role="status" className={`mt-1 min-h-4 text-xs font-semibold ${cepStatus?.error ? 'text-red-700' : 'text-[var(--muted)]'}`}>{cepStatus?.text ?? ''}</p></div>
          <div className="sm:col-span-4"><Field label="Rua" autoComplete="off" maxLength={120} value={form.address} onChange={set('address')} /></div>
          <div className="sm:col-span-2"><Field label="Número" autoComplete="off" maxLength={10} value={form.number} onChange={set('number')} /></div>
          <div className="sm:col-span-4"><Field label="Complemento" autoComplete="off" maxLength={60} value={form.complement} onChange={set('complement')} /></div>
          <div className="sm:col-span-3"><Field label="Bairro" autoComplete="off" maxLength={60} value={form.neighborhood} onChange={set('neighborhood')} /></div>
          <div className="sm:col-span-2"><Field label="Cidade" autoComplete="off" maxLength={60} value={form.city} onChange={set('city')} /></div>
          <Field label="UF" autoComplete="off" placeholder="SC" value={form.state} onChange={set('state')} />
        </div>
      </details>
      <label className="grid gap-1.5 text-sm font-semibold">Observações<textarea className={`${inputStyle} min-h-20`} maxLength={1000} value={form.notes} onChange={set('notes')} placeholder="Uso interno da equipe" /></label>
      <fieldset className="grid gap-3 rounded-xl border border-[var(--line)] p-4"><legend className="px-1 font-display text-lg font-black">Perfis</legend>
        <label className={`flex items-start gap-3 text-sm font-semibold ${!can.access ? 'opacity-60' : ''}`}><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#005b25]" checked={form.access} disabled={!can.access || status === 'ATIVO' || status === 'DESATIVADO'} onChange={toggle('access')} />
          <span>Liberar acesso à plataforma<span className="block text-xs font-normal text-[var(--muted)]">{status === 'ATIVO' ? 'Acesso ativo. Desative ou reenvie o link em Gerenciar acesso.' : status === 'DESATIVADO' ? 'Acesso desativado: reative em Gerenciar acesso.' : status === 'CONVITE_PENDENTE' ? 'Convite pendente. Reenvie em Gerenciar acesso, se preciso.' : 'Envia um convite por e-mail para a pessoa criar a própria senha. Sem acesso, ela ainda se inscreve, compra e recebe WhatsApp.'}</span></span></label>
        <label className={`flex items-start gap-3 text-sm font-semibold ${!can.student ? 'opacity-60' : ''}`}><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#005b25]" checked={form.student} disabled={!can.student || Boolean(student)} onChange={toggle('student')} />
          <span>Cadastrar também como aluno<span className="block text-xs font-normal text-[var(--muted)]">{student ? 'Já é aluno. O perfil de aluno não é removido por aqui (preserva o histórico).' : 'Disponível na busca de inscrições. Não cria inscrição, pagamento, termo, crachá nem ingresso.'}</span></span></label>
        {form.student && !student && <div className="grid gap-3 rounded-lg bg-[var(--soft)] p-3 sm:grid-cols-3"><p className="text-sm font-bold sm:col-span-3">Par e padrinhos <span className="font-normal text-[var(--muted)]">(opcional, dá para completar depois em Alunos)</span></p>
          <Field label="Nome do par" autoComplete="off" maxLength={100} value={form.partner} onChange={set('partner')} />
          <Field label="Padrinho ou madrinha 1" autoComplete="off" maxLength={100} value={form.sponsorOne} onChange={set('sponsorOne')} />
          <Field label="Padrinho ou madrinha 2" autoComplete="off" maxLength={100} value={form.sponsorTwo} onChange={set('sponsorTwo')} /></div>}
        {can.provisional && <div className="grid gap-2">
          <label className="flex items-start gap-3 text-sm font-semibold"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#005b25]" checked={form.provisional} onChange={toggle('provisional')} />
            <span>Cadastro provisório (sem CPF ou WhatsApp)<span className="block text-xs font-normal text-[var(--muted)]">Só para registros antigos ou importados. Não invente números: deixe em branco e regularize depois.</span></span></label>
          {form.provisional && <div className="grid gap-1"><Field label="Motivo *" maxLength={300} value={form.provisionalReason} onChange={set('provisionalReason')} {...invalid('provisionalReason')} />{error('provisionalReason')}</div>}
        </div>}
      </fieldset>
      {tried && Object.keys(problems).length > 0 && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">Confira os campos destacados.</p>}
      <Feedback error={action.error} message={action.message} />
      {!client && <div><button type="button" className="text-xs font-bold text-[var(--muted)] underline" onClick={fresh}>Limpar e começar um novo cadastro</button></div>}
    </form>
  </AdminDialog>;
}
