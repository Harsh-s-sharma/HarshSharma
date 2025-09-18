const CACHE_NAME = 'portfolio-v2-performance';
const STATIC_CACHE = 'static-v2';
const DYNAMIC_CACHE = 'dynamic-v2';

// Critical resources for immediate caching
const CRITICAL_ASSETS = [
    '/',
    '/index.html',
    '/style.css',
    '/assets/js/main.js',
    '/assets/js/navigation.js',
    '/assets/img/profile.webp',
    '/assets/img/profile.jpg'
];

// Static assets that change less frequently
const STATIC_ASSETS = [
    '/assets/css/main.css',
    '/assets/css/loader.css',
    '/assets/data/profile.json',
    '/assets/data/experience.json',
    '/assets/data/skills.json',
    '/assets/data/projects.json'
];

// Install event - cache critical resources
self.addEventListener('install', (event) => {
    event.waitUntil(
        Promise.all([
            caches.open(CACHE_NAME).then(cache => cache.addAll(CRITICAL_ASSETS)),
            caches.open(STATIC_CACHE).then(cache => cache.addAll(STATIC_ASSETS))
        ]).then(() => self.skipWaiting())
    );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - optimized caching strategy
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Cache strategy for different resource types
    if (request.method !== 'GET') return;
    
    // Critical assets - cache first, fallback to network
    if (CRITICAL_ASSETS.some(asset => url.pathname.endsWith(asset))) {
        event.respondWith(
            caches.match(request).then(response => {
                return response || fetch(request).then(fetchResponse => {
                    const responseClone = fetchResponse.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, responseClone));
                    return fetchResponse;
                });
            })
        );
        return;
    }
    
    // Static assets - stale while revalidate
    if (STATIC_ASSETS.some(asset => url.pathname.includes(asset))) {
        event.respondWith(
            caches.match(request).then(response => {
                const fetchPromise = fetch(request).then(fetchResponse => {
                    const responseClone = fetchResponse.clone();
                    caches.open(STATIC_CACHE).then(cache => cache.put(request, responseClone));
                    return fetchResponse;
                });
                return response || fetchPromise;
            })
        );
        return;
    }
    
    // External resources - network first, cache as fallback
    if (url.origin !== self.location.origin) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(DYNAMIC_CACHE).then(cache => {
                            cache.put(request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }
    
    // Default strategy - network first
    event.respondWith(
        fetch(request).catch(() => caches.match(request))
    );
});