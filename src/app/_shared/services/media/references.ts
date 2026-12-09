import type { LocalData } from '../local/types';
import { LocalError } from '../local/mode';
import { defaultCompany, defaultSiteContent } from '../site/siteContent';
import { storedMediaUrl, storedStaffPhotoUrl, type MediaKind, type MediaPurpose } from './policy';

export type Reference = { value: unknown; before?: unknown; kind: MediaKind; purpose?: MediaPurpose; owner?: string };
export function mediaReferences(name: string, args: unknown[], data: LocalData): Reference[] {
  const input = (args[0] ?? {}) as Record<string, unknown>;
  if (name === 'usuarios/criar') return [{ value: input.photo, kind: 'image', purpose: 'equipe' }];
  if (name === 'usuarios/atualizar') return [{ value: (args[1] as { photo?: unknown } | undefined)?.photo, before: data.staffUsers?.find(user => user.id === args[0])?.photo, kind: 'image', purpose: 'equipe' }];
  if (name === 'equipe/perfil') return [{ value: input.photo, before: data.staffUsers?.find(user => user.id === data.staff?.userId)?.photo, kind: 'image', purpose: 'equipe', owner: data.staff?.userId ?? '-' }];
  if (name === 'empresa/salvar') return [{ value: input.logo, before: data.company?.logo ?? defaultCompany.logo, kind: 'image' }];
  if (name === 'configuracoes/certificado') return ['background', 'signatureImage'].map(key => ({ value: input[key], before: data.certificateTemplate?.[key as 'background' | 'signatureImage'], kind: 'image' }));
  if (name === 'turmas/salvar' || name === 'eventos/salvar') return [{ value: input.image, before: (name === 'turmas/salvar' ? data.groups : data.events).find(item => item.id === input.id)?.image, kind: 'image' }];
  if (name === 'loja/salvar-produto') {
    if (!Array.isArray(input.images) || input.images.some(value => typeof value !== 'string' || !value.trim())) throw new LocalError('Confira a lista de fotos do produto.');
    return input.images.map(value => ({ value, before: (data.products ?? (data.product ? [data.product] : [])).find(item => item.id === input.id)?.images.includes(value) ? value : undefined, kind: 'image' }));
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
    if (item.purpose === 'equipe') return true;
    const base = 'https://site.invalid';
    let url;
    try { url = new URL(item.value, base); } catch { throw new LocalError('Use o botão de upload para enviar este arquivo.'); }
    const prefix = item.kind === 'image' ? '/assets/' : '/videos/';
    return !(item.value.startsWith(prefix) && url.origin === base && url.pathname.startsWith(prefix));
  });
}

export function assertConfirmedMedia(references: Reference[], entries: Array<{ status: string; kind: MediaKind; purpose?: MediaPurpose; owner?: string; asset?: { url: string } }>) {
  for (const item of references) {
    const valid = item.purpose === 'equipe' ? storedStaffPhotoUrl(item.value as string) : storedMediaUrl(item.value as string, item.kind);
    if (!valid || !entries.some(entry => entry.status === 'PRONTO' && entry.asset?.url === item.value && entry.kind === item.kind && (!item.purpose || entry.purpose === item.purpose) && (!item.owner || entry.owner === item.owner))) throw new LocalError('Envie as novas fotos e vídeos pelo botão de upload antes de salvar.');
  }
}

