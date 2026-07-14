const CACHE_NAME = 'agroscan-shell-v3';
const SHELL_FILES = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

const API_DOMAINS = [
  'generativelanguage.googleapis.com',
  'openrouter.ai',
  'api.anthropic.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Cache-first for the app shell, network-only (untouched) for all AI API calls
self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (API_DOMAINS.some((domain) => url.includes(domain))) {
    return; // let these go straight to the network, never intercept/cache
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => cached);
    })
  );
});
