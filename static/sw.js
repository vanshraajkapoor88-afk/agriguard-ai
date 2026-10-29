// AgriGuard AI - Offline Service Worker (Network-First Strategy)
const CACHE_NAME = "agriguard-v4.0";
const ASSETS_TO_CACHE = [
  "/",
  "/favicon.ico",
  "/manifest.json",
  "/static/css/style.css?v=4.0",
  "/static/js/app.js?v=4.0",
  "/static/js/edge_inference.js?v=4.0",
  "/static/js/crops_data.js?v=4.0",
  "/static/js/sample_images.js?v=4.0",
  "/static/icons/icon-192.png",
  "/static/icons/icon-512.png"
];

// Install Event - Pre-cache core shell & skip waiting immediately
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[ServiceWorker v3.0] Pre-caching AgriGuard Assets...");
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn("[ServiceWorker] Pre-cache warning:", err);
      });
    })
  );
});

// Activate Event - Purge all old caches and claim clients immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[ServiceWorker] Purging stale cache:", key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - NETWORK-FIRST with Cache Fallback
self.addEventListener("fetch", (event) => {
  // Let all API requests bypass cache directly
  if (event.request.url.includes("/api/")) {
    return;
  }

  // Network-First: Always attempt to fetch the latest version from server
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === "basic") {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Offline Fallback: If network is unavailable, serve from cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.mode === "navigate") {
            return caches.match("/");
          }
        });
      })
  );
});
