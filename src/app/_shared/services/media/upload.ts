import { mediaProblem, type MediaAsset, type MediaKind, type MediaPurpose, type MediaUsage, type UploadTicket } from './policy';
import { browserDataMode } from '../local/mode';

async function mediaRequest<T>(body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/midias', { method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, signal: signal ?? AbortSignal.timeout(60_000) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Não foi possível enviar o arquivo. Tente novamente.');
  return payload as T;
}
export const getMediaUsage = () => mediaRequest<MediaUsage>();

async function demoStaffPhoto(file: File, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const image = await createImageBitmap(file).catch(() => { throw new Error('Não foi possível abrir a foto. Use JPG, PNG ou WebP.'); });
  try {
    signal?.throwIfAborted();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 384 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const drawing = canvas.getContext('2d');
    if (!drawing) throw new Error('Não foi possível preparar a foto.');
    drawing.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.82);
  } finally { image.close(); }
}

function sendFile(ticket: UploadTicket, file: File, onProgress: (value: number) => void, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    const abort = () => request.abort();
    const done = (error?: Error) => { signal?.removeEventListener('abort', abort); error ? reject(error) : resolve(); };
    request.open(ticket.method, ticket.url);
    for (const [name, value] of Object.entries(ticket.headers)) request.setRequestHeader(name, value);
    request.timeout = 120_000;
    request.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.min(95, Math.round(event.loaded / event.total * 95))); };
    request.onload = () => done(request.status >= 200 && request.status < 300 ? undefined : new Error('O armazenamento recusou o arquivo. Confira o formato ou tente novamente.'));
    request.onerror = () => done(new Error('Falha de conexão no envio. Seu arquivo anterior foi preservado.'));
    request.ontimeout = () => done(new Error('O envio demorou demais. Tente novamente.'));
    request.onabort = () => done(new DOMException('Envio cancelado.', 'AbortError'));
    if (signal?.aborted) return done(new DOMException('Envio cancelado.', 'AbortError'));
    signal?.addEventListener('abort', abort, { once: true });
    request.send(file);
  });
}

export async function uploadMedia(file: File, kind: MediaKind, purpose: MediaPurpose, onProgress: (value: number) => void, signal?: AbortSignal) {
  const problem = mediaProblem(file, kind);
  if (problem) throw new Error(problem);
  if (browserDataMode && purpose === 'equipe' && kind === 'image') {
    const url = await demoStaffPhoto(file, signal);
    onProgress(100);
    return { asset: { id: crypto.randomUUID(), url, kind, bytes: file.size, name: file.name } };
  }
  let ticket: UploadTicket | undefined;
  try {
    ticket = await mediaRequest<UploadTicket>({ action: 'preparar', name: file.name, type: file.type, size: file.size, kind, purpose }, signal);
    await sendFile(ticket, file, onProgress, signal);
    onProgress(95);
    const result = await mediaRequest<{ asset: MediaAsset; usage: MediaUsage }>({ action: 'concluir', id: ticket.id }, signal);
    onProgress(100);
    window.dispatchEvent(new Event('cg-media-changed'));
    return result;
  } catch (caught) {
    if (ticket) await mediaRequest({ action: 'cancelar', id: ticket.id }).catch(() => undefined);
    throw caught;
  }
}
