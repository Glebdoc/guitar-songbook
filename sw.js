// Offline support: keep the whole songbook on the phone.
// Each request is answered from the cache at once and refreshed from the network in the background,
// so a new version shows up the next time the app is opened.
// Raise VERSION when files are added or removed, to clear out the old cache.
const VERSION = 'songbook-v2';
const FILES = [
  './', 'index.html', 'app.js', 'manifest.webmanifest',
  'songs/index.json', 'songs/munchausen.json', 'songs/minus-140.json', 'songs/krasota.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's own HTTP cache, which could still hold the previous version
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // own files, plus the Google font, are kept; anything else goes straight to the network
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  // the page's address carries the song as #id; every navigation is the same page
  const key = req.mode === 'navigate' ? './' : req;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    const own = url.origin === location.origin;
    const fresh = fetch(own ? new Request(req.url, { cache: 'no-cache' }) : req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
      return res;
    }).catch(() => hit);
    if (hit) { e.waitUntil(fresh); return hit; }
    return fresh;
  }));
});
