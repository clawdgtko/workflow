/**
 * Pathfinder Tracker Service Worker
 */

const CACHE_NAME = 'pathfinder-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/index-optimized.html',
  '/vehicles.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  // Network first for HTML, cache first for images
  if (event.request.destination === 'image') {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request);
      })
    );
    return;
  }
  
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index-optimized.html'))
    );
  }
});
