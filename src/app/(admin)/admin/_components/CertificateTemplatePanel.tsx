'use client';

import { MediaForm } from '@/app/_shared/components/media/MediaForm';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, primary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { certificateTemplateOf, defaultCertificateTemplate, saveCertificateTemplate } from '@/app/_shared/services/local/course';
import type { CertificateTemplate, LocalData } from '@/app/_shared/services/local/types';
import { CertificateSheet } from './CertificateSheet';
import { SettingsCard } from './SettingsCard';
import { ImageField } from './ImageField';

const sample = { nome: 'Maria da Silva', nomes: 'João Pereira e Ana Souza', curso: 'Danças Gaúchas · Turma de Florianópolis', data: '6 de dezembro de 2026', cidade: 'Florianópolis', presencas: '10', aluno: 'Maria da Silva', padrinhos: 'João Pereira e Ana Souza' };
const fill = (text: string) => text.replace(/\{(\w+)\}/g, (match, key: string) => sample[key as keyof typeof sample] ?? match);
const types = ['image/jpeg', 'image/png', 'image/webp'];
const Part = ({ title, hint }: { title: string; hint?: string }) => <div className="border-t border-[var(--line)] pt-4"><h3 className="font-display text-lg font-bold">{title}</h3>{hint && <p className="text-sm text-[var(--muted)]">{hint}</p>}</div>;

// Configurações › Certificado: arte, textos com campos, assinatura e quem assina. A prévia usa dados de exemplo.
export function CertificateTemplatePanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [form, setForm] = useState<CertificateTemplate>(() => certificateTemplateOf(data));
  const [preview, setPreview] = useState<'ALUNO' | 'PADRINHOS'>('ALUNO');
  const set = (key: keyof CertificateTemplate) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(value => ({ ...value, [key]: event.target.value }));
  return <MediaForm className="grid items-start gap-4 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]" onSubmit={event => { event.preventDefault(); void action.run(() => saveCertificateTemplate(form), 'Modelo do certificado salvo. Os próximos certificados impressos já usam este modelo.'); }}>
    <SettingsCard title="Modelo do certificado" subtitle="Arte, textos e assinatura usados nos certificados impressos." bodyClassName="grid gap-4"
      footer={<><button className={primary + ' min-h-11 gap-2'} disabled={action.busy}><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" />Salvar modelo</button><div className="min-w-0 basis-full sm:flex-1 sm:basis-0"><Feedback {...action} /></div></>}>
      <ImageField purpose="certificado" label="Arte de fundo (A4 deitado)" value={form.background} types={types} removable hint="Sem arte, o certificado usa uma moldura na cor escolhida." onChange={background => setForm(value => ({ ...value, background }))} />
      <Part title="Textos" hint="Use os campos entre chaves para preencher com os dados do aluno." />
      <Field label="Título" required maxLength={80} value={form.title} onChange={set('title')} />
      <label className="grid gap-1.5 text-sm font-semibold">Texto do aluno<textarea className={inputStyle} rows={4} required maxLength={600} value={form.studentText} onChange={set('studentText')} /></label>
      <label className="grid gap-1.5 text-sm font-semibold">Texto dos padrinhos<textarea className={inputStyle} rows={3} maxLength={600} value={form.sponsorText} onChange={set('sponsorText')} /></label>
      <p className="text-xs text-[var(--muted)]">Campos: <code>{'{nome}'}</code> nome do aluno · <code>{'{nomes}'}</code> padrinhos · <code>{'{aluno}'}</code> · <code>{'{curso}'}</code> · <code>{'{cidade}'}</code> · <code>{'{data}'}</code> · <code>{'{presencas}'}</code></p>
      <Part title="Assinatura" />
      <ImageField purpose="certificado" label="Assinatura (imagem)" value={form.signatureImage} types={['image/png', 'image/webp']} removable hint="PNG com fundo transparente fica melhor." onChange={signatureImage => setForm(value => ({ ...value, signatureImage }))} />
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Quem assina" required maxLength={80} value={form.signerName} onChange={set('signerName')} /><Field label="Cargo" maxLength={80} value={form.signerRole} onChange={set('signerRole')} /></div>
      <label className="flex items-center gap-3 text-sm font-semibold">Cor de destaque<input type="color" value={form.accent} onChange={set('accent')} className="h-10 w-16 cursor-pointer rounded-lg border border-[var(--line)]" /></label>
    </SettingsCard>
    <SettingsCard title="Prévia" subtitle="Com dados de exemplo." className="xl:sticky xl:top-6" bodyClassName="grid gap-3"
      actions={<div role="tablist" aria-label="Prévia" className="grid w-fit grid-cols-2 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold">{(['ALUNO', 'PADRINHOS'] as const).map(key => <button key={key} type="button" role="tab" aria-selected={preview === key} onClick={() => setPreview(key)} className={`rounded-md px-4 py-2 ${preview === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}>{key === 'ALUNO' ? 'Aluno' : 'Padrinhos'}</button>)}</div>}>
      <CertificateSheet template={form} kind={preview} code="CERT-EXEMPLO" names={preview === 'ALUNO' ? [sample.nome] : ['João Pereira', 'Ana Souza']} text={fill(preview === 'ALUNO' ? form.studentText : form.sponsorText || defaultCertificateTemplate.sponsorText)} />
    </SettingsCard>
  </MediaForm>;
}
