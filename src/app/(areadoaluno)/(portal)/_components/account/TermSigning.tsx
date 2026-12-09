'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { downloadAcceptance, signatureSource } from '@/app/_shared/components/documents/documentFiles';
import { SignatureModal, termDeclaration as declaration, TermViewer } from '@/app/_shared/components/documents/TermSignatureKit';
import { Feedback, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { dueLabel } from '@/app/_shared/services/local/deadlines';
import { signedTermDocument, termHash, termPreview } from '@/app/_shared/services/local/documents';
import { submitTermSignature } from '@/app/_shared/services/local/termClient';
import type { Acceptance, Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { currentAcceptance, maySign } from '@/app/_shared/services/local/workflow';

const successText = 'Termo assinado com sucesso! Seu compromisso foi registrado. Estamos muito felizes em ter você fazendo parte da família Coração Gaúcho.';

function SignedCard({ acceptance, title }: { acceptance: Acceptance; title: string }) {
  const [open, setOpen] = useState(false);
  const action = useLocalAction();
  const doc = signedTermDocument(acceptance);
  if (!acceptance.document) return <Panel title={title}><p>Termo da versão {acceptance.version} registrado {acceptance.channel === 'PAPEL' ? 'em papel pela equipe' : ''} em {localDate(acceptance.signedAt)}.</p></Panel>;
  return <Panel title={title}>
    <p>Seu termo foi assinado com sucesso. Você poderá consultar ou baixar o documento sempre que desejar.</p>
    <p className="text-sm text-gaucho-ink/70">Versão {acceptance.version} · assinado em {localDate(acceptance.signedAt)} · código <span className="font-mono">{acceptance.document.code}</span></p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={secondary} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? 'Fechar termo' : 'Visualizar termo'}</button>
      <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => downloadAcceptance(acceptance, doc))}>Baixar PDF</button>
    </div>
    <Feedback error={action.error} />
    {open && <TermViewer doc={doc} signature={signatureSource(acceptance)} />}
  </Panel>;
}

export function TermSigning({ group, enrollment, data, returnTo }: { group: Group; enrollment: Enrollment; data: LocalData; returnTo: string }) {
  const [step, setStep] = useState<'status' | 'ler' | 'assinar'>('status');
  const [checked, setChecked] = useState(false);
  const [success, setSuccess] = useState(false);
  const action = useLocalAction();
  const [error, setError] = useState('');
  const reading = useRef<HTMLDivElement>(null);
  const term = data.terms.at(-1);
  const signed = currentAcceptance(data, enrollment);
  const earlier = enrollment.terms.filter(item => item.version !== term?.version);
  const history = earlier.length > 0 && <details className="rounded-xl border border-gaucho-ink/10 bg-white p-4"><summary className="cursor-pointer font-bold">Versões assinadas anteriormente</summary>
    <div className="mt-3 grid gap-3">{earlier.map(item => <SignedCard key={item.version} acceptance={item} title={`Versão ${item.version}`} />)}</div></details>;
  const cancel = useCallback(() => { setStep('ler'); setError(''); }, []);
  // A leitura abre abaixo do aviso: leva a pessoa até ela (no celular ficava fora da tela e parecia que nada abriu).
  useEffect(() => { if (step === 'ler') reading.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [step]);
  if (signed) return <>
    {success && <p role="status" className="rounded-xl border border-gaucho-green/30 bg-gaucho-green/10 p-4 font-semibold text-gaucho-green">{successText}</p>}
    <SignedCard acceptance={signed} title="Termo de Compromisso assinado" />{history}
  </>;
  if (!term || !maySign(group, enrollment)) return <><Panel title="Termo de Compromisso"><p>{enrollment.status !== 'ATIVA' ? 'Esta inscrição não está ativa, então o termo não pode ser assinado.' : !term ? 'O termo ainda não foi publicado pela equipe.' : `A assinatura online abre ao fim da primeira aula${group.lessons[0] ? `, em ${localDate(group.lessons[0].date)}` : ''}. Se precisar assinar antes, peça à equipe para liberar.`}</p></Panel>{history}</>;
  const preview = termPreview(data, enrollment);
  const late = enrollment.termPlan && Date.parse(enrollment.termPlan.dueAt) < Date.now();
  const confirm = (signature: string) => void action.run(async () => {
    setError('');
    if (!preview) return;
    try {
      await submitTermSignature({ enrollmentId: enrollment.id, version: term.version, contentHash: await termHash(preview.values), accepted: checked, signature });
      setSuccess(true); setStep('status');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível registrar a assinatura.'); throw caught; }
  });
  return <>
    <Panel title="Termo de Compromisso">
      {earlier.length > 0 && <p className="rounded-lg bg-gaucho-gold/25 p-3 text-sm font-semibold">Uma nova versão do termo foi publicada. Leia e assine a versão {term.version} para manter sua inscrição em dia. As assinaturas anteriores continuam válidas no histórico.</p>}
      {enrollment.termPlan && <p className={`rounded-lg p-3 text-sm font-semibold ${late ? 'bg-red-50 text-red-800' : 'bg-gaucho-gold/20'}`}>Prazo para a assinatura: {dueLabel(enrollment.termPlan)}{late ? ' · prazo encerrado, fale com a equipe' : ''}</p>}
      <p>Para concluir esta etapa da sua inscrição e garantir a liberação dos seus ingressos a partir da quarta aula, é necessário realizar a leitura e assinatura do Termo de Compromisso.</p>
      {step === 'status' && <button type="button" className={primary} onClick={() => setStep('ler')}>Ler e assinar termo</button>}
    </Panel>
    {step !== 'status' && !preview && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-900">Não foi possível carregar o termo desta turma. Atualize a página ou fale com a equipe.</p>}
    {step !== 'status' && preview && <div ref={reading} className="scroll-mt-28 pb-24 sm:pb-20"><Panel title={`Termo de Compromisso · versão ${term.version}`}>
      {preview.missing.length > 0 && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
        <p className="font-semibold">Para assinar, complete seu cadastro: falta {preview.missing.join(', ')}.</p>
        <Link className="mt-2 inline-block font-bold underline" href={`/minha-conta/perfil?returnTo=${encodeURIComponent(returnTo)}&incompleto=1`}>Atualizar meu cadastro</Link>
      </div>}
      <TermViewer values={preview.values} doc={preview.document} />
      <label className="flex items-start gap-3 rounded-lg border border-gaucho-ink/15 p-3 text-sm font-semibold">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-gaucho-green" checked={checked} onChange={event => setChecked(event.target.checked)} />
        <span>{declaration}</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primary} disabled={!checked || preview.missing.length > 0} onClick={() => { setError(''); setStep('assinar'); }}>Aceitar e assinar termo</button>
        <button type="button" className={secondary} onClick={() => { setStep('status'); setChecked(false); }}>Voltar</button>
      </div>
      {!checked && preview.missing.length === 0 && <p className="text-xs text-gaucho-ink/70">Marque a declaração acima para abrir o quadro de assinatura.</p>}
    </Panel></div>}
    {step === 'assinar' && preview && <SignatureModal values={preview.values} busy={action.busy} error={error} onCancel={cancel} onConfirm={confirm} />}
    {history}
  </>;
}
