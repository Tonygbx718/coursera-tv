/* Offline support for the Cleaning Planner web app: serves the app from a cache and refreshes
   the cache in the background, so it opens without a connection. Sync data is not cached here. */
const CACHE = 'cleaning-planner-v22';
const SHELL = ['index.html', 'guides.js', 'sync.js', 'desktop.js', 'cloud.js', 'firebase-config.js',
  'fonts/jakarta.woff2', 'fonts/caveat.woff2', 'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js',
  'lib/firebase-firestore-compat.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
/* stickers (9 styles x 68 pictures) are cached the first time each one is shown */
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
