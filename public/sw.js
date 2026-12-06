const CACHE = 'seven-states-v6-practices-sound';
const LOCAL = ['/cosmos.png', '/energy-figure.webp', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/poses/basketball.webp', '/poses/forward.webp', '/poses/cell.webp', '/poses/overhead.webp', '/poses/volleyball.webp'];
self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_ASSETS') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const urls = event.data.urls.filter(u => new URL(u).origin === self.location.origin && new URL(u).pathname.startsWith('/_next/static/'));
    await cache.addAll(urls);
    event.source?.postMessage({ type: 'OFFLINE_READY' });
  })());
});
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['/', ...LOCAL]);
    const html = await (await cache.match('/')).text();
    const assets = [...new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1].replaceAll('&amp;', '&')).filter(url => url.startsWith('/_next/static/')))];
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('seven-states-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.includes('webpack') || url.searchParams.has('_rsc')) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.status === 200 && (event.request.mode === 'navigate' || url.pathname.startsWith('/_next/static/') || LOCAL.includes(url.pathname))) {
        const cache = await caches.open(CACHE);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      return await caches.match(event.request) || (event.request.mode === 'navigate' && url.pathname === '/' ? await caches.match('/') : null) || Response.error();
    }
  })());
});
