// Always tries the network first, so staff get the newest page. The saved copy is only for when there is no signal.
const BOX = 'attendance-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request;
  // The eye check comes from fixed-version addresses, so the saved copy is right for ever. It makes the camera work without signal.
  if (q.method === 'GET' && /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@|storage\.googleapis\.com\/mediapipe-models\/)/.test(q.url)) {
    return e.respondWith(caches.open(BOX).then(async c => (await c.match(q.url)) || fetch(q).then(r => { if (r.ok) e.waitUntil(c.put(q.url, r.clone())); return r; })));
  }
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(q, copy))); }
    return r;
  }).catch(async () => (await caches.match(q)) || Response.error()));
});

// A reminder. The wake-up carries no words, so the phone asks the server for them; without signal a general line is shown.
const API = 'https://script.google.com/macros/s/AKfycbxKeK2noxVL1PHmxX8h6S4G-WoHzRzXgFF0rjpE01SoddsvQFHUM0A5oHR0tpxQHtfF6Q/exec';
self.addEventListener('push', e => e.waitUntil((async () => {
  let words = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await Promise.race([fetch(API, { method: 'POST', body: JSON.stringify({ action: 'notice', args: { endpoint: sub.endpoint } }) }), new Promise((ok, no) => setTimeout(no, 15000))]);
    words = (await r.json()).data || [];
  } catch (x) {}
  if (!words.length) words = ['अपनी ड्यूटी और हाज़िरी देखने के लिए दृष्टि खोलें।'];
  await Promise.all(words.map(w => self.registration.showNotification('Drishti दृष्टि', { body: w, icon: 'icon-192.png', badge: 'icon-192.png', tag: w, lang: 'hi', vibrate: [200, 100, 200] })));
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
