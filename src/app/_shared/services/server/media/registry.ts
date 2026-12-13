import { randomUUID } from 'node:crypto';
import { LocalError } from '../../local/mode';
import { extensionFor, mediaLimits, mediaProblem, mediaUrlFor, type MediaAsset, type MediaKind, type MediaPurpose, type UploadTicket } from '../../media/policy';
import { storageGateway, validObject, type StorageConfig, type StorageGateway } from './r2Storage';

export type MediaEntry = { id: string; key: string; owner: string; purpose: MediaPurpose; kind: MediaKind; type: string; name: string; size: number; timestamp: number; status: 'PENDENTE' | 'PRONTO' | 'ABANDONADO'; asset?: MediaAsset };
export type MediaRegistry = { entries: MediaEntry[] };
export type RegistryStore = { read: () => Promise<MediaRegistry>; change: <T>(work: (registry: MediaRegistry) => T) => Promise<T> };
// A URL assinada vale cinco minutos. Uma vaga só volta após essa janela e a limpeza no armazenamento.
export const signedUrlSeconds = 300;
export const uploadLifetime = 70 * 60;
export const mediaUsage = (registry: MediaRegistry) => ({ used: registry.entries.length, pending: registry.entries.filter(entry => entry.status !== 'PRONTO').length, limit: mediaLimits.files, maxBytes: mediaLimits.bytes, configured: true });

export function mediaService(store: RegistryStore, config: StorageConfig, gateway: StorageGateway = storageGateway(config), now = () => Date.now(), id = randomUUID) {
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
      await gateway.destroy(entry.key);
      await store.change(registry => { registry.entries = registry.entries.filter(item => item.id !== entry.id || item.status === 'PRONTO'); });
    }
  }
  return {
    usage: async () => mediaUsage(await store.read()),
    purposeOf: async (assetId: string, owner: string) => owned(await store.read(), assetId, owner).purpose,
    reserve: async (input: { name: string; size: number; type: string; kind: MediaKind; purpose: MediaPurpose }, owner: string): Promise<UploadTicket> => {
      const problem = mediaProblem(input, input.kind);
      if (problem) throw new LocalError(problem, input.size > mediaLimits.bytes ? 413 : 400);
      if (!['site', 'catalogo', 'certificado', 'equipe'].includes(input.purpose) || !['image', 'video'].includes(input.kind) || (input.kind === 'video' && input.purpose !== 'site')) throw new LocalError('Destino de arquivo inválido.');
      await cleanExpired();
      const assetId = id();
      const timestamp = Math.floor(now() / 1000);
      const key = `${input.purpose === 'equipe' ? 'privado' : 'public'}/${config.folder}/${input.purpose}/${assetId}.${extensionFor(input.type)}`;
      const entry: MediaEntry = { id: assetId, key, owner, purpose: input.purpose, kind: input.kind, type: input.type, name: String(input.name || 'Arquivo').replace(/[\x00-\x1f\x7f]/g, '').slice(0, 180), size: input.size, timestamp, status: 'PENDENTE' };
      await store.change(registry => {
        if (registry.entries.length >= mediaLimits.files) throw new LocalError('O limite de 1.000 arquivos da plataforma foi atingido.', 409, 'LIMITE_MIDIA');
        registry.entries.push(entry);
      });
      return { id: assetId, key, url: await gateway.sign(key, input.type, signedUrlSeconds), method: 'PUT', headers: { 'Content-Type': input.type, 'If-None-Match': '*' } };
    },
    complete: async (assetId: string, owner: string) => {
      const entry = owned(await store.read(), assetId, owner);
      if (entry.status === 'PRONTO') return { asset: entry.asset!, usage: mediaUsage(await store.read()) };
      if (entry.status !== 'PENDENTE' || entry.timestamp + uploadLifetime < Math.floor(now() / 1000)) throw new LocalError('Este envio expirou. Escolha o arquivo novamente.', 409);
      const object = await gateway.inspect(entry.key);
      if (!validObject(object, entry.key, entry.kind, entry.type) || !Number.isInteger(object.bytes) || object.bytes <= 0 || object.bytes > mediaLimits.bytes || object.bytes !== entry.size) {
        await store.change(registry => { const item = owned(registry, assetId, owner); if (item.status !== 'PRONTO') item.status = 'ABANDONADO'; });
        await gateway.destroy(entry.key);
        throw new LocalError('Arquivo recusado: confira o formato e o limite de 5 MB por arquivo.', 413);
      }
      return store.change(registry => {
        const item = owned(registry, assetId, owner);
        if (item.status === 'ABANDONADO' || item.timestamp + uploadLifetime < Math.floor(now() / 1000)) throw new LocalError('Este envio foi cancelado ou expirou. Envie novamente.', 409);
        item.status = 'PRONTO';
        item.asset = { id: item.id, url: mediaUrlFor(item.key), kind: item.kind, bytes: object.bytes, name: item.name };
        return { asset: item.asset, usage: mediaUsage(registry) };
      });
    },
    abandon: async (assetId: string, owner: string) => store.change(registry => { const entry = owned(registry, assetId, owner); if (entry.status !== 'PRONTO') entry.status = 'ABANDONADO'; return true; })
  };
}
