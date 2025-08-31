const CACHE_NAME = 'habitgrow-v2';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/unified-styles.css',
  '/js/components.js',
  '/app.js',
  '/components/modals.html',
  '/assets/fonts/inter.css',
  '/assets/fonts/inter-light.woff2',
  '/assets/fonts/inter-regular.woff2',
  '/assets/fonts/inter-medium.woff2',
  '/assets/fonts/inter-semibold.woff2',
  '/assets/fonts/inter-bold.woff2',
  '/manifest.json',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon.svg',
  '/achievements.html',
  '/progress.html',
  '/help.html'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        
        // Network first for API calls, cache first for assets
        if (event.request.url.includes('/api/')) {
          return fetch(event.request).catch(() => {
            // Return cached version if network fails
            return caches.match('/index.html');
          });
        }
        
        // For other requests, try network first, fallback to cache
        return fetch(event.request).then(response => {
          // Don't cache non-successful responses
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clone the response for caching
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        }).catch(() => {
          // Network failed, try cache
          return caches.match(event.request) || caches.match('/index.html');
        });
      }
    )
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
