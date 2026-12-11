importScripts('/logic.js');

const prefix = 'temperature-converter-';
const cacheName = prefix + 'v4';
const assets = [
  '/', '/about', '/style.css', '/app.js', '/logic.js', '/register-worker.js',
  '/manifest.json', '/icon-192.png', '/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map((asset) => new Request(asset, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== cacheName)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname === '/api/temp') {
    event.respondWith(fetch(event.request).catch(async () => {
      const [status, body] = apiResult(url.searchParams);
      return Response.json(body, { status });
    }));
    return;
  }

  if (assets.includes(url.pathname)) {
    event.respondWith(fetch(event.request).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(url.pathname)) || Response.error();
    }));
  }
});
