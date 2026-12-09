import { createHash, randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { LocalError, serverDataMode } from '@/app/_shared/services/local/mode';
import { readLocal } from '@/app/_shared/services/local/storage';
import { attachPhysical, physicalLimit, physicalTypes } from '@/app/_shared/services/local/termAcceptance';
import { failure, identityOf, sameOrigin, withCookies } from '@/app/_shared/services/server/db/http';
import { withState } from '@/app/_shared/services/server/db/state';
import { deleteStorageObject, privateDocumentKey, putStorageObject, storageConfigured } from '@/app/_shared/services/server/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Termo físico assinado (foto ou PDF): a equipe anexa o arquivo original, que vai para a área privada do Neon
// Storage com o SHA-256 conferido aqui. O anexo não libera nada: fica aguardando a validação de quem tem Termos.
const signatures: Record<string, number[]> = { pdf: [0x25, 0x50, 0x44, 0x46], jpg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47] };
export async function POST(request: NextRequest) {
  let key = '';
  try {
    if (!serverDataMode) throw new LocalError('Disponível só com o site conectado ao servidor.', 503);
    if (!sameOrigin(request)) throw new LocalError('Origem não permitida.', 403);
    const { identity, setCookies } = await identityOf(request);
    if (!identity.userId) throw new LocalError('Entre no painel para continuar.', 401);
    if (Number(request.headers.get('content-length') ?? 0) > physicalLimit + 100_000) throw new LocalError('O arquivo precisa ter até 5 MB.', 413);
    const form = await request.formData();
    const file = form.get('arquivo');
    if (!(file instanceof File)) throw new LocalError('Escolha o arquivo do termo assinado.');
    const extension = physicalTypes[file.type];
    if (!extension) throw new LocalError('Envie o termo em PDF, JPG ou PNG.');
    if (!file.size || file.size > physicalLimit) throw new LocalError('O arquivo precisa ter até 5 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!signatures[extension].every((byte, index) => bytes[index] === byte)) throw new LocalError('O conteúdo do arquivo não confere com o tipo informado.');
    const input = { enrollmentId: String(form.get('enrollmentId') ?? '').slice(0, 100), signedOn: String(form.get('signedOn') ?? '').slice(0, 10), note: String(form.get('note') ?? '').slice(0, 300) };
    // Confere permissão e situação antes de gravar o arquivo.
    await withState(identity, () => attachPhysical(structuredClone(readLocal()), input, { name: file.name, type: file.type, size: bytes.length, sha256: '0'.repeat(64) }), { write: false });
    if (!storageConfigured()) throw new LocalError('O armazenamento de documentos não está configurado.', 503);
    const sha = createHash('sha256').update(bytes).digest('hex');
    key = privateDocumentKey('termos-fisicos', input.enrollmentId, `${randomUUID()}.${extension}`);
    await putStorageObject(key, bytes, file.type);
    const { result, cookies } = await withState(identity, () => attachPhysical(readLocal(), input, { name: file.name, type: file.type, size: bytes.length, sha256: sha, key }), { write: true });
    return withCookies(NextResponse.json({ id: result, sha256: sha }), cookies, setCookies);
  } catch (caught) {
    if (key) await deleteStorageObject(key).catch(() => undefined);
    return failure(caught);
  }
}
