/* Offline support for the Cleaning Planner web app: serves the app from a cache and refreshes
   the cache in the background, so it opens without a connection. Sync data is not cached here. */
const CACHE = 'cleaning-planner-v19';
const SHELL = ['index.html', 'guides.js', 'sync.js', 'desktop.js', 'cloud.js', 'firebase-config.js',
  'fonts/jakarta.woff2', 'fonts/caveat.woff2', 'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js',
  'lib/firebase-firestore-compat.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...['alien', 'astronaut', 'bathroom', 'bathtub', 'castle', 'cheer-did', 'cheer-good', 'cheer-great', 'comet', 'crown', 'dishes', 'dragon', 'earth', 'galaxy', 'happy-star', 'heart', 'mars', 'mirror', 'moon', 'mop', 'pilot', 'planet', 'princess', 'puppy', 'robot', 'rocket', 'star', 'sweep', 'unicorn-hug', 'unicorn'].map(n => 'stickers/' + n + '.webp')];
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
