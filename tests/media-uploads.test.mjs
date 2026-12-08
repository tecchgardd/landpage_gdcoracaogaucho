import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { mediaLimits, mediaProblem, cloudinaryMediaUrl } = require('../src/app/_shared/services/media/policy.ts');
const { mediaReferences, newMediaReferences, assertConfirmedMedia } = require('../src/app/_shared/services/media/references.ts');
const { authorizeMedia } = require('../src/app/_shared/services/server/media/permissions.ts');
const { mediaService, uploadLifetime } = require('../src/app/_shared/services/server/media/registry.ts');
const { cloudinaryGateway, mediaSignature, uploadTicket } = require('../src/app/_shared/services/server/media/cloudinary.ts');
delete require.extensions['.ts'];

const config = { cloud: 'nuvem-teste', key: 'chave-ficticia', secret: 'segredo-ficticio-dos-testes', folder: 'teste/plataforma' };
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
    inspect: async publicId => { if (!resources.has(publicId)) throw Error('Arquivo ainda não chegou'); return structuredClone(resources.get(publicId)); },
    destroy: async publicId => { removed.push(publicId); resources.delete(publicId); }
  };
  const service = mediaService(store, config, gateway, () => time, () => `arquivo-${++sequence}`);
  const send = (ticket, extra = {}) => resources.set(ticket.fields.public_id, { public_id: ticket.fields.public_id, resource_type: 'image', type: 'upload', bytes: upload.size, format: 'png', secure_url: `https://res.cloudinary.com/${config.cloud}/image/upload/v1/${ticket.fields.public_id}.png`, ...extra });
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

test('assinatura fixa destino, formatos e overwrite=false sem expor o segredo do servidor', () => {
  const ticket = uploadTicket(config, 'id', 'teste/site/id', 'video', 123);
  const { api_key, signature, ...signed } = ticket.fields;
  assert.equal(signature, mediaSignature(signed, config.secret));
  assert.equal(ticket.url, 'https://api.cloudinary.com/v1_1/nuvem-teste/video/upload');
  assert.equal(signed.overwrite, 'false');
  assert.equal(signed.allowed_formats, 'mp4,webm');
  assert.equal(api_key, config.key);
  assert.ok(!JSON.stringify(ticket).includes(config.secret));
  assert.notEqual(mediaSignature({ ...signed, public_id: 'outro-destino' }, config.secret), signature);
  assert.notEqual(mediaSignature({ ...signed, overwrite: 'true' }, config.secret), signature);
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
  for (const resource of [{ bytes: mediaLimits.bytes + 1 }, { bytes: 129 }, { resource_type: 'video' }, { public_id: 'fora-da-pasta' }, { format: 'svg' }, { secure_url: 'https://res.cloudinary.com.evil.test/foto.png' }]) {
    const env = fixture();
    const ticket = await env.service.reserve(upload, 'equipe');
    env.send(ticket, resource);
    await assert.rejects(env.service.complete(ticket.id, 'equipe'), /recusado/);
    assert.deepEqual(env.removed, [ticket.fields.public_id]);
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
  assert.deepEqual(env.removed, [ticket.fields.public_id]);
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
  const broken = mediaService(env.store, config, { inspect: async () => {}, destroy: async () => { throw Error('Sem conexão'); } }, () => Date.now());
  await assert.rejects(broken.reserve(upload, 'equipe'), /Sem conexão/);
  assert.equal((await env.store.read()).entries[0].id, ticket.id);
});

test('conferência usa chamada assinada ao provedor e limpeza inclui imagens e vídeos', async () => {
  const requests = [];
  const gateway = cloudinaryGateway(config, async (url, options) => {
    const fields = Object.fromEntries(options.body.entries());
    requests.push({ url, fields });
    const { signature, api_key, ...signed } = fields;
    assert.equal(signature, mediaSignature(signed, config.secret));
    assert.equal(api_key, config.key);
    return Response.json(url.endsWith('/destroy') ? { result: 'not found' } : { public_id: 'arquivo', bytes: 128 });
  });
  assert.equal((await gateway.inspect('arquivo', 'image')).bytes, 128);
  await gateway.destroy('arquivo');
  assert.deepEqual(requests.map(item => item.url.split('/').slice(-2).join('/')), ['image/explicit', 'image/destroy', 'video/destroy']);
  assert.ok(requests.every(item => item.fields.public_id === 'arquivo'));
});

test('URLs aceitas pertencem ao Cloudinary e cada cadastro preserva a referência anterior', () => {
  assert.ok(cloudinaryMediaUrl('https://res.cloudinary.com/nuvem/image/upload/v1/teste.png', 'image', 'nuvem'));
  for (const url of ['http://res.cloudinary.com/nuvem/image/upload/f.png', 'https://res.cloudinary.com.evil.test/nuvem/image/upload/f.png', 'https://pessoa@res.cloudinary.com/nuvem/image/upload/f.png', 'data:image/png;base64,AA==']) assert.equal(cloudinaryMediaUrl(url, 'image'), false);
  const data = { company: { logo: '/assets/logo.jpg' }, groups: [{ id: 1, image: '/assets/curso.jpg' }], events: [], product: { images: ['/assets/produto.jpg'] }, siteContent: { hero: { poster: '/assets/bg.jpg', video: '/videos/v1.mp4' } } };
  assert.equal(mediaReferences('empresa/salvar', [{ logo: 'nova' }], data)[0].before, '/assets/logo.jpg');
  assert.equal(mediaReferences('turmas/salvar', [{ id: 1, image: 'nova' }], data)[0].before, '/assets/curso.jpg');
  assert.equal(mediaReferences('site/salvar', ['hero', { video: 'novo' }], data).find(item => item.kind === 'video').before, '/videos/v1.mp4');
  assert.equal(mediaReferences('loja/salvar-produto', [{ images: ['/assets/produto.jpg'] }], data)[0].before, '/assets/produto.jpg');
  assert.deepEqual(mediaReferences('pagamentos/baixa', [1, 'PAGO'], data), []);
});

test('cadastros recusam novas URLs não confirmadas e preservam mídia antiga e caminhos estáticos', () => {
  const url = `https://res.cloudinary.com/${config.cloud}/image/upload/v1/foto.png`;
  const changed = newMediaReferences([{ value: 'data:image/png;base64,AA==', before: 'data:image/png;base64,AA==', kind: 'image' }, { value: '/assets/logo.jpg', kind: 'image' }, { value: '/videos/v2.mp4', kind: 'video' }, { value: url, kind: 'image' }]);
  assert.equal(changed.length, 1);
  assert.throws(() => assertConfirmedMedia(changed, [], config.cloud), /upload/);
  assert.throws(() => assertConfirmedMedia(changed, [{ kind: 'image', status: 'PENDENTE', asset: { url } }], config.cloud), /upload/);
  assert.throws(() => assertConfirmedMedia(changed, [{ kind: 'video', status: 'PRONTO', asset: { url } }], config.cloud), /upload/);
  assert.doesNotThrow(() => assertConfirmedMedia(changed, [{ kind: 'image', status: 'PRONTO', asset: { url } }], config.cloud));
  assert.throws(() => assertConfirmedMedia(newMediaReferences([{ value: 'data:image/png;base64,AA==', kind: 'image' }]), [], config.cloud), /upload/);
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
