// MelkYar Service Worker
const CACHE_NAME = 'melkyar-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
  // اگر فایل‌های PNG هم ساختید، این دو خط را از کامنت خارج کنید:
  // , './icon-192.png'
  // , './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // فقط درخواست‌های GET را کش کن (برای امنیت)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // فقط پاسخ‌های معتبر را کش کن
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      }).catch(() => {
        // در حالت آفلاین اگر چیزی پیدا نشد، صفحه اصلی را بده
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
