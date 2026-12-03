const CACHE_NAME = "mialiko-online-v1";
const ASSETS_TO_CACHE = [
  "/Mialiko/",
  "/Mialiko/index.html",
  "/Mialiko/manifest.json"
];

// Kusakinisha Service Worker na kuhifadhi faili za msingi
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Kusafisha cache ya zamani na kuchukua udhibiti mara moja
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Kushughulikia maombi ya mtandao (Network-first kwa kurasa/API, cache fallback)
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Epuka ku-cache maombi yasiyo ya GET au maombi ya nje ya origin (kama Supabase)
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });
        return response;
      })
      .catch(() => {
        return caches.match(request).then((cachedResponse) => {
          return cachedResponse || caches.match("/Mialiko/index.html");
        });
      })
  );
});
