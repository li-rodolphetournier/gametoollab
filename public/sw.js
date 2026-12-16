const CACHE = 'gamertoollab-offline-v3'
const OFFLINE = '/offline.html'

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([OFFLINE, '/pwa/icon-192-v2.png'])))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim(),
  ]))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.mode !== 'navigate' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) return
  event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE)) || Response.error()))
})

