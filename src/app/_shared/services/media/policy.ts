export const mediaLimits = { files: 1000, bytes: 5 * 1024 * 1024 } as const;
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const videoTypes = ['video/mp4', 'video/webm'] as const;
export type MediaKind = 'image' | 'video';
export type MediaPurpose = 'site' | 'catalogo' | 'certificado';
export type MediaUsage = { used: number; pending: number; limit: number; maxBytes: number; configured: boolean };
export type MediaAsset = { id: string; url: string; kind: MediaKind; bytes: number; name: string };
export type UploadTicket = { id: string; url: string; fields: Record<string, string> };
export const formatsFor = (kind: MediaKind) => kind === 'image' ? ['jpg', 'jpeg', 'png', 'webp'] : ['mp4', 'webm'];

export function mediaProblem(file: { size: number; type: string }, kind: MediaKind, types?: readonly string[]) {
  const accepted: readonly string[] = kind === 'image' ? imageTypes : videoTypes;
  if (!accepted.includes(file.type) || (types && !types.includes(file.type))) return kind === 'image' ? 'Use uma imagem JPG, PNG ou WebP compatível com este campo.' : 'Use um vídeo MP4 ou WebM.';
  if (!Number.isInteger(file.size) || file.size <= 0) return 'O arquivo está vazio ou é inválido.';
  if (file.size > mediaLimits.bytes) return 'Cada arquivo pode ter até 5 MB.';
  return null;
}

export function cloudinaryMediaUrl(value: string, kind?: MediaKind, cloud?: string) {
  try {
    const url = new URL(value);
    const parts = url.pathname.split('/').filter(Boolean);
    return url.origin === 'https://res.cloudinary.com' && !url.username && !url.password && (!cloud || parts[0] === cloud) && (!kind || parts[1] === kind) && parts[2] === 'upload' && parts.length > 3 && !url.search && !url.hash;
  } catch { return false; }
}
