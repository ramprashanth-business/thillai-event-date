// Thillai Events — app-shell service worker (network-first, same-origin GET only).
// Bump CACHE_NAME whenever index.html changes so phones pick up the new version.
const CACHE_NAME = 'thillai-events-shell-v3';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './muhurtham.js', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return; // never touch Supabase calls
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.status === 200) { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); }
      return res;
    }).catch(() => caches.match(req))
  );
});
