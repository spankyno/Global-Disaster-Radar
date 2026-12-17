/* Lightweight SW — do not intercept workers / maps / opaque failures */
const CACHE = 'gdr-v4';
const PRECACHE = ['/', '/manifest.webmanifest', '/og-image.jpg', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Only same-origin document/static shell — never workers, blobs, cross-origin CDNs
  if (url.origin !== self.location.origin) return;
  if (request.destination === 'worker' || request.destination === 'sharedworker') return;
  if (url.pathname.includes('worker') || url.pathname.endsWith('.map')) return;
  // Let Vite hashed assets & map tiles go straight to network
  if (url.pathname.startsWith('/assets/') && url.pathname.includes('-')) {
    return; // hashed build assets: browser cache is enough
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Solo se cachea el shell ('/') y solo si la respuesta es correcta: así las URL
          // con parámetros (?q=...&id=...) no llenan la caché ni se guardan errores.
          if (res.ok && url.search === '') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('/', copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Dataset histórico: stale-while-revalidate (1,1 MB, cambia poco)
  if (url.pathname === '/data/disasters.json') {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone()).catch(() => undefined);
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Optional cache for icons / manifest only
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname === '/og-image.jpg'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);
      })
    );
  }
});
