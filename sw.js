// Offline support: cache the app shell, serve cache-first, refresh in the background.
const CACHE = 'calisthenics-v23';
const ASSETS = ['./', 'index.html', 'styles.css', 'js/app.js', 'js/logic.js', 'js/routines.js', 'js/exercises.js', 'js/generator.js', 'js/options.js', 'js/figures.js', 'js/coaching.js', 'js/coaching-it.js', 'js/i18n.js', 'js/i18n-it.js', 'js/i18n-it-exercises.js', 'manifest.webmanifest', 'fonts/manrope-variable.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2', 'fonts/barlow-800.woff2', 'icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const network = fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
