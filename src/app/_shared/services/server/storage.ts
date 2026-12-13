import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

// As chaves antigas continuam válidas após a cópia. Nunca inferir acesso público por exclusão.
export const STORAGE_BUCKET = process.env.R2_BUCKET_MEDIA?.trim() || 'gdcoracaogaucho';
const privateBucket = process.env.R2_BUCKET_PRIVATE?.trim() || 'gdcoracaogaucho-private';
export function bucketFor(key: string, media = STORAGE_BUCKET, documents = privateBucket) {
  if (media === documents || [media, documents].includes('gdcoracaogaucho-backups') ||
      key.split('/').some(part => !part || part === '.' || part === '..') || /[\\\0?#]/.test(key)) throw new Error('Destino de armazenamento inválido');
  if (key.startsWith('public/')) return media;
  if (key.startsWith('privado/')) return documents;
  throw new Error('Prefixo de objeto desconhecido');
}

const endpoint = process.env.R2_ENDPOINT?.trim();
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
export const storageConfigured = () => Boolean(endpoint && accessKeyId && secretAccessKey && STORAGE_BUCKET !== privateBucket);
const holder = globalThis as typeof globalThis & { __cgS3?: S3Client };
export function storageClient() {
  if (!endpoint || !accessKeyId || !secretAccessKey) throw new Error('R2 não configurado');
  return holder.__cgS3 ??= new S3Client({
    endpoint, region: 'auto', credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true, maxAttempts: 3, requestChecksumCalculation: 'WHEN_REQUIRED'
  });
}

export const getStorageObject = (key: string, range?: string) => storageClient().send(new GetObjectCommand({ Bucket: bucketFor(key), Key: key, Range: range }));

// Chaves servidas sem sessão por /api/media.
export const isPublicMediaKey = (key: string) => key.startsWith('public/') && !key.split('/').some(part => !part || part === '.' || part === '..') && !/[\\\0?#]/.test(key);

// Documentos pessoais (termos assinados, assinaturas): fora de public/, nunca servidos por /api/media.
export const privateDocumentKey = (...parts: string[]) => ['privado', process.env.STORAGE_FOLDER?.trim() || 'gd-coracao-gaucho', ...parts].join('/');
export const putStorageObject = (key: string, body: Uint8Array, type: string) => {
  if (!key.startsWith('privado/') || !body.length || !['application/pdf', 'image/jpeg', 'image/png'].includes(type)) throw new Error('Documento inválido');
  return storageClient().send(new PutObjectCommand({ IfNoneMatch: '*', Bucket: bucketFor(key), Key: key, Body: body, ContentType: type, CacheControl: 'private, no-store' }));
};
export const deleteStorageObject = (key: string) => storageClient().send(new DeleteObjectCommand({ Bucket: bucketFor(key), Key: key }));
