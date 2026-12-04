// Service Worker para ICGPM (PWA)
//
// Estrategia elegida (ítem 8):
// - Install: cacheo archivo por archivo con Promise.allSettled — si un
//   archivo falla (404, red), los demás igual se guardan. Antes un solo
//   archivo roto hacía fallar todo el lote (cache.addAll es atómico).
// - HTML/CSS/JS: network-first — cada visita trae la versión nueva del
//   servidor y la guarda en caché; si no hay red, usa la cacheada. Así las
//   actualizaciones llegan SIN tener que acordarse de subir el número de
//   versión a mano (el problema del v18: si se olvidaba, los visitantes
//   seguían viendo la página vieja).
// - Imágenes, fuentes y audios: cache-first con revalidación en segundo
//   plano (stale-while-revalidate) — cargan rápido y se actualizan solos.
// - CACHE_NAME solo se sube cuando cambia la LISTA de archivos a cachear
//   (no en cada cambio de código). Al cambiar, activate borra los cachés
//   viejos como antes.
const CACHE_NAME = 'icgpm-cache-v20';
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
    caches.open(CACHE_NAME).then(async (cache) => {
      // Archivo por archivo: un fallo no rompe el resto del lote.
      const results = await Promise.allSettled(
        ASSETS_TO_CACHE.map((url) => cache.add(url))
      );
      const failed = results
        .map((r, i) => (r.status === 'rejected' ? ASSETS_TO_CACHE[i] : null))
        .filter(Boolean);
      if (failed.length) {
        console.warn('Algunos recursos no pudieron cachearse durante install:', failed);
      }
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

function guardarEnCache(request, response) {
  if (response && response.status === 200) {
    const clone = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  const url = new URL(event.request.url);
  const accept = event.request.headers.get('accept') || '';
  const isHtml = accept.includes('text/html') || event.request.mode === 'navigate';
  // Código y páginas: network-first (siempre la versión nueva si hay red).
  const isCode = url.pathname.endsWith('.css') || url.pathname.endsWith('.js');

  if (isHtml || isCode) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => guardarEnCache(event.request, networkResponse))
        .catch(() =>
          caches.match(event.request).then((c) => c || caches.match('./index.html'))
        )
    );
    return;
  }

  // Imágenes, fuentes, audios y resto: cache-first con revalidación en
  // segundo plano (sirve rápido y se actualiza solo).
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => guardarEnCache(event.request, networkResponse))
          .catch(() => { });
        return cachedResponse;
      }
      return fetch(event.request)
        .then((networkResponse) => guardarEnCache(event.request, networkResponse));
    })
  );
});
