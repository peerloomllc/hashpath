// HashPath service worker.
// Pages come from the network, so installed users always get the newest version.
// Without a connection the stored copy opens instead. Live data calls (BTC price,
// difficulty, halving countdown) are never stored.
//
// The website serves hashpath.html as /hashpath/app, so sync-to-website.yml changes
// the file name in PRECACHE when it publishes this file.

const CACHE_NAME = 'hashpath-v3';
const PRECACHE = ['./', './hashpath.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  // Only touch HashPath's own caches
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('hashpath-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).then((resp) => {
      if (resp.ok) {
        const clone = resp.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)));
      }
      return resp;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
