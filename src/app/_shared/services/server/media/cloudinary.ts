import { createHash } from 'node:crypto';
import { LocalError } from '../../local/mode';
import { cloudinaryMediaUrl, formatsFor, type MediaKind, type UploadTicket } from '../../media/policy';

export type CloudinaryConfig = { cloud: string; key: string; secret: string; folder: string };
export type CloudinaryResource = { public_id: string; resource_type: string; type: string; bytes: number; format: string; secure_url: string };
export function cloudinaryConfig(): CloudinaryConfig {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? '';
  const key = process.env.CLOUDINARY_API_KEY?.trim() ?? '';
  const secret = process.env.CLOUDINARY_API_SECRET?.trim() ?? '';
  const folder = process.env.CLOUDINARY_FOLDER?.trim() || 'gd-coracao-gaucho';
  if (!/^[a-z0-9_-]+$/i.test(cloud) || !key || !secret || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(folder)) throw new LocalError('O envio de arquivos ainda não foi configurado. Contate a administração.', 503, 'MIDIA_NAO_CONFIGURADA');
  return { cloud, key, secret, folder };
}
export const mediaSignature = (fields: Record<string, string>, secret: string) => createHash('sha256').update(Object.keys(fields).sort().map(key => `${key}=${fields[key]}`).join('&') + secret).digest('hex');

export function uploadTicket(config: CloudinaryConfig, id: string, publicId: string, kind: MediaKind, timestamp: number): UploadTicket {
  const fields = { public_id: publicId, timestamp: String(timestamp), overwrite: 'false', type: 'upload', allowed_formats: formatsFor(kind).join(',') };
  return { id, url: `https://api.cloudinary.com/v1_1/${config.cloud}/${kind}/upload`, fields: { ...fields, api_key: config.key, signature: mediaSignature(fields, config.secret) } };
}

export function cloudinaryGateway(config: CloudinaryConfig, send: typeof fetch = fetch) {
  async function call(kind: MediaKind, operation: 'explicit' | 'destroy', publicId: string) {
    const fields: Record<string, string> = { public_id: publicId, type: 'upload', timestamp: String(Math.floor(Date.now() / 1000)) };
    if (operation === 'destroy') fields.invalidate = 'true';
    const form = new FormData();
    for (const [key, value] of Object.entries({ ...fields, api_key: config.key, signature: mediaSignature(fields, config.secret) })) form.set(key, value);
    let response: Response;
    try { response = await send(`https://api.cloudinary.com/v1_1/${config.cloud}/${kind}/${operation}`, { method: 'POST', body: form, cache: 'no-store', signal: AbortSignal.timeout(20_000) }); }
    catch { throw new LocalError('O serviço de arquivos demorou para responder. Tente novamente.', 503); }
    if (!response.ok) throw new LocalError(response.status === 404 ? 'Arquivo não encontrado no serviço de mídia. Envie novamente.' : 'Não foi possível conferir o arquivo no serviço de mídia. Tente novamente.', response.status === 404 ? 404 : 502);
    return response.json();
  }
  return {
    inspect: async (publicId: string, kind: MediaKind) => await call(kind, 'explicit', publicId) as CloudinaryResource,
    destroy: async (publicId: string) => {
      // A assinatura do Cloudinary não inclui resource_type; limpa os dois tipos antes de devolver a vaga.
      for (const kind of ['image', 'video'] as const) {
        const result = await call(kind, 'destroy', publicId) as { result?: string };
        if (!['ok', 'not found'].includes(result.result ?? '')) throw new LocalError('Não foi possível limpar o envio incompleto. Tente novamente.', 502);
      }
    }
  };
}
export const validResource = (resource: CloudinaryResource, publicId: string, kind: MediaKind, cloud: string) => resource.public_id === publicId && resource.resource_type === kind && resource.type === 'upload' && formatsFor(kind).includes(resource.format) && cloudinaryMediaUrl(resource.secure_url, kind, cloud);
