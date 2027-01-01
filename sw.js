/* Hold Fast offline cache (fbc16ee7e6) */
const CACHE = 'holdfast-fbc16ee7e6';
const FILES = ["./", "anchor.png", "app.js", "data.js", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "index.html", "manifest.webmanifest", "phrases.js", "portal.png", "style.css", "voice.bin", "voice/index.js"];
self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never picks up stale files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
