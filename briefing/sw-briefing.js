/**
 * Daily Briefing Service Worker
 * Minimal offline support
 */

const CACHE_NAME = 'briefing-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/index-optimized.html'
];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Fetch
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index-optimized.html'))
    );
  }
});
