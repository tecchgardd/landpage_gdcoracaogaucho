import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { isStaffPhotoKey, mediaLimits, mediaProblem, storedMediaUrl } = require('../src/app/_shared/services/media/policy.ts');
const { mediaReferences, newMediaReferences, assertConfirmedMedia } = require('../src/app/_shared/services/media/references.ts');
const { authorizeMedia, canReadStaffPhoto, canUploadOwnStaffPhoto } = require('../src/app/_shared/services/server/media/permissions.ts');
const { mediaService, uploadLifetime } = require('../src/app/_shared/services/server/media/registry.ts');
const { storageGateway } = require('../src/app/_shared/services/server/media/r2Storage.ts');
const { bucketFor } = require('../src/app/_shared/services/server/storage.ts');
test('R2 isola fotos da equipe e documentos e rejeita chaves ambíguas', () => {
  assert.equal(bucketFor('public/a', 'media', 'private'), 'media');
  assert.equal(bucketFor('privado/equipe/a', 'media', 'private'), 'private');
  for (const key of ['public/../privado/a', 'outro/a', 'privado//a']) assert.throws(() => bucketFor(key));
  assert.throws(() => bucketFor('privado/a', 'media', 'media'));
});
delete require.extensions['.ts'];

const config = { bucket: 'bucket-teste', folder: 'teste/plataforma' };
const uuid = '0d6f3a52-5a1b-4c3e-9f1a-2b7c8d9e0f11';
const upload = { name: 'Foto.png', size: 128, type: 'image/png', kind: 'image', purpose: 'site' };
function fixture(entries = []) {
  let data = { entries: structuredClone(entries) }, lock = Promise.resolve(), sequence = 0;
  let time = Date.parse('2026-12-07T15:00:00Z');
  const resources = new Map(), removed = [];
  const store = {
    read: async () => structuredClone(data),
    change(work) {
      const operation = lock.then(() => { const next = structuredClone(data); const result = work(next); data = next; return result; });
      lock = operation.catch(() => {});
      return operation;
    }
  };
  const gateway = {
    sign: async (key, type, seconds) => `https://storage.test/${config.bucket}/${key}?tipo=${encodeURIComponent(type)}&validade=${seconds}`,
    inspect: async key => { if (!resources.has(key)) throw Error('Arquivo ainda não chegou'); return structuredClone(resources.get(key)); },
    destroy: async key => { removed.push(key); resources.delete(key); }
  };
  const service = mediaService(store, config, gateway, () => time, () => `arquivo-${++sequence}`);
  const send = (ticket, extra = {}) => resources.set(ticket.key, { key: ticket.key, bytes: upload.size, contentType: upload.type, ...extra });
  return { service, store, resources, removed, send, advance: seconds => { time += seconds * 1000; } };
}

test('upload aceita até 5 MB exatos, recusa arquivo vazio, tipo falso, SVG e formato incompatível', () => {
  assert.equal(mediaProblem({ size: mediaLimits.bytes, type: 'image/png' }, 'image'), null);
  assert.match(mediaProblem({ size: mediaLimits.bytes + 1, type: 'image/png' }, 'image'), /5 MB/);
  assert.match(mediaProblem({ size: 0, type: 'image/png' }, 'image'), /vazio/);
  assert.match(mediaProblem({ size: NaN, type: 'image/png' }, 'image'), /inválido/);
  assert.ok(mediaProblem({ size: 1, type: 'image/svg+xml' }, 'image'));
  assert.ok(mediaProblem({ size: 1, type: 'video/mp4' }, 'image'));
  assert.equal(mediaProblem({ size: 1, type: 'video/webm' }, 'video'), null);
  assert.ok(mediaProblem({ size: 1, type: 'image/jpeg' }, 'image', ['image/png', 'image/webp']));
});

test('envio usa URL assinada de PUT no destino reservado, com o tipo fixado e sem credenciais', async () => {
  const env = fixture();
  const ticket = await env.service.reserve({ ...upload, kind: 'video', type: 'video/mp4' }, 'equipe');
  assert.equal(ticket.method, 'PUT');
  assert.deepEqual(ticket.headers, { 'Content-Type': 'video/mp4', 'If-None-Match': '*' });
  assert.equal(ticket.key, `public/${config.folder}/site/${ticket.id}.mp4`);
  assert.equal(ticket.url, `https://storage.test/${config.bucket}/${ticket.key}?tipo=video%2Fmp4&validade=300`);
  assert.ok(!/secret|AWS_|password/i.test(JSON.stringify(ticket)));
  assert.equal((await env.store.read()).entries[0].status, 'PENDENTE');
});

