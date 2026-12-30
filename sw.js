// Always tries the network first, so staff get the newest page. The saved copy is only for when there is no signal.
const BOX = 'attendance-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(q, copy))); }
    return r;
  }).catch(async () => (await caches.match(q)) || Response.error()));
});
