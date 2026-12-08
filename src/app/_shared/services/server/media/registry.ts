import { randomUUID } from 'node:crypto';
import { LocalError } from '../../local/mode';
import { mediaLimits, mediaProblem, type MediaAsset, type MediaKind, type MediaPurpose } from '../../media/policy';
import { cloudinaryGateway, uploadTicket, validResource, type CloudinaryConfig } from './cloudinary';

export type MediaEntry = { id: string; publicId: string; owner: string; purpose: MediaPurpose; kind: MediaKind; name: string; size: number; timestamp: number; status: 'PENDENTE' | 'PRONTO' | 'ABANDONADO'; asset?: MediaAsset };
export type MediaRegistry = { entries: MediaEntry[] };
export type RegistryStore = { read: () => Promise<MediaRegistry>; change: <T>(work: (registry: MediaRegistry) => T) => Promise<T> };
// Assinaturas são aceitas pelo provedor por uma hora. Uma vaga só volta após essa janela e a limpeza remota.
export const uploadLifetime = 70 * 60;
export const mediaUsage = (registry: MediaRegistry) => ({ used: registry.entries.length, pending: registry.entries.filter(entry => entry.status !== 'PRONTO').length, limit: mediaLimits.files, maxBytes: mediaLimits.bytes, configured: true });

export function mediaService(store: RegistryStore, config: CloudinaryConfig, gateway = cloudinaryGateway(config), now = () => Date.now(), id = randomUUID) {
  const owned = (registry: MediaRegistry, assetId: string, owner: string) => {
    const entry = registry.entries.find(item => item.id === assetId);
    if (!entry || entry.owner !== owner) throw new LocalError('Envio não encontrado para este usuário.', 404);
    return entry;
  };
  async function cleanExpired() {
    const expired = (await store.read()).entries.filter(entry => entry.status !== 'PRONTO' && entry.timestamp + uploadLifetime < Math.floor(now() / 1000)).slice(0, 1);
    for (const entry of expired) {
      const cleaning = await store.change(registry => {
        const item = registry.entries.find(item => item.id === entry.id);
        if (!item || item.status === 'PRONTO') return false;
        item.status = 'ABANDONADO';
        return true;
      });
      if (!cleaning) continue;
      await gateway.destroy(entry.publicId);
      await store.change(registry => { registry.entries = registry.entries.filter(item => item.id !== entry.id || item.status === 'PRONTO'); });
    }
  }
  return {
    usage: async () => mediaUsage(await store.read()),
    purposeOf: async (assetId: string, owner: string) => owned(await store.read(), assetId, owner).purpose,
    reserve: async (input: { name: string; size: number; type: string; kind: MediaKind; purpose: MediaPurpose }, owner: string) => {
      const problem = mediaProblem(input, input.kind);
      if (problem) throw new LocalError(problem, input.size > mediaLimits.bytes ? 413 : 400);
      if (!['site', 'catalogo', 'certificado'].includes(input.purpose) || !['image', 'video'].includes(input.kind) || (input.kind === 'video' && input.purpose !== 'site')) throw new LocalError('Destino de arquivo inválido.');
      await cleanExpired();
      const assetId = id();
      const timestamp = Math.floor(now() / 1000);
      const entry: MediaEntry = { id: assetId, publicId: `${config.folder}/${input.purpose}/${assetId}`, owner, purpose: input.purpose, kind: input.kind, name: String(input.name || 'Arquivo').replace(/[\x00-\x1f\x7f]/g, '').slice(0, 180), size: input.size, timestamp, status: 'PENDENTE' };
      await store.change(registry => {
        if (registry.entries.length >= mediaLimits.files) throw new LocalError('O limite de 1.000 arquivos da plataforma foi atingido.', 409, 'LIMITE_MIDIA');
        registry.entries.push(entry);
      });
      return uploadTicket(config, assetId, entry.publicId, entry.kind, timestamp);
    },
    complete: async (assetId: string, owner: string) => {
      const entry = owned(await store.read(), assetId, owner);
      if (entry.status === 'PRONTO') return { asset: entry.asset!, usage: mediaUsage(await store.read()) };
      if (entry.status !== 'PENDENTE' || entry.timestamp + uploadLifetime < Math.floor(now() / 1000)) throw new LocalError('Este envio expirou. Escolha o arquivo novamente.', 409);
      const resource = await gateway.inspect(entry.publicId, entry.kind);
      if (!validResource(resource, entry.publicId, entry.kind, config.cloud) || !Number.isInteger(resource.bytes) || resource.bytes <= 0 || resource.bytes > mediaLimits.bytes || resource.bytes !== entry.size) {
        await store.change(registry => { const item = owned(registry, assetId, owner); if (item.status !== 'PRONTO') item.status = 'ABANDONADO'; });
        await gateway.destroy(entry.publicId);
        throw new LocalError('Arquivo recusado: confira o formato e o limite de 5 MB por arquivo.', 413);
      }
      return store.change(registry => {
        const item = owned(registry, assetId, owner);
        if (item.status === 'ABANDONADO' || item.timestamp + uploadLifetime < Math.floor(now() / 1000)) throw new LocalError('Este envio foi cancelado ou expirou. Envie novamente.', 409);
        item.status = 'PRONTO';
        item.asset = { id: item.id, url: resource.secure_url, kind: item.kind, bytes: resource.bytes, name: item.name };
        return { asset: item.asset, usage: mediaUsage(registry) };
      });
    },
    abandon: async (assetId: string, owner: string) => store.change(registry => { const entry = owned(registry, assetId, owner); if (entry.status !== 'PRONTO') entry.status = 'ABANDONADO'; return true; })
  };
}
