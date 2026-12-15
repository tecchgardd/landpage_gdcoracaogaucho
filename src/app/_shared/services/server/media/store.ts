import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '../db/prisma';
import type { MediaRegistry, RegistryStore } from './registry';
import type { StorageConfig } from './r2Storage';

export function mediaStore(config: StorageConfig): RegistryStore {
  // O nome do bucket físico mudou, mas a chave do registro já existe no banco.
  const key = `midias:neon:${process.env.MEDIA_REGISTRY_BUCKET || 'uploads'}:${config.folder}`;
  const decode = (value: unknown): MediaRegistry => value && typeof value === 'object' && Array.isArray((value as MediaRegistry).entries) ? value as MediaRegistry : { entries: [] };
  return {
    read: async () => decode((await prisma().configuracao.findUnique({ where: { chave: key } }))?.dados),
    change: async work => prisma().$transaction(async tx => {
      await tx.$queryRawUnsafe('select pg_advisory_xact_lock(hashtext($1))::text', key);
      const registry = decode((await tx.configuracao.findUnique({ where: { chave: key } }))?.dados);
      const result = work(registry);
      const dados = JSON.parse(JSON.stringify(registry)) as Prisma.InputJsonValue;
      await tx.configuracao.upsert({ where: { chave: key }, create: { chave: key, dados }, update: { dados } });
      return result;
    }, { timeout: 15_000, maxWait: 20_000 })
  };
}
