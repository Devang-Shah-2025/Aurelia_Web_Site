// AURELIA JEWELS - Service Worker
// Provides offline support, caching, and background sync

const CACHE_NAME = 'aurelia-jewels-v1';
const STATIC_CACHE = 'aurelia-static-v1';
const DYNAMIC_CACHE = 'aurelia-dynamic-v1';
const IMAGE_CACHE = 'aurelia-images-v1';
const MODEL_CACHE = 'aurelia-models-v1';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/offline',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

// Cache strategies
const CACHE_STRATEGIES = {
  // Cache first - for static assets
  cacheFirst: async (request, cacheName) => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    if (cached) return cached;
    
    try {
      const response = await fetch(request);
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    } catch {
      return new Response('Offline', { status: 503 });
    }
  },

  // Network first - for API calls
  networkFirst: async (request, cacheName) => {
    const cache = await caches.open(cacheName);
    
    try {
      const response = await fetch(request);
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      return new Response(JSON.stringify({ error: 'Offline' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  },

  // Stale while revalidate - for images and models
  staleWhileRevalidate: async (request, cacheName) => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    
    const fetchPromise = fetch(request).then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => cached);
    
    return cached || fetchPromise;
  },
};

// Install event - cache static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE && name !== IMAGE_CACHE && name !== MODEL_CACHE)
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - handle requests
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip chrome-extension and other non-http(s) requests
  if (!url.protocol.startsWith('http')) return;

  // Handle different asset types
  if (url.pathname.startsWith('/api/')) {
    // API calls - network first
    event.respondWith(CACHE_STRATEGIES.networkFirst(request, DYNAMIC_CACHE));
    return;
  }

  if (url.pathname.match(/\.(png|jpg|jpeg|webp|avif|svg|gif|ico)$/i)) {
    // Images - stale while revalidate
    event.respondWith(CACHE_STRATEGIES.staleWhileRevalidate(request, IMAGE_CACHE));
    return;
  }

  if (url.pathname.match(/\.(glb|gltf|hdr|hdri|ktx2|draco|bin)$/i)) {
    // 3D models and HDRIs - cache first
    event.respondWith(CACHE_STRATEGIES.cacheFirst(request, MODEL_CACHE));
    return;
  }

  if (url.pathname.match(/\.(js|css|woff|woff2|ttf|eot)$/i)) {
    // Static assets - cache first
    event.respondWith(CACHE_STRATEGIES.cacheFirst(request, STATIC_CACHE));
    return;
  }

  // HTML pages - network first with offline fallback
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      CACHE_STRATEGIES.networkFirst(request, DYNAMIC_CACHE).catch(() => {
        return caches.match('/offline');
      })
    );
    return;
  }

  // Default - network first
  event.respondWith(CACHE_STRATEGIES.networkFirst(request, DYNAMIC_CACHE));
});

// Background sync for offline actions
self.addEventListener('sync', event => {
  if (event.tag === 'sync-cart') {
    event.waitUntil(syncCart());
  } else if (event.tag === 'sync-wishlist') {
    event.waitUntil(syncWishlist());
  } else if (event.tag === 'sync-analytics') {
    event.waitUntil(syncAnalytics());
  }
});

// Push notifications
self.addEventListener('push', event => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: data.data,
    actions: data.actions || [],
    requireInteraction: data.requireInteraction || false,
    tag: data.tag || 'default',
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action) {
    // Handle action buttons
    handleNotificationAction(event.action, event.notification.data);
  } else {
    // Default click - open app
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        return clients.openWindow('/');
      })
    );
  }
});

// Handle notification actions
async function handleNotificationAction(action, data) {
  switch (action) {
    case 'view-order':
      await clients.openWindow(`/account/orders/${data.orderId}`);
      break;
    case 'view-product':
      await clients.openWindow(`/product/${data.productSlug}`);
      break;
    case 'book-appointment':
      await clients.openWindow('/appointments');
      break;
    default:
      await clients.openWindow('/');
  }
}

// Sync functions
async function syncCart() {
  // Implementation would sync local cart to server
  console.log('Syncing cart...');
}

async function syncWishlist() {
  // Implementation would sync local wishlist to server
  console.log('Syncing wishlist...');
}

async function syncAnalytics() {
  // Implementation would send queued analytics events
  console.log('Syncing analytics...');
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', event => {
  if (event.tag === 'update-gold-rates') {
    event.waitUntil(updateGoldRates());
  }
});

async function updateGoldRates() {
  try {
    const response = await fetch('/api/gold-rates/update');
    if (response.ok) {
      console.log('Gold rates updated');
    }
  } catch (error) {
    console.error('Failed to update gold rates:', error);
  }
}

// Message handling from main thread
self.addEventListener('message', event => {
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CLEAR_CACHE') {
    clearAllCaches();
  } else if (event.data.type === 'CACHE_URLS') {
    cacheUrls(event.data.urls);
  }
});

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map(name => caches.delete(name)));
}

async function cacheUrls(urls) {
  const cache = await caches.open(STATIC_CACHE);
  await cache.addAll(urls);
}

// Periodic cache cleanup
setInterval(async () => {
  const cacheNames = await caches.keys();
  for (const name of cacheNames) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    for (const request of keys) {
      const response = await cache.match(request);
      if (response && response.headers.get('date')) {
        const date = new Date(response.headers.get('date'));
        const age = Date.now() - date.getTime();
        // Delete entries older than 30 days
        if (age > 30 * 24 * 60 * 60 * 1000) {
          await cache.delete(request);
        }
      }
    }
  }
}, 24 * 60 * 60 * 1000); // Run daily