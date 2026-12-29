// This worker controls only the static game. Never cache pages, account data or API responses.
const version = 'bw-pairs-1'
const root = '/games/offline/'
const entry = root + 'index.html'
const files = [
  entry,
  root + 'pairs.css',
  root + 'pairs.js',
  ...['free', 'arena', 'hunt', 'meteor', 'strategy', 'island', 'library'].map(
    (id) => '/games/art/' + id + '.svg',
  ),
]
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('bw-pairs-') && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = url.pathname === root ? entry : url.pathname
  if (!files.includes(path)) return
  event.respondWith(
    caches
      .open(version)
      .then((cache) => cache.match(path))
      .then((hit) => hit || fetch(event.request)),
  )
})
