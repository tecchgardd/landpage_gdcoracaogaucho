import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { LocalError } from '../../local/mode';
import { typesFor, type MediaKind } from '../../media/policy';
import { bucketFor, STORAGE_BUCKET, storageClient, storageConfigured } from '../storage';

// Uploads do painel no R2. O navegador envia direto ao bucket por uma URL assinada (PUT, 5 min, tipo do
// arquivo fixado na assinatura); o servidor confere tamanho e tipo reais (HeadObject) antes de aceitar.
export type StorageConfig = { bucket: string; folder: string };
export type StoredObject = { key: string; bytes: number; contentType: string };
export type StorageGateway = {
  sign: (key: string, contentType: string, expiresIn: number) => Promise<string>;
  inspect: (key: string) => Promise<StoredObject>;
  destroy: (key: string) => Promise<void>;
};

export function storageConfig(): StorageConfig {
  const folder = process.env.STORAGE_FOLDER?.trim() || 'gd-coracao-gaucho';
  if (!storageConfigured() || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(folder)) throw new LocalError('O envio de arquivos ainda não foi configurado. Contate a administração.', 503, 'MIDIA_NAO_CONFIGURADA');
  return { bucket: STORAGE_BUCKET, folder };
}

const statusOf = (caught: unknown) => (caught as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;

export function storageGateway(config: StorageConfig, client: S3Client = storageClient()): StorageGateway {
  const bucket = (key: string) => bucketFor(key, config.bucket);
  return {
    sign: (key, contentType, expiresIn) => getSignedUrl(client, new PutObjectCommand({ Bucket: bucket(key), Key: key, ContentType: contentType, IfNoneMatch: '*' }), {
      expiresIn: Math.min(300, expiresIn), signableHeaders: new Set(['content-type', 'if-none-match'])
    }),
    inspect: async key => {
      try {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket(key), Key: key }));
        return { key, bytes: Number(head.ContentLength ?? 0), contentType: head.ContentType ?? '' };
      } catch (caught) {
        if (statusOf(caught) === 404) throw new LocalError('O arquivo ainda não chegou ao armazenamento. Envie novamente.', 404);
        throw new LocalError('Não foi possível conferir o arquivo no armazenamento. Tente novamente.', 502);
      }
    },
    destroy: async key => {
      try { await client.send(new DeleteObjectCommand({ Bucket: bucket(key), Key: key })); }
      catch (caught) { if (statusOf(caught) !== 404) throw new LocalError('Não foi possível limpar o envio incompleto. Tente novamente.', 502); }
    }
  };
}

export const validObject = (object: StoredObject, key: string, kind: MediaKind, contentType: string) => object.key === key && object.contentType === contentType && typesFor(kind).includes(contentType);
