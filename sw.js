const CACHE_NAME = 'planning-12h-v26-shell-v80';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-planning.svg', './assets/css/app.css', './assets/css/redesign.css', './assets/js/modules/utils.js', './assets/js/modules/calculations.js', './assets/js/modules/annual-stats.js', './assets/js/modules/xlsx-export.js', './assets/js/modules/regulatory-checks.js', './assets/js/modules/planning-anomalies.js', './assets/js/app.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && event.request.destination !== 'document') caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match('./index.html') || caches.match('./'))));
});