test('fotos da equipe usam um destino privado e só podem ser lidas pelo titular ou pela gestão', async () => {
  const env = fixture();
  const ticket = await env.service.reserve({ ...upload, purpose: 'equipe' }, 'gestor');
  assert.equal(ticket.key, `privado/${config.folder}/equipe/${ticket.id}.png`);
  env.send(ticket);
  const { asset } = await env.service.complete(ticket.id, 'gestor');
  assert.equal(asset.url, `/api/media/${ticket.key}`);
  const key = `privado/${config.folder}/equipe/${uuid}.png`;
  const url = `/api/media/${key}`;
  assert.equal(isStaffPhotoKey(key), true);
  assert.equal(isStaffPhotoKey(`privado/${config.folder}/termos/${uuid}.png`), false);
  const references = newMediaReferences(mediaReferences('usuarios/criar', [{ photo: url }], {}));
  const entry = { status: 'PRONTO', kind: 'image', purpose: 'equipe', asset: { url } };
  assert.doesNotThrow(() => assertConfirmedMedia(references, [entry]));
  assert.throws(() => assertConfirmedMedia(references, [{ ...entry, purpose: 'site' }]), /botão de upload/);
  const staffUsers = [{ id: 'titular', active: true, profileId: 'professor', photo: url }, { id: 'colega', active: true, profileId: 'professor' }];
  assert.equal(canReadStaffPhoto({ staff: null, staffUsers }, url), false);
  assert.equal(canReadStaffPhoto({ staff: { role: 'professor', userId: 'colega' }, staffUsers }, url), false);
  assert.equal(canReadStaffPhoto({ staff: { role: 'professor', userId: 'titular', mustChangePassword: true }, staffUsers }, url), false);
  assert.equal(canReadStaffPhoto({ staff: { role: 'professor', userId: 'titular' }, staffUsers }, url), true);
  assert.equal(canReadStaffPhoto({ staff: { role: 'admin' }, staffUsers }, url), true);
  const own = newMediaReferences(mediaReferences('equipe/perfil', [{ photo: url }], { staff: { role: 'professor', userId: 'colega' }, staffUsers }));
  assert.equal(own[0].owner, 'colega');
  assert.doesNotThrow(() => assertConfirmedMedia(own, [{ ...entry, owner: 'colega' }]));
  assert.throws(() => assertConfirmedMedia(own, [{ ...entry, owner: 'titular' }]), /botão de upload/);
  assert.equal(canUploadOwnStaffPhoto({ staff: { role: 'professor', userId: 'colega' }, staffUsers }), true);
  assert.equal(canUploadOwnStaffPhoto({ staff: { role: 'professor', userId: 'colega', mustChangePassword: true }, staffUsers }), false);
});

test('1.000 vagas são compartilhadas e reservadas atomicamente, inclusive entre envios simultâneos', async () => {
  const env = fixture();
  const results = await Promise.allSettled(Array.from({ length: 1005 }, (_, index) => env.service.reserve({ ...upload, purpose: index % 2 ? 'catalogo' : 'site' }, `pessoa-${index}`)));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1000);
  assert.equal(results.filter(result => result.status === 'rejected' && result.reason.code === 'LIMITE_MIDIA').length, 5);
  assert.deepEqual(await env.service.usage(), { used: 1000, pending: 1000, limit: 1000, maxBytes: mediaLimits.bytes, configured: true });
});

test('conclusão confere metadados no provedor, pertence ao dono e é idempotente', async () => {
  const env = fixture();
  const ticket = await env.service.reserve(upload, 'equipe-1');
  await assert.rejects(env.service.complete(ticket.id, 'equipe-2'), /não encontrado/);
  await assert.rejects(env.service.complete(ticket.id, 'equipe-1'), /não chegou/);
  env.send(ticket);
  const result = await env.service.complete(ticket.id, 'equipe-1');
  assert.equal(result.asset.bytes, upload.size);
  assert.ok(result.asset.url.endsWith('.png'));
  assert.equal(result.usage.pending, 0);
  assert.deepEqual(await env.service.complete(ticket.id, 'equipe-1'), result);
  assert.equal((await env.store.read()).entries.length, 1);
});

