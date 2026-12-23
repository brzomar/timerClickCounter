// Répond depuis le cache (démarrage immédiat, hors ligne) et le rafraîchit en
// arrière-plan : une mise à jour publiée apparaît à l'ouverture suivante.
const CACHE = 'wod-timer';
const FILES = [
  './', 'style.css', 'app.js', 'timer.js', 'i18n.js', 'manifest.webmanifest', 'partage/qr-code.svg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const cache = caches.open(CACHE);
  const cached = cache.then((c) => c.match(request, { ignoreSearch: true }));
  const fresh = fetch(request, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await cache).put(request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(cached.then((hit) => hit || fresh));
});
