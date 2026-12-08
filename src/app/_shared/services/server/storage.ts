import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';

// Neon Storage (S3-compatível). O SDK lê AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY e AWS_REGION
// do ambiente. Só roda no servidor: as credenciais nunca vão para o navegador.
export const STORAGE_BUCKET = process.env.STORAGE_BUCKET?.trim() || 'uploads';
export const storageConfigured = () => Boolean(process.env.AWS_ENDPOINT_URL_S3 && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

const holder = globalThis as typeof globalThis & { __cgS3?: S3Client };
export const storageClient = () => (holder.__cgS3 ??= new S3Client({ forcePathStyle: true }));

export const getStorageObject = (key: string, range?: string) => storageClient().send(new GetObjectCommand({ Bucket: STORAGE_BUCKET, Key: key, Range: range }));

// Só as chaves em "public/" saem por /api/media; o resto do bucket (ex. vídeos de curso) fica privado.
export const isPublicMediaKey = (key: string) => key.startsWith('public/') && !key.split('/').some(part => !part || part === '.' || part === '..') && !/[\\\0?#]/.test(key);
