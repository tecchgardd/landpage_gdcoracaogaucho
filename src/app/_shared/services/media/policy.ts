export const mediaLimits = { files: 1000, bytes: 5 * 1024 * 1024 } as const;
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const videoTypes = ['video/mp4', 'video/webm'] as const;
export type MediaKind = 'image' | 'video';
export type MediaPurpose = 'site' | 'catalogo' | 'certificado' | 'equipe';
export type MediaUsage = { used: number; pending: number; limit: number; maxBytes: number; configured: boolean };
export type MediaAsset = { id: string; url: string; kind: MediaKind; bytes: number; name: string };
// Envio direto ao Cloudflare R2: PUT na URL assinada com os cabeçalhos indicados (o Content-Type faz parte da assinatura).
export type UploadTicket = { id: string; key: string; url: string; method: 'PUT'; headers: Record<string, string> };
export const formatsFor = (kind: MediaKind) => kind === 'image' ? ['jpg', 'jpeg', 'png', 'webp'] : ['mp4', 'webm'];
export const typesFor = (kind: MediaKind): readonly string[] => kind === 'image' ? imageTypes : videoTypes;
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' };
export const extensionFor = (type: string) => extensions[type];

export function mediaProblem(file: { size: number; type: string }, kind: MediaKind, types?: readonly string[]) {
  const accepted: readonly string[] = kind === 'image' ? imageTypes : videoTypes;
  if (!accepted.includes(file.type) || (types && !types.includes(file.type))) return kind === 'image' ? 'Use uma imagem JPG, PNG ou WebP compatível com este campo.' : 'Use um vídeo MP4 ou WebM.';
  if (!Number.isInteger(file.size) || file.size <= 0) return 'O arquivo está vazio ou é inválido.';
  if (file.size > mediaLimits.bytes) return 'Cada arquivo pode ter até 5 MB.';
  return null;
}

// Arquivos enviados pelo painel: /api/media/public/<pasta>/<destino>/<uuid>.<extensão> (servidos do Cloudflare R2).
export const MEDIA_ROUTE = '/api/media/';
export const mediaUrlFor = (key: string) => MEDIA_ROUTE + key;
export const isStaffPhotoKey = (key: string) => /^privado\/(?:[a-z0-9_-]+\/)+equipe\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i.test(key);
export const storedStaffPhotoUrl = (value: string) => value.startsWith(MEDIA_ROUTE) && isStaffPhotoKey(value.slice(MEDIA_ROUTE.length));
export function storedMediaUrl(value: string, kind?: MediaKind) {
  const match = /^\/api\/media\/public\/(?:[a-z0-9_-]+\/)+[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.([a-z0-9]+)$/i.exec(value);
  return Boolean(match && (kind ? formatsFor(kind) : [...formatsFor('image'), ...formatsFor('video')]).includes(match[1].toLowerCase()));
}
