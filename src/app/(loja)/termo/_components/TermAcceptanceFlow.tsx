'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { downloadDocument } from '@/app/_shared/components/documents/documentFiles';
import { TermViewer } from '@/app/_shared/components/documents/TermSignatureKit';
import { primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { termLink, type CodeSent } from '@/app/_shared/services/account/termAcceptanceClient';
import { termDocument } from '@/app/_shared/services/documents/templates';
import { termSignatureOf } from '@/app/_shared/services/local/documents';
import { LocalError } from '@/app/_shared/services/local/mode';
import { consentText, termRequestConfig, type AcceptanceView } from '@/app/_shared/services/local/termAcceptance';

// Página do aceite eletrônico por link individual: ler, confirmar as duas declarações, validar a identidade com o
// código enviado ao contato do cadastro e pronto. Pensada para o celular e para quem tem pouca prática com tecnologia.
type Step = 'carregando' | 'erro' | 'ler' | 'codigo' | 'pronto' | 'recusado';
const steps = ['Leitura do termo', 'Validação da identidade', 'Termo formalizado'];
const box = 'rounded-2xl border border-gaucho-ink/10 bg-white p-4 shadow-sm sm:p-6';

export function TermAcceptanceFlow({ token }: { token: string }) {
  const [step, setStep] = useState<Step>('carregando');
  const [view, setView] = useState<AcceptanceView>();
  const [error, setError] = useState<{ message: string; code?: string }>();
  const [read, setRead] = useState(false);
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState<CodeSent>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [protocol, setProtocol] = useState('');
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const title = useRef<HTMLHeadingElement>(null);

  const fail = (caught: unknown) => setNotice(caught instanceof Error ? caught.message : 'Não foi possível concluir. Tente de novo.');
  useEffect(() => {
    // O token não fica no histórico de navegação compartilhado com terceiros: nenhuma chamada leva Referer.
    termLink.open(token).then(result => { setView(result); setStep('ler'); }).catch(caught => { setError({ message: caught instanceof Error ? caught.message : 'Link inválido.', code: caught instanceof LocalError ? caught.code : undefined }); setStep('erro'); });
  }, [token]);
  useEffect(() => { title.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);
  useEffect(() => { if (step !== 'codigo') return; const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, [step]);

  const doc = useMemo(() => view ? termDocument(view.values) : null, [view]);
  const index = step === 'ler' ? 0 : step === 'codigo' ? 1 : 2;
  const resendIn = sent ? Math.max(0, Math.ceil((Date.parse(sent.expiresAt) - termRequestConfig.codeMinutes * 60_000 + termRequestConfig.resendSeconds * 1000 - now) / 1000)) : 0;

  const requestCode = useCallback(async () => {
    setBusy(true); setNotice('');
    try { const result = await termLink.code(token); setSent(result); setCode(''); setNow(Date.now()); }
    catch (caught) { fail(caught); }
    finally { setBusy(false); }
  }, [token]);
  const goToCode = () => { setStep('codigo'); setNotice(''); if (!sent) void requestCode(); };
  const confirm = async () => {
    if (!view) return;
    setBusy(true); setNotice('');
    try { setProtocol(await termLink.confirm({ token, code, read, agree, version: view.version, contentHash: view.contentHash })); setStep('pronto'); }
    catch (caught) { fail(caught); if (caught instanceof LocalError && (caught.code === 'CODIGO_EXPIRADO' || caught.code === 'CODIGO_BLOQUEADO')) setCode(''); }
    finally { setBusy(false); }
  };
  const refuse = async () => {
    setBusy(true); setNotice('');
    try { await termLink.refuse(token, reason); setStep('recusado'); }
    catch (caught) { fail(caught); }
    finally { setBusy(false); }
  };
  // Cópia do documento formalizado para guardar (o original fica na área do aluno e no sistema).
  const saveCopy = () => view && void downloadDocument(termDocument({ ...view.values, code: protocol }, termSignatureOf(view.values, new Date().toISOString(), false, { identity: sent?.channel === 'EMAIL' ? 'OTP_EMAIL' : 'OTP_WHATSAPP', at: new Date().toISOString() }, protocol))).catch(fail);

  return <main className="min-h-[100dvh] bg-gaucho-paper pb-[max(2rem,env(safe-area-inset-bottom))] text-gaucho-ink">
    <div aria-hidden className="flex h-1.5"><span className="flex-1 bg-gaucho-green" /><span className="flex-1 bg-gaucho-gold" /><span className="flex-1 bg-gaucho-red" /></div>
    <header className="mx-auto flex max-w-3xl items-center gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow"><Image src="/assets/logo.jpg" alt="" width={48} height={48} className="h-[86%] w-[86%] object-contain mix-blend-multiply" /></span>
      <div className="min-w-0"><p className="font-label text-xs font-bold uppercase tracking-[.16em] text-gaucho-green">Grupo de Dança Coração Gaúcho</p><p className="font-display text-lg font-black leading-tight">Termo de Comprometimento</p></div>
    </header>
    <div className="mx-auto grid max-w-3xl gap-4 px-4 sm:px-6">
      {step !== 'carregando' && step !== 'erro' && step !== 'recusado' && <ol aria-label="Etapas" className="grid grid-cols-3 gap-1.5 pt-2">{steps.map((label, position) =>
        <li key={label} aria-current={position === index ? 'step' : undefined} className="grid gap-1"><span className={`h-1.5 rounded-full ${position <= index ? 'bg-gaucho-green' : 'bg-gaucho-ink/15'}`} /><span className={`text-[11px] font-bold leading-tight sm:text-xs ${position === index ? 'text-gaucho-green' : 'text-gaucho-ink/55'}`}>{position + 1}. {label}</span></li>)}</ol>}

      {step === 'carregando' && <p role="status" className={`${box} mt-4 text-center font-semibold`}>Abrindo o seu termo…</p>}

      {step === 'erro' && <section className={`${box} mt-4 grid gap-3`} aria-labelledby="erro-titulo">
        <h1 id="erro-titulo" ref={title} tabIndex={-1} className="font-display text-xl font-black outline-none">{error?.code === 'LINK_CONCLUIDO' ? 'Termo já formalizado' : error?.code === 'LINK_EXPIRADO' ? 'Link expirado' : error?.code === 'TERMO_ATUALIZADO' ? 'Termo atualizado' : 'Não foi possível abrir o termo'}</h1>
        <p>{error?.message}</p>
        <p className="text-sm text-gaucho-ink/70">Se precisar, fale com a equipe do Coração Gaúcho pelo WhatsApp ou na próxima aula.</p>
      </section>}

      {view && step === 'ler' && <>
        <section className={box} aria-labelledby="dados-titulo">
          <h1 id="dados-titulo" ref={title} tabIndex={-1} className="font-display text-xl font-black outline-none">Olá, {view.student.name.split(' ')[0]}!</h1>
          <p className="mt-1 text-sm text-gaucho-ink/75">Leia o seu termo com calma. Você não precisa desenhar assinatura: no fim, confirma o aceite e valida com um código.</p>
          <dl className="mt-4 grid gap-x-4 gap-y-2 rounded-xl bg-gaucho-paper/70 p-3 text-sm sm:grid-cols-2">
            {[['Nome', view.student.name], ['CPF', view.student.cpf || '—'], ['Curso', view.course], ['Turma', view.group], ['Unidade', view.city || '—'], ['Inscrição', `…${view.enrollment}`]].map(([label, value]) => <div key={label} className="min-w-0"><dt className="font-bold">{label}</dt><dd className="break-words">{value}</dd></div>)}
          </dl>
        </section>
        <section className={box} aria-label="Termo de comprometimento">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-black">Documento · versão {view.version}</h2><button type="button" className={`${secondary} min-h-11`} onClick={() => doc && void downloadDocument(doc).catch(fail)}>Baixar PDF</button></div>
          <TermViewer values={view.values} doc={doc} />
        </section>
        {view.missing.length > 0 && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Seu cadastro está incompleto ({view.missing.join(', ')}). Procure a equipe para atualizar antes do aceite.</p>}
        {!view.code && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Não há telefone nem e-mail no seu cadastro para enviar o código de segurança. Procure a equipe para atualizar o cadastro ou assinar o termo no papel.</p>}
        <section className={`${box} grid gap-3`} aria-label="Confirmação">
          {[[read, setRead, consentText[0]], [agree, setAgree, consentText[1]]].map(([checked, set, label]) =>
            <label key={label as string} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-gaucho-ink/10 p-3 text-base leading-snug has-[:checked]:border-gaucho-green has-[:checked]:bg-gaucho-green/5">
              <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-[#005b25]" checked={checked as boolean} onChange={event => (set as (value: boolean) => void)(event.target.checked)} /><span>{label as string}</span>
            </label>)}
          <button type="button" className={`${primary} min-h-12 text-base`} disabled={!read || !agree || !view.code || view.missing.length > 0} onClick={goToCode}>Confirmar aceite eletrônico</button>
          {!refusing ? <button type="button" className="min-h-11 text-sm font-bold text-gaucho-ink/70 underline underline-offset-4" onClick={() => setRefusing(true)}>Não concordo com o termo</button>
            : <div className="grid gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-semibold text-red-900">Você vai registrar que <b>não aceita</b> o termo. A equipe será avisada e vai entrar em contato. Sem o termo, a cota de ingressos fica bloqueada.</p>
              <label className="grid gap-1 text-sm font-semibold">Motivo (opcional)<textarea className="min-h-20 rounded-lg border border-gaucho-ink/20 bg-white p-2 text-base" maxLength={300} value={reason} onChange={event => setReason(event.target.value)} /></label>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" className={`${secondary} min-h-11`} disabled={busy} onClick={() => setRefusing(false)}>Voltar</button><button type="button" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gaucho-red px-4 text-sm font-bold text-white disabled:opacity-45" disabled={busy} onClick={() => void refuse()}>Registrar que não aceito</button></div>
            </div>}
        </section>
      </>}

      {view && step === 'codigo' && <section className={`${box} grid gap-4`} aria-labelledby="codigo-titulo">
        <h1 id="codigo-titulo" ref={title} tabIndex={-1} className="font-display text-xl font-black outline-none">Confirme que é você</h1>
        <p>{sent ? <>Enviamos um código de {termRequestConfig.codeDigits} números para o {sent.channel === 'WHATSAPP' ? 'WhatsApp' : 'e-mail'} <b>{sent.to}</b>. Ele vale por {termRequestConfig.codeMinutes} minutos.</> : <>Vamos enviar um código de segurança para o {view.code?.channel === 'WHATSAPP' ? 'WhatsApp' : 'e-mail'} <b>{view.code?.to}</b>, que está no seu cadastro.</>}</p>
        {sent?.demoCode && <p className="rounded-lg bg-gaucho-gold/30 p-3 text-sm"><b>Demonstração:</b> sem envio real, o código é <b className="tracking-widest">{sent.demoCode}</b>.</p>}
        <label className="grid gap-1.5 font-semibold">Código de segurança
          <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={termRequestConfig.codeDigits} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, termRequestConfig.codeDigits))}
            className="min-h-14 w-full max-w-xs rounded-xl border-2 border-gaucho-ink/20 bg-white px-4 text-center font-display text-3xl font-black tracking-[.4em] focus:border-gaucho-green focus:outline-none" aria-describedby="codigo-ajuda" />
        </label>
        <p id="codigo-ajuda" className="text-sm text-gaucho-ink/70">Não compartilhe este código com ninguém. A equipe nunca pede o código.</p>
        <button type="button" className={`${primary} min-h-12 text-base`} disabled={busy || code.length !== termRequestConfig.codeDigits || !sent} onClick={() => void confirm()}>{busy ? 'Confirmando…' : 'Confirmar aceite eletrônico'}</button>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <button type="button" className={`${secondary} min-h-11`} disabled={busy} onClick={() => { setStep('ler'); setNotice(''); }}>Voltar ao termo</button>
          <button type="button" className={`${secondary} min-h-11`} disabled={busy || resendIn > 0} onClick={() => void requestCode()}>{sent ? resendIn > 0 ? `Reenviar código em ${resendIn}s` : 'Reenviar código' : 'Enviar código'}</button>
        </div>
      </section>}

      {step === 'pronto' && <section className={`${box} grid gap-3 border-gaucho-green/40`} aria-labelledby="pronto-titulo">
        <h1 id="pronto-titulo" ref={title} tabIndex={-1} className="font-display text-2xl font-black text-gaucho-green outline-none">Termo formalizado! ❤️💚</h1>
        <p>Seu aceite eletrônico foi registrado com sucesso. Protocolo <b className="break-all">{protocol}</b>.</p>
        <p className="text-sm text-gaucho-ink/75">O documento fica disponível na sua área do aluno e enviaremos a confirmação no seu contato. A liberação da cota de ingressos segue as regras da turma.</p>
        <button type="button" className={`${secondary} min-h-11`} onClick={saveCopy}>Baixar uma cópia (PDF)</button>
      </section>}

      {step === 'recusado' && <section className={`${box} mt-4 grid gap-3`} aria-labelledby="recusa-titulo">
        <h1 id="recusa-titulo" ref={title} tabIndex={-1} className="font-display text-xl font-black outline-none">Registramos sua resposta</h1>
        <p>Você informou que não aceita o termo de comprometimento. A equipe do Coração Gaúcho vai entrar em contato para conversar.</p>
      </section>}

      {notice && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">{notice}</p>}
      <p className="pb-4 text-center text-xs text-gaucho-ink/55">Aceite eletrônico com validação por código. Não é assinatura digital com certificado ICP-Brasil.</p>
    </div>
  </main>;
}
