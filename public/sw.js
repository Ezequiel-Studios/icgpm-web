// Service Worker para ICGPM (PWA)
const CACHE_NAME = 'icgpm-cache-v18';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './ofrendar.html',
  './predicas.html',
  './radio.html',
  './historia.html',
  './confesion.html',
  './admin.html',
  './404.html',
  './css/style.css',
  './css/tailwind.css',
  './css/confesion.css',
  './fonts/plus-jakarta-sans-latin.woff2',
  './fonts/lora-latin.woff2',
  './fonts/lora-latin-italic.woff2',
  './js/script.js',
  './js/navbar.js',
  './js/footer.js',
  './js/mini-player.js',
  './js/audio-player.js',
  './js/canciones.js',
  './js/predicas.js',
  './js/radio.js',
  './js/confesion.js',
  './js/confesion-data.js',
  './js/biblia-parser.js',
  './js/admin.js',
  './js/firebase-config.js',
  './js/new-sermon-banner.js',
  './imagenes/logo.png',
  './imagenes/icon-192.png',
  './imagenes/icon-512.png',
  './imagenes/icon-maskable-512.png',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('Algunos recursos no pudieron cachearse durante install:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  // Network-first para HTML (navegación), cache-first para el resto
  const isHtml = event.request.headers.get('accept')?.includes('text/html');

  if (isHtml) {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
          }
        }).catch(() => {});
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => caches.match('./index.html'));
    })
  );
});