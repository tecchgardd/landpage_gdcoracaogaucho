import type { LocalData } from '../local/types';
import { LocalError } from '../local/mode';
import { defaultCompany, defaultSiteContent } from '../site/siteContent';
import { cloudinaryMediaUrl, type MediaKind } from './policy';

export type Reference = { value: unknown; before?: unknown; kind: MediaKind };
export function mediaReferences(name: string, args: unknown[], data: LocalData): Reference[] {
  const input = (args[0] ?? {}) as Record<string, unknown>;
  if (name === 'empresa/salvar') return [{ value: input.logo, before: data.company?.logo ?? defaultCompany.logo, kind: 'image' }];
  if (name === 'configuracoes/certificado') return ['background', 'signatureImage'].map(key => ({ value: input[key], before: data.certificateTemplate?.[key as 'background' | 'signatureImage'], kind: 'image' }));
  if (name === 'turmas/salvar' || name === 'eventos/salvar') return [{ value: input.image, before: (name === 'turmas/salvar' ? data.groups : data.events).find(item => item.id === input.id)?.image, kind: 'image' }];
  if (name === 'loja/salvar-produto') {
    if (!Array.isArray(input.images) || input.images.some(value => typeof value !== 'string' || !value.trim())) throw new LocalError('Confira a lista de fotos do produto.');
    return input.images.map(value => ({ value, before: data.product?.images.includes(value) ? value : undefined, kind: 'image' }));
  }
  if (name === 'site/salvar') {
    const section = args[0] as keyof typeof defaultSiteContent;
    const value = (args[1] ?? {}) as Record<string, unknown>;
    const before = (data.siteContent?.[section] ?? defaultSiteContent[section] ?? {}) as Record<string, unknown>;
    return ['poster', 'photo', 'video'].map(key => ({ value: value[key], before: before[key], kind: key === 'video' ? 'video' : 'image' }));
  }
  return [];
}

export function newMediaReferences(references: Reference[]) {
  return references.filter(item => {
    if (item.value === undefined || item.value === '' || item.value === item.before) return false;
    if (typeof item.value !== 'string') throw new LocalError('Arquivo de mídia inválido.');
    const base = 'https://site.invalid';
    let url;
    try { url = new URL(item.value, base); } catch { throw new LocalError('Use o botão de upload para enviar este arquivo.'); }
    const prefix = item.kind === 'image' ? '/assets/' : '/videos/';
    return !(item.value.startsWith(prefix) && url.origin === base && url.pathname.startsWith(prefix));
  });
}

export function assertConfirmedMedia(references: Reference[], entries: Array<{ status: string; kind: MediaKind; asset?: { url: string } }>, cloud: string) {
  for (const item of references) {
    if (!cloudinaryMediaUrl(item.value as string, item.kind, cloud) || !entries.some(entry => entry.status === 'PRONTO' && entry.asset?.url === item.value && entry.kind === item.kind)) throw new LocalError('Envie as novas fotos e vídeos pelo botão de upload antes de salvar.');
  }
}

