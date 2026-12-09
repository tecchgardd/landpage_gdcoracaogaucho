'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DocumentSheet } from '@/app/_shared/components/documents/DocumentSheet';
import { downloadAcceptance, signatureSource } from '@/app/_shared/components/documents/documentFiles';
import { SignaturePad, type SignaturePadHandle } from '@/app/_shared/components/documents/SignaturePad';
import { Feedback, localDate, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { dueLabel } from '@/app/_shared/services/local/deadlines';
import { signedTermDocument, termHash, termPreview, termSignatureOf } from '@/app/_shared/services/local/documents';
import { submitTermSignature } from '@/app/_shared/services/local/termClient';
import type { Acceptance, Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { currentAcceptance, maySign } from '@/app/_shared/services/local/workflow';
import { termDocument, termIntro, type TermValues } from '@/app/_shared/services/documents/templates';

const successText = 'Termo assinado com sucesso! Seu compromisso foi registrado. Estamos muito felizes em ter você fazendo parte da família Coração Gaúcho.';
const declaration = 'Declaro que li, compreendi e concordo integralmente com as condições estabelecidas neste Termo de Compromisso.';

// Texto ampliado do termo para leitura no celular: o mesmo conteúdo do documento, em fonte do tamanho da tela.
function TermReading({ values }: { values: TermValues }) {
  const runs = (items: { text: string; bold?: boolean }[]) => items.map((run, index) => run.bold ? <b key={index}>{run.text}</b> : <span key={index}>{run.text}</span>);
  const rows = [['Nome', values.student.name], ['CPF', values.student.cpf], ['Telefone', values.student.phone], ['Curso', values.course.name], ['Turma', values.course.group], ['Início', values.course.start], ['Término', values.course.end], ['Aulas', values.course.lessons], ['Local', values.course.place]];
  return <article className="space-y-4 rounded-lg bg-gaucho-paper/70 p-4 text-base leading-relaxed text-gaucho-ink sm:p-6">
    <h3 className="font-display text-xl font-black uppercase text-[#7a1a22]">Termo de Compromisso do Aluno</h3>
    <p>{runs(termIntro(values))}</p>
    <dl className="grid gap-x-4 gap-y-1 rounded-lg bg-white/80 p-3 text-sm sm:grid-cols-2">{rows.map(([label, value]) => <div key={label} className="min-w-0"><dt className="inline font-bold">{label}: </dt><dd className="inline break-words">{value || '—'}</dd></div>)}</dl>
    <h4 className="font-bold uppercase text-[#7a1a22]">Compromissos do(a) aluno(a)</h4>
    {values.blocks.map((block, index) => block.type === 'item'
      ? <p key={index} className="flex gap-2"><span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#7a1a22]" /><span>{runs(block.runs)}</span></p>
      : <p key={index} className={block.type === 'note' ? 'rounded-lg border-l-4 border-[#7a1a22] bg-white/80 p-3 text-sm' : ''}>{runs(block.runs)}</p>)}
    <p className="text-xs text-gaucho-ink/70">Versão {values.version} do termo · {values.company.name}</p>
  </article>;
}

function TermViewer({ values, doc, signature }: { values?: TermValues; doc: ReturnType<typeof signedTermDocument>; signature?: string }) {
  // No celular o texto ampliado abre primeiro; o documento oficial continua a um toque.
  const [mode, setMode] = useState<'texto' | 'documento'>(() => values && typeof window !== 'undefined' && window.matchMedia('(max-width: 719px)').matches ? 'texto' : 'documento');
  if (!doc) return null;
  return <div className="min-w-0 space-y-3">
    {values && <div role="tablist" aria-label="Forma de leitura" className="inline-flex rounded-lg bg-gaucho-paper p-1 text-sm font-bold">
      {([['texto', 'Texto ampliado'], ['documento', 'Documento oficial']] as const).map(([key, label]) =>
        <button key={key} type="button" role="tab" aria-selected={mode === key} onClick={() => setMode(key)} className={`rounded-md px-3 py-1.5 ${mode === key ? 'bg-white text-gaucho-green shadow' : 'text-gaucho-ink/70'}`}>{label}</button>)}
    </div>}
    {mode === 'texto' && values ? <TermReading values={values} /> : <DocumentSheet doc={doc} signature={signature} />}
  </div>;
}

// Duas etapas: desenhar no quadro e revisar a assinatura aplicada no termo. Só a confirmação na revisão registra.
function SignatureModal({ values, busy, error, onCancel, onConfirm }: { values: TermValues; busy: boolean; error: string; onCancel: () => void; onConfirm: (signature: string) => void }) {
  const pad = useRef<SignaturePadHandle>(null), dialog = useRef<HTMLDivElement>(null);
  const [valid, setValid] = useState(false);
  const [image, setImage] = useState('');
  const change = useCallback((value: boolean) => setValid(value), []);
  const [today] = useState(() => new Date().toISOString());
  const sheet = useMemo(() => termDocument(values, termSignatureOf(values, today)), [values, today]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel();
      if (event.key !== 'Tab' || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), summary')];
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)!.focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = overflow; previous?.focus(); };
  }, [busy, onCancel]);
  // A cada troca de etapa o foco volta ao título, para o leitor de tela anunciar a etapa nova.
  useEffect(() => { dialog.current?.querySelector<HTMLElement>('h2')?.focus(); dialog.current?.scrollTo({ top: 0 }); }, [image]);
  const review = () => { const value = pad.current?.toDataUrl(); if (value) setImage(value); };
  const redo = () => { setImage(''); setValid(false); };
  return createPortal(<div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="assinatura-titulo" aria-describedby="assinatura-texto"
      className="max-h-[100dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6">
      <p className="font-label text-xs font-bold uppercase tracking-[.16em] text-gaucho-green">Etapa {image ? 2 : 1} de 2</p>
      <h2 id="assinatura-titulo" tabIndex={-1} className="font-display text-xl font-black text-gaucho-ink outline-none">{image ? 'Confira sua assinatura' : 'Assine seu Termo de Compromisso'}</h2>
      <p id="assinatura-texto" className="mt-2 text-sm text-gaucho-ink/80">{image ? 'É assim que sua assinatura vai aparecer no termo. Se não ficou como você queria, altere antes de confirmar. Depois de confirmada, ela não pode ser trocada.' : 'Utilize o espaço abaixo para realizar sua assinatura. Você pode utilizar o dedo na tela do celular ou o mouse no computador.'}</p>
      <dl className="mt-4 grid gap-1 rounded-lg bg-gaucho-paper/70 p-3 text-sm sm:grid-cols-3">
        <div className="min-w-0"><dt className="font-bold">Nome</dt><dd className="break-words">{values.student.name}</dd></div>
        <div><dt className="font-bold">CPF</dt><dd>{values.student.cpf}</dd></div>
        <div><dt className="font-bold">Data</dt><dd>{new Date(today).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</dd></div>
      </dl>
      {image ? <div className="mt-4 space-y-3">
        <figure className="rounded-lg border border-gaucho-ink/15 bg-white px-4 pb-3 pt-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Sua assinatura" className="mx-auto h-28 w-full object-contain" />
          <figcaption className="mt-1 border-t border-gaucho-ink/60 pt-1 text-xs font-bold text-gaucho-ink">Assinatura do(a) aluno(a) · {values.student.name}</figcaption>
        </figure>
        <details className="rounded-lg border border-gaucho-ink/10 p-3 text-sm"><summary className="cursor-pointer font-bold text-gaucho-green">Ver a assinatura no documento</summary><div className="mt-3"><DocumentSheet doc={sheet} signature={image} /></div></details>
      </div> : <div className="mt-4"><SignaturePad ref={pad} onChange={change} label="Quadro para assinatura" />
        <p className="mt-1 text-xs text-gaucho-ink/60">{valid ? 'Assinatura pronta. Continue para revisar.' : 'Assine dentro do quadro.'}</p></div>}
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">{error}</p>}
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {image ? <button type="button" className={secondary} disabled={busy} onClick={redo}>Alterar assinatura</button>
          : <button type="button" className={secondary} disabled={busy} onClick={() => pad.current?.clear()}>Limpar assinatura</button>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button type="button" className={secondary} disabled={busy} onClick={onCancel}>Cancelar</button>
          {image ? <button type="button" className={primary} disabled={busy} onClick={() => onConfirm(image)}>{busy ? 'Registrando…' : 'Confirmar assinatura'}</button>
            : <button type="button" className={primary} disabled={!valid} onClick={review}>Revisar assinatura</button>}
        </div>
      </div>
    </div>
  </div>, document.body);
}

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
  const term = data.terms.at(-1);
  const signed = currentAcceptance(data, enrollment);
  const earlier = enrollment.terms.filter(item => item.version !== term?.version);
  const history = earlier.length > 0 && <details className="rounded-xl border border-gaucho-ink/10 bg-white p-4"><summary className="cursor-pointer font-bold">Versões assinadas anteriormente</summary>
    <div className="mt-3 grid gap-3">{earlier.map(item => <SignedCard key={item.version} acceptance={item} title={`Versão ${item.version}`} />)}</div></details>;
  const cancel = useCallback(() => { setStep('ler'); setError(''); }, []);
  if (signed) return <>
    {success && <p role="status" className="rounded-xl border border-gaucho-green/30 bg-gaucho-green/10 p-4 font-semibold text-gaucho-green">{successText}</p>}
    <SignedCard acceptance={signed} title="Termo de Compromisso assinado" />{history}
  </>;
  if (!term || !maySign(group, enrollment)) return <><Panel title="Termo de Compromisso"><p>O termo é liberado depois do encerramento da primeira aula, ou quando a equipe enviar, para inscrições ativas.</p></Panel>{history}</>;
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
    {step !== 'status' && preview && <Panel title={`Termo de Compromisso · versão ${term.version}`}>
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
    </Panel>}
    {step === 'assinar' && preview && <SignatureModal values={preview.values} busy={action.busy} error={error} onCancel={cancel} onConfirm={confirm} />}
    {history}
  </>;
}
