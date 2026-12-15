// Service worker do painel (chamada offline). Guarda só o que é público: arquivos estáticos do build,
// imagens/ícones e a casca HTML do painel, que não traz dados (o estado vem de /api/painel/estado).
// Nada de /api/** passa por aqui: respostas privadas nunca são guardadas.
const VERSION = 'v1';
const STATIC = `gd-static-${VERSION}`;
const SHELL = `gd-shell-${VERSION}`;
const SHELL_KEY = '/__painel-offline__';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('gd-') && key !== STATIC && key !== SHELL) await caches.delete(key);
  await self.clients.claim();
})()));

const adminHost = () => self.location.hostname.startsWith('admin.');
const isAdminPage = path => adminHost() ? !path.startsWith('/api/') : path === '/admin' || path.startsWith('/admin/');
const isStatic = path => path.startsWith('/_next/static/') || path.startsWith('/icons/') || /^\/assets\/[^?]+\.(?:png|jpe?g|webp|svg)$/.test(path) || path === '/painel.webmanifest';

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.headers.get('RSC') || url.searchParams.has('_rsc')) return;
  if (isStatic(url.pathname)) {
    event.respondWith(caches.open(STATIC).then(async cache => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    }));
    return;
  }
  if (request.mode === 'navigate' && isAdminPage(url.pathname)) {
    event.respondWith(fetch(request).then(response => {
      if (response.ok && response.type === 'basic' && !response.redirected) { const copy = response.clone(); caches.open(SHELL).then(cache => cache.put(SHELL_KEY, copy)); }
      return response;
    }).catch(async () => (await caches.match(SHELL_KEY)) ?? Response.error()));
  }
});

self.addEventListener('message', event => {
  if (event.data === 'limpar') event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gd-')).map(key => caches.delete(key)))));
});
