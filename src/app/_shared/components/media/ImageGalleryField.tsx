'use client';

import { MediaField } from './MediaField';
import type { Dispatch, SetStateAction } from 'react';

export function ImageGalleryField({ value, onChange }: { value: string[]; onChange: Dispatch<SetStateAction<string[]>> }) {
  return <fieldset className="grid min-w-0 gap-3"><legend className="mb-2 text-sm font-semibold">Fotos do produto</legend>{value.map((url, index) => <MediaField key={url} label={`Foto ${index + 1}`} value={url} purpose="catalogo" removable onChange={next => onChange(current => next ? current.map(item => item === url ? next : item) : current.filter(item => item !== url))} />)}<MediaField key="adicionar-foto" label="Adicionar foto" value="" purpose="catalogo" onChange={url => onChange(current => [...current, url])} /></fieldset>;
}
