'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { downloadAcceptance, signatureSource } from '@/app/_shared/components/documents/documentFiles';
import { SignatureModal, TermViewer } from '@/app/_shared/components/documents/TermSignatureKit';
import { Feedback, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { dueLabel } from '@/app/_shared/services/local/deadlines';
import { signedTermDocument, termHash, termPreview } from '@/app/_shared/services/local/documents';
import { submitTermSignature } from '@/app/_shared/services/local/termClient';
import type { Acceptance, Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { currentAcceptance, maySign } from '@/app/_shared/services/local/workflow';
import { consentText, quotaSituation, refuseOwnTerm } from '@/app/_shared/services/local/termAcceptance';
import { deliveryLabels as quotaLabels } from '@/app/_shared/services/local/courseRules';
import { methodLabels, methodOf, termState } from '@/app/_shared/services/local/termNotices';

const successText = 'Termo formalizado com sucesso! Seu compromisso foi registrado. Estamos muito felizes em ter você fazendo parte da família Coração Gaúcho.';

function SignedCard({ acceptance, title, enrollment, quota }: { acceptance: Acceptance; title: string; enrollment: Enrollment; quota?: string }) {
  const [open, setOpen] = useState(false);
  const action = useLocalAction();
  const doc = signedTermDocument(acceptance);
  const physical = acceptance.document?.physicalId ? enrollment.physicalTerms?.find(item => item.id === acceptance.document?.physicalId) : undefined;
  if (!acceptance.document) return <Panel title={title}><p>Termo da versão {acceptance.version} registrado {acceptance.channel === 'PAPEL' ? 'em papel pela equipe' : ''} em {localDate(acceptance.signedAt)}.</p>{quota && <p className="text-sm font-semibold">{quota}</p>}</Panel>;
  return <Panel title={title}>
    <p>Seu termo está regularizado. Você poderá consultar ou baixar o documento sempre que desejar.</p>
    <dl className="grid gap-x-4 gap-y-1 rounded-lg bg-gaucho-paper/70 p-3 text-sm sm:grid-cols-2">
      <div><dt className="inline font-bold">Modalidade: </dt><dd className="inline">{methodLabels[methodOf(acceptance)]}</dd></div>
      <div><dt className="inline font-bold">Formalizado em: </dt><dd className="inline">{localDate(acceptance.signedAt)}</dd></div>
      <div><dt className="inline font-bold">Protocolo: </dt><dd className="inline font-mono">{acceptance.document.code}</dd></div>
      <div><dt className="inline font-bold">Versão: </dt><dd className="inline">{acceptance.version}</dd></div>
      {quota && <div className="sm:col-span-2"><dt className="inline font-bold">Ingressos: </dt><dd className="inline">{quota}</dd></div>}
    </dl>
    <div className="flex flex-wrap gap-2">
      {doc && <button type="button" className={`${secondary} min-h-11`} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? 'Fechar termo' : 'Visualizar documento'}</button>}
      <button type="button" className={`${primary} min-h-11`} disabled={action.busy} onClick={() => void action.run(() => downloadAcceptance(acceptance, doc, physical))}>{physical ? 'Baixar termo físico' : 'Baixar PDF'}</button>
    </div>
    <Feedback error={action.error} />
    {open && <TermViewer doc={doc} signature={signatureSource(acceptance)} />}
  </Panel>;
}

export function TermSigning({ group, enrollment, data, returnTo }: { group: Group; enrollment: Enrollment; data: LocalData; returnTo: string }) {
  const [step, setStep] = useState<'status' | 'ler' | 'assinar'>('status');
  const [read, setRead] = useState(false);
  const [agree, setAgree] = useState(false);
  const checked = read && agree;
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);
  const action = useLocalAction();
  const [error, setError] = useState('');
  const reading = useRef<HTMLDivElement>(null);
  const term = data.terms.at(-1);
  const signed = currentAcceptance(data, enrollment);
  const earlier = enrollment.terms.filter(item => item.version !== term?.version);
  const history = earlier.length > 0 && <details className="rounded-xl border border-gaucho-ink/10 bg-white p-4"><summary className="cursor-pointer font-bold">Versões assinadas anteriormente</summary>
    <div className="mt-3 grid gap-3">{earlier.map(item => <SignedCard key={item.version} acceptance={item} enrollment={enrollment} title={`Versão ${item.version}`} />)}</div></details>;
  const cancel = useCallback(() => { setStep('ler'); setError(''); }, []);
  // A leitura abre abaixo do aviso: leva a pessoa até ela (no celular ficava fora da tela e parecia que nada abriu).
  useEffect(() => { if (step === 'ler') reading.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [step]);
  if (signed) return <>
    {success && <p role="status" className="rounded-xl border border-gaucho-green/30 bg-gaucho-green/10 p-4 font-semibold text-gaucho-green">{successText}</p>}
    <SignedCard acceptance={signed} enrollment={enrollment} quota={quotaLabels[quotaSituation(data, enrollment)]} title="Termo de Compromisso regularizado" />{history}
  </>;
  if (!term || !maySign(group, enrollment)) return <><Panel title="Termo de Compromisso"><p>{enrollment.status !== 'ATIVA' ? 'Esta inscrição não está ativa, então o termo não pode ser assinado.' : !term ? 'O termo ainda não foi publicado pela equipe.' : `A assinatura online abre ao fim da primeira aula${group.lessons[0] ? `, em ${localDate(group.lessons[0].date)}` : ''}. Se precisar assinar antes, peça à equipe para liberar.`}</p></Panel>{history}</>;
  const preview = termPreview(data, enrollment);
  const late = enrollment.termPlan && Date.parse(enrollment.termPlan.dueAt) < Date.now();
  const state = termState(data, enrollment);
  const physicalPending = state === 'FISICO_PENDENTE';
  const accept = () => void action.run(async () => {
    setError('');
    if (!preview) return;
    try {
      await submitTermSignature({ enrollmentId: enrollment.id, version: term.version, contentHash: await termHash(preview.values), accepted: checked, read, signature: '', mode: 'ACEITE' });
      setSuccess(true); setStep('status');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível registrar o aceite.'); throw caught; }
  });
  const refuse = () => void action.run(async () => { await refuseOwnTerm(enrollment.id, reason); setRefusing(false); setStep('status'); }, 'Registramos que você não aceita o termo. A equipe vai entrar em contato.');
  const confirm = (signature: string) => void action.run(async () => {
    setError('');
    if (!preview) return;
    try {
      await submitTermSignature({ enrollmentId: enrollment.id, version: term.version, contentHash: await termHash(preview.values), accepted: checked, read, signature });
      setSuccess(true); setStep('status');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível registrar a assinatura.'); throw caught; }
  });
  return <>
    <Panel title="Termo de Compromisso">
      {earlier.length > 0 && <p className="rounded-lg bg-gaucho-gold/25 p-3 text-sm font-semibold">Uma nova versão do termo foi publicada. Leia e assine a versão {term.version} para manter sua inscrição em dia. As assinaturas anteriores continuam válidas no histórico.</p>}
      {enrollment.termPlan && <p className={`rounded-lg p-3 text-sm font-semibold ${late ? 'bg-red-50 text-red-800' : 'bg-gaucho-gold/20'}`}>Prazo para a assinatura: {dueLabel(enrollment.termPlan)}{late ? ' · prazo encerrado, fale com a equipe' : ''}</p>}
      <p className="font-bold text-amber-800">{physicalPending ? 'Termo físico recebido: aguardando a validação da equipe.' : state === 'RECUSADO' ? 'Você registrou que não aceita o termo. A equipe vai entrar em contato; se mudar de ideia, pode aceitar abaixo.' : 'Termo de compromisso pendente.'}</p>
      <p>Para concluir esta etapa da sua inscrição, leia o Termo de Compromisso e formalize: assinando com o dedo ou o mouse, ou com o aceite eletrônico (sem desenhar). Os ingressos só são liberados com o termo formalizado.</p>
      {step === 'status' && !physicalPending && <button type="button" className={`${primary} min-h-11`} onClick={() => setStep('ler')}>Ler o termo</button>}
      <Feedback error={step === 'status' ? action.error : ''} message={step === 'status' ? action.message : ''} />
    </Panel>
    {step !== 'status' && !preview && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-900">Não foi possível carregar o termo desta turma. Atualize a página ou fale com a equipe.</p>}
    {step !== 'status' && preview && <div ref={reading} className="scroll-mt-28 pb-24 sm:pb-20"><Panel title={`Termo de Compromisso · versão ${term.version}`}>
      {preview.missing.length > 0 && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
        <p className="font-semibold">Para assinar, complete seu cadastro: falta {preview.missing.join(', ')}.</p>
        <Link className="mt-2 inline-block font-bold underline" href={`/minha-conta/perfil?returnTo=${encodeURIComponent(returnTo)}&incompleto=1`}>Atualizar meu cadastro</Link>
      </div>}
      <TermViewer values={preview.values} doc={preview.document} />
      {([[read, setRead, consentText[0]], [agree, setAgree, consentText[1]]] as const).map(([value, set, label]) => <label key={label} className="flex min-h-11 items-start gap-3 rounded-lg border border-gaucho-ink/15 p-3 text-sm font-semibold">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-gaucho-green" checked={value} onChange={event => set(event.target.checked)} />
        <span>{label}</span>
      </label>)}
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        <button type="button" className={`${primary} min-h-11`} disabled={!checked || preview.missing.length > 0 || action.busy} onClick={accept}>Confirmar aceite eletrônico</button>
        <button type="button" className={`${secondary} min-h-11`} disabled={!checked || preview.missing.length > 0} onClick={() => { setError(''); setStep('assinar'); }}>Prefiro assinar com o dedo ou mouse</button>
        <button type="button" className={`${secondary} min-h-11`} onClick={() => { setStep('status'); setRead(false); setAgree(false); }}>Voltar</button>
      </div>
      {!checked && preview.missing.length === 0 && <p className="text-xs text-gaucho-ink/70">Marque as duas declarações para confirmar o aceite ou abrir o quadro de assinatura.</p>}
      {error && step === 'ler' && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">{error}</p>}
      {state !== 'RECUSADO' && (!refusing ? <button type="button" className="min-h-11 justify-self-start text-sm font-bold text-gaucho-ink/70 underline underline-offset-4" onClick={() => setRefusing(true)}>Não concordo com o termo</button>
        : <div className="grid gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm font-semibold text-red-900">Você vai registrar que não aceita o termo. A equipe será avisada. O termo continua como pendência na sua inscrição.</p>
          <label className="grid gap-1 text-sm font-semibold">Motivo (opcional)<textarea className="min-h-20 rounded-lg border border-gaucho-ink/20 bg-white p-2" maxLength={300} value={reason} onChange={event => setReason(event.target.value)} /></label>
          <div className="flex flex-wrap gap-2"><button type="button" className={`${secondary} min-h-11`} disabled={action.busy} onClick={() => setRefusing(false)}>Voltar</button><button type="button" className="inline-flex min-h-11 items-center rounded-lg bg-gaucho-red px-4 text-sm font-bold text-white disabled:opacity-45" disabled={action.busy} onClick={refuse}>Registrar que não aceito</button></div>
        </div>)}
    </Panel></div>}
    {step === 'assinar' && preview && <SignatureModal values={preview.values} busy={action.busy} error={error} onCancel={cancel} onConfirm={confirm} />}
    {history}
  </>;
}
