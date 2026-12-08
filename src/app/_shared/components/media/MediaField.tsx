'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faTrashCan, faVideo } from '@fortawesome/free-solid-svg-icons';
import { secondary } from '../local/LocalUi';
import { browserDataMode } from '../../services/local/mode';
import { isDataImage } from '../../services/site/siteContent';
import { imageTypes, mediaProblem, videoTypes, type MediaKind, type MediaPurpose } from '../../services/media/policy';
import { uploadMedia } from '../../services/media/upload';
import { useUploadActivity } from './MediaForm';

export type MediaFieldProps = { label: string; value: string; onChange: (value: string) => void; kind?: MediaKind; purpose?: MediaPurpose; hint?: string; types?: readonly string[]; tall?: boolean; removable?: boolean };

export function MediaField({ label, value, onChange, kind = 'image', purpose = 'site', hint, types, tall = false, removable = false }: MediaFieldProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(false);
  const abort = useRef<AbortController | undefined>(undefined);
  const changeActivity = useUploadActivity();
  const id = useId();
  useEffect(() => () => abort.current?.abort(), []);
  async function select(file?: File) {
    if (!file || abort.current) return;
    setError(''); setSaved(false);
    const problem = mediaProblem(file, kind, types);
    if (problem) { setError(problem); return; }
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true); setProgress(0); changeActivity(1);
    try {
      const result = await uploadMedia(file, kind, purpose, setProgress, controller.signal);
      if (!controller.signal.aborted) { onChange(result.asset.url); setSaved(true); }
    } catch (caught) {
      if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : 'Não foi possível enviar o arquivo.');
    } finally { abort.current = undefined; setBusy(false); changeActivity(-1); }
  }
  const video = kind === 'video';
  const formatNames: Record<string, string> = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP', 'video/mp4': 'MP4', 'video/webm': 'WebM' };
  const formats = (types ?? (video ? videoTypes : imageTypes)).map(type => formatNames[type]).filter(Boolean).join(', ');
  return <div className="grid min-w-0 gap-1.5 text-sm font-semibold" role="group" aria-labelledby={`${id}-label`} aria-busy={busy}>
    <span id={`${id}-label`}>{label}</span>
    <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3">
      <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--surface)] ring-1 ring-[var(--line)] ${video ? 'aspect-video w-full max-w-72' : tall ? 'h-32 w-24' : 'size-24'}`}>
        {value ? video ? <video key={value} src={value} controls preload="metadata" playsInline aria-label={`Prévia: ${label}`} className="h-full w-full object-contain" /> : <Image src={value} alt={`Prévia: ${label}`} fill sizes="96px" unoptimized={purpose === 'equipe' || isDataImage(value)} className="object-cover" /> : <FontAwesomeIcon icon={video ? faVideo : faImage} className="text-2xl text-[var(--muted)]" />}
      </span>
      <div className="grid min-w-0 flex-1 basis-48 gap-2">
        <div className="flex flex-wrap gap-2">
          <label className={`${secondary} min-h-11 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${busy ? 'pointer-events-none opacity-50' : ''}`}><FontAwesomeIcon icon={video ? faVideo : faImage} className="mr-2" />{busy ? 'Enviando…' : value ? video ? 'Trocar vídeo' : 'Trocar imagem' : video ? 'Enviar vídeo' : 'Enviar imagem'}<input aria-label={`Enviar arquivo: ${label}`} aria-describedby={`${id}-hint`} type="file" accept={(types ?? (video ? videoTypes : imageTypes)).join(',')} disabled={busy} className="sr-only" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void select(file); }} /></label>
          {removable && value && <button type="button" disabled={busy} className={`${secondary} min-h-11`} aria-label={`Remover ${label}`} onClick={() => { onChange(''); setSaved(false); setError(''); }}><FontAwesomeIcon icon={faTrashCan} className="mr-2" />Remover</button>}
        </div>
        <span id={`${id}-hint`} className="text-xs font-normal leading-relaxed text-[var(--muted)]">{hint && <>{hint}<br /></>}{formats} · até 5 MB por arquivo · limite compartilhado de 1.000 arquivos.</span>
        {busy && <div role="status" className="grid gap-1 text-xs"><span>{progress >= 95 ? 'Conferindo arquivo…' : `Enviando arquivo… ${progress}%`}</span><progress aria-label={`Envio: ${label}`} max={100} value={progress} className="h-2 w-full accent-gaucho-green" /></div>}
        {saved && !busy && <span role="status" className="text-xs text-gaucho-green">{purpose === 'equipe' && browserDataMode ? 'Foto pronta. Salve o cadastro para aplicá-la.' : 'Arquivo enviado. Salve o cadastro para aplicar a alteração.'}</span>}
        {error && <span role="alert" className="break-words text-xs font-bold text-gaucho-red">{error}</span>}
      </div>
    </div>
  </div>;
}