test('servidor rejeita tamanho real acima do limite, declaração adulterada e recurso de outro destino', async () => {
  for (const resource of [{ bytes: mediaLimits.bytes + 1 }, { bytes: 129 }, { contentType: 'video/mp4' }, { key: 'public/fora-da-pasta/x.png' }, { contentType: 'image/svg+xml' }, { contentType: 'text/html' }]) {
    const env = fixture();
    const ticket = await env.service.reserve(upload, 'equipe');
    env.send(ticket, resource);
    await assert.rejects(env.service.complete(ticket.id, 'equipe'), /recusado/);
    assert.deepEqual(env.removed, [ticket.key]);
    assert.equal((await env.store.read()).entries[0].status, 'ABANDONADO');
    await assert.rejects(env.service.complete(ticket.id, 'equipe'), /expirou/);
  }
  const env = fixture();
  await assert.rejects(env.service.reserve({ ...upload, size: mediaLimits.bytes + 1 }, 'equipe'), /5 MB/);
  await assert.rejects(env.service.reserve({ ...upload, kind: 'video', type: 'video/mp4', purpose: 'catalogo' }, 'equipe'), /Destino/);
  assert.equal((await env.service.usage()).used, 0);
});

test('cancelamento mantém vaga durante validade da assinatura; limpeza remota antecede a reutilização', async () => {
  const env = fixture();
  const ticket = await env.service.reserve(upload, 'equipe');
  env.send(ticket);
  await assert.rejects(env.service.abandon(ticket.id, 'outra-equipe'), /não encontrado/);
  await env.service.abandon(ticket.id, 'equipe');
  assert.equal((await env.service.usage()).used, 1);
  env.advance(uploadLifetime + 1);
  const next = await env.service.reserve(upload, 'equipe');
  assert.deepEqual(env.removed, [ticket.key]);
  assert.equal((await env.service.usage()).used, 1);
  assert.equal((await env.store.read()).entries[0].id, next.id);
  env.send(next);
  await env.service.complete(next.id, 'equipe');
  await env.service.abandon(next.id, 'equipe');
  env.advance(uploadLifetime + 1);
  await env.service.reserve(upload, 'equipe');
  assert.equal((await env.service.usage()).used, 2, 'arquivos confirmados não são apagados pela limpeza');
  assert.equal(env.removed.length, 1);
});

test('falha de limpeza não devolve a vaga nem perde o registro do arquivo', async () => {
  const env = fixture();
  const ticket = await env.service.reserve(upload, 'equipe');
  env.advance(uploadLifetime + 1);
  const broken = mediaService(env.store, config, { sign: async () => '', inspect: async () => {}, destroy: async () => { throw Error('Sem conexão'); } }, () => Date.now());
  await assert.rejects(broken.reserve(upload, 'equipe'), /Sem conexão/);
  assert.equal((await env.store.read()).entries[0].id, ticket.id);
});

test('conferência lê tamanho e tipo reais no bucket; limpeza ignora arquivo que já não existe', async () => {
  const sent = [];
  const client = { send: async command => {
    sent.push({ name: command.constructor.name, input: command.input });
    if (command.constructor.name === 'HeadObjectCommand') return { ContentLength: 128, ContentType: 'image/png' };
    throw Object.assign(new Error('NotFound'), { $metadata: { httpStatusCode: 404 } });
  } };
  const gateway = storageGateway(config, client);
  assert.deepEqual(await gateway.inspect('public/x/arquivo.png'), { key: 'public/x/arquivo.png', bytes: 128, contentType: 'image/png' });
  await gateway.destroy('public/x/arquivo.png');
  assert.deepEqual(sent.map(item => [item.name, item.input.Bucket, item.input.Key]), [['HeadObjectCommand', config.bucket, 'public/x/arquivo.png'], ['DeleteObjectCommand', config.bucket, 'public/x/arquivo.png']]);
  const missing = storageGateway(config, { send: async () => { throw Object.assign(new Error('NotFound'), { $metadata: { httpStatusCode: 404 } }); } });
  await assert.rejects(missing.inspect('public/x/nada.png'), /ainda não chegou/);
});

test('URLs aceitas são do Cloudflare R2 (/api/media/public) e cada cadastro preserva a referência anterior', () => {
  assert.ok(storedMediaUrl(`/api/media/public/teste/plataforma/site/${uuid}.png`, 'image'));
  assert.ok(storedMediaUrl(`/api/media/public/teste/site/${uuid}.webm`, 'video'));
  for (const url of [`/api/media/public/teste/site/${uuid}.mp4`, `/api/media/privado/site/${uuid}.png`, `/api/media/public/../site/${uuid}.png`, `https://evil.test/api/media/public/site/${uuid}.png`, `/api/media/public/site/arquivo.png`, `/api/media/public/site/${uuid}.svg`, 'data:image/png;base64,AA==']) assert.equal(storedMediaUrl(url, 'image'), false, url);
  const data = { company: { logo: '/assets/logo.jpg' }, groups: [{ id: 1, image: '/assets/curso.jpg' }], events: [], product: { images: ['/assets/produto.jpg'] }, siteContent: { hero: { poster: '/assets/bg.jpg', video: '/videos/v1.mp4' } } };
  assert.equal(mediaReferences('empresa/salvar', [{ logo: 'nova' }], data)[0].before, '/assets/logo.jpg');
  assert.equal(mediaReferences('turmas/salvar', [{ id: 1, image: 'nova' }], data)[0].before, '/assets/curso.jpg');
  assert.equal(mediaReferences('site/salvar', ['hero', { video: 'novo' }], data).find(item => item.kind === 'video').before, '/videos/v1.mp4');
  assert.equal(mediaReferences('loja/salvar-produto', [{ images: ['/assets/produto.jpg'] }], data)[0].before, '/assets/produto.jpg');
  assert.deepEqual(mediaReferences('pagamentos/baixa', [1, 'PAGO'], data), []);
});

