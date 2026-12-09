'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DocumentSheet } from '@/app/_shared/components/documents/DocumentSheet';
import { SignaturePad, type SignaturePadHandle } from '@/app/_shared/components/documents/SignaturePad';
import { primary, secondary } from '@/app/_shared/components/local/LocalUi';
import { signedTermDocument, termSignatureOf } from '@/app/_shared/services/local/documents';
import { termDocument, termIntro, type TermValues } from '@/app/_shared/services/documents/templates';

// Leitura e assinatura do Termo de Compromisso, usadas pela Minha Conta (o aluno assina sozinho) e pelo painel
// (o professor coleta a assinatura na aula, no aparelho da equipe). As duas formas gravam pelo mesmo caminho.
export const termDeclaration = 'Declaro que li, compreendi e concordo integralmente com as condições estabelecidas neste Termo de Compromisso.';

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

export function TermViewer({ values, doc, signature }: { values?: TermValues; doc: ReturnType<typeof signedTermDocument>; signature?: string }) {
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

type StepsProps = { values: TermValues; busy: boolean; error: string; onCancel: () => void; onConfirm: (signature: string) => void; titleId?: string };

// Duas etapas: desenhar no quadro e revisar a assinatura aplicada no termo. Só a confirmação na revisão registra.
export function SignatureSteps({ values, busy, error, onCancel, onConfirm, titleId = 'assinatura-titulo' }: StepsProps) {
  const pad = useRef<SignaturePadHandle>(null), root = useRef<HTMLDivElement>(null);
  const [valid, setValid] = useState(false);
  const [image, setImage] = useState('');
  const change = useCallback((value: boolean) => setValid(value), []);
  const [today] = useState(() => new Date().toISOString());
  const sheet = useMemo(() => termDocument(values, termSignatureOf(values, today)), [values, today]);
  // A cada troca de etapa o foco volta ao título, para o leitor de tela anunciar a etapa nova.
  useEffect(() => { root.current?.querySelector<HTMLElement>('h2,h3')?.focus(); root.current?.scrollIntoView({ block: 'nearest' }); }, [image]);
  const review = () => { const value = pad.current?.toDataUrl(); if (value) setImage(value); };
  const redo = () => { setImage(''); setValid(false); };
  return <div ref={root} className="text-gaucho-ink">
    <p className="font-label text-xs font-bold uppercase tracking-[.16em] text-gaucho-green">Etapa {image ? 2 : 1} de 2</p>
    <h3 id={titleId} tabIndex={-1} className="font-display text-xl font-black outline-none">{image ? 'Confira sua assinatura' : 'Assine seu Termo de Compromisso'}</h3>
    <p className="mt-2 text-sm text-gaucho-ink/80">{image ? 'É assim que sua assinatura vai aparecer no termo. Se não ficou como você queria, altere antes de confirmar. Depois de confirmada, ela não pode ser trocada.' : 'Utilize o espaço abaixo para realizar sua assinatura. Você pode utilizar o dedo na tela do celular ou o mouse no computador.'}</p>
    <dl className="mt-4 grid gap-1 rounded-lg bg-gaucho-paper/70 p-3 text-sm sm:grid-cols-3">
      <div className="min-w-0"><dt className="font-bold">Nome</dt><dd className="break-words">{values.student.name}</dd></div>
      <div><dt className="font-bold">CPF</dt><dd>{values.student.cpf}</dd></div>
      <div><dt className="font-bold">Data</dt><dd>{new Date(today).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</dd></div>
    </dl>
    {image ? <div className="mt-4 space-y-3">
      <figure className="rounded-lg border border-gaucho-ink/15 bg-white px-4 pb-3 pt-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Sua assinatura" className="mx-auto h-28 w-full object-contain" />
        <figcaption className="mt-1 border-t border-gaucho-ink/60 pt-1 text-xs font-bold">Assinatura do(a) aluno(a) · {values.student.name}</figcaption>
      </figure>
      <details className="rounded-lg border border-gaucho-ink/10 p-3 text-sm"><summary className="cursor-pointer py-3 font-bold text-gaucho-green">Ver a assinatura no documento</summary><div className="mt-3"><DocumentSheet doc={sheet} signature={image} /></div></details>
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
  </div>;
}

// Minha Conta: as etapas numa janela sobre a página (folha inferior no celular), com Tab preso e Esc para cancelar.
export function SignatureModal(props: StepsProps) {
  const { busy, onCancel } = props;
  const dialog = useRef<HTMLDivElement>(null);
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
  return createPortal(<div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="assinatura-titulo"
      className="max-h-[100dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6">
      <SignatureSteps {...props} />
    </div>
  </div>, document.body);
}
