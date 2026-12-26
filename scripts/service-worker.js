// The build supplies the release ID and integrity hashes for public course files.
const prefix = 'parlez-shell-';
const cacheName = prefix + release;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(
      Object.entries(assets).map(([url, integrity]) => new Request(url, { cache: 'reload', integrity }))
    );
    await self.skipWaiting?.();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!Object.hasOwn(assets, path) || (url.search && path !== '/')) return;
  // Preserve HTTP revalidation online. Never cache a response from an arbitrary request.
  event.respondWith(fetch(request).catch(async () => {
    const cached = await caches.match(path, { cacheName });
    return cached || Response.error();
  }));
});
