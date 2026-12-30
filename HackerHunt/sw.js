// Network first: players get updates when online, and the saved copy when offline.
const CACHE = 'hackerhunt-v1';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'hacker_hunt_arcade_bounce.gif',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hackerhunt-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(req, { cache: 'no-cache' })
    .then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || Response.error())));
});
