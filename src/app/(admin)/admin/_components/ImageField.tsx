'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { secondary } from '@/app/_shared/components/local/LocalUi';
import { isDataImage } from '@/app/_shared/services/site/siteContent';

// Fotos ficam no navegador (modo local): reduzimos antes de salvar para não estourar o armazenamento.
export async function imageToDataUrl(file: File, max: number, types?: string[]) {
  if (!file.type.startsWith('image/') || (types && !types.includes(file.type))) throw new Error(types ? 'Use uma imagem JPG, PNG ou WebP.' : 'Escolha um arquivo de imagem.');
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => { const element = new window.Image(); element.onload = () => resolve(element); element.onerror = () => reject(new Error('Não foi possível abrir a imagem.')); element.src = url; });
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(image.width * scale)), height: Math.max(1, Math.round(image.height * scale)) });
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = file.type === 'image/png' || file.type === 'image/webp' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.82);
    if (result.length > 1_400_000) throw new Error('A imagem ficou grande demais. Use uma foto menor.');
    return result;
  } finally { URL.revokeObjectURL(url); }
}

export function ImageField({ label, value, onChange, max = 1600, hint, types, tall = false, removable = false }: { label: string; value: string; onChange: (value: string) => void; max?: number; hint?: string; types?: string[]; tall?: boolean; removable?: boolean }) {
  const [error, setError] = useState('');
  return <div className="grid gap-1.5 text-sm font-semibold">{label}
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3">
      <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--surface)] ring-1 ring-[var(--line)] ${tall ? 'h-32 w-24' : 'size-24'}`}>{value ? <Image src={value} alt="" fill sizes="96px" unoptimized={isDataImage(value)} className="object-cover" /> : <FontAwesomeIcon icon={faImage} className="text-2xl text-[var(--muted)]" />}</span>
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <label className={`${secondary} cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40`}><FontAwesomeIcon icon={faImage} className="mr-2" />{value ? 'Trocar imagem' : 'Enviar imagem'}<input type="file" accept={types?.join(',') ?? 'image/*'} className="sr-only" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setError(''); imageToDataUrl(file, max, types).then(onChange).catch((caught: Error) => setError(caught.message)); }} /></label>
          {removable && value && <button type="button" className={secondary} onClick={() => onChange('')}><FontAwesomeIcon icon={faTrashCan} className="mr-2" />Remover</button>}
        </div>
        {hint && <span className="text-xs font-normal text-[var(--muted)]">{hint}</span>}
        {error && <span role="alert" className="text-xs font-bold text-gaucho-red">{error}</span>}
      </div>
    </div>
  </div>;
}
