/* Network-first service worker: always fetches the newest app when online, falls back to the cache offline.
   three.js files from jsdelivr are cached after first use (cache-first, they are version-pinned). */
const APP = 'app-v1', LIB = 'lib-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(LIB).then(async c => { const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(APP).then(c => c.put(req, cp)); } return r; }).catch(() => caches.match(req).then(h => h || caches.match('index.html'))));
  }
});
