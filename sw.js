const CACHE_NAME = 'bochen-rechev-v7';
const ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('bochen-rechev-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// אסטרטגיית "network-first": תמיד מנסים קודם להביא גרסה עדכנית מהרשת.
// רק אם אין אינטרנט בכלל, נופלים חזרה לגרסה השמורה במטמון (עבודה אופליין).
// זה מבטיח שעדכונים שמעלים ל-GitHub מגיעים למשתמשים מיד, ולא נתקעים
// אחרי גרסה ישנה שנשמרה במטמון בטעות.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
