// Sem argumentos, apenas inventário. Nunca escreve no banco ou na origem.
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function destination(key) {
  if (!key || key.split('/').some(part => ['', '.', '..'].includes(part)) || /[\\?#\0]/.test(key)) return;
  if (key.startsWith('public/')) return process.env.R2_BUCKET_MEDIA || 'gdcoracaogaucho';
  if (key.startsWith('privado/')) return process.env.R2_BUCKET_PRIVATE || 'gdcoracaogaucho-private';
}
function required(key) {
  if (!process.env[key]) throw new Error('Variável ausente ' + key);
  return process.env[key];
}
function client(prefix) {
  return new S3Client({
    endpoint: required(prefix + '_ENDPOINT'), region: process.env[prefix + '_REGION'] || 'auto',
    credentials: { accessKeyId: required(prefix + '_ACCESS_KEY_ID'), secretAccessKey: required(prefix + '_SECRET_ACCESS_KEY') },
    forcePathStyle: true, requestChecksumCalculation: 'WHEN_REQUIRED', maxAttempts: 3
  });
}
const sha = () => createHash('sha256');
async function digest(body) {
  const h = sha();
  for await (const part of body) h.update(part);
  return h.digest('hex');
}
export async function transfer(source, target, from, to, apply) {
  let head;
  try { head = await target.send(new HeadObjectCommand(to)); }
  catch (error) { if (error.$metadata?.httpStatusCode !== 404) throw error; }
  if (!head && !apply) return 'pendentes';
  const object = await source.send(new GetObjectCommand(from));
  let expected;
  if (!head) {
    const h = sha();
    const body = Readable.from((async function* () {
      for await (const chunk of object.Body) { h.update(chunk); yield chunk; }
    })(), { objectMode: false });
    const { ContentLength, ContentType, ContentEncoding, ContentLanguage, ContentDisposition, CacheControl, Metadata } = object;
    await target.send(new PutObjectCommand({
      ...to, Body: body, IfNoneMatch: '*', ContentLength, ContentType, ContentEncoding,
      ContentLanguage, ContentDisposition, CacheControl, Metadata
    }));
    expected = h.digest('hex');
  } else expected = await digest(object.Body);
  const copy = await target.send(new GetObjectCommand(to));
  const actual = await digest(copy.Body);
  if (actual !== expected || copy.ContentLength !== object.ContentLength) throw new Error('Divergência');
  return head ? 'iguais' : 'copiados';
}

async function main() {
  const apply = process.argv.includes('--apply');
  const source = client('SOURCE'), target = client('R2');
  const Bucket = required('SOURCE_BUCKET');
  const buckets = [destination('public/x'), destination('privado/x')];
  if (buckets[0] === buckets[1] || buckets.includes('gdcoracaogaucho-backups') ||
      required('SOURCE_ENDPOINT') === required('R2_ENDPOINT')) throw new Error('Revise os destinos');
  const references = new Set(readFileSync(required('REFERENCE_FILE'), 'utf8').split(/\r?\n/).filter(Boolean));
  const report = { apply, inventario: 0, bytes: 0, falhas: 0, desconhecidos: 0, pendentes: 0, iguais: 0, copiados: 0 };
  let ContinuationToken;
  do {
    const page = await source.send(new ListObjectsV2Command({ Bucket, ContinuationToken, MaxKeys: 100 }));
    const entries = page.Contents ?? [];
    for (let i = 0; i < entries.length; i += 2) await Promise.all(entries.slice(i, i + 2).map(async ({ Key, Size, ETag }) => {
      report.inventario++;
      report.bytes += Size || 0;
      references.delete(Key);
      const dest = destination(Key);
      const id = sha().update(Key).digest('hex');
      if (!dest) { report.desconhecidos++; console.warn('revisar', id); return; }
      try {
        const result = await transfer(source, target, { Bucket, Key, IfMatch: ETag }, { Bucket: dest, Key }, apply);
        report[result]++;
        console.log(result, id, Size);
      } catch (err) { report.falhas++; console.error('falha', id, err.name, err.$metadata?.httpStatusCode); }
    }));
    ContinuationToken = page.NextContinuationToken;
  } while (ContinuationToken);
  for (const key of references) console.error('ausente', sha().update(key).digest('hex'));
  console.log({ ...report, ausentes: references.size });
  if (report.falhas || references.size || report.desconhecidos) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error('Inventário interrompido', error.name, error.$metadata?.httpStatusCode); process.exitCode = 1; });
}