test('cadastros recusam novas URLs não confirmadas e preservam mídia antiga e caminhos estáticos', () => {
  const url = `/api/media/public/${config.folder}/site/${uuid}.png`;
  const changed = newMediaReferences([{ value: 'data:image/png;base64,AA==', before: 'data:image/png;base64,AA==', kind: 'image' }, { value: '/assets/logo.jpg', kind: 'image' }, { value: '/videos/v2.mp4', kind: 'video' }, { value: url, kind: 'image' }]);
  assert.equal(changed.length, 1);
  assert.throws(() => assertConfirmedMedia(changed, []), /upload/);
  assert.throws(() => assertConfirmedMedia(changed, [{ kind: 'image', status: 'PENDENTE', asset: { url } }]), /upload/);
  assert.throws(() => assertConfirmedMedia(changed, [{ kind: 'video', status: 'PRONTO', asset: { url } }]), /upload/);
  assert.doesNotThrow(() => assertConfirmedMedia(changed, [{ kind: 'image', status: 'PRONTO', asset: { url } }]));
  assert.throws(() => assertConfirmedMedia(newMediaReferences([{ value: 'data:image/png;base64,AA==', kind: 'image' }]), []), /upload/);
  assert.throws(() => newMediaReferences([{ value: {}, kind: 'image' }]), /inválido/);
  assert.throws(() => newMediaReferences([{ value: 0, kind: 'image' }]), /inválido/);
  assert.throws(() => newMediaReferences([{ value: null, kind: 'image' }]), /inválido/);
  assert.throws(() => mediaReferences('loja/salvar-produto', [{ images: [null] }], {}), /lista de fotos/);
  assert.equal(newMediaReferences([{ value: '/assets/../../fora.png', kind: 'image' }]).length, 1);
});

test('upload exige equipe ativa, senha definitiva e a permissão do destino, inclusive na confirmação', () => {
  assert.throws(() => authorizeMedia({ staff: null, session: null }), error => error.status === 401);
  assert.throws(() => authorizeMedia({ staff: null, session: 'cliente' }), error => error.status === 403);
  assert.throws(() => authorizeMedia({ staff: { role: 'professor' } }), /perfil/);
  assert.throws(() => authorizeMedia({ staff: { role: 'admin', mustChangePassword: true } }), /senha temporária/);
  const catalog = { staff: { role: 'suporte', profileId: 'editor' }, accessProfiles: [{ id: 'editor', grants: ['catalogo'] }] };
  assert.ok(authorizeMedia(catalog, 'catalogo').includes('catalogo'));
  assert.throws(() => authorizeMedia(catalog, 'site'), /perfil/);
  assert.throws(() => authorizeMedia(catalog, 'certificado'), /perfil/);
  assert.throws(() => authorizeMedia({ ...catalog, staff: { ...catalog.staff, userId: 'desativado' }, staffUsers: [{ id: 'desativado', active: false, profileId: 'editor' }] }), /perfil/);
  assert.doesNotThrow(() => authorizeMedia({ staff: { role: 'admin' } }, 'certificado'));
});

test('R2 assina PUT privado por até cinco minutos e exige tipo e criação condicional', async () => {
  const { S3Client } = require('@aws-sdk/client-s3');
  const client = new S3Client({
    endpoint: 'https://storage.invalid', region: 'auto', forcePathStyle: true,
    credentials: { accessKeyId: 'fixture', secretAccessKey: 'fixture' }, requestChecksumCalculation: 'WHEN_REQUIRED'
  });
  const gateway = storageGateway(config, client);
  const url = new URL(await gateway.sign('privado/equipe/foto.png', 'image/png', 3600));
  assert.ok(!url.pathname.startsWith('/' + config.bucket + '/'));
  assert.equal(url.searchParams.get('X-Amz-Expires'), '300');
  assert.match(url.searchParams.get('X-Amz-SignedHeaders'), /content-type/);
  assert.match(url.searchParams.get('X-Amz-SignedHeaders'), /if-none-match/);
  client.destroy();
});
