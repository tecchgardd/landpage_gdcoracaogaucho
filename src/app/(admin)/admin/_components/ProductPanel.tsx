'use client';

import { MediaForm } from '@/app/_shared/components/media/MediaForm';

import { ImageGalleryField } from '@/app/_shared/components/media/ImageGalleryField';
import { useState } from 'react';
import { brl, Feedback, Field, inputStyle, Panel, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { currentProduct, saveProduct } from '@/app/_shared/services/local/adminPeople';
import { localProduct } from '@/app/_shared/services/local/catalog';
import type { LocalData, Publication } from '@/app/_shared/services/local/types';

const statuses: Record<Publication, string> = { RASCUNHO: 'Oculto na loja', PUBLICADO: 'À venda', ENCERRADO: 'Encerrado' };

export function ProductPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const product = currentProduct(data);
  const live = localProduct(data);
  const [images, setImages] = useState(product.images);
  const [variants, setVariants] = useState(product.variants);
  const edit = (index: number, key: 'label' | 'available', value: string) => setVariants(current => current.map((item, position) => position === index ? { ...item, [key]: key === 'available' ? Number(value) : value } : item));
  return <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
    <Panel title="Produto da loja">
      <MediaForm className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(() => saveProduct({ title: String(fields.get('title')), category: String(fields.get('category')), description: String(fields.get('description')), price: Number(fields.get('price')), status: fields.get('status') as Publication, images, variants }), 'Produto salvo. A loja já mostra os novos dados.');
      }}>
        <div className="sm:col-span-2"><Field name="title" label="Nome" defaultValue={product.title} required /></div>
        <Field name="category" label="Categoria" defaultValue={product.category} />
        <Field name="price" label="Preço (R$)" type="number" min={0} step="0.01" defaultValue={product.price} required />
        <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} name="status" defaultValue={product.status ?? 'PUBLICADO'}>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Descrição<textarea className={inputStyle} name="description" rows={3} defaultValue={product.description} /></label>
        <div className="sm:col-span-2"><ImageGalleryField value={images} onChange={setImages} /></div>
        <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-1 text-sm font-semibold">Variações e estoque</legend>
          {variants.map((item, index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_7rem_auto] items-end gap-2">
            <Field label="Variação" value={item.label} onChange={event => edit(index, 'label', event.target.value)} required />
            <Field label="Estoque" type="number" min={0} value={item.available} onChange={event => edit(index, 'available', event.target.value)} required />
            <button type="button" className={secondary} disabled={variants.length === 1} onClick={() => setVariants(current => current.filter((_, position) => position !== index))} aria-label={`Remover variação ${item.label}`}>Remover</button>
          </div>)}
          <button type="button" className={`${secondary} w-fit`} onClick={() => setVariants(current => [...current, { id: '', label: '', available: 0 }])}>Adicionar variação</button>
        </fieldset>
        <div className="sm:col-span-2"><button className={primary} disabled={action.busy}>Salvar produto</button></div>
        <div className="sm:col-span-2"><Feedback {...action} /></div>
      </MediaForm>
    </Panel>
    <Panel title="Na loja agora">
      <p className="font-bold">{live.title}</p><p className="font-display text-2xl font-black">{brl(live.price)}</p>
      <ul className="divide-y divide-gaucho-ink/10 text-sm">{live.variants.map(item => <li key={item.id} className="flex justify-between py-2"><span>{item.label}</span><b>{item.available} disponíveis</b></li>)}</ul>
      <p className="text-xs text-gaucho-ink/60">Disponível já desconta pedidos pendentes e pagos.</p>
    </Panel>
  </div>;
}
