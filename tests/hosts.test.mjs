import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Domínios separados (TASK 07): resolução de URLs e decisão do proxy para cada domínio.
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText, filename);

const hostsFile = require.resolve('../src/app/_shared/utils/hosts.ts');
const routingFile = require.resolve('../src/app/_shared/utils/hostRouting.ts');
function load(env) {
  for (const key of ['NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_STORE_URL', 'NEXT_PUBLIC_ADMIN_URL']) delete process.env[key];
  Object.assign(process.env, env);
  delete require.cache[hostsFile]; delete require.cache[routingFile];
  return { ...require(hostsFile), ...require(routingFile) };
}
const SITE = 'https://gdcoracaogaucho.com.br', LOJA = 'https://loja.gdcoracaogaucho.com.br', ADMIN = 'https://admin.gdcoracaogaucho.com.br';
const split = () => load({ NEXT_PUBLIC_SITE_URL: `${SITE}/`, NEXT_PUBLIC_STORE_URL: LOJA, NEXT_PUBLIC_ADMIN_URL: ADMIN });

test('sem as três variáveis, tudo continua num domínio só', () => {
  const h = load({ NEXT_PUBLIC_SITE_URL: SITE, NEXT_PUBLIC_STORE_URL: LOJA });
  assert.equal(h.hostSplit, false);
  assert.equal(h.appHref('/loja/eventos/baile'), '/loja/eventos/baile');
  assert.equal(h.appHref('/admin/alunos'), '/admin/alunos');
  assert.equal(h.absoluteUrl('/checkout/local/7', 'https://exemplo.com/'), 'https://exemplo.com/checkout/local/7');
  assert.equal(h.areaOfHost('loja.gdcoracaogaucho.com.br'), null);
});

test('caminho público e interno de cada ambiente', () => {
  const h = split();
  assert.equal(h.publicPath('/loja'), '/');
  assert.equal(h.publicPath('/loja?categoria=ingressos'), '/?categoria=ingressos');
  assert.equal(h.publicPath('/loja/eventos/a'), '/eventos/a');
  assert.equal(h.publicPath('/admin'), '/');
  assert.equal(h.publicPath('/admin/documentos?tipo=validar'), '/documentos?tipo=validar');
  assert.equal(h.publicPath('/lojas'), '/lojas');
  assert.equal(h.internalPath('loja', '/'), '/loja');
  assert.equal(h.internalPath('loja', '/eventos/a'), '/loja/eventos/a');
  assert.equal(h.internalPath('loja', '/minha-conta/pedidos'), '/minha-conta/pedidos');
  assert.equal(h.internalPath('admin', '/'), '/admin');
  assert.equal(h.internalPath('admin', '/termos'), '/admin/termos');
  assert.equal(h.internalPath('admin', h.sitePreviewPath), '/');
});

test('links e URLs absolutas vão para o domínio dono', () => {
  const h = split();
  assert.equal(h.appHref('/'), `${SITE}/`);
  assert.equal(h.appHref('/#cursos'), `${SITE}/#cursos`);
  assert.equal(h.appHref('/loja?categoria=produtos'), `${LOJA}/?categoria=produtos`);
  assert.equal(h.appHref('/minha-conta'), `${LOJA}/minha-conta`);
  assert.equal(h.appHref('/admin/alunos/3'), `${ADMIN}/alunos/3`);
  assert.equal(h.appHref('/termos'), `${SITE}/termos`);
  assert.equal(h.appHref('/#hero', 'site'), `${SITE}/#hero`);
  assert.equal(h.appHref('https://wa.me/55'), 'https://wa.me/55');
  assert.equal(h.appHref('//evil.com'), '//evil.com');
  assert.equal(h.absoluteUrl('/checkout/sucesso?orderId=5', 'https://x.vercel.app'), `${LOJA}/checkout/sucesso?orderId=5`);
  assert.equal(h.absoluteUrl('/admin/documentos?tipo=validar&codigo=P-1', ''), `${ADMIN}/documentos?tipo=validar&codigo=P-1`);
  assert.equal(h.areaOfHost('LOJA.gdcoracaogaucho.com.br:443'), 'loja');
  assert.equal(h.areaOfHost('admin.gdcoracaogaucho.com.br'), 'admin');
  assert.equal(h.areaOfHost('gdcoracaogaucho.com.br'), 'site');
  assert.equal(h.areaOfHost('www.gdcoracaogaucho.com.br'), null);
  assert.equal(h.areaOfHost('coracao.vercel.app'), null);
});

test('proxy: site e loja devolvem 404 para /admin sem indicar o endereço do painel', () => {
  const h = split();
  for (const host of ['site', 'loja']) {
    for (const path of ['/admin', '/admin/', '/admin/alunos', '/admin/documentos/a.pdf', '/Admin']) {
      assert.deepEqual(h.routeForHost(host, path, '?q=a'), { status: 404 });
    }
  }
  assert.deepEqual(h.routeForHost('site', '/administracao'), { internal: '/administracao' });
  assert.deepEqual(h.routeForHost('admin', '/alunos'), { internal: '/admin/alunos' });
});

test('proxy: rewrite no domínio certo e 308 dos endereços antigos, sem loop', () => {
  const h = split();
  const r = (host, path, search = '') => h.routeForHost(host, path, search);
  assert.deepEqual(r('site', '/'), { internal: '/' });
  assert.deepEqual(r('site', '/sobre'), { internal: '/sobre' });
  assert.deepEqual(r('site', '/loja', '?categoria=ingressos'), { redirect: `${LOJA}/?categoria=ingressos` });
  assert.deepEqual(r('site', '/loja/eventos/baile'), { redirect: `${LOJA}/eventos/baile` });
  assert.deepEqual(r('site', '/minha-conta/pedidos', '?x=1'), { redirect: `${LOJA}/minha-conta/pedidos?x=1` });
  assert.deepEqual(r('site', '/termos'), { internal: '/termos' });
  assert.deepEqual(r('loja', '/'), { internal: '/loja' });
  assert.deepEqual(r('loja', '/eventos/baile'), { internal: '/loja/eventos/baile' });
  assert.deepEqual(r('loja', '/checkout/local/7'), { internal: '/checkout/local/7' });
  assert.deepEqual(r('loja', '/login'), { internal: '/login' });
  assert.deepEqual(r('loja', '/privacidade'), { internal: '/privacidade' });
  assert.deepEqual(r('loja', '/manutencao'), { internal: '/manutencao' });
  assert.deepEqual(r('loja', '/loja/produtos/camisa'), { redirect: `${LOJA}/produtos/camisa` });
  assert.deepEqual(r('loja', '/sobre'), { redirect: `${SITE}/sobre` });
  assert.deepEqual(r('admin', '/'), { internal: '/admin' });
  assert.deepEqual(r('admin', '/loja/produtos'), { internal: '/admin/loja/produtos' });
  assert.deepEqual(r('admin', '/termos'), { internal: '/admin/termos' });
  assert.deepEqual(r('admin', '/admin/alunos'), { redirect: `${ADMIN}/alunos` });
  // Todo redirecionamento chega a um endereço que o domínio de destino atende sem novo redirecionamento.
  for (const [host, path] of [['site', '/loja/eventos/a'], ['loja', '/loja'], ['loja', '/blog/a'], ['admin', '/admin'], ['site', '/carrinho']]) {
    const target = new URL(r(host, path).redirect);
    assert.ok('internal' in r(h.areaOfHost(target.host), target.pathname), `${host}${path} -> ${target}`);
  }
});
