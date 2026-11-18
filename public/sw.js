// Offline support. The page itself is fetched fresh whenever there's a connection, so a deploy shows up on the
// next load; files with a hash in their name never change, so they come from the cache first.
const CACHE = 'atelier-noor-v2';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg'])));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const isPage = e.request.mode === 'navigate' || /\/(index\.html|manifest\.webmanifest)?$/.test(new URL(e.request.url).pathname);
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request);
      if (isPage) {
        // Network first, so new releases appear; the cache is only for being offline.
        try {
          const res = await fetch(e.request, { cache: 'no-cache' });
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        } catch {
          return cached || Response.error();
        }
      }
      if (cached) return cached;
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }),
  );
});
